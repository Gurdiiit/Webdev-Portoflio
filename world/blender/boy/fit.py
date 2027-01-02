"""Turns the simulated clothes into skinning: a few extra joints per garment, at most four weights per corner, one bind shape for all clips.
   Smooth skinning decomposition with rigid joints (Le & Deng 2012); the joints of the body are given, the extra ones are found.
   bpy.sh fit.py [h]   ->  work/fit.pkl"""
import sys, pickle, time, numpy as np, scipy.sparse as sp
from scipy.spatial import Delaunay, cKDTree
from common import *
import pose, clips, garments

ORDER = ['work', 'notice', 'pull', 'run', 'brace', 'letgo', 'sit', 'cup', 'sitcup']
GAIN = dict(work=1., notice=1., pull=3., run=6., brace=.8, letgo=1.3, sit=.7, cup=.5, sitcup=.6)          # how much a frame of each clip counts
# the extra joints: name -> (parent, side of the pattern (1 front, -1 back, 0 seam), y, z, size of the region)
HELP = dict(
    tee=dict(tee_hem_front=('pelvis', 1, .0, .80, .11), tee_hem_back=('pelvis', -1, .0, .80, .11), tee_hem_left=('pelvis', 0, .29, .80, .10), tee_hem_right=('pelvis', 0, -.29, .80, .10), tee_belly_left=('spine_01', 1, .13, 1.0, .09), tee_belly_right=('spine_01', 1, -.13, 1.0, .09), tee_back_left=('spine_02', -1, .14, 1.02, .09), tee_back_right=('spine_02', -1, -.14, 1.02, .09),
             tee_chest=('spine_03', 1, .0, 1.22, .10), sleeve_left_front=('upperarm_l', 1, .47, 1.20, .08), sleeve_left_back=('upperarm_l', -1, .47, 1.20, .08), sleeve_right_front=('upperarm_r', 1, -.47, 1.20, .08), sleeve_right_back=('upperarm_r', -1, -.47, 1.20, .08), sleeve_left_under=('upperarm_l', 0, .41, 1.08, .08), sleeve_right_under=('upperarm_r', 0, -.41, 1.08, .08), tee_side_left=('spine_02', 0, .31, 1.04, .09), tee_side_right=('spine_02', 0, -.31, 1.04, .09), tee_shoulder_left=('clavicle_l', 0, .25, 1.43, .08), tee_shoulder_right=('clavicle_r', 0, -.25, 1.43, .08)),
    vest=dict(vest_flap_left=('spine_03', 1, .09, .88, .09), vest_flap_right=('spine_03', 1, -.09, .88, .09), vest_back_left=('spine_03', -1, .14, .89, .10), vest_back_right=('spine_03', -1, -.14, .89, .10), vest_hip_left=('spine_03', 0, .30, .88, .09), vest_hip_right=('spine_03', 0, -.30, .88, .09), vest_chest_left=('spine_03', 1, .13, 1.12, .09), vest_chest_right=('spine_03', 1, -.13, 1.12, .09), vest_back=('spine_03', -1, .0, 1.10, .11), vest_neck=('spine_03', -1, .0, 1.30, .10), vest_shoulder_left=('clavicle_l', 0, .16, 1.38, .08), vest_shoulder_right=('clavicle_r', 0, -.16, 1.38, .08), vest_edge_left=('spine_03', 1, .07, 1.24, .08), vest_edge_right=('spine_03', 1, -.07, 1.24, .08), vest_arm_left=('spine_03', 0, .27, 1.16, .08), vest_arm_right=('spine_03', 0, -.27, 1.16, .08)),
    shorts=dict(shorts_lap_left=('thigh_l', 1, .11, .81, .09), shorts_lap_right=('thigh_r', 1, -.11, .81, .09), shorts_hem_left=('thigh_l', 1, .15, .63, .09), shorts_hem_right=('thigh_r', 1, -.15, .63, .09), shorts_seat_left=('thigh_l', -1, .15, .63, .09), shorts_seat_right=('thigh_r', -1, -.15, .63, .09), shorts_out_left=('thigh_l', 0, .275, .66, .08), shorts_out_right=('thigh_r', 0, -.275, .66, .08)))
BODY = dict(tee=('pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r'), vest=('pelvis', 'spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r'), shorts=('pelvis', 'thigh_l', 'thigh_r'))

def operator(gh, gl, it=2):
    """sparse matrix: corners of the fine garment -> corners of the coarse one, looked up through the pattern"""
    nh, nl = gh.nv, gl.nv; r, c, w = [], [], []; cnt = np.zeros(nl); np.add.at(cnt, gl.v, 1)
    for k in np.unique(gl.pid):
        m = np.where(gh.pid == k)[0]; q = np.where(gl.pid == k)[0]; D = Delaunay(gh.P[m]); Q = gl.P[q]; s = D.find_simplex(Q); ok = s >= 0; T = D.transform[s[ok]]; b = np.einsum('nij,nj->ni', T[:, :2], Q[ok] - T[:, 2]); b = np.c_[b, 1 - b.sum(1)]; v = gh.v[m][D.simplices[s[ok]]]
        r += [np.repeat(gl.v[q[ok]], 3)]; c += [v.ravel()]; w += [b.ravel()]
        if (~ok).any(): j = cKDTree(gh.P[m]).query(Q[~ok])[1]; r += [gl.v[q[~ok]]]; c += [gh.v[m][j]]; w += [np.ones(len(j))]
    r, c, w = map(np.concatenate, (r, c, w)); A = sp.csr_matrix((w / cnt[r], (r, c)), (nl, nh)); N = adjacency(nh, gh.F); L = sp.diags(1 / np.maximum(np.asarray(N.sum(1)).ravel(), 1)) @ N; S = .5 * sp.eye(nh) + .5 * L
    for _ in range(it): A = A @ S
    if gh.name == 'vest':                                                    # the straps lie flat
        import drape; m = sp.diags(drape.iron(gh)); I = sp.eye(nh); D = L - I
        for _ in range(10): A = sp.csr_matrix(A @ (I - .32 * m @ D) @ (I + .5 * m @ D))
    return sp.csr_matrix(A)

def lookup(rig, k, h=.0115):
    """the operator of a garment, kept on disk as long as the cut is the same"""
    import asset; gh, gl = asset.FN[k](rig, h), asset.FN[k](rig, asset.HLO[k]); import hashlib; q = hashlib.md5(gh.P.tobytes() + gl.P.tobytes() + gl.v.tobytes() + b'2').hexdigest()[:10]; p = f'{WORK}/op_{k}_{q}.npz'
    if not os.path.exists(p): sp.save_npz(p, operator(gh, gl))
    return sp.load_npz(p)

def kabsch(P, X, w):
    """best rigid motion per frame: P (n,3), X (f,n,3), w (n) -> R (f,3,3), T (f,3)"""
    w = w / w.sum(); p0 = w @ P; x0 = np.einsum('n,fni->fi', w, X); H = np.einsum('n,ni,fnj->fij', w, P - p0, X - x0[:, None]); U, _, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(np.einsum('fji,fkj->fik', Vt, U))); D = np.tile(np.eye(3), (len(X), 1, 1)); D[:, 2, 2] = d; R = np.einsum('fji,fjk,flk->fil', Vt, D, U); return R, x0 - np.einsum('fij,j->fi', R, p0)

class Fit:
    def __init__(s, name, rig, gl, X, M, w0, gain, lam=.0035):
        """X (f, n, 3) target; M {bone: (R (f,3,3), T (f,3))}; w0 (n, bones of the body) first weights"""
        s.name, s.g, s.X, s.gain = name, gl, X, gain; s.body = list(BODY[name]); s.help = list(HELP[name]); s.names = s.body + s.help; s.F, s.n = X.shape[:2]; s.R = {b: M[b][0] for b in s.body}; s.T = {b: M[b][1] for b in s.body}; s.lam = lam; s.w0 = w0
        N = adjacency(s.n, gl.F); s.L = sp.diags(1 / np.maximum(np.asarray(N.sum(1)).ravel(), 1)) @ N
        # first bind shape: least squares with the weights of the body alone
        s.P = s.bind(np.c_[w0, np.zeros((s.n, len(s.help)))], s.body); K = np.zeros((s.n, len(s.help))); s.near = np.zeros((s.n, len(s.help)), bool)
        for j, (h, (par, side, y, z, r)) in enumerate(HELP[name].items()):
            d = np.hypot(gl.Pv[:, 0] - y, gl.Pv[:, 1] - z); far = (gl.sidev == -side) if side else np.zeros(s.n, bool); d = np.where(far, .22 + d, d) if side else d; K[:, j] = np.exp(-(d / r) ** 2) + 1e-9; s.near[:, j] = d < 3.4 * r
            s.R[h], s.T[h] = kabsch(s.P, X, K[:, j])
        s.W = None
    def stack(s, names=None): n = names or s.names; return np.stack([s.R[b] for b in n], 1), np.stack([s.T[b] for b in n], 1)
    def bind(s, W, names=None, keep=1e-4, P0=None):
        """corner by corner: the place in the rest pose that fits all frames best"""
        n = names or s.names; R, T = s.stack(n); W = W[:, :len(n)]; A = np.zeros((s.n, 3, 3)); b = np.zeros((s.n, 3))
        for f in range(0, s.F):
            B = np.einsum('vb,bij->vij', W, R[f]); q = s.X[f] - W @ T[f]; g = s.gain[f]; A += g * np.einsum('vji,vjk->vik', B, B); b += g * np.einsum('vji,vj->vi', B, q)
        if P0 is not None: k = keep * s.gain.sum(); A += np.eye(3) * k; b += P0 * k
        return np.linalg.solve(A + np.eye(3) * 1e-9, b[:, :, None])[:, :, 0]
    def weights(s, smoothing=True):
        """at most four joints per corner, none negative, sum one, neighbours alike: all corners at once, the weakest joint is dropped until four are left"""
        R, T = s.stack(); nb = len(s.names); G = np.zeros((s.n, nb, nb))
        for f in range(s.F): Y = np.einsum('bij,vj->vbi', R[f], s.P) + T[f][None] - s.X[f][:, None]; G += s.gain[f] * (Y @ Y.transpose(0, 2, 1))
        G /= s.gain.sum(); wb = (s.L @ s.W) if (s.W is not None and smoothing) else None; lam = s.lam ** 2 if wb is not None else 1e-7
        if not hasattr(s, 'cand'): c = np.c_[s.w0 > .004, s.near]; s.cand = c | ((s.L @ (s.L @ c.astype(float))) > 0)
        act = s.cand.copy(); I = np.eye(nb)[None]; W = np.zeros((s.n, nb)); todo = np.arange(s.n)
        for _ in range(nb + 2):
            a = act[todo].astype(float); A = G[todo] * a[:, :, None] * a[:, None] + I * (lam * a + (1 - a))[:, :, None]; K = np.zeros((len(todo), nb + 1, nb + 1)); K[:, :nb, :nb] = A; K[:, nb, :nb] = a; K[:, :nb, nb] = a; r = np.zeros((len(todo), nb + 1)); r[:, nb] = 1
            if wb is not None: r[:, :nb] = lam * wb[todo] * a
            w = np.linalg.solve(K, r[:, :, None])[:, :nb, 0]; W[todo] = w; q = np.where(a > 0, w, 9.); j = q.argmin(1); bad = (q.min(1) < -1e-7) | (a.sum(1) > 4)
            if not bad.any(): break
            act[todo[bad], j[bad]] = False; todo = todo[bad]
        W = np.maximum(W, 0); s.W = W / W.sum(1, keepdims=True); return s.W
    def joints(s, sweeps=1):
        """the extra joints, one after the other, all frames at once"""
        R, T = s.stack(); Y = np.einsum('vb,fbij,vj->fvi', s.W, R, s.P, optimize=True) + np.einsum('vb,fbi->fvi', s.W, T)
        for _ in range(sweeps):
            for h in s.help:
                j = s.names.index(h); w = s.W[:, j]; m = w > 1e-4
                if m.sum() < 4: continue
                P, wm = s.P[m], w[m]; old = np.einsum('fij,vj->fvi', s.R[h], P) + s.T[h][:, None]; q = s.X[:, m] - (Y[:, m] - wm[None, :, None] * old); w2 = (wm ** 2).sum(); p_ = (wm ** 2) @ P / w2; q_ = np.einsum('v,fvi->fi', wm, q) / w2
                H = np.einsum('v,vi,fvj->fij', wm, P - p_, q - wm[None, :, None] * q_[:, None]); U, _, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(np.einsum('fji,fkj->fik', Vt, U))); D = np.tile(np.eye(3), (s.F, 1, 1)); D[:, 2, 2] = d; Rn = np.einsum('fji,fjk,flk->fil', Vt, D, U); Tn = q_ - np.einsum('fij,j->fi', Rn, p_); new = np.einsum('fij,vj->fvi', Rn, P) + Tn[:, None]; Y[:, m] += wm[None, :, None] * (new - old); s.R[h], s.T[h] = Rn, Tn
    def skin(s, f=None):
        R, T = s.stack(); R, T = (R, T) if f is None else (R[f], T[f]); return np.einsum('vb,fbij,vj->fvi', s.W, R, s.P, optimize=True) + np.einsum('vb,fbi->fvi', s.W, T)
    def solve(s, rounds=16, step=3):
        """weights and bind shape from every third frame, then the joints for all of them"""
        full = (s.X, s.gain, {b: (s.R[b], s.T[b]) for b in s.names}, s.F); k = np.arange(0, s.F, step); s.X, s.gain, s.F = s.X[k], s.gain[k], len(k)
        for b in s.names: s.R[b], s.T[b] = s.R[b][k], s.T[b][k]
        for i in range(rounds):
            s.weights(smoothing=i > 0); s.joints(2 if i < 4 else 1); s.P = s.bind(s.W, P0=s.P)
        s.X, s.gain, _, s.F = full
        for b in s.body: s.R[b], s.T[b] = full[2][b]
        s.follow(); e = np.linalg.norm(s.skin() - s.X, axis=2); print(f'   {s.name}: rms {np.sqrt((e ** 2).mean()) * 1000:.1f} mm, 95% {np.percentile(e, 95) * 1000:.1f}, worst {e.max() * 1000:.0f}', flush=True); return s
    def follow(s, sweeps=6):
        """the extra joints for the frames in s.X, weights and bind shape as they are"""
        for h in s.help: w = s.W[:, s.names.index(h)]; s.R[h], s.T[h] = kabsch(s.P, s.X, w + 1e-9)
        s.joints(sweeps)
    def normals(s):
        """normals of the bind shape that come out right after skinning, on average over all frames"""
        R, _ = s.stack(); N = np.zeros((s.n, 3))
        for f in range(0, s.F, 2): n = vnormals(s.X[f], s.g.F); N += s.gain[f] * np.einsum('vb,bji,vj->vi', s.W, R[f], n)
        return unit(N)

def on_seat(X, clip):
    """the simulation let the stone lie 3 cm lower, because the body sinks in a little: what hangs below its edge comes up again"""
    if clip not in ('work', 'notice', 'letgo', 'sit', 'cup', 'sitcup'): return X
    x0, x1 = clips.WORK['plank'] if clip in ('work', 'notice') else (-9., clips.SIT['edge']); x, z = X[..., 0], X[..., 2]; t = smoothstep(x0 - .03, x0 + .01, x) * (1 - smoothstep(x1 - .01, x1 + .03, x)); X = X.copy(); X[..., 2] = np.where(z < .03, z * (1 - t) + t * (.002 + np.maximum(z + .03, 0) * .4667), z); return X

def rim(F, n):
    """the two neighbours of every corner on an open edge"""
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); u, i, c = np.unique(np.sort(e, 1) @ [1 << 20, 1], return_index=True, return_counts=True); e = e[i[c == 1]]; nx, pv = np.full(n, -1), np.full(n, -1); nx[e[:, 0]] = e[:, 1]; pv[e[:, 1]] = e[:, 0]; k = np.where((nx >= 0) & (pv >= 0))[0]; return k, nx[k], pv[k]

def even(X, R, L, lab, sat=None):
    """cuffs and hems run evenly: every open edge is smoothed along itself without getting shorter, the cloth next to it follows. The hem of the T-shirt keeps more of its waves"""
    k, a, b = R; q = lab[k] != 'neck'; k, a, b = k[q], a[q], b[q]; Y = X.copy(); m = np.zeros(X.shape[1], bool); m[k] = True; often = np.where(lab[k] == 'cuff', 12, 6 if len(lab) < 1500 else 2)
    for r in range(12):
        w = (r < often).astype(float)[None, :, None]
        for s in (.5, -.53): Y[:, k] += s * w * (.5 * (Y[:, a] + Y[:, b]) - Y[:, k])
    c = np.cos(np.radians(150)) if len(lab) < 1500 else np.where(lab[k] == 'cuff', np.cos(np.radians(150)), 2.)           # no corner sharper than this in the hems of the shorts and in the cuffs
    for r in range(40):
        q = (unit(Y[:, a] - Y[:, k]) * unit(Y[:, b] - Y[:, k])).sum(2) > c
        if not q.any(): break
        Y[:, k] += .4 * q[..., None] * (.5 * (Y[:, a] + Y[:, b]) - Y[:, k])
    if sat is not None:                                                         # sitting down: the corner of the legs at the inseam runs in a wide bow, or it hangs down between his legs like a little tail
        i = np.full(X.shape[1], -1); i[k] = np.arange(len(k)); a2, b2 = a[i[a]], b[i[b]]; Z = Y.copy()
        for r in range(80):
            q = (unit(Z[:, k] - Z[:, a2]) * unit(Z[:, b2] - Z[:, k])).sum(2) < np.cos(np.radians(48))
            if not q.any(): break
            Z[:, k] += .25 * q[..., None] * (.5 * (Z[:, a2] + Z[:, b2]) - Z[:, k]); q = np.maximum(q, .5 * np.maximum(q[:, i[a]], q[:, i[b]])); Z[:, k] += .25 * q[..., None] * (.5 * (Z[:, a] + Z[:, b]) - Z[:, k])
        nx = dict(zip(k, a)); loops = []; todo = set(k.tolist())
        while todo:
            l = [todo.pop()]
            while nx[l[-1]] != l[0]: l.append(nx[l[-1]])
            todo -= set(l); loops.append(np.array(l))
        for l in sorted(loops, key=len)[:2]:                                     # the two legs, not the waist: straight from the innermost corner to the lowest one
            m_ = len(l)
            for f in np.where(sat > 0)[0]:
                P = Z[f, l]; i0, i1 = int(np.argmin(np.abs(P[:, 1]))), int(np.argmin(P[:, 2])); d = (i1 - i0) % m_; st = 1 if d <= m_ / 2 else -1; way = [(i0 + st * j) % m_ for j in range(1, d if st > 0 else m_ - d)]; y0, y1, z0 = abs(P[i0, 1]), abs(P[i1, 1]), min(P[i0, 2], .010)
                if way and y1 > y0: Z[f, l[way], 2] = np.maximum(P[way, 2], z0 + (P[i1, 2] - z0) * np.clip((np.abs(P[way, 1]) - y0) / (y1 - y0), 0, 1))
        Y += sat[:, None, None] * (Z - Y)
    D = Y - X
    for _ in range(3): D = np.where(m[None, :, None], D, .8 * np.stack([L @ D[..., i].T for i in range(3)], 2).transpose(1, 0, 2))
    return X + D

def unfold(X, F, L, R, rounds=24):
    """a fold that is narrower than the coarse grid would turn triangles over and give dark spots: it is ironed until every triangle looks outwards; no thorns in the hems"""
    n = len(X); idx = F.ravel(); left = 0; k, a, b = R
    for r in range(rounds):
        t = (unit(X[a] - X[k]) * unit(X[b] - X[k])).sum(1); q = t > -.6; d = np.zeros_like(X); d[k[q]] = .5 * (.5 * (X[a[q]] + X[b[q]]) - X[k[q]]); X = X + d
        fn = np.cross(X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]); v = np.stack([np.bincount(idx, np.repeat(fn[:, k_], 3), n) for k_ in range(3)], 1); v = unit(v); v = unit(v + L @ v); v = unit(v + L @ v); bad = (unit(fn) * v[F].mean(1)).sum(1) < .5; left = int(bad.sum())
        if not left and not q.any(): break
        m = np.zeros(n); m[F[bad]] = 1; m = np.maximum(m, .6 * np.minimum(L @ m * 3, 1)); X = X + .7 * m[:, None] * (L @ X - X)
    return X, left

def seated(at, n):
    """1 in the frames in which he sits on the stone, 0 elsewhere"""
    w = np.zeros(n)
    for c, s in at.items():
        if c in ('sit', 'sitcup', 'cup'): w[s] = 1
        if c == 'letgo': w[s] = smoothstep(26, 50, np.arange(s.stop - s.start))
    return w

class Apart:
    """keeps the layers a good centimetre apart in every frame before the fit, so that what the fit loses does not let one layer through the next"""
    GAP = dict(shorts=.014, tee=.011, vest=.014)
    def __init__(s, rig, cut):
        import drape; b = pose.load(); s.W = b['W'][:13380]; B = b['bones']; s.V = b['V'][:13380]; Ft = tri(b['F'][b['G'] == 'body']); Ft = Ft[(Ft < 13380).all(1)]; part = lambda *n: s.W[:, [i for i, x in enumerate(B) if x.startswith(n)]].sum(1) > .5
        def piece(m): F = Ft[m[Ft].all(1)]; u, i = np.unique(F, return_inverse=True); W = s.W[u]; j = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, j, 1); return dict(V=s.V[u], F=i.reshape(-1, 3), j=j, w=w / w.sum(1, keepdims=True))
        s.skin = dict(shorts=piece(part('thigh', 'calf', 'pelvis')), tee=piece(part('upperarm', 'lowerarm', 'clavicle', 'neck'))); s.cut = cut; s.S = {}; s.arm = s.GAP['tee'] + .007 * smoothstep(.34, .44, np.abs(cut['tee'].Pv[:, 0]))             # the sleeve stands off the arm a little more
        for k, g in cut.items(): N = adjacency(g.nv, g.F); L = sp.diags(1 / np.maximum(np.asarray(N.sum(1)).ravel(), 1)) @ N; s.S[k] = sp.csr_matrix(.5 * sp.eye(g.nv) + .5 * L)
    def body(s, k, M):
        q = s.skin[k]; B = (M[q['j']][:, :, :3] * q['w'][:, :, None, None]).sum(1); return np.einsum('vij,vj->vi', B[:, :, :3], q['V']) + B[:, :, 3], q['F']
    def push(s, k, X, Y, G, gap, it=2):
        n = vnormals(Y, G); S = np.vstack([Y, Y[G].mean(1)]); Sn = np.vstack([n, unit(n[G].sum(1))]); tr = cKDTree(S); F = s.cut[k].F
        for _ in range(it):
            d, j = tr.query(X, 3); w = 1 / (d + .003); w /= w.sum(1, keepdims=True); N = unit((Sn[j] * w[..., None]).sum(1)); h = (((X[:, None] - S[j]) * Sn[j]).sum(2) * w).sum(1); ok = (d[:, 0] < .045) & ((vnormals(X, F) * N).sum(1) > -.2); need = np.where(ok & (h < gap), np.minimum(gap - h, .02), 0)[:, None] * N; q = need
            for _ in range(3): q = s.S[k] @ q
            X = X + np.maximum(1, np.linalg.norm(need, axis=1) / np.maximum(np.linalg.norm(q, axis=1), 1e-6)).clip(1, 1.8)[:, None] * q
        return X
    def frame(s, k, X, M, under=None):
        """one layer off the body and off the layer below (as the browser will show it)"""
        if k == 'shorts': return s.push(k, X, *s.body(k, M), s.GAP[k])
        if k == 'vest': return s.push(k, s.push(k, X, under['shorts'], s.cut['shorts'].F, s.GAP[k]), under['tee'], s.cut['tee'].F, s.GAP[k])
        return s.push(k, s.push(k, X, under['shorts'], s.cut['shorts'].F, s.GAP[k]), *s.body(k, M), s.arm)

LINKS = dict(notice=('work', 'work'), letgo=('brace', 'sit'), cup=('sitcup', 'sitcup'))                  # a clip that is played once begins and ends like these loops
CHANGE = dict(notice=(0, 1), letgo=(6, 28), cup=(0, 1))                                                  # frames in which the clothes change from the one usual place to the other
USUAL = dict(shorts=dict(sit='work', sitcup='work'))                                                       # in these clips a garment hangs as it does in another one (the simulated shorts had slid up the left thigh)
def link(X, at):
    """the first and the last frame of a clip that is played once are the same as in the loops before and after it"""
    for c, (a, z) in LINKS.items():
        if {c, a, z} <= set(at): m = at[c].stop - at[c].start; f = np.arange(m); t0, t1 = 1 - smoothstep(0, 12, f), smoothstep(m - 17, m - 1, f); x = X[at[c]].copy(); X[at[c]] = x + (X[at[a].start] - x[0]) * t0[:, None, None] + (X[at[z].start] - x[-1]) * t1[:, None, None]
    return X
def targets(rig, h, names=ORDER, layers=('shorts', 'tee', 'vest'), src=WORK):
    """coarse cloth in every frame of every clip -> {layer: X}, body motion {bone: (R, T)}, gain per frame, {clip: slice}"""
    import asset; X = {k: [] for k in layers}; M, gain, at, n = [], [], {}, 0; op = {k: lookup(rig, k, h) for k in layers}
    for c in names:
        if not os.path.exists(f'{src}/sim_{c}.npz'): continue
        d = np.load(f'{src}/sim_{c}.npz'); m = len(d['M']); at[c] = slice(n, n + m); n += m; M.append(d['M']); gain += [GAIN[c]] * m
        for k in layers: x = d[k].astype(float); X[k].append(on_seat((op[k] @ x.transpose(1, 0, 2).reshape(x.shape[1], -1)).reshape(-1, m, 3).transpose(1, 0, 2), c))
    M = np.concatenate(M); X = {k: np.concatenate(v) for k, v in X.items()}
    return X, M, {b: (M[:, i, :3, :3], M[:, i, :3, 3]) for i, b in enumerate(rig.bones)}, np.array(gain), at

def settle(rig, cut, lay, fit, names, gap=.010, rounds=3, pull=25.):
    """last touch: in every frame the extra joints give way a little where a lower layer still comes through (lay: the finished shapes)"""
    import asset; from scipy.ndimage import gaussian_filter1d; ap = Apart(rig, cut); n = len(fit['M'][rig.bones[0]][0]); loops = [c for c in fit['at'] if c not in LINKS]
    for r in range(rounds):
        for k, under in (('shorts', ('legs',)), ('tee', ('shorts', 'arms')), ('vest', ('shorts', 'tee'))):
            J = fit['fit'][k]; l = lay[k]; use = [names[i] for i in np.where((l['W'] > 1e-4).any(0))[0]]; W = l['W'][:, [names.index(q) for q in use]]; get = lambda q, i: fit['M'][q][i] if q in fit['M'] else J['RT'[i]][q]
            R = np.stack([get(q, 0) for q in use], 1); T = np.stack([get(q, 1) for q in use], 1); Y = np.einsum('vb,fbij,vj->fvi', W, R, l['P'], optimize=True) + np.einsum('vb,fbi->fvi', W, T); D = np.zeros_like(Y); hit = 0
            for f in range(n):
                M = asset.joint_mats(fit, rig, f); x = Y[f]
                for u in under: x = ap.push(k, x, asset.posed(M, lay[u]), lay[u]['F'], gap if u != 'arms' else gap * smoothstep(.26, .32, np.abs(cut[k].Pv[:, 0])) - .03 * (np.abs(cut[k].Pv[:, 0]) < .27), 1)
                D[f] = x - Y[f]; hit += (np.linalg.norm(D[f], axis=1) > .004).sum()
            for c, s in fit['at'].items(): D[s] = gaussian_filter1d(D[s], 1.0, axis=0, mode='wrap' if c in loops else 'nearest')
            X = Y + D; c = 1 + pull * smoothstep(.0005, .004, np.linalg.norm(D, axis=2)); print(f'   settle {r}: {k}: {hit / n:.1f} corners per frame pushed', flush=True)
            for _ in range(2):
                for h in J['help']:
                    if h not in use: continue
                    j = use.index(h); m = W[:, j] > 1e-4; w, P = W[m, j], l['P'][m]; old = np.einsum('fij,vj->fvi', J['R'][h], P) + J['T'][h][:, None]; q = X[:, m] - (Y[:, m] - w[None, :, None] * old); cw = c[:, m]; a = cw * w ** 2; A = a.sum(1); p_ = a @ P / A[:, None]; q_ = np.einsum('fv,fvi->fi', cw * w, q) / A[:, None]
                    H = np.einsum('fv,fvi,fvj->fij', cw * w, P[None] - p_[:, None], q - w[None, :, None] * q_[:, None]); U, _, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(np.einsum('fji,fkj->fik', Vt, U))); E = np.tile(np.eye(3), (n, 1, 1)); E[:, 2, 2] = d; Rn = np.einsum('fji,fjk,flk->fil', Vt, E, U); Tn = q_ - np.einsum('fij,fj->fi', Rn, p_); Y[:, m] += w[None, :, None] * (np.einsum('fij,vj->fvi', Rn, P) + Tn[:, None] - old); J['R'][h], J['T'][h] = Rn, Tn
    return fit

def stand(rig, res, tag='relaxed'):
    """extra joints for one of the still poses (its clothes come from drape.py): {joint: (R, T)}, corners"""
    d = np.load(f'{WORK}/{tag}.npz'); m = pose.POSES[tag](rig).mats(); out = {}
    for k, r in res.items():
        f = Fit.__new__(Fit); f.name, f.names, f.help, f.W, f.P, f.n, f.F = k, r['names'], r['help'], r['W'], r['P'], len(r['P']), 1; f.X = (lookup(rig, k) @ d[k])[None]; f.R = {b: m[i][None, :3, :3] for i, b in enumerate(rig.bones)}; f.T = {b: m[i][None, :3, 3] for i, b in enumerate(rig.bones)}; f.follow(); out.update({h: (f.R[h][0], f.T[h][0]) for h in f.help})
    return out

# metres the clothes may leave their usual place on the body; `sleeve`, `strap`: the same for the sleeves and for the shoulders of the vest
CALM = dict(work=dict(tee=.040, sleeve=.030, vest=.050, strap=.020), notice=dict(tee=.045, sleeve=.025, vest=.055, strap=.022), pull=dict(tee=.090, sleeve=.030), run=dict(tee=.090, sleeve=.025, vest=.075, strap=.030), brace=dict(tee=.090, sleeve=.025, vest=.055, strap=.020),
            letgo=dict(tee=.035, sleeve=.022, vest=.075, strap=.018, shorts=.030), sit=dict(shorts=.020, vest=.055, strap=.012), sitcup=dict(shorts=.020, vest=.055, strap=.012), cup=dict(tee=.045, sleeve=.030, vest=.055, strap=.015, shorts=.020))
def calm(f, W0, at):
    """when he drops, the T-shirt would fly up to his ribs: every corner keeps within a hand's breadth of where it usually sits on him"""
    R, T = f.stack(f.body); B = np.einsum('vb,fbij->fvij', W0, R); home = np.einsum('fvij,vj->fvi', B, f.P) + np.einsum('vb,fbi->fvi', W0, T); X = f.X.copy(); off = lambda s: np.einsum('fvji,fvj->fvi', B[s], X[s] - home[s])
    for c in sorted(at, key=lambda c: c in LINKS):                                                         # first the loops, then the clips between them
        s = at[c]; lim = CALM.get(c, {})
        if f.name not in lim: continue
        t = smoothstep(.29, .40, np.abs(f.g.Pv[:, 0])) if f.name == 'tee' else smoothstep(1.16, 1.30, f.g.Pv[:, 1]) if f.name == 'vest' else np.zeros(f.n); far = lim.get(dict(tee='sleeve', vest='strap').get(f.name), lim[f.name]); r = (lim[f.name] * (1 - t) + far * t)[None, :, None]; d = off(s); a, z = LINKS.get(c, (c, c)); m = np.median(d, 0)[None]; own = m; u_ = USUAL.get(f.name, {}).get(c)
        if u_ in at: m = np.median(off(at[u_]), 0)[None]
        if a != c and {a, z} <= set(at): u = smoothstep(*CHANGE[c], np.arange(len(d)))[:, None, None]; m = off(slice(at[a].start, at[a].start + 1)) * (1 - u) + off(slice(at[z].start, at[z].start + 1)) * u
        q = d - (own if u_ in at else m); n = np.linalg.norm(q, axis=2, keepdims=True); k = np.where(n > .5 * r, (.5 * r + .5 * r * np.tanh((n - .5 * r) / (.5 * r))) / np.maximum(n, 1e-9), 1.); X[s] = home[s] + np.einsum('fvij,fvj->fvi', B[s], m + q * k); print(f'   {f.name} in {c}: furthest {n.max() * 100:.0f} cm, now {(n * k).max() * 100:.0f} cm')
    return link(X, at)

def main(h=.0115, names=ORDER, src=WORK, out_=None):
    import asset; t = time.time(); b = pose.load(); rig = pose.Rig(b); X, M4, M, gain, at = targets(rig, h, names, src=src); print('targets', {k: v.shape for k, v in X.items()}, round(time.time() - t), 's', flush=True); out = {}; cl = {k: asset.ClothLo(k, rig, b) for k in X}; W0 = {}
    for k, c in cl.items(): w = c.W[:, [rig.bones.index(q) for q in BODY[k]]]; W0[k] = w / np.maximum(w.sum(1, keepdims=True), 1e-9); X[k] = calm(Fit(k, rig, c.lo, X[k], M, W0[k], gain), W0[k], at)
    ap = Apart(rig, {k: c.lo for k, c in cl.items()}); under = {}
    for k, c in cl.items():                                                      # from the skin outwards: every layer makes way for what is left of the one below after its fit
        N = adjacency(c.lo.nv, c.lo.F); L = sp.diags(1 / np.maximum(np.asarray(N.sum(1)).ravel(), 1)) @ N; Rm = rim(c.lo.F, c.lo.nv) if k != 'vest' else [np.zeros(0, int)] * 3; left = 0                 # the corners of the vest are square
        if k != 'vest': X[k] = even(X[k], Rm, L, np.array([str(q) for q in c.lo.labv]), seated(at, len(X[k])) if k == 'shorts' else None)
        for i in range(len(M4)): x, q = unfold(X[k][i], c.lo.F, L, Rm); left += q; X[k][i] = ap.frame(k, x, M4[i], {q: u[i] for q, u in under.items()})
        print(f'   {k}: {left / len(M4):.1f} triangles per frame still turned over', round(time.time() - t), 's', flush=True)
        f = Fit(k, rig, c.lo, X[k], M, W0[k], gain).solve(); under[k] = f.skin(); e = np.linalg.norm(under[k] - f.X, axis=2)
        print('  ', k, {c_: f'{np.sqrt((e[s] ** 2).mean()) * 1000:.1f}/{np.percentile(e[s], 99) * 1000:.0f}' for c_, s in at.items()}, round(time.time() - t), 's', flush=True); out[k] = dict(names=f.names, help=f.help, W=f.W, P=f.P, N=f.normals(), R={q: f.R[q] for q in f.help}, T={q: f.T[q] for q in f.help}, X=X[k].astype('f4'))
    pickle.dump(dict(at=at, fit=out, M={k: v for k, v in M.items()}), open(out_ or f'{WORK}/fit.pkl', 'wb')); return out, at

if __name__ == '__main__': import fit; fit.main()
