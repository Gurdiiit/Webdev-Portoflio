"""Skeleton maths without Blender. Every bone has a world rotation D away from the rest pose and a joint position p:
   x' = D (x - rest) + p.   Poses are written as world directions, solved with two-bone IK."""
import numpy as np, pickle
from common import *

def frame(a, b):
    """orthonormal columns: a, b made perpendicular to a, a x b"""
    a = unit(a); b = np.asarray(b, float); b = unit(b - a * (a @ b)); return np.stack([a, b, np.cross(a, b)], 1)

def slerp(R, t):
    """fraction t of rotation R"""
    from scipy.spatial.transform import Rotation as Ro
    return Ro.from_rotvec(Ro.from_matrix(R).as_rotvec() * t).as_matrix()

class Rig:
    def __init__(s, body):
        s.bones = list(body['bones']); s.parent = dict(body['parent']); s.rest = {k: np.array(v) for k, v in body['head'].items()}; s.tail = {k: np.array(v) for k, v in body['tail'].items()}
        r = s.rest
        s.h = {}
        for S in 'lr':
            # hand frame at rest: f = finger direction, n = palm normal (out of the palm), w = towards the thumb side
            f = unit((r[f'middle_01_{S}'] + r[f'ring_01_{S}']) / 2 - r[f'hand_{S}']); w = r[f'index_01_{S}'] - r[f'pinky_01_{S}']; w = unit(w - f * (f @ w))
            n = np.cross(w, f) if S == 'r' else np.cross(f, w); s.h[S] = dict(f=f, w=w, n=n)
        s.len = {S: dict(ua=np.linalg.norm(r[f'lowerarm_{S}'] - r[f'upperarm_{S}']), la=np.linalg.norm(r[f'hand_{S}'] - r[f'lowerarm_{S}']),
                         ul=np.linalg.norm(r[f'calf_{S}'] - r[f'thigh_{S}']), ll=np.linalg.norm(r[f'foot_{S}'] - r[f'calf_{S}'])) for S in 'lr'}

class Pose:
    """build up from the pelvis; children without their own rotation follow the parent"""
    def __init__(s, rig, pelvis=None, R=np.eye(3)):
        s.rig = rig; s.D = {'pelvis': np.array(R, float)}; s.p = {'pelvis': np.array(rig.rest['pelvis'] if pelvis is None else pelvis, float)}; s.extra = {}
        s.update()
    def update(s):
        r = s.rig
        for b in r.bones:
            q = r.parent[b]
            if q is None: continue
            s.p[b] = s.D2(q) @ (r.rest[b] - r.rest[q]) + s.p[q]
    def D2(s, b):
        while b is not None:
            if b in s.D: return s.D[b]
            b = s.rig.parent[b]
        return np.eye(3)
    def set(s, **kw):
        for k, v in kw.items(): s.D[k] = np.array(v, float)
        s.update(); return s
    def spine(s, a, b, c, neck=None, head=None):
        s.set(spine_01=a, spine_02=b, spine_03=c)
        if neck is not None: s.set(neck_01=neck)
        if head is not None: s.set(head=head)
        return s
    def clav(s, S, up=0, fwd=0):
        """raise and push forward a shoulder, in degrees, relative to the chest"""
        sg = 1 if S == 'l' else -1; C = s.D2('spine_03')
        s.D[f'clavicle_{S}'] = C @ rot('z', -sg * fwd) @ rot('x', sg * up); s.update(); return s
    def arm(s, S, wrist, pole, fingers=None, palm=None, curl=None, thumb=None, soft=True):
        r = s.rig; L = r.len[S]; sh = s.p[f'upperarm_{S}']; d = np.asarray(wrist, float) - sh; D = np.linalg.norm(d); a, b = L['ua'], L['la']
        D2 = min(D, (a + b) * .999); u = unit(d); pole = np.asarray(pole, float); pole = unit(pole - u * (u @ pole))
        ca = (a * a + D2 * D2 - b * b) / (2 * a * D2); el = sh + u * a * ca + pole * a * np.sqrt(max(0, 1 - ca * ca)); wr = sh + u * D2
        r0 = r.rest; u0 = r0[f'lowerarm_{S}'] - r0[f'upperarm_{S}']; f0 = r0[f'hand_{S}'] - r0[f'lowerarm_{S}']; n0 = np.cross(u0, f0)
        n = np.cross(el - sh, wr - el); n = n if np.linalg.norm(n) > 1e-5 else np.cross(u, -pole)
        s.D[f'upperarm_{S}'] = frame(el - sh, n) @ frame(u0, n0).T; s.D[f'lowerarm_{S}'] = frame(wr - el, n) @ frame(f0, n0).T
        if fingers is not None: s.hand(S, fingers, palm)
        else: s.D[f'hand_{S}'] = s.D[f'lowerarm_{S}'].copy()
        s.twist(S); s.update()
        if curl is not None: s.curl(S, curl, thumb)
        return s
    def hand(s, S, fingers, palm):
        h = s.rig.h[S]; s.D[f'hand_{S}'] = frame(fingers, palm) @ frame(h['f'], h['n']).T
    def twist(s, S):
        """the forearm carries the roll of the hand gradually"""
        b = f'lowerarm_twist_{S}'
        if b not in s.rig.bones: return
        Dl, Dh = s.D[f'lowerarm_{S}'], s.D[f'hand_{S}']; r0 = s.rig.rest
        ax = unit(Dl @ (r0[f'hand_{S}'] - r0[f'lowerarm_{S}'])); R = Dh @ Dl.T
        # twist part of R about the forearm axis
        from scipy.spatial.transform import Rotation as Ro
        q = Ro.from_matrix(R).as_quat(); t = np.append(ax * (q[:3] @ ax), q[3]); t /= max(np.linalg.norm(t), 1e-9)
        s.D[b] = Ro.from_quat(t).as_matrix() @ Dl
    def curl(s, S, c, thumb=None):
        """c: one number or four (index..pinky) of total finger flexion in degrees, or a list of 3-tuples per joint"""
        h = s.rig.h[S]; H = s.D[f'hand_{S}']; r0 = s.rig.rest
        cs = [c] * 4 if np.isscalar(c) or (len(c) == 3 and np.isscalar(c[0]) and not isinstance(c, list)) else c
        for fi, cc in zip(('index', 'middle', 'ring', 'pinky'), cs):
            a = (cc * .30, cc * .42, cc * .28) if np.isscalar(cc) else cc; tot = 0
            fd = unit(r0[f'{fi}_02_{S}'] - r0[f'{fi}_01_{S}'])
            for j in range(3):
                tot += a[j]; s.D[f'{fi}_0{j+1}_{S}'] = H @ rot(unit(np.cross(fd, h['n'])), tot)
        if isinstance(thumb, str):
            for k, R in thumb_wrap(s, S).items(): s.D[k] = H @ R
        elif thumb is not None:
            # thumb: (swing across the palm, flex 2, flex 3)
            fd = unit(r0[f'thumb_02_{S}'] - r0[f'thumb_01_{S}']); sw, f2, f3 = thumb
            ax1 = unit(np.cross(fd, unit(h['n'] * .9 - h['w'] * .5))); R1 = rot(ax1, sw); ax2 = unit(np.cross(fd, unit(-h['w'] + .25 * h['n'] - .2 * h['f'])))
            s.D[f'thumb_01_{S}'] = H @ R1; s.D[f'thumb_02_{S}'] = H @ R1 @ rot(ax2, f2); s.D[f'thumb_03_{S}'] = H @ R1 @ rot(ax2, f2 + f3)
        s.update()
    def leg(s, S, ankle, knee, foot=np.eye(3), toe=None):
        r = s.rig; L = r.len[S]; hp = s.p[f'thigh_{S}']; d = np.asarray(ankle, float) - hp; D = np.linalg.norm(d); a, b = L['ul'], L['ll']
        D2 = min(D, (a + b) * .9995); u = unit(d); k = np.asarray(knee, float); k = unit(k - u * (u @ k))
        ca = (a * a + D2 * D2 - b * b) / (2 * a * D2); kn = hp + u * a * ca + k * a * np.sqrt(max(0, 1 - ca * ca)); an = hp + u * D2
        r0 = r.rest; u0 = r0[f'calf_{S}'] - r0[f'thigh_{S}']; f0 = r0[f'foot_{S}'] - r0[f'calf_{S}']; fw = np.array([1., 0, 0])
        n = np.cross(u, k); n0 = np.cross(unit(r0[f'foot_{S}'] - r0[f'thigh_{S}']), fw)
        s.D[f'thigh_{S}'] = frame(kn - hp, n) @ frame(u0, n0).T; s.D[f'calf_{S}'] = frame(an - kn, n) @ frame(f0, n0).T
        s.D[f'foot_{S}'] = np.array(foot, float); s.D[f'ball_{S}'] = np.array(foot if toe is None else toe, float); s.update(); s.reach = D / (a + b); return s
    def mats(s):
        """4x4 skinning matrices in rig.bones order"""
        s.update(); M = np.zeros((len(s.rig.bones), 4, 4)); M[:, 3, 3] = 1
        for i, b in enumerate(s.rig.bones):
            D = s.D2(b); M[i, :3, :3] = D; M[i, :3, 3] = s.p[b] - D @ s.rig.rest[b]
        return M

_WRAP = {}
def thumb_wrap(s, S):
    """rotations of the thumb (in the hand) that lay its tip over the closed index and middle finger"""
    if S in _WRAP: return _WRAP[S]
    from scipy.optimize import minimize
    from scipy.spatial.transform import Rotation as Ro
    s.update(); r0 = s.rig.rest; H = s.D[f'hand_{S}']; h = s.rig.h[S]; loc = lambda q: H.T @ (q - s.p[f'hand_{S}'])
    a, b = loc(s.p[f'index_03_{S}']), loc(s.p[f'middle_03_{S}']); i2, m2 = loc(s.p[f'index_02_{S}']), loc(s.p[f'middle_02_{S}'])
    target = (i2 + a) / 2 * .55 + (m2 + b) / 2 * .45 + h['n'] * .0155 - h['f'] * .002; j = [r0[f'thumb_0{k}_{S}'] - r0[f'hand_{S}'] for k in (1, 2, 3)]; tip = s.rig.tail[f'thumb_03_{S}'] - r0[f'hand_{S}']
    def fk(x):
        R1 = Ro.from_rotvec(x[:3]).as_matrix(); ax = unit(np.cross(unit(j[1] - j[0]), h['n'])) ; R2 = R1 @ rot(ax, x[3]); R3 = R2 @ rot(ax, x[4]); p1 = j[0]; p2 = p1 + R1 @ (j[1] - j[0]); p3 = p2 + R2 @ (j[2] - j[1]); return R1, R2, R3, p2, p3, p3 + R3 @ (tip - j[2])
    c = (a + b + i2 + m2) / 4
    def cost(x):
        R1, R2, R3, p2, p3, t = fk(x); e = np.sum((t - target) ** 2) * 2e4 + .25 * np.sum(x[:3] ** 2) + .15 * ((x[3] - 25) / 30) ** 2 + .15 * ((x[4] - 30) / 30) ** 2
        for q, r in ((p3, .0235), ((p2 + p3) / 2, .0235), (p2, .024)): e += 3e3 * max(0, r - np.linalg.norm(np.cross(q - c, h['w']))) ** 2
        return e
    best = min((minimize(cost, np.r_[np.random.default_rng(k).normal(0, .4, 3), 20, 30], method='Nelder-Mead', options=dict(maxiter=4000, maxfev=4000)) for k in range(4)), key=lambda q: q.fun); R1, R2, R3, *_ = fk(best.x)
    _WRAP[S] = {f'thumb_01_{S}': R1, f'thumb_02_{S}': R2, f'thumb_03_{S}': R3}; return _WRAP[S]

def skin(M, W, V):
    B = np.einsum('vb,bij->vij', W, M); return np.einsum('vij,vj->vi', B[:, :3, :3], V) + B[:, :3, 3]
def unskin(M, W, V):
    B = np.einsum('vb,bij->vij', W, M); return np.linalg.solve(B[:, :3, :3], (V - B[:, :3, 3])[:, :, None])[:, :, 0]
def skin_n(M, W, N):
    B = np.einsum('vb,bij->vij', W, M)[:, :3, :3]; return unit(np.einsum('vij,vj->vi', np.linalg.inv(B).transpose(0, 2, 1), N))

def add_twist(body):
    """split the forearm so that the roll of the hand does not wring the wrist"""
    B = body['bones']; W = body['W']
    for S in 'lr':
        nm = f'lowerarm_twist_{S}'
        if nm in B: continue
        j = B.index(f'lowerarm_{S}'); a, b = body['head'][f'lowerarm_{S}'], body['head'][f'hand_{S}']; ax = unit(b - a); L = np.linalg.norm(b - a)
        t = np.clip((body['V'] - a) @ ax / L, 0, 1); k = smoothstep(.15, .95, t) * W[:, j]
        W[:, j] -= k; W = np.hstack([W, k[:, None]]); B.append(nm); body['parent'][nm] = f'lowerarm_{S}'; body['head'][nm] = a + ax * L * .5; body['tail'][nm] = b
    body['W'] = W / np.maximum(W.sum(1, keepdims=True), 1e-9); return body

def load():
    return pickle.load(open(os.path.join(WORK, 'body.pkl'), 'rb'))

# ---- the poses of the still pictures ---------------------------------------------------------------------------
FL = .032                                       # the sole lifts him this much
def garment(rig):
    """arms out in the frontal plane: the pose in which the clothes are cut"""
    p = Pose(rig)
    for S, sg in (('l', 1), ('r', -1)):
        sh = p.p[f'upperarm_{S}']; d = np.array([.0, sg * np.cos(np.radians(24)), -np.sin(np.radians(24))]); L = rig.len[S]
        p.arm(S, sh + d * (L['ua'] + L['la']) * .992, (-1, 0, -.15), d, (0.9, 0, -.45), curl=25, thumb=(5, 5, 5))
        h = rig.rest[f'thigh_{S}']; p.leg(S, h + np.array([.01, sg * .095, -.815]), (1, sg * .05, 0), rot('z', sg * 4))
    return p

def relaxed(rig):
    p = Pose(rig, rig.rest['pelvis'] + np.array([0, -.012, FL - .005]), rot('z', 2) @ rot('x', -1.2))
    p.spine(rot('y', 1) @ rot('z', 1), rot('x', .8), rot('y', 2) @ rot('z', -2), rot('y', 3), rot('y', 1) @ rot('z', 3))
    for S, sg in (('l', 1), ('r', -1)):
        p.clav(S, up=-7, fwd=2); sh = p.p[f'upperarm_{S}']; L = rig.len[S]
        d = unit(np.array([.13 if S == 'r' else .07, sg * .235, -1])); w = sh + d * (L['ua'] + L['la']) * (.972 if S == 'r' else .98)
        p.arm(S, w, (-1, sg * .55, 0), (.16, -sg * .02, -1), (-.12, -sg * 1, 0), curl=[(4, 9, 7), (7, 12, 9), (10, 15, 10), (13, 18, 12)], thumb=(3, 2, 6))
    p.leg('l', (-.03, .135, rig.rest['foot_l'][2] + FL), (1, .18, 0), rot('z', 9)); p.leg('r', (.03, -.125, rig.rest['foot_l'][2] + FL), (1, -.25, 0), rot('z', -14))
    return p

def on_ball(rig, S, ball, yaw, pitch, toe=4):
    """ankle position and rotations for a foot that stands on its ball: `ball` = (x, y) on the ground"""
    r = rig.rest; R = rot('z', yaw) @ rot('y', pitch); Rt = rot('z', yaw) @ rot('y', toe); b = np.array([ball[0], ball[1], r[f'ball_{S}'][2] + FL + .002 * (toe > 0)]); return b - R @ (r[f'ball_{S}'] - r[f'foot_{S}']), R, Rt

FIST = [(64, 94, 50)] * 4; GRIP = 'wrap'
def pull(rig):
    """the strongest moment: back leg (left) has just pushed through, everything in one line from heel to head"""
    lean = 38
    p = Pose(rig, (0, 0, .748), rot('y', lean + 3) @ rot('z', -6) @ rot('x', 3))
    p.spine(rot('y', lean + 3) @ rot('z', -2), rot('y', lean + 5) @ rot('z', 2), rot('y', lean + 8) @ rot('z', 8) @ rot('x', 4), rot('y', lean + 3) @ rot('z', 3), rot('y', 25) @ rot('z', -2))
    p.clav('r', up=5, fwd=14); p.clav('l', up=-3, fwd=20)
    p.leg('r', (.262, -.108, rig.rest['foot_r'][2] + FL), (1, -.10, .15), rot('z', -5))
    an, R, Rt = on_ball(rig, 'l', (-.600, .118), 5, 50); p.leg('l', an, (1, .06, .2), R, Rt)
    C = p.D2('spine_03'); o = p.p['neck_01']
    # right fist on the rope below the collar bone; left fist lower, well in front, so that light shows between arm and chest
    p.arm('r', o + C @ np.array([.205, -.120, -.205]), (-.35, -.62, -1), C @ np.array([.22, .80, .48]), C @ np.array([-.95, .20, .12]), curl=FIST, thumb=GRIP)
    p.arm('l', o + C @ np.array([.330, .060, -.350]), (-.45, .70, -.8), C @ np.array([.45, -.85, .22]), C @ np.array([-.85, -.45, .05]), curl=FIST, thumb=GRIP)
    return p
POSES = dict(garment=garment, relaxed=relaxed, pull=pull)
