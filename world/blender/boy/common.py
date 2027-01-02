"""Shared paths and small numpy helpers. Blender axes everywhere: x forward (he faces +x), y his left, z up, metres."""
import os, gzip, json, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
MPFB = os.environ.get('BOY_MPFB', '/home/user/lab/anny/x/anny/data/mpfb2')
LAB = os.environ.get('BOY_LAB', '/home/user/lab/boy')
WORK = os.path.join(LAB, 'work'); TEST = os.path.join(LAB, 'test')
OUT = os.environ.get('BOY_OUT') or os.path.normpath(os.path.join(HERE, '..', '..', 'public', 'models'))
THREADS = int(os.environ.get('BOY_THREADS', '2'))
for d in (WORK, TEST, OUT): os.makedirs(d, exist_ok=True)

def srgb(h):
    """'#rrggbb' -> linear rgb"""
    h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def unit(v, axis=-1):
    v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=axis, keepdims=True), 1e-12)

def smoothstep(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def rot(axis, deg):
    """3x3 rotation about an axis ('x','y','z' or a vector)"""
    a = {'x': (1, 0, 0), 'y': (0, 1, 0), 'z': (0, 0, 1)}.get(axis, axis) if isinstance(axis, str) else axis
    a = unit(a); t = np.radians(deg); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K

def tri(faces):
    """quads/tris (list or array, -1 padded allowed) -> triangles"""
    out = []
    for f in faces:
        f = [i for i in f if i >= 0]
        for k in range(1, len(f) - 1): out.append((f[0], f[k], f[k + 1]))
    return np.array(out, int)

def vnormals(V, T):
    n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], n)
    return unit(N)

def edges_of(T):
    e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1)
    return np.unique(e, axis=0)

def adjacency(n, T):
    import scipy.sparse as sp
    e = edges_of(T); A = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)); A = (A + A.T).tocsr()
    return A

def smooth(V, T, it=5, lam=.5, mask=None, mu=None):
    """Laplacian (or Taubin when mu is given) smoothing with a per-vertex mask"""
    import scipy.sparse as sp
    A = adjacency(len(V), T); D = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)); L = D @ A
    V = V.copy(); m = np.ones(len(V)) if mask is None else mask
    for _ in range(it):
        V = V + (lam * m)[:, None] * (L @ V - V)
        if mu: V = V + (mu * m)[:, None] * (L @ V - V)
    return V

def raycast(V, T, O, D):
    """first hit of each ray with a triangle soup (small meshes only): points, hit mask, triangle index"""
    a, e1, e2 = V[T[:, 0]], V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]; P = np.full((len(O), 3), np.nan); hit = np.zeros(len(O), bool); idx = np.full(len(O), -1)
    for i, (o, d) in enumerate(zip(O, D)):
        h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-14; f = np.where(ok, 1 / np.where(ok, det, 1), 0); s = o - a; u = f * (s * h).sum(1); q = np.cross(s, e1); v = f * (q @ d); t = f * (e2 * q).sum(1)
        m = ok & (u >= -1e-6) & (v >= -1e-6) & (u + v <= 1 + 1e-6) & (t > 1e-6)
        if m.any(): k = np.where(m)[0][np.argmin(t[m])]; P[i] = o + d * t[k]; hit[i] = True; idx[i] = k
    return P, hit, idx

def dense(V, T):
    """points all over a surface: corners, edge middles, face middles"""
    return np.vstack([V, V[T].mean(1), (V[T[:, 0]] + V[T[:, 1]]) / 2, (V[T[:, 1]] + V[T[:, 2]]) / 2, (V[T[:, 2]] + V[T[:, 0]]) / 2])

def push_out(X, F, Y, G, gap=.004, reach=.035, it=4, soft=6):
    """move the cloth X out of the surface Y wherever it has sunk in, softly, so no edge shows; faces are tested as well as corners"""
    from scipy.spatial import cKDTree
    n = vnormals(Y, G); S = dense(Y, G); Sn = unit(dense(n, G)); tr = cKDTree(S); X = X.copy(); e = edges_of(F); e = np.vstack([e, e[:, ::-1]]); nv, nf = len(X), len(F)
    tgt = np.r_[np.arange(nv), F.ravel(), np.stack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]).ravel()]; src = np.r_[np.arange(nv), nv + np.repeat(np.arange(nf), 3), nv + nf + np.repeat(np.arange(3 * nf), 2)]
    for _ in range(it):
        Q = dense(X, F); d, j = tr.query(Q, 5); w = 1 / (d + .004); w /= w.sum(1, keepdims=True); N = unit((Sn[j] * w[..., None]).sum(1)); s = (((Q[:, None] - S[j]) * Sn[j]).sum(2) * w).sum(1); need = np.where((d[:, 0] < reach) & (s < gap), gap - s, 0.)
        m = np.zeros(nv); np.maximum.at(m, tgt, need[src]); dr = np.zeros((nv, 3)); np.add.at(dr, tgt, N[src]); dr = unit(dr)
        for _ in range(2): q = m.copy(); np.maximum.at(q, e[:, 0], m[e[:, 1]] * .8); m = q
        X = X + smooth(dr * m[:, None], F, soft, .5)
    return X
