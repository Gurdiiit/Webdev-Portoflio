"""The figure as the browser gets it: low meshes, one atlas (1024 normal map + small roughness/metal map), vertex colours, max 4 weights.
   Clothes are the same sewing patterns on a coarser grid, so folds are looked up through the pattern, not projected."""
import bpy, sys, pickle, numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
from common import *
import pose, garments, parts, rope, head
from parts import COL, ROUGH, METAL

SIZE = 1024
TRIS = dict(head=3050, arms=3520, legs=960, sock=420, sole=400, leather=1120, tongue=180, lining=100, lace=450, eyelet=120, cord=580, knot=270, beard=1560, brows=140, lip=70, eyes=280, rim=380, metal=410, kara=220, watch=300, dial=60)
HLO = dict(tee=.0222, shorts=.0230, vest=.0220)
BAKED = dict(cloth=(470, 176), knob=(236, 84), beard=(430, 250), leather=(236, 236))          # pixels in the atlas

# ---- low versions of the hard parts ---------------------------------------------------------------------------------
def to_bl(V, F):
    me = bpy.data.meshes.new('t'); me.from_pydata(np.asarray(V).tolist(), [], np.asarray(F).tolist()); me.update(); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); return o

def decimate(V, F, n, uv=False):
    o = to_bl(V, F); bpy.context.view_layer.objects.active = o
    if n < len(F): m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n / len(F); m.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    if uv:
        for q in bpy.context.scene.objects: q.select_set(q == o)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); (bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.004) if uv == 'flat' else bpy.ops.uv.smart_project(angle_limit=np.radians(62), island_margin=.022, area_weight=.3)); [bpy.ops.uv.minimize_stretch(iterations=200, blend=.3) if uv == 'flat' else None]; bpy.ops.object.mode_set(mode='OBJECT')
    me = o.data; me.calc_loop_triangles(); X = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', X); T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); X = X.reshape(-1, 3); U = None
    if uv:
        L = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('loops', L); u = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get('uv', u); U = u.reshape(-1, 2)[L].reshape(-1, 3, 2)
    bpy.data.objects.remove(o); return X, T, U

def near_w(Vh, Q, k=4):
    d, j = cKDTree(Vh).query(Q, k); w = 1 / (d + 1e-5); return j, w / w.sum(1, keepdims=True)

class Lo:
    """one piece: welded geometry for normals + corner data (uv, colour) that may split vertices"""
    def __init__(s, name, V, T, N=None, uvc=None, col=None, mat=None, W=None, bone=None, tile=None):
        s.name, s.V, s.T, s.N, s.uvc, s.col, s.mat, s.W, s.bone, s.tile = name, V, T, N, uvc, col, mat, W, bone, tile

def grid_lo(G, nu_, rows, closed_top=False):
    """low grid out of a high one: returns V, T, per-corner uv in 0..1 (u round, v down), welded"""
    nu, nv = G.shape[:2]; ui = np.round(np.linspace(0, nu, nu_ + 1)).astype(int)[:-1]; k = max(1, nu // nu_ // 2); S = G.copy()
    for _ in range(k): S[:, :] = .5 * S + .25 * (np.roll(S, 1, 0) + np.roll(S, -1, 0))
    V = S[ui][:, rows].reshape(-1, 3); m = len(rows); T, U = [], []
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G[:, rows].mean(0) * 0 + G[0, rows], axis=0), axis=1))]; vv = L / L[-1]
    for i in range(nu_):
        k = (i + 1) % nu_
        for j in range(m - 1):
            a, b, c, d = i * m + j, k * m + j, k * m + j + 1, i * m + j + 1; ua, ub = i / nu_, (i + 1) / nu_; q = [(ua, vv[j]), (ub, vv[j]), (ub, vv[j + 1]), (ua, vv[j + 1])]
            T.append((a, b, c)); U.append((q[0], q[1], q[2])); T.append((a, c, d)); U.append((q[0], q[2], q[3]))
    T, U = np.array(T), np.array(U); c = G.reshape(-1, 3).mean(0); n = vnormals(V, T)
    if np.einsum('ij,ij->i', n, V - c).mean() < 0: T, U = T[:, ::-1], U[:, ::-1]
    d = np.linalg.norm(V[T[:, 0]] - V[T[:, 1]], axis=1) * np.linalg.norm(V[T[:, 0]] - V[T[:, 2]], axis=1); ok = d > 1e-12
    return V, T[ok], U[ok]

def hard_parts():
    b, P, H = pickle.load(open(f'{WORK}/parts.pkl', 'rb')); out = []; B = b['bones']; left = {}
    for p in P:
        base = p.name[:-2] if p.name.endswith(('_l', '_r')) else p.name; hiN = vnormals(p.V, p.F); uvc = None; uv = base in BAKED
        if p.name == 'cloth':
            G = p.V.reshape(p.grid[0], p.grid[1], 3); m = p.grid[1] - 6; rows = np.r_[np.round(np.linspace(0, 1, 15) ** 1.0 * (m - 1)).astype(int), m + 1, m + 4, m + 5]; V, T, uvc = grid_lo(G, 76, rows)
        elif p.name == 'knob':
            G = p.V.reshape(p.grid[0], p.grid[1], 3); m = p.grid[1]; rows = np.array([0, 9, 19, 29, 37, 44, 50, 54, 58, 61, m - 1]); V, T, uvc = grid_lo(G, 40, rows)
        elif p.name.startswith('sock'):
            G = p.V.reshape(p.grid[0], p.grid[1], 3); m = p.grid[1]; rows = np.r_[np.linspace(14, m - 5, 6).astype(int), m - 3, m - 1]; V, T, _ = grid_lo(G, 26, rows)
        elif p.name.endswith('_r') and base in left:                                            # the right boot is the left one mirrored
            V, T, uvc = left[base]; V = V * [1, -1, 1]; T = T[:, ::-1]; uvc = None if uvc is None else uvc[:, ::-1]
        else:
            n = TRIS[base]; V, T, uvc = decimate(getattr(p, 'soft', p.V), p.F, n, 'flat' if base == 'beard' else uv)
            if base == 'beard':                                                                 # one island, turned so that the chin is down, filling its tile
                q = uvc.reshape(-1, 2); P3 = V[T].reshape(-1, 3); up = np.linalg.lstsq(np.c_[q, np.ones(len(q))], P3[:, 2], rcond=None)[0][:2]; an = np.arctan2(up[0], up[1]); R = np.array([[np.cos(an), -np.sin(an)], [np.sin(an), np.cos(an)]]); q = q @ R.T; q = q - q.min(0); bw, bh = BAKED['beard']; k = min(bw / np.ptp(q[:, 0]), bh / np.ptp(q[:, 1])); uvc = (q * k / [bw, bh]).reshape(-1, 3, 2)
                print('beard island', np.ptp(q, 0).round(3), 'fills', (np.ptp(q, 0) * k).round())
            if p.name.endswith('_l'): left[base] = (V, T, uvc)
        j, w = near_w(p.V, V, 4); N = unit((hiN[j] * w[..., None]).sum(1))
        fl = np.einsum('ij,ij->i', N, vnormals(V, T)) < .15; N[fl] = vnormals(V, T)[fl]
        if uv: N = unit(smooth(vnormals(V, T), T, 2 if base == 'beard' else 1, .5))                       # the folds are in the normal map, not in the corners
        W = None if p.W is None else (p.W[j] * w[..., None]).sum(1); col = np.tile(srgb(COL[p.col]), (len(V), 1)) if p.vcol is None else (p.vcol[j[:, 0]] if p.name == 'eyes' else (p.vcol[j] * w[..., None]).sum(1))
        out.append(Lo(p.name, V, T, N, uvc, col[T], p.col, W, p.bone, base if uv else None)); out[-1].hi = (p.V, hiN)
    return b, out

# ---- clothes ----------------------------------------------------------------------------------------------------------
FN = dict(shorts=garments.shorts, tee=garments.tee, vest=garments.vest)
def lookup(gh, gl, k):
    """interpolator of values on the high pattern at points of panel k"""
    m = gh.pid == k; P = gh.P[m]; v = gh.v[m]
    def f(Q, val):
        a = LinearNDInterpolator(P, val[v])(Q); bad = np.isnan(a).any(1); a[bad] = NearestNDInterpolator(P, val[v])(Q[bad]); return a
    return f

class ClothLo:
    def __init__(s, name, rig, b):
        s.name = name; s.hi = FN[name](rig, .0115); s.lo = g = FN[name](rig, HLO[name]); s.cc = parts.cloth_colours(g)
        # weights from the pose in which the clothes were cut: arms away from the body, so nothing sticks to the wrong limb
        r = np.load(f'{WORK}/relaxed.npz'); W = b['W'][:13380]; B = b['bones']; X = s.sample(r[f'{name}_g']); drop = [i for i, n in enumerate(B) if n.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb', 'head', 'hand', 'ball', 'foot') or n.startswith('lowerarm_twist')]
        if name == 'vest': drop += [i for i, n in enumerate(B) if n.startswith(('lowerarm', 'upperarm', 'calf', 'thigh'))]
        if name == 'tee': drop += [i for i, n in enumerate(B) if n.startswith(('lowerarm', 'calf', 'thigh'))]
        if name == 'shorts': drop += [i for i, n in enumerate(B) if not n.startswith(('pelvis', 'thigh', 'spine_01'))]
        W2 = W.copy(); W2[:, drop] = 0; ok = W2.sum(1) > .3; W2 = W2[ok] / W2[ok].sum(1, keepdims=True); d, j = cKDTree(r['body_g'][ok]).query(X, 24); w = np.exp(-(d / (d[:, :1] + .018)) ** 2); w /= w.sum(1, keepdims=True); s.W = (W2[j] * w[..., None]).sum(1)
        s.W = smooth(s.W, g.F, 8 if name != 'vest' else 14, .5)
    def sample(s, Xh):
        Xs = smooth(Xh, s.hi.F, 2, .5); X = np.zeros((s.lo.nv, 3)); c = np.zeros(s.lo.nv)
        for k in np.unique(s.lo.pid): m = s.lo.pid == k; q = lookup(s.hi, s.lo, k)(s.lo.P[m], Xs); np.add.at(X, s.lo.v[m], q); np.add.at(c, s.lo.v[m], 1)
        return X / c[:, None]
    def build(s, Xh, X=None, N=None):
        """low piece in the pose of Xh (positions are posed, not bind)"""
        g = s.lo; X = s.sample(Xh) if X is None else X; N = vnormals(X, g.F) if N is None else N; s.Nh = vnormals(smooth(Xh, s.hi.F, 1, .5), s.hi.F); col = np.stack([np.tile(srgb(COL[c]), (3, 1)) for c in s.cc])
        m = Lo(s.name, X, g.F, N, g.P[g.T], col, s.cc, s.W, tile=s.name); m.pid = g.pid[g.T[:, 0]]
        # a folded edge, so that the openings have thickness
        e = np.vstack([g.F[:, [0, 1]], g.F[:, [1, 2]], g.F[:, [2, 0]]]); o = np.r_[g.F[:, 2], g.F[:, 0], g.F[:, 1]]; fc = np.tile(np.arange(len(g.F)), 3); key = np.sort(e, 1) @ [1 << 20, 1]; u, i, c = np.unique(key, return_index=True, return_counts=True); i = i[c == 1]; e, o, fc = e[i], o[i], fc[i]; w = (g.labv[e] == 'waist').all(1); e, o, fc = e[~w], o[~w], fc[~w]
        t = unit(X[e[:, 1]] - X[e[:, 0]]); inn = X[o] - X[e[:, 0]]; inn = unit(inn - t * (inn * t).sum(1, keepdims=True)); D = np.zeros_like(X); np.add.at(D, e[:, 0], inn); np.add.at(D, e[:, 1], inn); bv = np.unique(e); D = unit(D); mp = np.full(len(X), -1); mp[bv] = np.arange(len(bv)); n = len(bv)
        deep = np.where(np.isin(g.labv[bv].astype(str), ('cuff', 'hem')) | (s.name == 'vest'), .0080, .0110)[:, None]; V2 = np.vstack([X[bv], X[bv] - N[bv] * .0042 + D[bv] * deep]); N2 = np.vstack([unit(-D[bv] * .75 + N[bv] * .55), unit(-N[bv] - D[bv] * .15)]); a, b_ = mp[e[:, 0]], mp[e[:, 1]]; T2 = np.vstack([np.c_[b_, a, a + n], np.c_[b_, a + n, b_ + n]]); cl = np.array([s.cc[k] for k in fc]); cl2 = np.r_[cl, cl]
        lip = Lo(s.name + '_lip', V2, T2, N2, None, np.stack([np.tile(srgb(COL[c]) * .8, (3, 1)) for c in cl2]), cl2, np.vstack([s.W[bv]] * 2)); return [m, lip]

def covered(cl, poses=('relaxed', 'pull')):
    """triangles of the T-shirt that the vest hides in every pose: they are left out, so nothing can poke through"""
    t, v = cl['tee'].lo, cl['vest'].lo; ok = np.ones(t.nv, bool); E = np.array([str(l) in ('neck', 'hole', 'open', 'hem') for l in v.labv]); d = np.full(v.nv, 9.)
    for s_ in (1, -1, 0):                                                                            # distance to the free edges, in the pattern
        m = v.sidev == s_; e = E & ((v.sidev == s_) | (v.sidev == 0) | (s_ == 0)); d[m] = np.linalg.norm(v.Pv[m][:, None] - v.Pv[e][None], axis=2).min(1)
    for f in poses:
        r = np.load(f'{WORK}/{f}.npz')
        for k in ('', '_g'):
            X, Y = cl['tee'].sample(r['tee' + k]), cl['vest'].sample(r['vest' + k]); nx, ny = vnormals(X, t.F), vnormals(Y, v.F); S = np.vstack([Y, Y[v.F].mean(1)]); Sn = np.vstack([ny, unit(ny[v.F].sum(1))]); Sd = np.r_[d, d[v.F].mean(1)]; q, j = cKDTree(S).query(X, 3); ok &= (q[:, 0] < .032) & (Sd[j].min(1) > .030) & ((Sn[j] * nx[:, None]).sum(2).min(1) > .35)
    return ok[t.F].all(1)

# ---- atlas ------------------------------------------------------------------------------------------------------------------
class Atlas:
    """shelf packing; cloth panels share one scale, everything else has a fixed tile"""
    def __init__(s, cl):
        s.cl = cl; lo, hi = 300, 900
        for _ in range(18):
            m = (lo + hi) / 2
            if s.pack(m): lo = m
            else: hi = m
        s.pack(lo); s.scale = lo; print('atlas: cloth', round(lo), 'px per metre')
    def pack(s, sc):
        R = []
        for n, c in s.cl.items():
            for k in np.unique(c.lo.pid): P = c.lo.P[c.lo.pid == k]; R.append(((n, int(k)), np.ptp(P[:, 0]) * sc + 8, np.ptp(P[:, 1]) * sc + 8))
        for n, (w, h) in BAKED.items(): R.append(((n, 0), w + 8, h + 8))
        R.append((('flat', 0), SIZE - 2, 24)); R.sort(key=lambda r: -r[2]); shelves = []; s.at = {}; y = 0
        for key, w, h in R:
            for sh in shelves:
                # columns inside a shelf: stack small things on top of each other
                placed = False
                for c in sh['cols']:
                    if w <= c['w'] and c['y'] + h <= sh['h']: s.at[key] = (c['x'], sh['y'] + c['y']); c['y'] += h; placed = True; break
                if placed: break
                if sh['x'] + w <= SIZE: s.at[key] = (sh['x'], sh['y']); sh['cols'].append(dict(x=sh['x'], w=w, y=h)); sh['x'] += w; placed = True; break
            else:
                if y + h > SIZE or w > SIZE: return False
                shelves.append(dict(y=y, h=h, x=w, cols=[dict(x=0, w=w, y=h)])); s.at[key] = (0, y); y += h
        return True
    def uv(s, lo, mats):
        """per-corner pixel coordinates (x right, y up)"""
        if lo.tile in s.cl:
            c = s.cl[lo.tile].lo; out = np.zeros(lo.uvc.shape)
            for k in np.unique(c.pid): m = lo.pid == k; P = c.P[c.pid == k]; out[m] = (lo.uvc[m] - P.min(0)) * s.scale + np.array(s.at[(lo.tile, int(k))]) + 4
            return out
        if lo.tile: return lo.uvc * BAKED[lo.tile] + np.array(s.at[(lo.tile, 0)]) + 4
        x, y = s.at[('flat', 0)]; m = np.broadcast_to(np.asarray(lo.mat, object), len(lo.T)); i = np.array([mats.index(q) for q in m]); return np.stack([x + 12 + i * 24, np.full(len(i), y + 12)], 1)[:, None].repeat(3, 1).astype(float)

def raster(UV, n=SIZE):
    """texel -> triangle and barycentrics, for all triangles in pixel space"""
    tid = np.full((n, n), -1); bc = np.zeros((n, n, 3))
    for i, t in enumerate(UV):
        x0, y0 = np.floor(t.min(0) - 1).astype(int); x1, y1 = np.ceil(t.max(0) + 1).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, n - 1), min(y1, n - 1)
        d = (t[1, 0] - t[0, 0]) * (t[2, 1] - t[0, 1]) - (t[2, 0] - t[0, 0]) * (t[1, 1] - t[0, 1])
        if abs(d) < 1e-9 or x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); b = ((X - t[0, 0]) * (t[2, 1] - t[0, 1]) - (t[2, 0] - t[0, 0]) * (Y - t[0, 1])) / d; c = ((t[1, 0] - t[0, 0]) * (Y - t[0, 1]) - (X - t[0, 0]) * (t[1, 1] - t[0, 1])) / d; a = 1 - b - c
        m = (a >= -1e-4) & (b >= -1e-4) & (c >= -1e-4)
        if m.any(): yy, xx = Y[m].astype(int), X[m].astype(int); tid[yy, xx] = i; bc[yy, xx] = np.stack([a[m], b[m], c[m]], 1)
    return tid, bc

def stitches(name, g, k, P):
    """sewn detail as a height in metres over the pattern: folded hems, seams, tapes, rib, pocket"""
    y, z = P[:, 0], P[:, 1]; h = np.zeros(len(P)); st = lambda a, b, x: smoothstep(a, b, x); q = lambda lab: g.P[(g.lab == lab) & (g.pid == k)]
    def groove(d, w=.0016, depth=.0007): return -depth * np.exp(-(d / w) ** 2)
    def border(lab):
        pt = q(lab); 
        if len(pt) < 2: return np.full(len(P), 9.)
        return cKDTree(np.vstack([pt[:-1] * (1 - a) + pt[1:] * a for a in np.linspace(0, 1, 9)] if np.linalg.norm(np.diff(pt, axis=0), axis=1).max() < .06 else [pt])).query(P)[0]
    def both(lab):
        pt = q(lab); return np.min([cKDTree(np.vstack([s_[:-1] * (1 - a) + s_[1:] * a for a in np.linspace(0, 1, 9)])).query(P)[0] for s_ in (pt[pt[:, 0] >= -1e-6], pt[pt[:, 0] <= 1e-6]) if len(s_) > 1] or [np.full(len(P), 9.)], 0)
    for lab in ('seam_top', 'seam_side', 'seam_out', 'seam_in'):
        if (g.lab == lab).any() and lab != 'seam_in': h += groove(both(lab), .0022, .0009)
    if name == 'tee':
        d = both('neck'); h += .0016 * (1 - st(.0185, .0215, d)) + groove(d - .0225, .0016, .0006); h += .0004 * np.sin(d * 0 + np.arctan2(z - g.P[g.lab == 'neck'][:, 1].max() - .03, y) * 95) * (1 - st(.017, .019, d))
        for lab, w in (('hem', .019), ('cuff', .021)): d = both(lab); h += .0008 * (1 - st(w - .0015, w + .0015, d)) + groove(d - w + .004, .0013, .0006)
        # drop-shoulder seam: the sleeve is set in well below the shoulder
        sy = .262; d = np.abs(np.abs(y) - (sy - .10 * np.clip(z - 1.25, -.2, .2))); h += groove(d, .0021, .0011) * st(1.06, 1.10, z)
    if name == 'shorts':
        d = both('hem'); h += .0009 * (1 - st(.0215, .0245, d)) + groove(d - .0200, .0013, .0006); h += groove(np.abs(y), .0020, .0010) * st(.765, .775, z)
        if g.side[g.pid == k][0] > 0:
            t = np.clip((.935 - z) / .135, 0, 1); d = np.abs(y) - (.158 + .072 * t); h += (.0011 * st(-.0015, .0015, d) + groove(d + .006, .0013, .0005)) * st(.795, .803, z) * (1 - st(.93, .94, z)); h += groove(np.abs(y - .030), .0014, .0005) * st(.845, .850, z)
        else: d = np.maximum(np.abs(np.abs(y) - .130) - .052, np.abs(z - .842) - .058); h += .0009 * (1 - st(-.0012, .0012, d)) + groove(d + .005, .0012, .0004) * .8
    if name == 'vest':
        (b0, b1), (b2, b3) = garments.BANDS['h']; v0, v1 = garments.BANDS['v']; d = np.minimum(np.maximum(b0 - z, z - b1), np.maximum(b2 - z, z - b3)); v = np.maximum(np.maximum(v0 - np.abs(y), np.abs(y) - v1), b1 - z); d = np.minimum(d, v); h += .0010 * (1 - st(-.0012, .0012, d)) + groove(d + .0045, .0012, .0006)
        for lab in ('neck', 'hole', 'open', 'hem'): d = both(lab); h += .0011 * (1 - st(.0085, .0110, d)) + groove(d - .0075, .0012, .0005)
    return h

def no_spots(t, yy, xx, size=11, far=.28, most=16):
    """single threads that stuck out in the simulation leave small rings among the folds: they are filled with what lies round them. Long lines are folds and stay"""
    from scipy.ndimage import median_filter, gaussian_filter, label, find_objects, binary_dilation, distance_transform_edt
    y0, x0 = yy.min() - 8, xx.min() - 8; h, w = yy.max() - y0 + 9, xx.max() - x0 + 9; on = np.zeros((h, w), bool); on[yy - y0, xx - x0] = True; iy, ix = distance_transform_edt(~on, return_distances=False, return_indices=True); G = np.zeros((2, h, w)); G[:, yy - y0, xx - x0] = t.T; G = G[:, iy, ix]; E = np.stack([median_filter(g, size) for g in G]); lab, n = label(np.hypot(*(G - E)) > far, np.ones((3, 3))); bad = np.zeros((h, w), bool)
    for k, o in enumerate(find_objects(lab)):
        if max(o[0].stop - o[0].start, o[1].stop - o[1].start) <= most: bad[o] |= lab[o] == k + 1
    m = gaussian_filter(binary_dilation(bad, iterations=4).astype(float), 1.5); G = G * (1 - m) + np.stack([gaussian_filter(e, 1.5) for e in E]) * m; print('      small rings filled:', int(label(bad)[1]), flush=True); return G[:, yy - y0, xx - x0].T

def bake(pieces, atlas, mats, cl):
    """normal map (rgb 0..1, +y up) and roughness/metal map"""
    nm = np.zeros((SIZE, SIZE, 3)); nm[..., 2] = 1; nb = nm.copy(); orm = np.ones((SIZE, SIZE, 3)); orm[..., 1] = .8; orm[..., 2] = 0; filled = np.zeros((SIZE, SIZE), bool)
    x, y = atlas.at[('flat', 0)]; x, y = int(x), int(y)
    for i, m in enumerate(mats): orm[y:y + 24, x + i * 24:x + i * 24 + 24] = (1, ROUGH.get(m, .8), METAL.get(m, 0)); filled[y:y + 24, x + i * 24:x + i * 24 + 24] = True
    for p in pieces:
        if not p.tile or p.name.endswith('_r'): continue
        UV = p.px; tid, bc = raster(UV); yy, xx = np.where(tid >= 0); t = tid[yy, xx]; b = bc[yy, xx]; T = p.T; Nl = unit((p.N[T[t]] * b[..., None]).sum(1)); pos = (p.V[T[t]] * b[..., None]).sum(1)
        # gradients of u and v on the triangle: the same tangent frame that the browser builds
        e1, e2 = p.V[T[:, 1]] - p.V[T[:, 0]], p.V[T[:, 2]] - p.V[T[:, 0]]; d1, d2 = UV[:, 1] - UV[:, 0], UV[:, 2] - UV[:, 0]; fn = unit(np.cross(e1, e2)); ar = np.maximum(np.linalg.norm(np.cross(e1, e2), axis=1), 1e-12)[:, None]; gu = (np.cross(e2, fn) * 1 * d1[:, :1] + np.cross(fn, e1) * d2[:, :1]) / ar; gv = (np.cross(e2, fn) * d1[:, 1:] + np.cross(fn, e1) * d2[:, 1:]) / ar
        Tn, Bn = gu[t], gv[t]; Tn = Tn - Nl * (Tn * Nl).sum(1, keepdims=True); Bn = Bn - Nl * (Bn * Nl).sum(1, keepdims=True)
        if p.tile in cl:
            c = cl[p.tile]; Q = (p.uvc[t] * b[..., None]).sum(1); Nh = np.zeros_like(Nl); dh = np.zeros((len(Q), 2)); pid = p.pid[t]
            for k in np.unique(pid):
                m = pid == k; Nh[m] = unit(lookup(c.hi, c.lo, k)(Q[m], c.Nh)); e = .0007; g = c.lo; f = lambda o: stitches(p.tile, c.hi, k, Q[m] + o); dh[m, 0] = (f([e, 0]) - f([-e, 0])) / (2 * e); dh[m, 1] = (f([0, e]) - f([0, -e])) / (2 * e)
        else:
            Vh, hN = p.hi; d, j = cKDTree(Vh).query(pos, 10); w = np.exp(-(d / .0016) ** 2) * np.maximum((hN[j] * Nl[:, None]).sum(2), 0) ** 2 + 1e-12; Nh = unit((hN[j] * w[..., None]).sum(1)); dh = None
        # two flavours of the same detail: the gradient frame that three.js builds in the shader, and the orthogonal frame that Blender uses
        det = (d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1])[:, None]; Tm = (e1 * d2[:, 1:] - e2 * d1[:, 1:]) / np.where(np.abs(det) < 1e-9, 1e-9, det); Tm = Tm[t]; Tm = unit(Tm - Nl * (Tm * Nl).sum(1, keepdims=True)); Bm = np.cross(Nl, Tm) * np.sign(det[t])
        s_ = np.maximum(np.linalg.norm(Tn, axis=1), np.linalg.norm(Bn, axis=1))[:, None]
        for A, im in ((np.stack([Tn / s_, Bn / s_, Nl], 2), nm), (np.stack([Tm, Bm, Nl], 2), nb)):
            nt = unit(np.linalg.solve(A + np.eye(3) * 1e-9, Nh[:, :, None])[:, :, 0])
            if dh is not None:                                                                  # cloth: folds that hang over give torn patches as soon as the clip is another one, so the slopes stay moderate and soft
                from scipy.ndimage import gaussian_filter
                t_ = nt[:, :2] / np.maximum(nt[:, 2:], .2); t_ = t_ * (.75 * np.tanh(np.linalg.norm(t_, axis=1) / .75) / np.maximum(np.linalg.norm(t_, axis=1), 1e-9))[:, None]; w_ = np.zeros((SIZE, SIZE)); w_[yy, xx] = 1; wb = gaussian_filter(w_, 1.1)[yy, xx]
                for k_ in range(2): g_ = np.zeros((SIZE, SIZE)); g_[yy, xx] = t_[:, k_]; t_[:, k_] = gaussian_filter(g_, 1.1)[yy, xx] / np.maximum(wb, 1e-6)
                t_ = no_spots(t_, yy, xx); sl = np.clip(dh, -.75, .75); nt = unit(np.c_[t_ - sl, np.ones(len(t_))])
            nt[:, 2] = np.maximum(nt[:, 2], .25); im[yy, xx] = unit(nt)
        mt = np.broadcast_to(np.asarray(p.mat, object), len(T)); r = np.array([ROUGH[q] for q in mt]); me = np.array([METAL.get(q, 0) for q in mt]); orm[yy, xx, 1] = r[t]; orm[yy, xx, 2] = me[t]; filled[yy, xx] = True
    from scipy.ndimage import distance_transform_edt
    d, (iy, ix) = distance_transform_edt(~filled, return_indices=True); m = (d > 0) & (d < 7); nm[m] = nm[iy[m], ix[m]]; nb[m] = nb[iy[m], ix[m]]; orm[m] = orm[iy[m], ix[m]]; return nm * .5 + .5, orm, nb * .5 + .5

def assemble(tag, hard=None):
    """everything in pose `tag`: dict of merged arrays + maps"""
    b, L = hard if hard else hard_parts(); rig = pose.Rig(b); pp = pose.POSES[tag](rig); M = pp.mats(); r = np.load(f'{WORK}/{tag}.npz'); cl = {n: ClothLo(n, rig, b) for n in ('shorts', 'tee', 'vest')}; cp = []
    hide = covered(cl)
    at = Atlas(cl); mats = sorted(set(sum([list(np.unique(np.asarray(p.mat, object).astype(str))) if not isinstance(p.mat, str) else [p.mat] for p in L], []) + sum([list(np.unique(np.asarray(c.cc, object).astype(str))) for c in cl.values()], [])) | {'wood', 'steel', 'cup', 'tea'}); B = b['bones']; out = []
    for p in L:
        if p.bone: W = np.zeros((len(p.V), len(B))); W[:, B.index(p.bone)] = 1
        else: W = p.W
        W = four(W); q = Lo(p.name, pose.skin(M, W, p.V), p.T, pose.skin_n(M, W, p.N), p.uvc, p.col, p.mat, W, tile=p.tile); q.hi = None; out.append((p, q))
    # clothes: each layer clear of what lies under it
    sk = [q for p, q in out if p.name in ('arms', 'legs')]; done = {}
    for n, c in cl.items():
        X = c.sample(r[n]); F = c.lo.F; P = c.lo.Pv
        if n == 'shorts': X = push_out(X, F, sk[1].V, sk[1].T, .004, .02, 4, 5)
        if n == 'tee': X = push_out(X, F, done['shorts'], cl['shorts'].lo.F, .004, .025, 5, 5); X = push_out(X, F, sk[0].V, sk[0].T, .004, .018, 4, 3)
        if n == 'vest': t = cl['tee'].lo; m = (np.abs(t.Pv[t.F, 0]).max(1) < .275) | (t.Pv[t.F, 1].max(1) < 1.0); X = push_out(X, F, done['tee'], t.F[m], .0045, .035, 6, 6)
        if n == 'vest': q = np.min([np.linalg.norm(P - [k * .308, 1.126], axis=1) for k in (1, -1)], 0); X = smooth(X, F, 4, .5, mask=np.exp(-(q / .040) ** 2))
        done[n] = X; cp += c.build(r[n], X)
        if n == 'tee': m = cp[-2]; m.T, m.uvc, m.col, m.mat, m.pid = m.T[~hide], m.uvc[~hide], m.col[~hide], np.asarray(m.mat, object)[~hide], m.pid[~hide]
    for p in L + cp: p.px = at.uv(p, mats)
    nm, orm, nb = bake(L + cp, at, mats, cl)
    V, N, T, UV, C, WW, mt, n, rows = [], [], [], [], [], [], [], 0, []
    for p, q in out + [(p, p) for p in cp]:
        # split corners by uv and colour
        k = np.c_[q.T.reshape(-1, 1), np.round(p.px.reshape(-1, 2), 2), np.round(q.col.reshape(-1, 3), 4)]; u, idx, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); vi = q.T.reshape(-1)[idx]
        V.append(q.V[vi]); N.append(q.N[vi]); UV.append(p.px.reshape(-1, 2)[idx] / SIZE); C.append(q.col.reshape(-1, 3)[idx]); WW.append(four(q.W)[vi]); m = np.broadcast_to(np.asarray(p.mat, object), len(q.T)); mv = np.empty(len(idx), object); mv[inv] = np.repeat(m, 3); mt.append(mv); T.append(inv.reshape(-1, 3) + n); n += len(idx); rows.append((p.name, len(q.T), len(idx)))
    V, N, T, UV, C, WW, mt = np.vstack(V), np.vstack(N), np.vstack(T), np.vstack(UV), np.vstack(C), np.vstack(WW), np.hstack(mt)
    print(tag, 'triangles', len(T), 'vertices', len(V)); print('  ' + ', '.join(f'{a} {t}' for a, t, v in rows))
    d = dict(V=V, N=N, T=T, UV=UV, C=C, W=WW, rough=np.array([ROUGH[m] for m in mt]), metal=np.array([METAL.get(m, 0) for m in mt]), nm=nm, nb=nb, orm=orm, M=M, mat=mt.astype(str), slot={m: ((at.at[('flat', 0)][0] + 12 + i * 24) / SIZE, (at.at[('flat', 0)][1] + 12) / SIZE) for i, m in enumerate(mats)}); pickle.dump(d, open(f'{WORK}/asset_{tag}.pkl', 'wb')); save_png(f'{WORK}/normal_{tag}.png', nm); return d

def near_surface(Q, S, Sn, k=3):
    """signed distance of points to a cloud with normals (inside is negative), distance, nearest index"""
    d, j = cKDTree(S).query(Q, k); w = 1 / (d + .003); w /= w.sum(1, keepdims=True); return (((Q[:, None] - S[j]) * Sn[j]).sum(2) * w).sum(1), d[:, 0], j[:, 0]

def posed(M, l):
    """a layer in a pose: only its four joints per corner are used"""
    if 'j' not in l: l['j'] = np.argsort(-l['W'], 1)[:, :4]; l['w'] = np.take_along_axis(l['W'], l['j'], 1); l['w'] = l['w'] / l['w'].sum(1, keepdims=True)
    B = (M[l['j']][:, :, :3] * l['w'][:, :, None, None]).sum(1); return np.einsum('vij,vj->vi', B[:, :, :3], l['P']) + B[:, :, 3]

def clear(lay, edge, frames, pairs, rounds=4, only={}):
    """lay: {name: dict(P, N, W, F)} in the bind shape, W over all joints; edge: distance of the corners of a garment to its open edges. What lies deep inside is
    drawn in until no frame lets it through; near the edges, where it is seen, only a little, and not for the last three frames in a hundred"""
    for r in range(rounds):
        for a, b, gap, soft, far, out in pairs:                                                        # how far a corner of a may be drawn in per round: near the edge, deep inside; how far b may be pushed out
            A, B = lay[a], lay[b]; n = len(frames); ua, ub = (np.isin(np.arange(len(q['P'])), q['F']) for q in (A, B)); na, nb = np.zeros((n, len(A['P']))), np.zeros((n, len(B['P']))); dep = np.full((n, len(A['P'])), np.nan); hits = np.zeros(n); free = np.r_[edge[b][ub], edge[b][B['F']].mean(1)]
            for i, M in enumerate(frames):
                XA, XB = posed(M, A), posed(M, B); NA, NB = vnormals(XA, A['F']), vnormals(XB, B['F'])
                S, Sn = np.vstack([XB[ub], XB[B['F']].mean(1)]), np.vstack([NB[ub], unit(NB[B['F']].sum(1))]); s, d, j = near_surface(XA, S, Sn); ok = ua & only.get(a, True) & (d < .05) & ((Sn[j] * NA).sum(1) > 0); na[i] = np.where(ok & (s > -gap) & (s < .035), s + gap, 0); dep[i] = free[j] if a in ('arms', 'legs', 'head', 'lining') else np.where(ok, free[j], np.nan); hits[i] = (ok & (s > .001) & (s < .035) & (free[j] > .03)).sum()
                S, Sn = np.vstack([XA[ua], XA[A['F']].mean(1)]), np.vstack([NA[ua], unit(NA[A['F']].sum(1))]); s, d, j = near_surface(XB, S, Sn); ok = ub & only.get(b + a, True) & (d < .05) & ((Sn[j] * NB).sum(1) > .1); nb[i] = np.where(ok & (s < gap) & (s > -.030), gap - s, 0)
            cov = np.isfinite(dep).mean(0); dep = np.quantile(np.nan_to_num(dep), .06, axis=0) if a in ('arms', 'legs', 'head', 'lining') else np.nan_to_num(np.nanmedian(np.where(cov[None] > 0, dep, 0), 0)); deep = smoothstep(.012, .045, dep) * smoothstep(.5, .9, cov)
            print(f'   round {r}: {a} through {b}: {hits.mean():.1f} corners per frame, {hits.max():.0f} in the worst', flush=True); q = np.sort(na, 0); na = (1 - deep) * q[int(.97 * n)] + deep * q[-1]; nb = np.sort(nb, 0)[int(.97 * n)]
            def spread(x, F, n): e = edges_of(F); m = x.copy(); np.maximum.at(m, e[:, 0], x[e[:, 1]] * .6); np.maximum.at(m, e[:, 1], x[e[:, 0]] * .6); return smooth(np.c_[m, m, m], F, n, .5)[:, 0]
            A['P'] = A['P'] - A['N'] * (np.minimum(spread(na, A['F'], 2), soft + far * deep) * smoothstep(.3, .9, cov))[:, None]; B['P'] = B['P'] + B['N'] * np.minimum(spread(nb, B['F'], 3), 2 * out)[:, None] * .5
    return lay

def unseen(fit, rig, lay, inner, frames, rings=2, n=14, share=.02):
    """triangles that are (nearly) never seen in any frame, from any direction: looked up in the simulated clothes, where nothing pokes through. {layer: mask}"""
    from mathutils.bvhtree import BVHTree
    rng = np.random.default_rng(3); seen = {k: np.zeros(len(l['F']), bool) for k, l in lay.items()}; cnt = {k: np.zeros(len(l['F']), int) for k, l in lay.items()}; most = share * n * len(frames); cloth = ['shorts', 'tee', 'vest']
    for f in frames:
        M = joint_mats(fit, rig, f); P, F, o = [], [], 0
        for X, T in [(posed(M, inner), inner['F'])] + [(posed(M, l), l['F']) for k, l in lay.items() if k not in cloth] + [(fit['fit'][k]['X'][f], lay[k]['F']) for k in cloth]: P.append(X); F.append(T + o); o += len(X)
        tree = BVHTree.FromPolygons(np.vstack(P).tolist(), np.vstack(F).tolist(), all_triangles=True); a, z = rng.uniform(0, 2 * np.pi, n), rng.uniform(-.75, .97, n); D = np.c_[np.cos(a) * np.sqrt(1 - z ** 2), np.sin(a) * np.sqrt(1 - z ** 2), z]
        for k, l in lay.items():
            todo = np.where(~seen[k])[0]; X = fit['fit'][k]['X'][f] if k in cloth else posed(M, l); T = l['F'][todo]; c = X[T].mean(1); nn = unit(np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]])); sg = np.sign(nn @ D.T)
            for i, q in enumerate(todo):
                for j in range(n):
                    if k not in cloth and sg[i, j] <= 0: continue
                    if tree.ray_cast((c[i] + nn[i] * sg[i, j] * (.002 if k in cloth else .005)).tolist(), D[j].tolist(), 4.)[0] is None:
                        cnt[k][q] += 1
                        if cnt[k][q] > most: seen[k][q] = True; break
    for k, l in lay.items():
        for _ in range(rings): c = np.zeros(len(l['P']), bool); c[l['F'][seen[k]]] = True; seen[k] = c[l['F']].any(1)
    return {k: ~v for k, v in seen.items()}

def steady_normals(l, frames, rounds=8):
    """normals of the bind shape that come closest to the real surface in all frames; frames in which they are far off count most, so that no triangle turns dark"""
    B = [(M[l['j']][:, :, :3, :3] * l['w'][:, :, None, None]).sum(1) for M in frames]; n = np.array([unit(np.einsum('vji,vj->vi', b, vnormals(posed(M, l), l['F']))) for b, M in zip(B, frames)]); N = unit(n.sum(0))
    for _ in range(rounds): w = np.clip(1.15 - (n * N).sum(2), .05, None) ** 2; N = unit(.5 * N + .5 * unit((n * w[..., None]).sum(0)))
    A = adjacency(len(N), l['F'])                                            # one normal that looks another way than all those around it would be a dark spot
    for _ in range(12):
        a = unit(A @ N); bad = (N * a).sum(1) < .82
        if not bad.any(): break
        N[bad] = unit(.35 * N[bad] + .65 * a[bad])
    return N

def lining(b, names, lo=.85, hi=1.36, n=240, sink=.016):
    """a dark inside for the clothes, so that nobody looks into a hollow figure when a hem lifts: looks like the T-shirt, darker still inside the shorts"""
    B = b['bones']; W = b['W'][:13380]; Ft = tri(b['F'][b['G'] == 'body']); Ft = Ft[(Ft < 13380).all(1)]; V = b['V'][:13380]; k = (W[:, [B.index(q) for q in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'thigh_l', 'thigh_r')]].sum(1) > .5) & (V[:, 2] > lo) & (V[:, 2] < hi); f = Ft[k[Ft].all(1)]; u, i = np.unique(f, return_inverse=True); N = vnormals(V, Ft)[u]; X, T, _ = decimate(smooth(V[u], i.reshape(-1, 3), 6, .5) - N * sink, i.reshape(-1, 3), n)
    j, w = near_w(V[u], X, 4); Wl = np.zeros((len(X), len(names))); Wl[:, [names.index(q) for q in B]] = (W[u][j] * w[..., None]).sum(1); low = X[T].mean(1)[:, 2] < .965; return Lo('lining', X, T, vnormals(X, T), None, np.where(low[:, None, None], srgb(COL['tee']) * .38, np.tile(srgb(COL['tee']) * .55, (len(T), 3, 1))), 'tee', four(Wl))

def to_edge(g, labels):
    """distance of every corner of a garment to its open edges, in the pattern"""
    E = np.array([str(l) in labels for l in g.labv]); d = np.full(g.nv, 9.)
    for s_ in (1, -1, 0): m = g.sidev == s_; e = E & ((g.sidev == s_) | (g.sidev == 0) | (s_ == 0)); d[m] = np.linalg.norm(g.Pv[m][:, None] - g.Pv[e][None], axis=2).min(1)
    return d

def joint_mats(fit, rig, f):
    """4x4 per joint (body, then the extra joints) for frame f of the fit"""
    R = [fit['M'][b][0][f] for b in rig.bones]; T = [fit['M'][b][1][f] for b in rig.bones]
    for k in ('shorts', 'tee', 'vest'): R += [fit['fit'][k]['R'][h][f] for h in fit['fit'][k]['help']]; T += [fit['fit'][k]['T'][h][f] for h in fit['fit'][k]['help']]
    M = np.tile(np.eye(4), (len(R), 1, 1)); M[:, :3, :3] = R; M[:, :3, 3] = T; return M

def final(path=f'{WORK}/fit.pkl', hard=None, ref=('pull', 5), h=.0115, src=WORK, out=f'{WORK}/asset_final.pkl'):
    """the figure for the browser: bind shape, weights over body and extra joints, folds of the pull in the normal map"""
    b, L = hard if hard else hard_parts(); rig = pose.Rig(b); fit = pickle.load(open(path, 'rb')); F = fit['fit']; helps = sum([F[k]['help'] for k in ('shorts', 'tee', 'vest')], []); names = list(rig.bones) + helps; cl = {n: ClothLo(n, rig, b) for n in ('shorts', 'tee', 'vest')}; nb = len(names); full = lambda W: np.hstack([W, np.zeros((len(W), nb - W.shape[1]))])
    for p in L: p.W = full(four(p.W if p.bone is None else np.eye(len(rig.bones))[np.full(len(p.V), rig.bones.index(p.bone))]))
    lay = {}
    for p in L:
        if p.name in ('arms', 'legs', 'head'): lay[p.name] = dict(P=p.V.copy(), N=p.N, W=p.W, F=p.T)
    for k, c in cl.items(): W = np.zeros((c.lo.nv, nb)); W[:, [names.index(q) for q in F[k]['names']]] = F[k]['W']; lay[k] = dict(P=F[k]['P'].copy(), N=F[k]['N'], W=W, F=c.lo.F)
    at = fit['at']; pick = np.concatenate([np.arange(s.start, s.stop, {'run': 2, 'pull': 4, 'letgo': 3, 'notice': 6}.get(c, 12)) for c, s in at.items()]); Ms = [joint_mats(fit, rig, f) for f in pick]
    import time; t0 = time.time(); li = lining(b, names); L.append(li); inner = dict(P=li.V.copy(), N=li.N, W=li.W, F=li.T); hide = unseen(fit, rig, lay, inner, pick); hide['tee'] &= (cl['tee'].lo.Pv[cl['tee'].lo.F, 1] > 1.03).all(1); hide['arms'][:] = False; print('left out because never seen:', {k: int(v.sum()) for k, v in hide.items()}, round(time.time() - t0), 's', flush=True)
    for k, h_ in hide.items(): lay[k]['F'] = lay[k]['F'][~h_]
    edge = {k: to_edge(c.lo, ('neck', 'hole', 'open', 'hem', 'cuff')) for k, c in cl.items()}; lay['lining'] = inner
    clear(lay, edge, Ms, [('lining', 'shorts', .006, .010, .02, 0.), ('lining', 'tee', .006, .010, .02, 0.), ('legs', 'shorts', .004, .003, .020, .005), ('shorts', 'tee', .004, .014, .02, .004), ('arms', 'tee', .004, .0015, .010, .006), ('head', 'tee', .003, .012, .02, .0025), ('shorts', 'vest', .004, .010, .02, .004), ('tee', 'vest', .004, .010, .02, .004)], only=dict(arms=lay['arms']['W'][:, [names.index('upperarm_l'), names.index('upperarm_r')]].sum(1) > .3, teearms=np.abs(cl['tee'].lo.Pv[:, 0]) > .28))
    from fit import settle; settle(rig, {k: c.lo for k, c in cl.items()}, lay, fit, names); pickle.dump(fit, open(out.replace('asset', 'fit'), 'wb')); print('   settled', round(time.time() - t0), 's', flush=True)
    Ms = [joint_mats(fit, rig, f) for f in pick]
    for k in cl: lay[k]['N'] = steady_normals(lay[k], Ms)
    for p in L:
        if p.name in lay: p.V = lay[p.name]['P']
    def drop(m, h): m.T, m.uvc, m.col, m.mat = m.T[~h], None if m.uvc is None else m.uvc[~h], m.col[~h], m.mat if isinstance(m.mat, str) else np.asarray(m.mat, object)[~h]; m.pid = m.pid[~h] if hasattr(m, 'pid') else None
    for p in L:
        if p.name in hide: drop(p, hide[p.name])
    mats = sorted(set(sum([list(np.unique(np.asarray(p.mat, object).astype(str))) if not isinstance(p.mat, str) else [p.mat] for p in L], []) + sum([list(np.unique(np.asarray(c.cc, object).astype(str))) for c in cl.values()], [])) | {'wood', 'steel', 'cup', 'tea'}); atl = Atlas(cl); cp = []
    X = np.load(f'{src}/sim_{ref[0]}.npz'); M = joint_mats(fit, rig, at[ref[0]].start + ref[1])
    import drape
    for k, c in cl.items():
        Xh = X[k][ref[1]].astype(float)
        if h != .0115: c.hi = FN[k](rig, h)
        if k == 'vest': Xh = smooth(Xh, c.hi.F, 12, .5, mask=drape.iron(c.hi), mu=-.32)
        c.W = lay[k]['W']; q = c.build(Xh, lay[k]['P'], lay[k]['N']); cp += q
        if k in hide: drop(q[0], hide[k])
    for p in L + cp: p.px = atl.uv(p, mats)
    keep = [(p.V, p.N) for p in cp]
    for p in cp: p.V, p.N = pose.skin(M, p.W, p.V), pose.skin_n(M, p.W, p.N)
    nm, orm, nb_ = bake(L + cp, atl, mats, cl)
    for p, (V, N) in zip(cp, keep): p.V, p.N = V, N
    V, N, T, UV, C, WW, mt, n, rows = [], [], [], [], [], [], [], 0, []
    for p in L + cp:
        k = np.c_[p.T.reshape(-1, 1), np.round(p.px.reshape(-1, 2), 2), np.round(p.col.reshape(-1, 3), 4)]; u, idx, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); vi = p.T.reshape(-1)[idx]; V.append(p.V[vi]); N.append(p.N[vi]); UV.append(p.px.reshape(-1, 2)[idx] / SIZE); C.append(p.col.reshape(-1, 3)[idx]); WW.append(four(p.W)[vi]); m = np.broadcast_to(np.asarray(p.mat, object), len(p.T)); mv = np.empty(len(idx), object); mv[inv] = np.repeat(m, 3); mt.append(mv); T.append(inv.reshape(-1, 3) + n); n += len(idx); rows.append((p.name, len(p.T)))
    V, N, T, UV, C, WW, mt = np.vstack(V), np.vstack(N), np.vstack(T), np.vstack(UV), np.vstack(C), np.vstack(WW), np.hstack(mt); print('final: triangles', len(T), 'corners', len(V)); print('  ' + ', '.join(f'{a} {t}' for a, t in rows))
    part = np.repeat([a for a, t in rows], [t for a, t in rows]); ok = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1) > 1e-9; T = T[ok]; part = part[ok]; print('  without', int((~ok).sum()), 'that have no area')
    x0, y0 = atl.at[('flat', 0)]; rest = {q: (lay[k]['W'][:, names.index(q)] @ lay[k]['P']) / lay[k]['W'][:, names.index(q)].sum() for k in cl for q in F[k]['help']}
    d = dict(part=part, lay={k: {q: l[q] for q in 'PNWF'} for k, l in lay.items()}, edge=edge, hide=hide, V=V, N=N, T=T, UV=UV, C=C, W=WW, names=names, helps=helps, rest=rest, nm=nm, nb=nb_, orm=orm, mat=mt.astype(str), slot={m: ((x0 + 12 + i * 24) / SIZE, (y0 + 12) / SIZE) for i, m in enumerate(mats)}); pickle.dump(d, open(out, 'wb')); save_png(out.replace('.pkl', '_normal.png'), nm); return d

def four(W):
    W = W.copy(); k = np.argsort(-W, 1)[:, 4:]; np.put_along_axis(W, k, 0, 1); return W / np.maximum(W.sum(1, keepdims=True), 1e-9)

def save_png(path, a):
    from PIL import Image
    Image.fromarray((np.clip(a[::-1], 0, 1) * 255 + .5).astype('uint8')).save(path)

def blender_object(d, name='boy'):
    """the low figure with its maps, for rendering"""
    me = bpy.data.meshes.new(name); me.from_pydata(d['V'].tolist(), [], d['T'].tolist()); me.update(); me.shade_smooth(); uv = me.uv_layers.new(name='UVMap'); li = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', li); uv.data.foreach_set('uv', d['UV'][li].ravel())
    a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[d['C'], np.ones(len(d['C']))].astype('f').ravel())
    for k, v in (('rough', [ROUGH[m] for m in d['mat']]), ('metal', [METAL.get(m, 0) for m in d['mat']])): x = me.attributes.new(k, 'FLOAT', 'POINT'); x.data.foreach_set('value', np.array(v, 'f'))
    me.normals_split_custom_set_from_vertices(d['N'].tolist()); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; p = t.nodes['Principled BSDF']; p.inputs['Specular IOR Level'].default_value = .5; c = t.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'Col'; t.links.new(c.outputs['Color'], p.inputs['Base Color'])
    for k, s in (('rough', 'Roughness'), ('metal', 'Metallic')): n = t.nodes.new('ShaderNodeAttribute'); n.attribute_name = k; t.links.new(n.outputs['Fac'], p.inputs[s])
    im = bpy.data.images.new('nm', SIZE, SIZE, float_buffer=True, is_data=True); im.pixels.foreach_set(np.dstack([d['nb'], np.ones((SIZE, SIZE))]).astype('f').ravel()); ti = t.nodes.new('ShaderNodeTexImage'); ti.image = im; n = t.nodes.new('ShaderNodeNormalMap'); n.uv_map = 'UVMap'; t.links.new(ti.outputs['Color'], n.inputs['Color']); t.links.new(n.outputs['Normal'], p.inputs['Normal']); me.materials.append(m); return o

if __name__ == '__main__':
    import asset
    bpy.ops.wm.read_factory_settings(use_empty=True); h = asset.hard_parts()
    for t in sys.argv[1:] or ['pull', 'relaxed', 'final']: asset.final(hard=h) if t == 'final' else asset.assemble(t, h)
