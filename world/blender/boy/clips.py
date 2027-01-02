"""All movements at 30 frames per second. A clip is a function frame -> Pose, written with key curves; feet and hands that hold on to
something are nailed there with IK. Blender axes: x forward, y his left, z up."""
import numpy as np
from common import *
from pose import *
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter1d
from scipy.spatial.transform import Rotation as Ro

# ---- curves ----------------------------------------------------------------------------------------------------------------
def key(ks, loop=None, soft=1.):
    """keys [(frame, value)] -> function of the frame; no overshoot, eased, then softened by `soft` frames; `loop` = length of a cycle"""
    t = np.array([k[0] for k in ks], float); v = np.array([np.atleast_1d(k[1]) for k in ks], float); sub = 8
    if loop:
        if t[-1] - t[0] >= loop: t, v = t[:-1], v[:-1]
        t = np.r_[t - 2 * loop, t - loop, t, t + loop, t + 2 * loop]; v = np.vstack([v] * 5); g = np.arange(loop * sub) / sub
    else: g = np.arange(int(t[0] * sub) - 40, int(t[-1] * sub) + 41) / sub
    y = PchipInterpolator(t, v)(g if loop else np.clip(g, t[0], t[-1]))
    if soft: y = gaussian_filter1d(y, soft * sub, axis=0, mode='wrap' if loop else 'nearest')
    one = y.shape[1] == 1
    def f(x):
        q = np.mod(x, loop) * sub if loop else np.clip((x - g[0]) * sub, 0, len(g) - 1); i = int(np.floor(q)); a = q - i; j = (i + 1) % len(y) if loop else min(i + 1, len(y) - 1); r = y[i % len(y)] * (1 - a) + y[j] * a; return float(r[0]) if one else r
    return f

def T(p, y=0, r=0): return rot('y', p) @ rot('z', y) @ rot('x', r)             # twist round the own axis, then lean
def H(p, y=0, r=0): return rot('z', y) @ rot('y', p) @ rot('x', r)             # turn, then nod
def mix(A, B, t):
    """between two rotations"""
    return Ro.from_rotvec(Ro.from_matrix(B @ A.T).as_rotvec() * t).as_matrix() @ A
def frm(f, n): return frame(f, n)

class Hand:
    """a hand as a target: wrist, elbow direction, rotation (fingers, palm), curl of the fingers, thumb"""
    def __init__(s, pos, pole, fingers, palm, curl=FIST, thumb=(8, 10, 10)): s.pos, s.pole, s.R, s.curl, s.thumb = np.array(pos, float), unit(pole), frame(fingers, palm), curls(curl), thumb
    def to(s, o, t, lift=None):
        """blend to another hand; `lift` bends the way"""
        q = Hand.__new__(Hand); q.pos = s.pos * (1 - t) + o.pos * t + (0 if lift is None else np.array(lift) * 4 * t * (1 - t)); q.pole = unit(s.pole * (1 - t) + o.pole * t); q.R = mix(s.R, o.R, t); q.curl = s.curl * (1 - t) + o.curl * t; q.thumb = s.thumb if t < .5 else o.thumb; q.tw = (s, o, t); return q
def curls(c):
    """-> 4 x 3 degrees"""
    return np.array([(x * .30, x * .42, x * .28) if np.isscalar(x) else x for x in ([c] * 4 if np.isscalar(c) else c)], float)

def put(p, S, h):
    """give the arm to IK"""
    p.arm(S, h.pos, h.pole, h.R[:, 0], h.R[:, 1], curl=[tuple(x) for x in h.curl], thumb=None)
    def thumbs(h):
        if hasattr(h, 'tw'): a, b, t = h.tw; A, B = thumbs(a), thumbs(b); return {k: mix(A[k], B[k], t) for k in A}
        if isinstance(h.thumb, str): return dict(WRAPS[S])
        q = Pose(p.rig); q.D[f'hand_{S}'] = np.eye(3); q.curl(S, 0, h.thumb); return {k: q.D[k] for k in (f'thumb_0{i}_{S}' for i in (1, 2, 3))}
    R = p.D[f'hand_{S}']
    for k, r in thumbs(h).items(): p.D[k] = R @ r
    p.update(); return p
WRAPS = {}
def prepare(rig):
    """the thumb over the fist is found once"""
    for S in 'lr':
        if S not in WRAPS:
            q = Pose(rig); q.D[f'hand_{S}'] = np.eye(3); q.curl(S, FIST); q.update(); WRAPS[S] = {k: v.copy() for k, v in thumb_wrap(q, S).items()}

def chest(p):
    """point of the base of the neck and the axes of the chest"""
    return p.p['neck_01'], p.D2('spine_03')

# ---- feet --------------------------------------------------------------------------------------------------------------------
def ball_ankle(rig, S, ball, yaw, pitch):
    """ankle from the position of the ball of the foot; ball z = height of the sole above the ground there"""
    r = rig.rest; R = rot('z', yaw) @ rot('y', pitch); b = np.array([ball[0], ball[1], r[f'ball_{S}'][2] + FL + ball[2]]); return b - R @ (r[f'ball_{S}'] - r[f'foot_{S}']), R

def stride(rig, S, ph, y, yaw, G, knee):
    """one foot in a walking or running cycle; G: dict with S (stride), s (share of the cycle on the ground), x0 (touch-down), pitch and toe keys in stance,
    swing: list of (u, x, z, pitch) for the ball"""
    L, s, x0 = G['S'], G['s'], G['x0']; ph = ph % 1
    if ph < s: x, z, pi = x0 - L * ph, 0., G['pitch'](ph); toe = min(pi, G.get('toe', 4) * smoothstep(0, 10, pi))
    else:
        u = (ph - s) / (1 - s); x, z = G['sx'](u), G['sz'](u); pi = G['sp'](u); toe = pi - G['bend'](u)
    an, R = ball_ankle(rig, S, (x, y, z), yaw, pi); return an, R, rot('z', yaw) @ rot('y', toe)

def gait(S, s, x0, pitch, swing, bend):
    """build the curves of a cycle: in the air the foot leaves and arrives with the speed of the ground, so nothing slips"""
    sw = np.array(swing, float); v = -S * (1 - s); xs = CubicSpline(np.r_[0, sw[:, 0], 1], np.r_[x0 - S * s, sw[:, 1], x0], bc_type=((1, v), (1, v))); zs = CubicSpline(np.r_[0, sw[:, 0], 1], np.r_[0, sw[:, 2], 0], bc_type=((1, 0), (1, 0)))
    P = PchipInterpolator(*np.array(pitch, float).T); end = P(s); sp = CubicSpline(np.r_[0, sw[:, 0], 1], np.r_[end, sw[:, 3], pitch[0][1]], bc_type=((1, float(P(s, 1)) * (1 - s)), (1, 0)))
    return dict(S=S, s=s, x0=x0, pitch=lambda q: float(P(q)), sx=lambda u: float(xs(u)), sz=lambda u: max(0., float(zs(u))), sp=lambda u: float(sp(u)), bend=lambda u: float(np.interp(u, *np.array(bend, float).T)))

# ---- pull ----------------------------------------------------------------------------------------------------------------------
PULL = dict(n=48, S=1.40)
def pull_clip(rig):
    """against an enormous weight: every step is a slow heave and a short release. Right foot lands at 0, left foot at 24; the strongest moment is frame 5"""
    n = PULL['n']; G = gait(PULL['S'], .64, .285, [(0, 0), (.26, 0), (.36, 7), (.46, 22), (.56, 42), (.64, 58)], [(.16, -.600, .050, 66), (.45, -.215, .092, 42), (.78, .235, .052, 8)], [(0, 52), (.25, 22), (.6, 6), (1, 0)])
    # one step: u 0..24. heave while both feet push, strain on one leg, fall on to the next
    st = lambda a: key([(0, a[0]), (4, a[1]), (9, a[2]), (15, a[3]), (20, a[4])], 24, 1.3)
    px, pz, lean, shrug, tug = st((.026, .012, -.010, -.030, -.004)), st((-.014, .000, .012, .002, -.012)), st((38.5, 41.5, 41., 37.5, 36.)), st((2, 6, 5, 1, 0)), st((0, 1, .8, .2, -.2)); nod = st((1, 5, 4, -2, -3))
    side = key([(0, -.2), (8, -1), (16, -.9), (24, .2), (32, 1), (40, .9)], n, 1.6); turn = key([(0, 1), (12, .35), (24, -1), (36, -.35)], n, 1.6); amp = key([(0, 1.), (12, 1.), (24, .82), (36, .82)], n, 2)
    def at(f):
        a = amp(f); L = 37.5 + (lean(f) - 37.5) * a
        p = Pose(rig, (px(f) * a, side(f) * .022, .722 + pz(f) * a), T(L + 2, 4.5 * turn(f), -2.6 * side(f)))
        p.spine(T(L + 2, 3 * turn(f) + 1, -1.5 * side(f)), T(L + 4, 1. * turn(f) + 3, 0), T(L + 6.5, -2.5 * turn(f) + 8, 2.5 + 2.2 * side(f)), T(L + 1, 2, 0), H(24 + nod(f) * a, -1 - 1.2 * turn(f), -1.5 * side(f)))
        p.clav('r', up=3 + shrug(f) * a, fwd=13); p.clav('l', up=-4 + shrug(f) * a, fwd=19)
        an, R, Rt = stride(rig, 'r', f / n, -.100, -5, G, None); p.leg('r', an, (1, -.10, .15), R, Rt); an, R, Rt = stride(rig, 'l', f / n + .5, .102, 5, G, None); p.leg('l', an, (1, .08, .15), R, Rt)
        o, C = chest(p); g = tug(f) * a
        # the rope runs nearly straight from the shoulder through both fists, a hand's breadth in front of the shirt
        put(p, 'r', fist(rig, 'r', o + C @ np.array([.247 - .012 * g, -.035, -.142 - .020 * g]), C @ np.array([-.60, -.25, .76]), C @ np.array([-.78, .40, -.45]), (-.35, -.62, -1)))
        put(p, 'l', fist(rig, 'l', o + C @ np.array([.382 - .020 * g, -.045, -.312 - .022 * g]), C @ np.array([-.35, .14, .92]), C @ np.array([-.82, -.52, -.25]), (-.45, .70, -.8))); return p
    return n, True, at

# ---- run -----------------------------------------------------------------------------------------------------------------------
RUN = dict(n=20, S=2.00)
def run_clip(rig):
    """light and happy: the weight comes along by itself. Right foot lands at 0, left foot at 10"""
    n = RUN['n']; sg = .36; x0 = .315; v = -RUN['S'] * (1 - sg)
    pitch = PchipInterpolator([0, .06, .17, .25, .31, sg], [-9, 0, 0, 14, 36, 58]); u = [0, .22, .48, .74, .90, 1]
    def ankle(S, x, p): return ball_ankle(rig, S, (x, 0, max(0, .124 * np.sin(np.radians(-min(p, 0))))), 0, p)[0]
    a0, a1 = ankle('r', x0 - RUN['S'] * sg, 58), ankle('r', x0, -9)
    sx = CubicSpline(u, [a0[0], -.545, -.140, .285, .315, a1[0]], bc_type=((1, v), (1, v))); sz = CubicSpline(u, [a0[2], .400, .435, .290, .165, a1[2]], bc_type=((1, .55), (1, -.5))); sp = CubicSpline(u, [58, 82, 52, 8, -10, -9], bc_type=((1, 130), (1, 0)))
    def foot(p, S, ph, y):
        ph %= 1; yaw = 4 if S == 'l' else -4
        if ph < sg: q = float(pitch(ph)); an, R = ball_ankle(rig, S, (x0 - RUN['S'] * ph, y, max(0, .124 * np.sin(np.radians(-min(q, 0))))), yaw, q); toe = min(q, 4 * smoothstep(0, 10, q))
        else: t = (ph - sg) / (1 - sg); q = float(sp(t)); R = rot('z', yaw) @ rot('y', q); an = np.array([float(sx(t)), y * (1 - .25 * np.sin(np.pi * t)), float(sz(t))]); toe = q - np.interp(t, [0, .2, .5, 1], [54, 18, 4, 0])
        p.leg(S, an, (1, -.06 if S == 'r' else .06, .1), R, rot('z', yaw) @ rot('y', toe))
    w = 2 * np.pi / n
    def at(f):
        b = np.cos(2 * w * (f - 8.2)); tw = np.cos(w * (f - .5)); lag = np.cos(w * (f - 2.)); sd = np.cos(w * (f - 3.6))            # bounce, twist, twist of the head, sway over the standing leg
        p = Pose(rig, (.010 * np.cos(2 * w * (f - 1)), -.012 * sd, .842 + .034 * b), T(10 - 1.5 * b, 8 * tw, 3.0 * sd)); p.spine(T(10.5 - 1.5 * b, 4 * tw, 1.5 * sd), T(12, 0, 0), T(13.5, -7.5 * tw + 2, -1.6 * sd), T(9, -3 * tw, 0), H(1 - 2.2 * np.cos(2 * w * (f - 9.5)), -1.5 * lag, 2.4 * sd - 1))
        up = 2.5 * np.cos(2 * w * (f - 9.4)); p.clav('r', up=4 + up, fwd=9); p.clav('l', up=-3 + up, fwd=4 + 9 * tw); foot(p, 'r', f / n, -.085); foot(p, 'l', f / n + .5, .085); o, C = chest(p)
        put(p, 'r', fist(rig, 'r', o + C @ np.array([.170, -.085, -.070 - .012 * b]), C @ np.array([-.45, -.45, .77]), C @ np.array([-.87, .05, -.45]), (.10, -.55, -1)))
        # the free arm: forward with the right leg, loosely bent, the hand a little late
        s = .5 + .5 * np.cos(w * (f - .8)); q = Hand(o + C @ np.array([-.105, .285, -.440]), (-1, .55, .1), C @ np.array([.55, .10, -.83]), C @ np.array([-.2, -1, -.1]), 62, (14, 18, 14)).to(Hand(o + C @ np.array([.318, .105, -.235]), (-.35, .8, -.9), C @ np.array([.55, -.35, .80]), C @ np.array([-.30, -.95, -.05]), 70, (14, 18, 14)), s, lift=C @ np.array([.03, .092, -.045])); put(p, 'l', q); return p
    return n, True, at

# ---- sitting down: what the seat needs ----------------------------------------------------------------------------------------
_SEAT = {}
def seat(rig, pitch=-10):
    """height of the pelvis joint above a seat at z = 0: the flesh gives way 1.4 cm"""
    if 'z' in _SEAT: return _SEAT['z']
    b = load(); W, V = b['W'][:13380], b['V'][:13380]; B = b['bones']; p = Pose(rig, (0, 0, 0), T(pitch)); hang(p, 'r', 3, -5, 4); hang(p, 'l', 3, 5, 4); X = skin(p.mats(), W, V); k = W[:, [B.index(x) for x in ('pelvis', 'thigh_l', 'thigh_r')]].sum(1) > .8; X = X[k & (X[:, 0] < .30)]; _SEAT['z'] = -X[:, 2].min() - .014; return _SEAT['z']

def hang(p, S, down, out, swing, foot=20, side=0.):
    """a leg over an edge: thigh `down` degrees below level and turned `out`, shin swung forward by `swing`"""
    r = p.rig; L = r.len[S]; h = p.p[f'thigh_{S}']; a, o, s = np.radians(down), np.radians(out), np.radians(swing); k = h + L['ul'] * np.array([np.cos(a) * np.cos(o), np.cos(a) * np.sin(o), -np.sin(a)]); an = k + L['ll'] * unit(np.array([np.sin(s), side, -np.cos(s)]))
    yaw = (7 if S == 'l' else -7) + out * .5; R = rot('z', yaw) @ rot('y', foot - swing); return p.leg(S, an, k - (h + an) / 2, R, R @ rot('y', 3))

OPEN = [(7, 12, 8), (9, 14, 9), (11, 16, 10), (14, 19, 12)]; LOOSE = [(16, 26, 16), (19, 30, 18), (22, 33, 20), (26, 36, 22)]; FLAT = [(3, 6, 4)] * 4; AROUND = [(34, 46, 30), (35, 47, 30), (37, 47, 30), (40, 46, 28)]

# ---- work ----------------------------------------------------------------------------------------------------------------------
WORK = dict(n=120, hits=(33, 54, 75), plank=(-.19, .16), wall=.70, spot=(.700, -.205, .575))         # spot: where the hammer meets the wall
def work_base(rig, f, c):
    """the man on the plank; c: dict of curves"""
    zs = seat(rig); g = lambda k, d=0.: c[k](f) if k in c else d; tw, dip, sh, sway, hp, hy, hr = (g(k) for k in ('twist', 'dip', 'shrug', 'sway', 'nod', 'look', 'tilt'))
    p = Pose(rig, (.0 + .004 * dip, .006 - .014 * sway, zs), T(-9 + .3 * dip, .15 * tw, 1.5 + 2.2 * sway)); p.spine(T(-3 + .6 * dip, .3 * tw, 2.5 + 1.5 * sway), T(5 + .8 * dip, .6 * tw, 2.5), T(11 + dip, tw, 3.5 - 1.5 * sway), T(13 + .6 * dip, .45 * tw + .35 * hy, 1 + .4 * hr), H(7 + hp, hy, hr))
    p.clav('r', up=2 + sh, fwd=4 + g('reach')); p.clav('l', up=-1 + .5 * sh, fwd=3)
    hang(p, 'r', 5, -9, 3 + g('legr'), 24); hang(p, 'l', 4, 10, -2 + g('legl'), 20); return p

def plank_hand(p):
    """left hand on the plank beside the thigh, fingers over the front edge"""
    return Hand((.060, .318, .066), (-.55, .75, .15), (.93, .10, -.36), (-.36, 0, -.93), [(18, 34, 22), (18, 36, 24), (20, 38, 24), (22, 38, 24)], (16, 10, 8))

def grip_at(rig, S='r'):
    """the middle of a closed fist from the wrist: along the fingers, out of the palm, towards the thumb"""
    k = 'grip_' + S
    if k not in _SEAT: q = Pose(rig); q.D[f'hand_{S}'] = np.eye(3); q.curl(S, FIST); q.update(); h = rig.h[S]; import rope; d = rope.grip(q, S)[0] - q.p[f'hand_{S}']; _SEAT[k] = np.array([d @ h['f'], d @ h['n'], d @ h['w']])
    return _SEAT[k]

def fist(rig, S, at, w, n, pole):
    """a fist round something; `at` = middle of the fist, w = the way the thumb side looks, n = where the palm looks"""
    w = unit(w); n = np.array(n, float); n = unit(n - w * (n @ w)); f = np.cross(n, w) * (1 if S == 'r' else -1); g = grip_at(rig, S); return Hand(np.array(at, float) - f * g[0] - n * g[1] - w * g[2], pole, f, n, FIST, 'wrap')
def hammer_hand(rig, at, w, n, pole): return fist(rig, 'r', at, w, n, pole)

def lap_hand(rig): return hammer_hand(rig, (.300, -.120, seat(rig) + .118), (.50, .10, .86), (-.25, .80, -.35), (-.55, -.95, -.55))
def work_clip(rig):
    n = WORK['n']; hits = WORK['hits']; h1, h2, h3 = hits; zs = seat(rig); import props
    # shares of the three places: on the thigh, drawn back, at the wall. The strike gathers speed until it meets the steel, then the hammer bounces
    R_, C_, W_ = (np.array(x, float) for x in ((1, 0, 0), (0, 1, 0), (0, 0, 1))); ease = lambda a, b, f: float(smoothstep(a, b, f))
    def share(f, late=0., back=.16):
        """late: the wrist comes after the arm, like a whip"""
        if f <= 9 or f >= h3 + 25: return R_
        h = next((x for x in hits if f <= x + 13 and (x < h3 or f <= h3)), None)
        if h is None: t = ease(h3 + 8, h3 + 25 - 3 * late, f); b = back * np.sin(np.pi / 2 * min((f - h3) / 2.5, 1)); return (R_ * t + (C_ * b + W_ * (1 - b)) * (1 - t))
        s = h - 5.5 + 1.2 * late
        if f > h: b = back * np.sin(np.pi / 2 * min((f - h) / 2.5, 1)); t = ease(h + 4, h + 13, f); return (C_ * b + W_ * (1 - b)) * (1 - t) + C_ * t
        if f >= s: u = ((f - s) / (h - s)) ** 2.; return C_ * (1 - u) + W_ * u
        if h == h1: t = ease(9 + 2 * late, h1 - 8, f); return R_ * (1 - t) + C_ * t
        return C_
    arm = lambda f: share(f) + (C_ - W_) * .05 * sum(np.exp(-((f - h + 6.5) / 1.6) ** 2) for h in hits); wr = lambda f: share(f, 1., .30) + (C_ - W_) * .12 * sum(np.exp(-((f - h + 4.5) / 1.5) ** 2) for h in hits)
    tk = [(0, 3), (10, 3)]; dk = [(0, 0), (12, -1)]; sk = [(0, 0), (12, 1)]; nk = [(0, 0), (12, -2)]
    for h in hits: tk += [(h - 8, -12), (h + 1, 10)]; dk += [(h - 8, -2.5), (h + 1, 4)]; sk += [(h - 8, 8), (h + 2, 1)]; nk += [(h - 6, -1.5), (h + 1.5, 2), (h + 6, 0)]
    c = dict(twist=key(tk + [(h3 + 12, 3), (103, 0), (n, 3)], n, 1.1), dip=key(dk + [(h3 + 14, 0), (103, -2.5), (112, -1), (n, 0)], n, 1.4), shrug=key(sk + [(h3 + 14, 0), (100, 5), (109, -1), (n, 0)], n, 1.4), sway=key([(0, 0), (20, -.5), (80, -.3), (99, 1), (113, .7), (n, 0)], n, 2.5),
             nod=key(nk + [(94, 5), (104, 7), (n, 0)], n, 1.6), look=key([(0, -3), (20, -7), (84, -7), (97, 4), (109, 5), (n, -3)], n, 2.2), tilt=key([(0, 1), (30, -2), (80, -1), (99, 5), (n, 1)], n, 2.5), reach=key([(0, 0)] + sum([[(h - 8, -8), (h, 11)] for h in hits], []) + [(h3 + 20, 0), (n, 0)], n, 1.),
             legr=key([(0, 0), (30, 2), (60, -1), (100, 5), (n, 0)], n, 3), legl=key([(0, 0), (40, -2), (90, 3), (106, -3), (n, 0)], n, 3))
    hw = unit(np.array([.20, .0, 1.])); hf = np.array([hw[2], 0, -hw[0]]); fist = np.array(WORK['spot']) - hf * props.FACE - hw * props.GRIP
    def at(f):
        p = work_base(rig, f, c); o, C = chest(p); a, b, g = arm(f); wa = np.array([unit(x) for x in ((.50, .10, .86), (-.66, .10, .75), hw)]); wn = np.array([(-.25, .80, -.35), (.05, 1, -.05), (0, 1, 0)], float); q = wr(f); q = q / q.sum()
        lap = np.array([.300, -.120, zs + .118]); cock = o + C @ np.array([.060, -.335, .035]); pos = lap * a + cock * b + fist * g + np.array([-.01, -.06, -.02]) * 4 * a * b + np.array([0, -.01, .050]) * 4 * max(b * g, 0)
        pole = np.array([-.55, -.95, -.55]) * a + np.array([-.45, -.85, -.60]) * b + np.array([-.30, -.90, -.75]) * g; put(p, 'r', hammer_hand(rig, pos, q @ wa, q @ wn, pole)); put(p, 'l', plank_hand(p)); return p
    return n, True, at

# ---- notice ---------------------------------------------------------------------------------------------------------------------
NOTICE = dict(n=66, light=0, turned=24, shade=28, shake=(39, 52))
def notice_clip(rig):
    """a floodlight slams on behind his left shoulder. He stops, looks round, shades his eyes, shakes his head a little and goes back to work"""
    n = NOTICE['n']; zs = seat(rig); w0 = work_clip(rig)[2]; a0 = w0(0)
    hk = [(0, -3), (6, -3), (10, 12), (21, 101), (27, 105), (39, 105), (53, 99), (63, 2), (66, -3)]; h0 = key(hk, None, 1.1); wag = key([(0, 0), (39, 0), (41.5, 5), (45, -6), (48.5, 5), (51.5, -2), (54, 0), (66, 0)], None, .7); hd = lambda f: h0(f) + wag(f); ch = key([(0, 3), (8, 4), (22, 35), (27, 38), (50, 37), (62, 5), (66, 3)], None, 1.6)
    c = dict(twist=ch, look=hd, dip=key([(0, 0), (3, 0), (7, -4), (12, -1), (26, -4), (50, -3), (62, .5), (66, 0)], None, 1.2), shrug=key([(0, 0), (2.5, 0), (6, 8), (13, 2), (26, 3), (40, 1), (47, 3), (54, 0), (66, 0)], None, 1.), nod=key([(0, 0), (3, 0), (7, -6), (14, -3), (26, -9), (38, -7), (52, -6), (60, 3), (66, 0)], None, 1.3), tilt=key([(0, 1), (8, 0), (26, -7), (38, -8), (52, -6), (66, 1)], None, 1.8), sway=key([(0, 0), (26, .9), (50, .8), (66, 0)], None, 2), legr=key([(0, 0), (8, 5), (20, -2), (66, 0)], None, 2), legl=key([(0, 0), (9, 6), (24, 0), (66, 0)], None, 2))
    up = key([(0, 0), (12, 0), (27, 1), (50, 1), (63, 0), (66, 0)], None, 1.2)
    def at(f):
        p = work_base(rig, f, c); t = up(f); q = p.p['head']; D = H(7 + c['nod'](f), h0(f), c['tilt'](f)); 
        put(p, 'r', lap_hand(rig))
        # a visor in front of the brow, a hand's breadth away from the face
        shade = Hand(q + D @ np.array([.214, .118, .100]), (.75, .55, -.55), D @ np.array([.10, -1, .10]), D @ np.array([.30, .05, -.95]), [(5, 9, 6), (5, 10, 7), (7, 12, 8), (11, 15, 9)], (-10, 4, 4)); pl = plank_hand(p)
        if t <= 0: return put(p, 'l', pl)
        # the elbow swings from the one place to the other on the shortest way, the hand goes up in front of the shoulder
        e = [unit(put(p, 'l', h).p['lowerarm_l'] - p.p['upperarm_l']) for h in (pl, shade)]; w = np.arccos(np.clip(e[0] @ e[1], -1, 1)); h = pl.to(shade, t, lift=(.20, .07, .02)); h.pole = (np.sin((1 - t) * w) * e[0] + np.sin(t * w) * e[1]) / np.sin(w); return put(p, 'l', h)
    return n, False, at

# ---- brace -----------------------------------------------------------------------------------------------------------------------
BRACE = dict(n=75, x=.240)                                                                         # x: how far the heels are in front of the root; the root lies where he will sit
def heel_ankle(rig, S, heel, yaw, pitch):
    """ankle when the foot stands on its heel; heel = (x, y, z) of the back of the sole"""
    R = rot('z', yaw) @ rot('y', pitch); k = np.array([-.066, 0, -(rig.rest[f'foot_{S}'][2] + FL)]); return np.array(heel, float) - R @ k, R

def brace_state(rig, f):
    """heels dug in, sitting back against the rope that wants to drag him forward"""
    n = BRACE['n']; x0 = BRACE['x']; w = 2 * np.pi / n; slow = np.sin(w * (f - 4)) + .35 * np.sin(2 * w * f + 1.1); q = lambda k, ph: np.sin(k * w * f + ph)                    # the tremble: whole numbers of waves, 7 to 10 a second
    tr = .55 * q(19, .3) + .45 * q(23, 1.9); tr2 = .6 * q(21, 2.2) + .4 * q(17, .7); amp = .75 + .25 * np.sin(w * f - .6)
    p = Pose(rig, (x0 - .478 + .016 * slow, .004 * tr2 * amp * .5, .590 - .010 * slow + .0010 * tr * amp), T(-29 + 1.6 * slow, -4, 0)); p.spine(T(-26 + 1.8 * slow, -6, 0), T(-20 + 1.8 * slow, -9, 0), T(-15 + 2 * slow + .28 * tr * amp, -13, 1), T(-7 + slow, -6, 0), H(1.5 - 1.4 * slow + .35 * tr2 * amp, 1, 2 + .3 * tr * amp))
    p.clav('r', up=5 + .5 * tr, fwd=15); p.clav('l', up=4 + .4 * tr2, fwd=22)
    a, R = heel_ankle(rig, 'r', (x0 + .020, -.135, -.005), -11, -16); p.leg('r', a, (1, -.30, .9), R, R @ rot('y', -6)); a, R = heel_ankle(rig, 'l', (x0 - .085, .145, -.005), 12, -13); p.leg('l', a, (1, .32, .9), R, R @ rot('y', -6))
    d = .0016 * amp; wl = (x0 - .043 + .020 * slow + d * tr, .012 + d * tr2, .915 - .006 * slow + d * tr); wr = (x0 - .155 + .020 * slow + d * tr2, -.010 + d * tr, .903 - .006 * slow + d * tr2); u = unit(np.array([.80, 0, .60])); fl = unit(np.array([.60, 0, -.80]))
    put(p, 'l', Hand(wl, (-.1, .75, -.9), fl, (0, -1, 0.), FIST, 'wrap')); put(p, 'r', Hand(wr, (-.1, -.75, -.9), fl, (0, 1, 0.), FIST, 'wrap')); return p

def brace_clip(rig): return BRACE['n'], True, lambda f: brace_state(rig, f)

# ---- sit, and the cup ---------------------------------------------------------------------------------------------------------------
SIT = dict(n=120, edge=.325)
CUP = dict(r=.0365, h=.100, grip=(.083, .050))                                                       # radius, height, centre of the cup from the wrist: along the fingers, out of the palm
def cup_hand(centre, up, towards, pole):
    """right hand round the tumbler: `up` = axis of the cup, `towards` = where the palm looks"""
    w = unit(up); n = unit(np.array(towards, float) - w * (np.array(towards, float) @ w)); f = np.cross(n, w); return Hand(np.array(centre) - f * CUP['grip'][0] - n * CUP['grip'][1], pole, f, n, AROUND, (34, 20, 16))

def thigh_top(p, s, up): h = p.p['thigh_r']; return h + unit(p.p['calf_r'] - h) * s + np.array([0, 0, up])
def rest_hand(p, up=0.):
    """flat on the thigh in front of the hem, fingers over the knee (place and bends found by test: every finger touches, nothing goes in)"""
    return Hand(p.p['thigh_r'] + unit(p.p['calf_r'] - p.p['thigh_r']) * .298 + np.array([0, -.010, .143 + up]), (-.35, -1, .05), (.868, .116, -.483), (-.465, -.150, -.872), [(9, 18, 10), (8, 13, 11), (6, 7, 2), (4, 3, 1)], (-8, 14, 14))
def sit_state(rig, f, cup=None, extra=None):
    """on the edge of the walkway, leaning back on the left hand, looking a little up at what he has done. cup: None or dict(t=0..1 to the mouth, sip=0..1)"""
    n = SIT['n']; w = 2 * np.pi / n; zs = seat(rig); br = key(_BREATH, n, 3)(f); dr = np.sin(w * f); d2 = np.sin(2 * w * f + .8); e = extra or {}; g = lambda k: e.get(k, 0.)
    p = Pose(rig, (g('x'), .012, zs + g('z')), T(-17 - .3 * br + g('pel'), 2, 2.5)); p.spine(T(-15 - .5 * br + g('s1'), 2, 3), T(-10 - .9 * br + g('s2'), 1, 3), T(-7 - 1.5 * br + g('s3'), -1 + .6 * dr, 3.5), T(-8 - .6 * br + g('nk'), 0, 1), H(-13 + .8 * br + 1.1 * d2 + g('hd'), 3.5 * dr + 2 + g('yaw'), -2.5 + 1.2 * d2 + g('roll')))
    p.clav('l', up=5 + 1.3 * br + g('sh'), fwd=-9); p.clav('r', up=-3 + 1.3 * br + g('sh') + g('shr'), fwd=4); hang(p, 'r', 3 + g('thr'), -6, 9 + 4.0 * np.sin(2 * w * f + .4) - 4.0 * np.sin(.4) + g('shinr'), 22); hang(p, 'l', 3 + g('thl'), 7, 7 + 3.0 * np.sin(2 * w * f + 2.3) - 3.0 * np.sin(2.3) + g('shinl'), 20)
    o, C = chest(p); put(p, 'l', Hand((-.285 + g('x'), .268, .050), (-.35, .9, .1), (-.62, .76, -.16), (.05, .12, -1), [(6, 10, 6), (5, 9, 6), (5, 9, 6), (6, 10, 6)], (-14, 2, 4)))
    if cup is None: put(p, 'r', rest_hand(p, .0016 * br)); return p
    hold = cup_hand(thigh_top(p, .318, .087 + CUP['h'] / 2 + .0016 * br) + [0, .014, 0], (.08, .03, 1), (-.25, 1, .0), (-.45, -1, -.1))
    D = p.D2('head'); tilt = 14 + 40 * cup['sip']; lips = p.p['head'] + D @ (MOUTH - rig.rest['head']); a = np.radians(tilt); w_ = D @ np.array([-np.sin(a), .10, np.cos(a)]); w_ = unit(w_); e_ = D @ np.array([-np.cos(a), 0, -np.sin(a)]); at_ = lips - w_ * CUP['h'] / 2 - e_ * CUP['r'] * .98
    mouth = cup_hand(at_, w_, D @ np.array([-.40, .92, 0]), (.05, -.80, -.95)); t = cup['t']; put(p, 'r', hold if t <= 0 else hold.to(mouth, t, lift=(.075, -.03, -.01))); return p
_BREATH = [(0, 0), (46, 1), (56, 1), (108, 0)]
MOUTH = np.array([.124, .002, 1.508])                                                                # between the lips, rest pose

def sit_clip(rig): return SIT['n'], True, lambda f: sit_state(rig, f)
def sitcup_clip(rig): return SIT['n'], True, lambda f: sit_state(rig, f, dict(t=0., sip=0.))
SIP = dict(n=120, lips=(36, 62))
def cup_clip(rig):
    """up, one slow sip, down again"""
    n = SIP['n']; t = key([(0, 0), (8, 0), (33, 1), (63, 1), (94, 0), (n, 0)], None, 2.2); s = key([(0, 0), (34, 0), (47, 1), (55, 1), (64, 0), (n, 0)], None, 2); E = dict(hd=key([(0, 0), (12, 2), (34, 5), (48, -9), (55, -9), (68, 3), (84, -2), (106, 0), (n, 0)], None, 2.6), nk=key([(0, 0), (34, 4), (50, -3), (66, 2), (100, 0), (n, 0)], None, 3), s3=key([(0, 0), (30, 3.5), (52, -1), (66, 1.5), (78, -2.5), (104, 0), (n, 0)], None, 3), sh=key([(0, 0), (30, 3), (56, 3), (72, 4), (84, -2), (108, 0), (n, 0)], None, 3), shr=key([(0, 0), (33, 8), (60, 8), (92, 0), (n, 0)], None, 3), yaw=key([(0, 0), (34, -3), (60, -3), (96, 0), (n, 0)], None, 3))
    return n, False, lambda f: sit_state(rig, f, dict(t=t(f), sip=s(f)), {k: v(f) for k, v in E.items()})

# ---- letgo -----------------------------------------------------------------------------------------------------------------------
LETGO = dict(n=62, release=5, seat=23, hands=25)                                                    # frames: the rope is gone, the seat hits the stone, the hands land
def between(a, b, t):
    """two poses mixed bone by bone"""
    if t <= 0: return a
    if t >= 1: return b
    q = Pose(a.rig, a.p['pelvis'] * (1 - t) + b.p['pelvis'] * t)
    for k in a.rig.bones: q.D[k] = mix(a.D2(k), b.D2(k), t)
    q.update(); return q

def letgo_clip(rig):
    """a last tug, the rope is gone, half a step back, and down he sits. Legs fly up, drop over the edge and draw him forward to where he stays"""
    n = LETGO['n'] - 2; zs = seat(rig); B = brace_state(rig, 0); S = sit_state(rig, 0); k = lambda ks, s=1.: key(ks, None, s); bx, _, bz = B.p['pelvis']
    px = k([(0, bx), (3, bx + .045), (8, bx + .030), (14, bx - .005), (21, bx - .055), (27, bx - .050), (31, bx - .030), (43, -.020), (52, 0), (n, 0)], 1.2); pz = k([(0, bz), (3, bz + .012), (8, bz + .004), (11, bz - .030), (13, bz - .070), (15, .440), (17, .345), (19, .215), (21, zs), (22.5, zs - .010), (26, zs + .006), (30, zs - .003), (36, zs + .004), (42, zs), (n, zs)], .5); py = k([(0, B.p['pelvis'][1]), (12, .020), (24, .006), (n, S.p['pelvis'][1])], 2)
    a = {nm: k(v, 1.1) for nm, v in dict(pel=[(0, -27.4), (3, -20), (8, -22), (14, -17), (20, -26), (25, -31), (33, -25), (44, -19), (n, -17)], s1=[(0, -24.2), (3, -13), (8, -20), (14, -11), (20, -18), (25, -24), (33, -24), (45, -17), (n, -15)], s2=[(0, -18.2), (3, -4), (8, -16), (14, 0), (20, -5), (24, 2), (28, 6), (36, -12), (n, -10)], s3=[(0, -13), (3, 3), (8, -15), (14, 6), (20, 2), (24.5, 12), (29, 10), (37, -10), (n, -7)], nk=[(0, -6), (3, 7), (7, -14), (14, 10), (21, 6), (25, 21), (30, 14), (39, -10), (n, -8)], hd=[(0, 1), (3, 10), (7.5, -17), (14, 8), (21, 2), (25.5, 25), (31, 12), (41, -14), (n, -13)], yaw=[(0, -13), (4, -6), (10, 11), (20, 6), (30, -2), (n, 1)], rol=[(0, 0), (10, -4), (20, 2), (28, 3), (n, 2.8)]).items()}
    # feet: ankle x, height and pitch. The left one steps back; both fly up when he lands
    Ar, Al = B.p['foot_r'], B.p['foot_l']; Sr, Sl = S.p['foot_r'], S.p['foot_l']; fx = lambda K: k(K, .8)
    rx = fx([(0, Ar[0]), (3, Ar[0] + .012), (15, Ar[0] + .012), (20, Ar[0] + .035), (26, .560), (30, .600), (36, .560), (42, Sr[0] + .085), (48, Sr[0] + .012), (54, Sr[0] + .012), (n, Sr[0])]); rz = fx([(0, Ar[2]), (16, Ar[2]), (20, Ar[2] + .045), (26.5, .385), (30, .330), (36, .020), (42, Sr[2] + .030), (48, Sr[2]), (n, Sr[2])]); rp = fx([(0, -16), (12, -10), (20, -24), (27, -44), (33, -30), (41, -4), (48, 20), (54, 14), (n, 17)])
    lx = fx([(0, Al[0]), (5, Al[0]), (9, Al[0] - .115), (13, Al[0] - .225), (18, Al[0] - .225), (22, Al[0] - .10), (29, .470), (33, .520), (39, .540), (45, Sl[0] + .070), (51, Sl[0] + .004), (n, Sl[0])]); lz = fx([(0, Al[2]), (5, Al[2] + .006), (9, Al[2] + .062), (13, Al[2] + .004), (18, Al[2] + .002), (22, .185), (29, .330), (33, .250), (39, -.060), (45, Sl[2] + .018), (51, Sl[2]), (n, Sl[2])]); lp = fx([(0, -13), (5, -4), (9, 12), (13, 0), (18, 2), (23, 6), (30, -36), (36, -24), (44, 0), (51, 23), (n, 19)])
    opening = k([(0, 0), (3, 0), (6, 1), (n, 1)], .6); ho = [(10, 14, 9), (12, 17, 10), (14, 19, 11), (17, 22, 13)]; flat = [(6, 10, 6), (5, 9, 6), (5, 9, 6), (6, 10, 6)]
    def at(f):
        if f <= 0: return brace_state(rig, 0)
        g = {q: v(f) for q, v in a.items()}; p = Pose(rig, (px(f), py(f), pz(f)), T(g['pel'], .3 * g['yaw'] + 1, g['rol'])); p.spine(T(g['s1'], .5 * g['yaw'] + 1, g['rol']), T(g['s2'], .8 * g['yaw'], g['rol']), T(g['s3'], g['yaw'], g['rol']), T(g['nk'], .5 * g['yaw'], 0), H(g['hd'], .2 * g['yaw'] + 1, -.6 * g['rol']))
        up = opening(f) * (1 - smoothstep(12, 24, f)); dn = smoothstep(20, 25, f) * (1 - .5 * smoothstep(30, 50, f)); p.clav('r', up=5 + 9 * up + 3 * dn, fwd=17 * (1 - smoothstep(2, 8, f)) - 9 * smoothstep(16, 24, f) * (1 - smoothstep(38, 52, f)) + 4 * smoothstep(38, 52, f)); p.clav('l', up=4 + 9 * up + 3 * dn, fwd=23 * (1 - smoothstep(2, 8, f)) - 9 * smoothstep(16, 24, f))
        for s, x, z, q, y0, y1, yw0, yw1, A in (('r', rx, rz, rp, Ar[1], Sr[1], -11, -10, Ar), ('l', lx, lz, lp, Al[1], Sl[1], 12, 10.5, Al)): t = smoothstep(20, 42, f); R = rot('z', yw0 * (1 - t) + yw1 * t) @ rot('y', q(f)); p.leg(s, (x(f), y0 * (1 - t) + y1 * t, z(f)), (1, (-.30 if s == 'r' else .32) * (1 - .6 * t), .9), R, R @ rot('y', -6 * (1 - t) + 3 * t))
        o, C = chest(p); w0 = B.p
        for s, sg in (('r', -1), ('l', 1)):
            h0 = Hand(w0[f'hand_{s}'] + np.array([.050, 0, .004]) * smoothstep(0, 3, f) + np.array([.10, 0, .05]) * smoothstep(3, 6, f), (-.1, sg * .75, -.9), (.60, 0, -.80), (0, -sg, 0.), FIST, 'wrap')
            # thrown open to the sides, palms forward
            h1 = Hand(o + C @ np.array([.215 - .05 * (s == 'l'), sg * (.480 + .02 * (s == 'l')), -.005 + .075 * (s == 'l')]), (-.5, sg * .35, -1), C @ np.array([.50, sg * .70, .52]), C @ np.array([.70, -sg * .30, -.45]), ho, (-8, 4, 4)); h2 = Hand(o + C @ np.array([-.02, sg * .480, -.230]), (-.7, sg * .8, -.1), C @ np.array([-.10, sg * .60, -.75]), C @ np.array([-.35, -sg * .1, -.9]), ho, (-8, 4, 4))
            slide = smoothstep(33, 43, f); h3 = Hand((-.345 + (.060 if s == 'l' else .030) * slide, sg * (.272 - .004 * slide), .050 + .016 * np.sin(np.pi * slide) * (s == 'l')), (-.35, sg * .9, .1), (-.62, sg * .76, -.16), (.05, sg * .12, -1), flat, (-14, 2, 4))
            t1, t2, t3 = smoothstep(3, 9, f), smoothstep(11, 18.5, f), smoothstep(16.5, 23, f); h = h0.to(h1, t1) if t1 < 1 else (h1 if t2 <= 0 else h1.to(h2, t2) if t2 < 1 and t3 <= 0 else h1.to(h2, t2).to(h3, t3) if t3 < 1 else h3)
            if t3 >= 1 and s == 'r' and f > 38: p2 = S; K = rest_hand(p); t4 = smoothstep(37, 55, f); h = h3.to(K, t4); h.pos = h.pos + np.array([0, -.060 * 4 * t4 * (1 - t4), .150 * 6.75 * t4 ** 2 * (1 - t4)])
            put(p, s, h)
        return between(between(p, S, smoothstep(46, n, f)), B, 1 - smoothstep(0, 5, f))
    return n + 2, False, lambda F: at(F - 2. if F >= 5 else 3 * (F / 5) ** 1.7)                       # the tug begins softly

CLIPS = dict(work=work_clip, notice=notice_clip, pull=pull_clip, run=run_clip, brace=brace_clip, letgo=letgo_clip, sit=sit_clip, cup=cup_clip, sitcup=sitcup_clip)
def sample(rig, name):
    """-> list of poses, loop?"""
    prepare(rig); n, loop, at = CLIPS[name](rig); return [at(f) for f in range(n if loop else n + 1)], loop
