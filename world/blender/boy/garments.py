"""The clothes are cut like real ones: flat patterns (front and back panel), sewn at the seams, put round the body, then draped.
   Pattern space is the frontal plane of the `garment` pose: (y, z) in metres. The same pattern at a coarser grid gives the low
   mesh, and the pattern itself is the UV layout, so folds can be baked without any projection."""
import numpy as np
from scipy.spatial import Delaunay, cKDTree
from common import *

def cached(f):
    """a cut pattern is kept on disk until this file changes"""
    import hashlib, pickle, functools
    @functools.wraps(f)
    def g(rig, h):
        k = hashlib.md5(open(__file__, 'rb').read() + repr([np.round(rig.rest[b], 5).tolist() for b in ('neck_01', 'upperarm_l', 'lowerarm_l', 'hand_l', 'thigh_l')]).encode()).hexdigest()[:10]; p = f'{WORK}/cut_{f.__name__}_{h:.4f}_{k}.pkl'
        if os.path.exists(p): return pickle.load(open(p, 'rb'))
        r = f(rig, h); pickle.dump(r, open(p, 'wb')); return r
    return g

def curve(pts, h, smooth=True):
    """resample a polyline (or a Catmull-Rom through the points) at spacing h, ends included"""
    P = np.array(pts, float)
    if smooth and len(P) > 2:
        Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
        for i in range(1, len(Q) - 2):
            p0, p1, p2, p3 = Q[i - 1:i + 3]
            # centripetal
            t0 = 0; t1 = t0 + np.linalg.norm(p1 - p0) ** .5; t2 = t1 + np.linalg.norm(p2 - p1) ** .5; t3 = t2 + np.linalg.norm(p3 - p2) ** .5
            for t in np.linspace(t1, t2, 40, endpoint=False):
                A1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1; A2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2; A3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3
                B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3
                out.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
        P = np.array(out + [P[-1]])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = max(1, int(round(d[-1] / h)))
    s = np.linspace(0, d[-1], n + 1); return np.stack([np.interp(s, d, P[:, k]) for k in range(P.shape[1])], 1)

def inside(poly, P):
    x, y = P[:, 0], P[:, 1]; c = np.zeros(len(P), bool); a = poly; b = np.roll(poly, -1, 0)
    for (x1, y1), (x2, y2) in zip(a, b):
        m = (y1 > y) != (y2 > y)
        if m.any(): c[m] ^= x[m] < (x2 - x1) * (y[m] - y1) / (y2 - y1) + x1
    return c

def dist_poly(poly, P):
    """distance to a polyline"""
    a, b = poly[:-1], poly[1:]; d = b - a; L = np.maximum((d * d).sum(1), 1e-12); out = np.full(len(P), 9.)
    for i in range(len(a)):
        t = np.clip(((P - a[i]) @ d[i]) / L[i], 0, 1); out = np.minimum(out, np.linalg.norm(P - a[i] - t[:, None] * d[i], axis=1))
    return out

def panel(segs, h, lines=(), seed=0):
    """segs: [(label, points)] closed loop of sampled curves; lines: inner polylines that edges must follow.
    returns points, triangles, label per point ('' inside)"""
    B, lab = [], []
    for l, p in segs:
        for q in p[:-1]: B.append(q); lab.append(l)
    B = np.array(B); poly = B.copy(); L = []
    for l in lines:
        q = curve(l, h * .92, smooth=len(l) > 2); q = q[inside(poly, q)]; L.append(q)
    L = np.vstack(L) if L else np.zeros((0, 2))
    if len(L): L = L[cKDTree(B).query(L)[0] > .45 * h]
    if len(L):
        keep = np.ones(len(L), bool)
        for i, j in sorted(cKDTree(L).query_pairs(.45 * h)):
            if keep[i] and keep[j]: keep[j] = False
        L = L[keep]
    lo, hi = poly.min(0), poly.max(0); ny = int((hi[1] - lo[1]) / (h * .866)) + 2; nx = int((hi[0] - lo[0]) / h) + 2
    g = np.array([(lo[0] + (i + .5 * (j % 2)) * h, lo[1] + j * h * .866) for j in range(ny) for i in range(nx)])
    g = g[inside(poly, g)]; C = np.vstack([B, L]); g = g[cKDTree(np.vstack([curve(np.vstack([B, B[:1]]), h * .3, False), L])).query(g)[0] > .62 * h]
    P = np.vstack([B, L, g]); nf = len(B) + len(L); fine = [curve(np.vstack([B, B[:1]]), h * .15, False)] + [q[inside(poly, q)] for q in (curve(l, h * .15, smooth=len(l) > 2) for l in lines)]; fine = np.vstack(fine); ft = cKDTree(fine)
    for it in range(12):                        # a little relaxation for even triangles
        T = Delaunay(P).simplices; c = P[T].mean(1); T = T[inside(poly, c)]
        A = adjacency(len(P), T); d = np.maximum(np.asarray(A.sum(1)).ravel(), 1); Q = (A @ P) / d[:, None]; P[nf:] += .5 * (Q[nf:] - P[nf:])
        e = P[nf:] - fine[ft.query(P[nf:])[1]]; r = np.linalg.norm(e, axis=1); m = r < .60 * h; P[nf:][m] += (e * ((.60 * h - r) / np.maximum(r, 1e-9))[:, None])[m]      # keep off the lines
    T = Delaunay(P).simplices; c = P[T].mean(1); T = T[inside(poly, c)]
    a = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]) if False else ((P[T[:, 1], 0] - P[T[:, 0], 0]) * (P[T[:, 2], 1] - P[T[:, 0], 1]) - (P[T[:, 1], 1] - P[T[:, 0], 1]) * (P[T[:, 2], 0] - P[T[:, 0], 0]))
    T = T[np.abs(a) > 1e-4 * h * h]; a = a[np.abs(a) > 1e-4 * h * h]; T[a < 0] = T[a < 0][:, ::-1]           # counter-clockwise in (y, z): normal +x
    e = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); bad = u[(c == 1) & ~((u < len(B)).all(1) & np.isin((u[:, 1] - u[:, 0]), (1, len(B) - 1)))]
    if len(bad): print('  panel: open inner edges', len(bad), P[bad[:4, 0]].round(3).tolist())
    return P, T, np.array(lab + [''] * (len(P) - len(lab)), object)

class Garment:
    """panels sewn where their outline points coincide and carry a seam label"""
    def __init__(s, name, panels, h):
        s.name, s.h = name, h; P, T, side, lab, pid = [], [], [], [], []; n = 0
        for k, (sd, (p, t, l)) in enumerate(panels):
            P.append(p); T.append((t if sd > 0 else t[:, ::-1]) + n); side.append(np.full(len(p), sd)); lab.append(l); pid.append(np.full(len(p), k)); n += len(p)
        s.P = np.vstack(P); s.T = np.vstack(T); s.side = np.hstack(side); s.lab = np.hstack(lab); s.pid = np.hstack(pid)
        # weld map: pattern point -> mesh vertex
        seam = np.array([str(l).startswith('seam') for l in s.lab]); idx = np.arange(len(s.P)); w = idx.copy()
        if h > .015:                                                        # coarse grid: the stitch at the very end of a seam counts, a slit of two centimetres would be seen
            for k in range(len(panels)):
                q = idx[(s.pid == k) & (s.lab != '')]; sq = seam[q]; seam[q[~sq & np.roll(sq, 1)]] = True
        sp = idx[seam]; tr = cKDTree(np.c_[s.P[sp]])
        for i, j in tr.query_pairs(1e-6):
            a, b = sp[i], sp[j]
            if s.pid[a] != s.pid[b]: w[max(a, b)] = min(w[a], w[b])
        u, inv = np.unique(w, return_inverse=True); s.v = inv; s.nv = len(u); s.rep = u
        s.F = s.v[s.T]; s.seamv = np.zeros(s.nv, bool); cnt = np.bincount(s.v, minlength=s.nv); s.seamv[cnt > 1] = True
        s.Pv = s.P[s.rep]; s.sidev = np.where(s.seamv, 0, s.side[s.rep]); s.labv = s.lab[s.rep]
    def flat(s, d=.004):
        return np.c_[s.sidev * d, s.Pv]
    def inflate(s, B, margin, mid=None, it=400):
        """put the sewn pattern round the point cloud B (the body, or the body plus the layer below)"""
        keep = s.Pv; s.Pv = s.Pv + np.c_[0 * s.lift, s.lift] if hasattr(s, 'lift') else s.Pv
        res = .005; y0, z0 = s.Pv.min(0) - .06; ny, nz = ((s.Pv.max(0) + .06 - [y0, z0]) / res).astype(int) + 1
        f = np.full((ny, nz), -9.); b = np.full((ny, nz), 9.); i = ((B[:, 1] - y0) / res).astype(int); j = ((B[:, 2] - z0) / res).astype(int); ok = (i >= 0) & (j >= 0) & (i < ny) & (j < nz)
        np.maximum.at(f, (i[ok], j[ok]), B[ok, 0]); np.minimum.at(b, (i[ok], j[ok]), B[ok, 0])
        from scipy.ndimage import maximum_filter, minimum_filter
        f = maximum_filter(f, 7); b = minimum_filter(b, 7)
        iy = np.clip(((s.Pv[:, 0] - y0) / res).astype(int), 0, ny - 1); iz = np.clip(((s.Pv[:, 1] - z0) / res).astype(int), 0, nz - 1)
        gf, gb = f[iy, iz] + margin, b[iy, iz] - margin
        k = cKDTree(B[:, 1:]); d, q = k.query(s.Pv, 24); m = B[q, 0].mean(1)
        m = smooth(np.c_[m, m, m], s.F, 30)[:, 0]
        x = np.where(s.sidev > 0, np.maximum(gf, m), np.where(s.sidev < 0, np.minimum(gb, m), m)); A = adjacency(s.nv, s.F); dg = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
        for _ in range(it):
            a = A @ x / dg; x = np.where(s.sidev > 0, np.maximum(a, gf), np.where(s.sidev < 0, np.minimum(a, gb), .5 * x + .5 * m))
        out = np.c_[x, s.Pv]; s.Pv = keep; return out

ARM = 24                                        # arms this far below horizontal in the garment pose
def mirror(p): return np.asarray(p)[::-1] * [-1, 1]

def shoulder(rig):
    """the line of the T-shirt's shoulder and sleeve in the pattern"""
    sh = np.array([rig.rest['upperarm_l'][1], rig.rest['upperarm_l'][2]]); a = np.radians(ARM); d = np.array([np.cos(a), -np.sin(a)]); n = np.array([np.sin(a), np.cos(a)]); zn = rig.rest['neck_01'][2]
    N = np.array([.077, zn + .012]); return [N, (.145, zn - .022), sh + d * .03 + n * .070, sh + d * .15 + n * .072, sh + d * .302 + n * .078], sh, d, n

@cached
def tee(rig, h):
    up, sh, d, n = shoulder(rig); N = up[0]; zn = rig.rest['neck_01'][2]
    w = .316; low = sh + d * .314 - n * .118; t = (w + .050 - sh[0] + n[0] * .122) / d[0]; k = sh + d * t - n * .122
    hem = .762
    top = curve(up, h); cuff = curve([up[-1], low], h, False); ua = curve([low, k, (w + .016, k[1] - .030), (w + .002, k[1] - .075), (w - .004, .90), (w - .008, hem)], h)
    hf = curve([(w - .008, hem), (.15, hem - .006), (0, hem - .008)], h); nf = curve([(0, zn - .050), (.034, zn - .043), (.062, zn - .018), N], h); nb = curve([(0, zn - .012), (.044, zn - .010), (.068, zn - .001), N], h)
    def pan(nk):
        segs = [('neck', nk), ('seam_top', top), ('cuff', cuff), ('seam_side', ua), ('hem', hf),
                ('hem', mirror(hf)), ('seam_side', mirror(ua)), ('cuff', mirror(cuff)), ('seam_top', mirror(top)), ('neck', mirror(nk))]
        # constraint lines: collar rib, sleeve hem stitch, bottom hem stitch
        c = np.array([0, zn + .05]); rb = [(0, nk[0][1] - .022), (nk[len(nk) // 2][0] + .014, nk[len(nk) // 2][1] - .018), (N[0] + .018, N[1] - .014)]
        rb = curve(rb, .004); rib = np.vstack([mirror(rb)[:-1], rb])
        cu = [up[-1] - d * .020, low - d * .020]
        ln = [rib, np.array(cu), np.array(cu) * [-1, 1], [(-w, hem + .018), (w, hem + .018)]]
        return panel(segs, h, ln)
    g = Garment('tee', [(1, pan(nf)), (-1, pan(nb))], h); g.zn = zn; return g

@cached
def shorts(rig, h):
    hip = rig.rest['thigh_l']; L = .82; sp = .095; ax = lambda z: hip[1] + sp * (hip[2] - z) / L
    zw, zc, zh = .955, .765, .600
    out = [(.215, zw), (.235, .90), (.258, .80), (.2735, .70), (.281, zh)]; inn = [(.007, zh), (.005, zc - .05), (0, zc)]
    o = curve(out, h); hm = curve([out[-1], inn[0]], h, False); i = curve(inn, h)
    wa = curve([(0, zw), (.215, zw)], h)
    def pan():
        segs = [('waist', wa), ('seam_out', o), ('hem', hm), ('seam_in', i), ('seam_in', mirror(i)), ('hem', mirror(hm)), ('seam_out', mirror(o)), ('waist', mirror(wa))]
        k = np.array([(.0), .020]); ln = [[out[-1] + k, inn[0] + k], [np.array(out[-1]) * [-1, 1] + k, np.array(inn[0]) * [-1, 1] + k]]
        return panel(segs, h, ln)
    return Garment('shorts', [(1, pan()), (-1, pan())], h)

BANDS = dict(h=[(1.085, 1.135), (.925, .975)], v=(.128, .178))
@cached
def vest(rig, h):
    zn = rig.rest['neck_01'][2]; w = .308; hem = .838
    # cut to the natural slope of a hanging shoulder; `lift` says how far it must be raised to go over raised arms at the start
    c = curve(shoulder(rig)[0], .004); on = lambda y: np.interp(y, c[:, 0], c[:, 1]) + .014; drop = lambda y: .050 * smoothstep(.090, .235, y); at = lambda y: (y, on(y) - drop(y))
    N = at(.114); S = at(.197); top = curve([N, at(.142), at(.172), S], h); hole = curve([S, (.192, S[1] - .08), (.212, 1.235), (.258, 1.160), (w, 1.126)], h); side = curve([(w, 1.126), (w - .004, hem)], h, False)
    hb = curve([(w - .004, hem), (0, hem - .004)], h); hf = curve([(w - .004, hem), (.052, hem - .010)], h)
    nb = curve([(0, zn - .030), (.064, zn - .024), (.099, N[1] - .020), N], h); op = curve([(.052, hem - .010), (.050, 1.0), (.056, 1.16), (.098, N[1] - .09), N], h)
    (b0, b1), (b2, b3) = BANDS['h']; v0, v1 = BANDS['v']
    def lines():
        H = [[(-.4, z), (.4, z)] for z in (b0, b1, b2, b3)]; Vv = [[(s * v, b1), (s * v, 1.6)] for v in (v0, v1) for s in (1, -1)]
        return H + Vv
    back = panel([('neck', nb), ('seam_top', top), ('hole', hole), ('seam_side', side), ('hem', hb), ('hem', mirror(hb)), ('seam_side', mirror(side)), ('hole', mirror(hole)), ('seam_top', mirror(top)), ('neck', mirror(nb))], h, lines())
    fl = panel([('seam_top', top), ('hole', hole), ('seam_side', side), ('hem', hf), ('open', op)], h, lines())
    fr = panel([('open', mirror(op)), ('hem', mirror(hf)), ('seam_side', mirror(side)), ('hole', mirror(hole)), ('seam_top', mirror(top))], h, lines())
    g = Garment('vest', [(1, fl), (1, fr), (-1, back)], h); g.edges = dict(open=op, neck=nb, hole=hole, hemf=hf, hemb=hb); g.lift = drop(np.abs(g.Pv[:, 0])) * smoothstep(1.16, S[1] - .01, g.Pv[:, 1]); return g

if __name__ == '__main__':
    import pose; rig = pose.Rig(pose.load())
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (1500, 1500), 'white'); d = ImageDraw.Draw(im)
    for k, f in enumerate((tee, shorts, vest)):
        g = f(rig, .018); print(g.name, 'verts', g.nv, 'tris', len(g.F), 'welded', g.seamv.sum())
        for t, tt in zip(g.T, g.T):
            q = g.P[t]; sd = g.side[t[0]]; ox = 400 + 750 * (sd < 0); oy = 620 + (k == 1) * 300 + (k == 2) * 780
            pts = [(ox + p[0] * 700, oy - (p[1] - .8) * 700) for p in q]; d.polygon(pts, outline=['navy', 'brown', 'green'][k])
    im.save(TEST + '/pattern.png')
