"""Everything on the head, modelled in the rest pose: patka, joora, cord, nape knot, beard, brows, eyes, glasses."""
import numpy as np
from scipy.spatial import ConvexHull, cKDTree
from scipy.interpolate import PchipInterpolator, CubicSpline
from common import *
import body as bodymod

# ---- small tools --------------------------------------------------------------------------------------------------
def grid_faces(nu, nv, wrap=True):
    """quads of a grid indexed [iu * nv + iv]; u may wrap"""
    F = []; U = nu if wrap else nu - 1
    for i in range(U):
        k = (i + 1) % nu
        for j in range(nv - 1): F.append((i * nv + j, k * nv + j, k * nv + j + 1, i * nv + j + 1))
    return np.array(F)

def tube(path, rad, n=10, up=(0, 0, 1), closed=False, caps=True, flat=None, twist=None):
    """sweep an ellipse along a path; rad: number, array or (n,2) for the two half axes"""
    P = np.asarray(path, float); m = len(P); T = np.gradient(P, axis=0) if not closed else np.roll(P, -1, 0) - np.roll(P, 1, 0); T = unit(T)
    R = np.broadcast_to(np.asarray(rad, float).reshape(-1, 1) if np.ndim(rad) == 1 else np.asarray(rad, float), (m, 2)) if np.ndim(rad) else np.full((m, 2), rad)
    N = np.zeros_like(P); u = np.asarray(up, float)
    for i in range(m):
        v = u - T[i] * (u @ T[i]); N[i] = unit(v if np.linalg.norm(v) > 1e-4 else np.array([1., 0, 0]))
    B = np.cross(T, N); a = np.linspace(0, 2 * np.pi, n, endpoint=False); V = []
    for i in range(m):
        t = a + (twist[i] if twist is not None else 0); V.append(P[i] + R[i, 0] * np.cos(t)[:, None] * N[i] + R[i, 1] * np.sin(t)[:, None] * B[i])
    V = np.vstack(V); F = []
    for i in range(m if closed else m - 1):
        k = (i + 1) % m
        for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, k * n + (j + 1) % n, k * n + j))
    F = [f for f in F]
    if caps and not closed:
        V = np.vstack([V, P[0], P[-1]]); a0, a1 = m * n, m * n + 1
        for j in range(n): F.append((a0, (j + 1) % n, j, -1)); F.append((a1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n, -1))
    F = np.array([tuple(f) if len(f) == 4 else tuple(f) + (-1,) for f in F]); return V, F

def orient(V, F):
    """make a closed shell face outwards"""
    T = tri(F); vol = np.einsum('ij,ij->i', V[T[:, 0]], np.cross(V[T[:, 1]], V[T[:, 2]])).sum()
    return F if vol > 0 else np.array([[i for i in f if i >= 0][::-1] + [-1] * sum(i < 0 for i in f) for f in F])

def noise1(n, seed, smooth_=3, wrap=True):
    r = np.random.default_rng(seed).standard_normal(n); k = np.exp(-np.linspace(-2, 2, 2 * smooth_ + 1) ** 2); k /= k.sum()
    r = np.convolve(np.r_[r[-smooth_ * 2:], r, r[:smooth_ * 2]], k, 'same')[smooth_ * 2:-smooth_ * 2]; return r / r.std()

class Noise3:
    """smooth value noise"""
    def __init__(s, seed, n=32): s.g = np.random.default_rng(seed).uniform(-1, 1, (n, n, n)); s.n = n
    def __call__(s, p):
        p = np.asarray(p, float); i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); o = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1):
                    w = (f[:, 0] if a else 1 - f[:, 0]) * (f[:, 1] if b else 1 - f[:, 1]) * (f[:, 2] if c else 1 - f[:, 2])
                    o = o + w * s.g[(i[:, 0] + a) % s.n, (i[:, 1] + b) % s.n, (i[:, 2] + c) % s.n]
        return o

# ---- the head itself ----------------------------------------------------------------------------------------------
def ears():
    out = set()
    for S in 'lr':
        i, d = bodymod.load_target(f'ears/{S}-ear-trans-forward'); m = np.linalg.norm(d, axis=1); out |= set(i[(m > .55 * m.max()) & (i < 13380)])
    return np.array(sorted(out))

class Head:
    def __init__(s, b):
        V = b['V'][:13380]; s.V = V; s.ear = ears(); s.z0 = V[:, 2].max()
        # landmarks on this very head, so that everything follows when the proportions change
        ex = V[s.ear]; ex = ex[np.abs(ex[:, 1]) > .92 * np.abs(ex[:, 1]).max()]; s.ear_top = ex[:, 2].max(); s.ear_x = ex[:, 0].mean(); s.ear_lo = ex[:, 2].min()
        m = np.abs(V[:, 1]) < .004; z = V[:, 2]
        s.nose = V[np.argmax(V[:, 0] * (z > 1.3))]
        s.eye = b['V'][14598:14670].mean(0); s.eye_r = np.ptp(b['V'][14598:14670][:, 1]) / 2
        s.brow = s.eye[2] + .021
        s.K = s.z0 - s.ear_top                               # size reference
        sk = np.ones(len(V), bool); sk[s.ear] = False; sk &= (z > s.ear_lo - .008 - .016 * (V[:, 0] < s.ear_x - .03)) & (b['W'][:13380, b['bones'].index('head')] > .5)
        s.skull = V[sk & (V[:, 0] < s.eye[0] + .03)]
        s.fwd = V[sk]

def ray_hull(eq, c, D):
    """distance from c along unit directions D to a convex hull given by its plane equations"""
    nd = D @ eq[:, :3].T; h = -(eq[:, :3] @ c + eq[:, 3]); t = np.where(nd > 1e-6, h[None] / np.maximum(nd, 1e-6), 9.); return t.min(1)

def patka(H, nu=360, nv=120):
    """returns dict of shells: cloth, ring, knob, knot"""
    et, x0 = H.ear_top, H.ear_x; zt = H.z0
    hair, side = .0125, .0080                                  # the hair under the cloth gives it volume
    c = np.array([x0 + .002, 0, et + .035])
    S = H.skull.copy(); d = unit(S - c); lift = side + (hair - side) * smoothstep(.2, .95, d[:, 2]); lift *= 1 - .35 * smoothstep(.75, .98, d[:, 0]) * (d[:, 2] < .5)
    S = S + d * lift[:, None]
    # ring under the joora: a little forward of the crown, tipped forward slightly
    Rr = .0474; rc = np.array([x0 + .008, 0, zt + hair + .0030]); tip = rot('y', 5)
    a = np.linspace(0, 2 * np.pi, 72, endpoint=False); ring = rc + (np.c_[np.cos(a) * Rr, np.sin(a) * Rr, 0 * a]) @ tip.T
    hull = ConvexHull(np.vstack([S, ring])); eq = hull.equations
    # edge of the cloth, height over the azimuth (0 = forehead, 90 = ear, 180 = nape)
    az = np.array([0, 18, 36, 54, 70, 82, 92, 101, 109, 120, 140, 160, 180.]); br = H.brow
    ze = np.array([br + .0265, br + .0250, br + .0185, br + .0060, et + .0085, et + .0045, et + .0035, et + .0005, et - .011, et - .028, et - .043, et - .049, et - .050])
    f = PchipInterpolator(az, ze)
    ph = np.linspace(-np.pi, np.pi, nu, endpoint=False); zb = f(np.abs(np.degrees(ph)))
    # boundary points on the lifted skull at that azimuth and height
    bd = np.c_[np.cos(ph), np.sin(ph), 0 * ph]; E = np.zeros((nu, 3))
    Dl = np.zeros(nu)
    for i in range(nu):
        cc = np.array([c[0], 0, zb[i]]); Dl[i] = ray_hull(eq, cc, bd[i:i + 1])[0]; E[i] = cc + bd[i] * Dl[i]
    for _ in range(3): E = (np.roll(E, 1, 0) + 2 * E + np.roll(E, -1, 0)) / 4
    Rg = rc + np.c_[np.cos(ph) * Rr * .93, np.sin(ph) * Rr * .93, 0 * ph] @ tip.T
    d0, d1 = unit(Rg - c), unit(E - c); t = np.linspace(0, 1, nv) ** 1.0
    om = np.arccos(np.clip((d0 * d1).sum(1), -1, 1)); G = np.zeros((nu, nv, 3))
    for j, tt in enumerate(t):
        d = (np.sin((1 - tt) * om)[:, None] * d0 + np.sin(tt * om)[:, None] * d1) / np.sin(om)[:, None]; G[:, j] = c + d * ray_hull(eq, c, d)[:, None]
    G[:, 0] = Rg; B = G.copy()
    for _ in range(60):                                        # cloth rounds the facets off
        Q = (np.roll(G, 1, 0) + np.roll(G, -1, 0) + 0 * G) / 2; Q[:, 1:-1] = .5 * Q[:, 1:-1] + .25 * (G[:, 2:] + G[:, :-2]); G[:, 1:-1] = .5 * G[:, 1:-1] + .5 * Q[:, 1:-1]
    # a light draw-in just outside the ring, where the cord pulls the cloth together
    N = np.cross(np.roll(G, -1, 0) - np.roll(G, 1, 0), np.gradient(G, axis=1)); N = unit(N); N *= np.sign(np.einsum('ijk,ijk->ij', N, G - c))[..., None]
    L = np.linalg.norm(np.diff(G, axis=1), axis=2).sum(1)        # length of each line of tension
    disp = np.zeros((nu, nv)); rng = np.random.default_rng(11); deg = np.degrees(ph)
    def wr(a): return (a + 180) % 360 - 180
    rad = np.hypot(G[..., 0] - rc[0], G[..., 1])
    # gathers that start under the cord and die out on the way down
    k = 0
    while k < 360:
        w = rng.uniform(5.5, 11); a0 = k - 180 + w * .5; am = abs(wr(a0)); front = am < 50
        end = rng.uniform(.26, .5) if front else rng.uniform(.45, 1.0); amp = rng.uniform(.5, 1.0) * (.00085 if front else .00120)
        bend = rng.uniform(-7, 7); ctr = a0 + bend * t; u = wr(deg[:, None] - ctr[None]) / (w * .5)
        prof = np.exp(-np.abs(u) ** 1.35 * 2.0); wid = smoothstep(0, .06, t) * (1 - smoothstep(end * .45, end, t))
        disp += amp * prof * wid[None]; k += w
    # long pleats swept by the wrapping: from behind the ear and the nape up towards the front of the joora
    for sg in (1, -1):
        for a_lo, a_hi, am in ((98, 42, .0016), (116, 66, .0019), (131, 92, .0018), (147, 118, .0017), (164, 146, .0014)):
            a_lo += rng.uniform(-3, 3); a_hi += rng.uniform(-4, 4); ctr = sg * (a_hi + (a_lo - a_hi) * t ** .8); u = sg * wr(deg[:, None] - ctr[None]) * np.radians(1) * np.maximum(rad, .03)
            # one layer lying over the next: a soft step
            disp += am * (smoothstep(-.0022, .0012, u) * (1 - smoothstep(.002, .024, u))) * (smoothstep(.0, .10, t) * (1 - .55 * smoothstep(.75, 1.0, t)))[None]
    # folded front band: a faint second edge above the hem
    fr = smoothstep(95, 55, np.abs(deg)); s_up = (1 - t)[None] * L[:, None]
    disp += fr[:, None] * .0006 * (1 - smoothstep(.0185, .0215, s_up)); disp += .0006 * (1 - smoothstep(.0, .004, s_up)) * smoothstep(0, .0015, s_up)
    G = G + N * disp[..., None]
    # rolled hem: round the edge and go back in to the skin
    e, n_, dn = G[:, -1], N[:, -1], unit(G[:, -1] - G[:, -2]); hem = []
    for an in (30, 65, 100, 140): hem.append(e + dn * .0019 * np.sin(np.radians(an)) * 1.0 - n_ * .0019 * (1 - np.cos(np.radians(an))))
    hem.append(e - n_ * .0085 + dn * .0006); hem.append(e - n_ * .012 - dn * .004)
    G = np.concatenate([G, np.stack(hem, 1)], 1); nv2 = G.shape[1]
    F = grid_faces(nu, nv2)[:, ::-1]; cloth = dict(V=G.reshape(-1, 3), F=F, nu=nu, nv=nv2, G=G)
    if np.einsum('ij,ij->i', vnormals(cloth['V'], tri(F)), cloth['V'] - c).mean() < 0: cloth['F'] = F[:, ::-1]
    # ---- joora: a compact knob wrapped in the same cloth
    mu, mv = 160, 64; th = np.linspace(0, 2 * np.pi, mu, endpoint=False); s = np.linspace(0, 1, mv)
    Rk, hk = .0464, .0665                                       # a fifth larger than life, so that the outline says joora from far away
    ang = s * np.pi * .5 * 2; 
    prof = np.array([[.0, .88], [.10, .94], [.24, .985], [.40, 1.0], [.54, .985], [.67, .93], [.79, .82], [.885, .66], [.953, .45], [.99, .21], [1.0, 0.]])
    from scipy.interpolate import splprep, splev
    tck, _ = splprep([prof[:, 0], prof[:, 1]], s=0, k=3); zz, rr = splev(s, tck); rr = np.maximum(rr, 0); rr[-1] = 0
    K = np.zeros((mu, mv, 3)); thd = np.degrees(th); dk = np.zeros((mu, mv)); rng = np.random.default_rng(4); k = 0
    while k < 360:                                             # gathers coming out of the cord
        w = rng.uniform(13, 24); u = wr(thd[:, None] - (k + w / 2) - rng.uniform(-10, 10) * s[None]) / (w / 2); e = rng.uniform(.30, .62)
        dk += rng.uniform(.5, 1) * .0013 * np.exp(-np.abs(u) ** 1.4 * 2) * (1 - smoothstep(e * .4, e, s))[None]; k += w
    for a0, tw, am, s0 in ((20, 150, .0020, .12), (150, 130, .0018, .30), (265, 160, .0019, .2)):   # the wrap itself, running diagonally over the knob
        zc = s0 + (np.radians((thd - a0) % 360) / (2 * np.pi)) * .85; u = (s[None] - zc[:, None]) * .09
        dk += am * smoothstep(-.0015, .0010, u) * (1 - smoothstep(.0015, .016, u)) * smoothstep(0, 25, (thd - a0) % 360)[:, None] * (1 - smoothstep(250, 330, (thd - a0) % 360))[:, None] * smoothstep(.92, .6, s)[None]
    for j in range(mv):
        r = Rk * rr[j] + dk[:, j] * min(1, rr[j] * 1.6); K[:, j] = np.c_[r * np.cos(th) * .97, r * np.sin(th) * 1.02, np.full(mu, hk * zz[j])]
    K[..., 2] += .0016 * np.cos(th - 2.2)[:, None] * s[None]; K[..., 0] += .002 * s[None]; K[..., 1] += .0022 * s[None] ** 2
    kc = rc + tip @ np.array([0, 0, -.003]); K = K @ (rot('x', -3) @ tip).T + kc
    knob = dict(V=K.reshape(-1, 3), F=grid_faces(mu, mv), nu=mu, nv=mv, G=K); knob['F'] = knob['F'] if np.einsum('ij,ij->i', vnormals(knob['V'], tri(knob['F'])), knob['V'] - K.mean((0, 1))).mean() > 0 else knob['F'][:, ::-1]
    # ---- the cord: two strands of the same cloth twisted round the base
    nr, ns = 220, 20; th = np.linspace(0, 2 * np.pi, nr, endpoint=False); ps = np.linspace(0, 2 * np.pi, ns, endpoint=False); W = []
    nz = noise1(nr, 5, 9); n2 = noise1(nr, 8, 12)
    for i in range(nr):
        R0 = Rr + .0034 + .0005 * n2[i]; ctr = np.array([np.cos(th[i]) * R0, np.sin(th[i]) * R0, .0005 + .0007 * nz[i]]); er = np.array([np.cos(th[i]), np.sin(th[i]), 0]); ez = np.array([0, 0, 1.])
        tw = ps - 5 * th[i]; rr_ = .0080 * (1 + .05 * nz[i]) * (.80 + .20 * np.abs(np.cos(tw)) ** .7) * (1 + .035 * np.sin(5 * tw + 2 * nz[i]))
        W.append(ctr + (np.cos(ps) * rr_ * .92)[:, None] * er + (np.sin(ps) * rr_)[:, None] * ez)
    W = np.array(W) @ tip.T + rc; cord = dict(V=W.reshape(-1, 3), G=W, nu=nr, nv=ns)
    F = []
    for i in range(nr):
        for j in range(ns): F.append((i * ns + j, ((i + 1) % nr) * ns + j, ((i + 1) % nr) * ns + (j + 1) % ns, i * ns + (j + 1) % ns))
    cord['F'] = orient(cord['V'], np.array(F))
    # ---- tied at the nape: a band from behind each ear into a small flat knot
    parts = dict(cloth=cloth, knob=knob, cord=cord); bands = []
    Eh = E; nE = N[:, nv - 1]
    for sg in (1, -1):
        sel = [i for i in range(nu) if 112 <= sg * deg[i] <= 180]; sel = sorted(sel, key=lambda i: sg * deg[i]); q = np.array(sel)
        u = np.linspace(0, 1, len(q)); P = Eh[q] + nE[q] * (.0012 + .0022 * smoothstep(0, .3, u))[:, None] + np.array([0, 0, 1.]) * (.0035 + .0045 * u)[:, None]
        rad2 = np.c_[.0016 + .0052 * smoothstep(0, .35, u) * (1 - .25 * smoothstep(.75, 1, u)), .0010 + .0022 * smoothstep(0, .3, u)]
        V, F = tube(curve3(P, 40), np.c_[np.interp(np.linspace(0, 1, 40), u, rad2[:, 0]), np.interp(np.linspace(0, 1, 40), u, rad2[:, 1])], 14, up=(0, 0, 1))
        bands.append((V, orient(V, F)))
    i0 = int(np.argmin(np.abs(np.abs(deg) - 180))); kp = Eh[i0] + nE[i0] * .0058 + np.array([0, 0, .0078]); ex = -nE[i0]; ex = unit(nE[i0])
    def blob(c0, ax, r, e=2.3, n=20, sd=0):
        """a soft pillow"""
        a = np.linspace(0, 2 * np.pi, n, endpoint=False); b = np.linspace(-np.pi / 2, np.pi / 2, n // 2 + 1); V = []
        sp = lambda x: np.sign(x) * np.abs(x) ** (2 / e)
        for bb in b:
            for aa in a: V.append([sp(np.cos(bb)) * sp(np.cos(aa)), sp(np.cos(bb)) * sp(np.sin(aa)), sp(np.sin(bb))])
        V = np.array(V) * r; F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(b) - 1) for j in range(n)]
        V = V @ np.array(ax) + c0; return V, orient(V, np.array(F))
    zv = np.array([0, 0, 1.]); uy = unit(np.cross(zv, ex)); uz = np.cross(ex, uy); A = np.array([ex, uy, uz])
    knot = [blob(kp, rot('x', 12) @ A, np.array([.0068, .0098, .0108]))]
    for sg, an, ln in ((1, 24, .034), (-1, 17, .028)):           # two short ends
        q = np.linspace(0, 1, 9); dr = unit(-uz * np.cos(np.radians(an)) + sg * uy * np.sin(np.radians(an)))
        P = kp + ex * (.001 + .004 * np.sin(q * 2.4))[:, None] + dr * (q * ln)[:, None] - ex * (.0065 * q ** 1.5)[:, None]
        V, F = tube(P, np.c_[.0030 + .0035 * np.sin(np.clip(q * 1.35, 0, 1.25)), .0016 + 0 * q], 10, up=uy); knot.append((V, orient(V, F)))
    V, F = merge(bands + knot); parts['knot'] = dict(V=V, F=F); parts['edge'] = E; parts['c'] = c; parts['rc'] = rc
    return parts

def curve3(P, n):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; s = np.linspace(0, d[-1], n); return np.stack([np.interp(s, d, P[:, k]) for k in range(3)], 1)

def merge(L):
    V, F, n = [], [], 0
    for v, f in L:
        f = np.array([list(x) + [-1] * (4 - len(x)) for x in f]); V.append(v); F.append(np.where(f >= 0, f + n, -1)); n += len(v)
    return np.vstack(V), np.vstack(F)

# ---- beard and brows ------------------------------------------------------------------------------------------------
def subdivide(V, T, n=1):
    """Loop-like: midpoint subdivision followed by smoothing"""
    for _ in range(n):
        e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, inv = np.unique(e, axis=0, return_inverse=True); inv = inv.ravel(); m = len(T); M = (V[u[:, 0]] + V[u[:, 1]]) / 2; o = len(V)
        a, b, c = o + inv[:m], o + inv[m:2 * m], o + inv[2 * m:]; V = np.vstack([V, M]); T = np.vstack([np.c_[T[:, 0], a, c], np.c_[T[:, 1], b, a], np.c_[T[:, 2], c, b], np.c_[a, b, c]])
    return V, T

def skin_head(H, b, n=1):
    F = tri(b['F'][b['G'] == 'body']); V = H.V; z = V[:, 2]
    keep = (z > 1.30) & (b['W'][:13380, [b['bones'].index(x) for x in ('head', 'neck_01')]].sum(1) > .02)
    F = F[keep[F].all(1)]; u, inv = np.unique(F, return_inverse=True); V, F = V[u], inv.reshape(-1, 3)
    return V, F, u

def beard(H, b):
    V, F, u = skin_head(H, b); ear = np.isin(u, H.ear) & (V[:, 0] < H.ear_x + .019) & (np.abs(V[:, 1]) > .0815)
    F = F[~ear[F].any(1)]; c_ = V[F].mean(1); F = F[(c_[:, 0] > H.ear_x + .004) & (c_[:, 2] < H.ear_top + .02)]; q_, inv = np.unique(F, return_inverse=True); V, F = V[q_], inv.reshape(-1, 3)
    V, F = subdivide(V, F, 3); V = smooth(V, F, 6, .5); N = vnormals(V, F)
    x, y, z = V.T; ay = np.abs(y); nz = H.nose[2]; et = H.ear_top; ex = H.ear_x
    mouth = nz - .0325; front = H.nose[0]
    # cheek line over the arc round the face
    a = np.degrees(np.arctan2(ay, x - (ex + .030)))
    cl = PchipInterpolator([0, 9, 17, 25, 34, 46, 58, 68, 76, 81, 86, 180], np.array([-.0125, -.0125, -.0140, -.0205, -.0290, -.0305, -.0250, -.0145, .002, .030, .07, .08]) + nz)
    f1 = (cl(a) - z) * .85
    p0 = np.array([ex + .047, nz - .090]); p1 = np.array([ex + .0205, et - .046]); d = unit(p1 - p0); nn = np.array([d[1], -d[0]]); f2 = (x - p0[0]) * nn[0] + (z - p0[1]) * nn[1]
    f2b = np.minimum(x - (ex + .0215), et + .012 - z)                     # in front of the ear, up under the cloth
    f2 = np.where(z > et - .046, f2b, np.minimum(f2, 1.))
    mo = np.hypot(ay / .0196, (z - (mouth - .0062 + .0040 * (ay / .0196) ** 2)) / .0032) - 1; f3 = mo * .0032                                  # the lips stay free
    f = np.minimum(np.minimum(f1, f2), np.where(x > front - .045, f3, 1.))
    # volume: thin sideburns, full jaw, fullest at the chin
    jaw = smoothstep(nz - .020, nz - .062, z); ch = smoothstep(70, 15, a) * smoothstep(nz - .045, nz - .070, z)
    T = .0028 + .0038 * smoothstep(nz + .012, nz - .035, z) + .0030 * jaw + .0050 * ch 
    mus = smoothstep(mouth - .002, mouth + .006, z) * smoothstep(38, 26, a); T = np.where(mus > 0, T * (1 - mus) + .0050 * mus, T)
    T *= 1 - .35 * smoothstep(.02, -.02, x - (ex + .052)) * smoothstep(nz - .050, nz - .085, z)                     # thinner towards the throat
    edge = .0105; e = np.clip(f / edge, 0, 1); h = T * np.sqrt(np.clip(1 - (1 - e) ** 2, 0, 1)) - .0032 * (1 - smoothstep(-.0012, .0016, f))
    dn = smoothstep(nz - .050, nz - .085, z) * smoothstep(75, 30, a); D = unit(N + np.c_[.18 * dn, 0 * dn, -.35 * dn])
    X = smooth(V + D * h[:, None], F, 160, .5, mask=smoothstep(.003, .012, f)); N = vnormals(X, F)                  # one clean sculpted volume
    # carved locks: run down and slightly forward; the moustache runs outwards
    n1, n2 = Noise3(1), Noise3(2); arc = np.radians(a) * .075 * np.sign(y); wob = n1(V / .016) * .0035 + n2(V / .05) * .008
    flow = arc + (z - nz) * .25 * np.sign(y) + wob; fm = z * 1.0 - ay * -.55 + wob * .5
    c1 = np.where(mus > .3, fm, flow); lock = np.abs(np.sin(c1 / .0052 * np.pi * .5)) ** .8; fine = np.abs(np.sin(c1 / .0021 * np.pi * .5 + n1(V / .01) * 1.5))
    h = (lock - .6) * .00120 * e + (fine - .6) * .00030 * e
    S = X; X = X + N * h[:, None]; keep = (f > -.0055)[F].all(1); F = F[keep]
    from scipy.sparse.csgraph import connected_components
    nc, cc = connected_components(adjacency(len(X), F)); F = F[cc[F[:, 0]] == np.bincount(cc[F[:, 0]]).argmax()]; u2, inv = np.unique(F, return_inverse=True)
    return dict(V=X[u2], F=inv.reshape(-1, 3), f=f[u2], soft=S[u2])

def lip(H, b):
    """the lower lip of a closed, calm mouth: all that the moustache leaves to be seen"""
    V, F, u = skin_head(H, b); m = H.nose[2] - .0325; nu, nv = 41, 15; s = np.linspace(-1, 1, nu); q = np.linspace(0, 1, nv); G = np.zeros((nu, nv, 3)); k = V[:, 0] > H.nose[0] - .05; tr = cKDTree(V[k][:, 1:]); X = V[k]
    for i, a in enumerate(s):
        y = .0222 * a; zc = m - .0058 + .0042 * a * a; hh = .0046 * np.sqrt(max(0, 1 - a * a * .96)); z = zc + hh * (1 - 2 * q); d, j = tr.query(np.c_[np.full(nv, y), z], 6); w = 1 / (d + .002); w /= w.sum(1, keepdims=True); G[i] = np.c_[(X[j, 0] * w).sum(1), np.full(nv, y), z]
    G[..., 0] = smooth(G.reshape(-1, 3), tri(grid_faces(nu, nv, False)), 14, .5)[:, 0].reshape(nu, nv); G[..., 0] += .0012 + .0030 * np.sqrt(np.clip(1 - s[:, None] ** 2, 0, 1)) * np.sin(np.pi * np.clip(q * .94 + .03, 0, 1))[None] ** .7
    F = grid_faces(nu, nv, False); N = vnormals(G.reshape(-1, 3), tri(F)); F = F if N[:, 0].mean() > 0 else F[:, ::-1]; return dict(V=G.reshape(-1, 3), F=F)

def brows(H, b):
    V, F, u = skin_head(H, b); V, F = subdivide(V, F, 2); N = vnormals(V, F); tr = cKDTree(V); out = []
    for sg in (1, -1):
        t = np.linspace(0, 1, 26); y = sg * (.0170 + .0440 * t); z = H.brow + .0026 + .0034 * np.sin(np.pi * np.clip(t * .92 + .06, 0, 1)) - .0042 * smoothstep(.45, 1, t); P = []
        for yy, zz in zip(y, z):
            k = np.where((np.abs(V[:, 1] - yy) < .004) & (np.abs(V[:, 2] - zz) < .004) & (V[:, 0] > H.eye[0] - .04))[0]; w = np.exp(-(((V[k, 1:] - [yy, zz]) / .0018) ** 2).sum(1)); P.append([np.sum(V[k, 0] * w) / w.sum() + .0012, yy, zz])
        P = np.array(P); P[1:-1] = (P[:-2] + P[1:-1] * 2 + P[2:]) / 4
        r = np.c_[.0034 * (smoothstep(-.20, .22, t) * (1 - .62 * smoothstep(.50, 1, t))) + .0003, .0019 * smoothstep(-.1, .2, t) * (1 - .5 * smoothstep(.5, 1, t)) + .0002]
        r[:, 0] *= 1 + .03 * np.sin(np.arange(26) * 2.1); P[:, 0] -= .0006; v, f = tube(P, r, 12); out.append((v, orient(v, f)))
    return dict(zip(('V', 'F'), merge(out)))

def eyes(H, b):
    """eyeballs of the base with a dark iris set a little into the lid"""
    out = []; E = b['F'][(b['G'] == 'helper-l-eye') | (b['G'] == 'helper-r-eye')]; V = b['V']
    for lo, hi, sg in ((14598, 14669, 1), (14670, 14741, -1)):
        P = V[lo:hi + 1]; c = P.mean(0); r = np.ptp(P[:, 1]) / 2; n, m = 28, 18
        th = np.linspace(0, 2 * np.pi, n, endpoint=False); ph = np.r_[0, np.linspace(.10, 1.75, m)]; ax = unit(np.array([1, sg * .03, -.03])); A = np.array([ax, unit(np.cross([0, 0, 1], ax)), np.cross(ax, unit(np.cross([0, 0, 1], ax)))])
        W = [[np.cos(p), np.sin(p) * np.cos(t), np.sin(p) * np.sin(t)] for p in ph for t in th]; W = np.array(W) * r @ A + c
        F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(ph) - 1) for j in range(n)]
        col = np.repeat(ph, n); out.append((W, orient(W, np.array(F)), col, c, r))
    V2, F2 = merge([(o[0], o[1]) for o in out]); return dict(V=V2, F=F2, ang=np.hstack([o[2] for o in out]), c=[o[3] for o in out], r=out[0][4])

# ---- glasses ------------------------------------------------------------------------------------------------------------
def glasses(H):
    ez = H.eye[2] + .0005; ey = H.eye[1]; fx = H.eye[0] + .0285; rims, top, metal = [], [], []
    hw, hh, cr = .0288, .0172, .0052
    def warp(y, z): return np.c_[fx - .9 * np.abs(y) ** 2 * 2.4 + .0 * z - (z - ez) * -.10, y, z]
    for sg in (1, -1):
        cy = sg * (ey + .0012)
        # rounded rectangle, slightly lower towards the outside
        def pt(a):
            e = 5.; c_, s_ = np.cos(a), np.sin(a); k = (np.abs(c_) ** e + np.abs(s_) ** e) ** (-1 / e); return cy + hw * k * c_ * (1 + .03 * s_), ez + hh * k * s_ - .0006 * sg * c_ * 0
        a = np.linspace(np.radians(-24), np.radians(204), 46); y, z = pt(a); P = warp(y, z); r = .00155 * np.ones(len(a)); v, f = tube(P, np.c_[r, r * 1.05], 8, up=(1, 0, 0)); top.append((v, orient(v, f)))
        a = np.linspace(np.radians(204), np.radians(336), 30); y, z = pt(a); P = warp(y, z); v, f = tube(P, .0009, 6, up=(1, 0, 0), caps=False); metal.append((v, orient(v, f)))
        # hinge and temple
        yo, zo = pt(np.radians(16 if sg > 0 else 164)); p0 = warp(np.array([yo]), np.array([zo]))[0]
        ye = sg * (H.ear_y); p = np.array([p0, p0 + [-.004, sg * .0048, .0012], [fx - .030, sg * (abs(yo) + .0095), zo + .0016], [H.ear_x + .045, ye - sg * .0015, H.ear_top + .0005], [H.ear_x + .012, ye, H.ear_top + .0010], [H.ear_x - .004, ye - sg * .0005, H.ear_top - .0030], [H.ear_x - .0175, ye - sg * .004, H.ear_top - .020]])
        cs = CubicSpline(np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))], p); q = cs(np.linspace(0, cs.x[-1], 44)); k = np.linspace(0, 1, 44)
        v, f = tube(q, np.c_[.00175 - .0004 * k, .00085 + .0005 * smoothstep(.7, .85, k)], 8, up=(0, 0, 1)); metal.append((v, orient(v, f)))
        q = np.array([p[0] + [.0012, -sg * .0015, 0], p[1], p[1] + (p[2] - p[1]) * .25]); v, f = tube(q, np.c_[[.0026] * 3, [.0015] * 3], 8, up=(0, 0, 1)); metal.append((v, orient(v, f)))
    t = np.linspace(-1, 1, 15); y = t * (ey + .0012 - hw + .0012); z = ez + .0065 + .0035 * (1 - t ** 2); P = warp(y, z); P[:, 0] += .0022 * (1 - t ** 2); v, f = tube(P, .0012, 8, up=(0, 0, 1)); metal.append((v, orient(v, f)))
    a, b_ = merge(top), merge(metal); return dict(V=a[0], F=a[1]), dict(V=b_[0], F=b_[1])

def build(b):
    H = Head(b); e = H.V[H.ear]; root = e[e[:, 2] > H.ear_top - .006]; H.ear_y = .0835
    P = patka(H); out = dict(H=H, patka=P, beard=beard(H, b), brows=brows(H, b), eyes=eyes(H, b)); out['rim'], out['metal'] = glasses(H); out['lip'] = lip(H, b); return out
