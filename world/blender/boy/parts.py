"""All parts of the figure in the rest pose, high resolution: geometry, colour, roughness, which bone they hang on."""
import numpy as np, pickle
from common import *
import body as bodymod, pose, head, feet, garments
from head import subdivide, tube, orient, merge

COL = dict(skin='#b5815f', lip='#7f4b3d', skin2='#a86c4e', patka='#0f1013', hair='#1d1411', white='#d8cec2', iris='#3a2114', pupil='#060505',
           rim='#131417', metal='#8f9297', tee='#232c40', rib='#1f2739', shorts='#b59c78', sock='#101114', vest='#d2ff3a', bind='#b9e62a', band='#c3c8cc',
           sole='#cdb592', leather='#57301f', tongue='#48261a', lining='#c4ad86', lace='#e6e0d4', eyelet='#a69c88', steel='#b9bcc0', dial='#0c0d10', wood='#8a5f3a', cup='#c2c5c9', tea='#8a4f2a', rope='#b49a6c')
ROUGH = dict(skin=.62, lip=.55, skin2=.62, patka=.68, hair=.72, white=.30, iris=.22, pupil=.15, rim=.38, metal=.34, tee=.90, rib=.92, shorts=.84, sock=.94, vest=.62, bind=.66, band=.38,
             sole=.82, leather=.50, tongue=.58, lining=.90, lace=.88, eyelet=.40, steel=.28, dial=.25, wood=.7, cup=.25, tea=.30, rope=.9)
METAL = dict(metal=.9, eyelet=.9, steel=1., cup=1.)

class Part:
    def __init__(s, name, V, F, col, W=None, bone=None, vcol=None, uv=None, group=None):
        s.name, s.V, s.F, s.col, s.W, s.bone, s.vcol, s.uv = name, np.asarray(V, float), np.asarray(F), col, W, bone, vcol, uv; s.group = group or name

def sub(V, F, W, n=1):
    """subdivide together with weights"""
    k = V.shape[1]; X, T = subdivide(np.hstack([V, W]), F, n); return X[:, :k], T, X[:, k:]

def cut(V, F, keep):
    F = F[keep[F].all(1)]; u, inv = np.unique(F, return_inverse=True); return V[u], inv.reshape(-1, 3), u

def boot_weights(V, rest, S, bones):
    """foot, toes and a soft ankle"""
    a = rest[f'foot_{S}']; z, x = V[:, 2], V[:, 0]; c = smoothstep(.095, .175, z) * .85; t = smoothstep(.065, .125, x - a[0]) * (1 - smoothstep(.05, .09, z) * .5); W = np.zeros((len(V), len(bones)))
    W[:, bones.index(f'calf_{S}')] = c; W[:, bones.index(f'ball_{S}')] = (1 - c) * t; W[:, bones.index(f'foot_{S}')] = (1 - c) * (1 - t); return W

def wrist(b, S, back):
    """frame and half axes of the wrist, `back` metres up from the joint"""
    r = b['head']; a = unit(r[f'hand_{S}'] - r[f'lowerarm_{S}']); c = r[f'hand_{S}'] - a * back; V = b['V'][:13380]
    W = b['W'][:13380]; B = b['bones']; w = W[:, B.index(f'lowerarm_{S}')] + W[:, B.index(f'lowerarm_twist_{S}')] + W[:, B.index(f'hand_{S}')]; P = V[(np.abs((V - c) @ a) < .008) & (w > .5)]
    rig = pose.Rig(b); n = rig.h[S]['n']; n = unit(n - a * (n @ a)); w_ = np.cross(a, n); q = P - P.mean(0); c = P.mean(0); return c, a, n, w_, np.abs(q @ n).max(), np.abs(q @ w_).max()

def kara(b):
    c, a, n, w, rn, rw = wrist(b, 'r', .004); t = np.linspace(0, 2 * np.pi, 48, endpoint=False); R = .0375; off = n * (rn - R + .0042) * -1 * -1 * .0
    ax = unit(a + .28 * n); u = unit(n - ax * (n @ ax)); v = np.cross(ax, u); P = c + u * 0.0 + (np.cos(t)[:, None] * u * R + np.sin(t)[:, None] * v * R); V, F = tube(P, .0029, 10, up=ax, closed=True); return V, orient(V, F)

def watch(b):
    c, a, n, w, rn, rw = wrist(b, 'l', .030); t = np.linspace(0, 2 * np.pi, 44, endpoint=False); gap = .0022
    P = c + np.cos(t)[:, None] * -n * (rn + gap) + np.sin(t)[:, None] * w * (rw + gap); out = {}
    links = .0016 + .00035 * (np.arange(44) % 2); V, F = tube(P, np.c_[np.full(44, .0098), links], 8, up=a, closed=True); band = (V, orient(V, F))
    o = c - n * (rn + gap); ex, ey, ez = a, np.cross(-n, a), -n; k = 30; th = np.linspace(0, 2 * np.pi, k, endpoint=False)
    def lathe(pr):
        V = np.array([o + (np.cos(h) * ex + np.sin(h) * ey) * r + ez * z for r, z in pr for h in th]); F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(pr) - 1) for j in range(k)]; return V, orient(V, np.array(F))
    case = lathe([(.0, -.002), (.0190, -.001), (.0206, .0015), (.0206, .0068), (.0198, .0090), (.0172, .0098), (.0166, .0086), (.0, .0086)]); dial = lathe([(0, .0080), (.0160, .0082), (.0160, .0089), (0, .0089)])
    return merge([band, case]), dial

def skin_shade(V, N, b):
    """a hand-painted feel: warmer ears, nose, knuckles, knees and elbows, quieter elsewhere"""
    H = head.Head(b); c = np.tile(srgb(COL['skin']), (len(V), 1)); warm = np.zeros(len(V))
    def spot(p, r, k): nonlocal warm; warm = np.maximum(warm, k * np.exp(-(np.linalg.norm(V - p, axis=1) / r) ** 2))
    spot(H.nose, .024, .75); m = b['head']
    for S, sg in (('l', 1), ('r', -1)):
        spot(np.array([H.ear_x, sg * .098, (H.ear_top + H.ear_lo) / 2]), .030, .8); spot(np.array([.085, sg * .055, H.nose[2] + .012]), .028, .45); spot(m[f'calf_{S}'] + [.05, 0, .01], .055, .5)
        for f in ('index', 'middle', 'ring', 'pinky', 'thumb'):
            spot(m[f'{f}_01_{S}'], .014, .5); spot(m[f'{f}_02_{S}'], .011, .55); spot(m[f'{f}_03_{S}'], .009, .5); spot(b['tail'][f'{f}_03_{S}'], .012, .55)
    t = srgb('#a65f48'); return c * (1 - warm[:, None]) + t * warm[:, None]

def build():
    b = bodymod.build(); pose.add_twist(b); pickle.dump(b, open(f'{WORK}/body.pkl', 'wb')); B = b['bones']; P = []; rest = b['head']
    Ft = tri(b['F'][b['G'] == 'body']); V, W = b['V'][:13380], b['W'][:13380]; h = head.build(b); H = h['H']; pk = h['patka']
    def wsum(*names): return W[:, [B.index(n) for n in names]].sum(1)
    # skin: head and neck (not under the cloth), arms from above the elbow, legs from the hem to the sock
    c, E = pk['c'], pk['edge']; az = np.arctan2(V[:, 1], V[:, 0] - c[0]); ea = np.arctan2(E[:, 1], E[:, 0] - c[0]); o = np.argsort(ea); ze = np.interp(az, ea[o], E[o, 2], period=2 * np.pi)
    under = (V[:, 2] > ze + .020) & (V[:, 2] > H.ear_lo); inner = np.zeros(len(V), bool)
    hd = (V[:, 2] > rest['neck_01'][2] - .15) & (np.abs(V[:, 1]) < .135) & ~under; arms = np.zeros(len(V), bool); legs = (V[:, 2] < .785) & (V[:, 2] > rest['foot_l'][2] + .175) & (np.abs(V[:, 1]) < .30)
    for S in 'lr':
        a = unit(rest[f'lowerarm_{S}'] - rest[f'upperarm_{S}']); arms |= ((V - rest[f'lowerarm_{S}']) @ a > -.200) & (wsum(f'upperarm_{S}', f'lowerarm_{S}', f'lowerarm_twist_{S}', f'hand_{S}', *[f'{f}_0{j}_{S}' for f in ('index', 'middle', 'ring', 'pinky', 'thumb') for j in (1, 2, 3)]) > .6)
        legs &= True
    for nm, k in (('head', hd), ('arms', arms & ~hd), ('legs', legs & ~arms)):
        v, f, u = cut(V, Ft, k); v, f, w = sub(v, f, W[u], 1); bd = np.zeros(len(v), bool); e = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); ue, ct = np.unique(e, axis=0, return_counts=True); bd[ue[ct == 1].ravel()] = True
        v = smooth(v, f, 3 if nm != 'arms' else 2, .45, mask=(~bd).astype(float)); P.append(Part(nm, v, f, 'skin', W=w, vcol=skin_shade(v, None, b)))
    # the inside of the mouth is never seen
    hp = P[0]; keep = ~((np.abs(hp.V[:, 1]) < .035) & (hp.V[:, 2] > H.nose[2] - .075) & (hp.V[:, 2] < H.nose[2] - .012) & (hp.V[:, 0] < H.nose[0] - .040) & (hp.V[:, 0] > .045))
    v, f, u = cut(hp.V, hp.F, keep); hp.V, hp.F, hp.W, hp.vcol = v, f, hp.W[u], hp.vcol[u]
    # socks: a ribbed tube on the measured leg, slightly slouched, with a cuff
    top, low = rest['foot_l'][2] + .212, rest['foot_l'][2] + .035; nu, nv = 156, 74
    for S, sg in (('l', 1), ('r', -1)):
        k = (V[:, 2] < .44) & (V[:, 2] > .05) & (V[:, 1] * sg > 0); L_, lf, _ = cut(V, Ft, k); L_, lf = subdivide(L_, lf, 3); L_ = smooth(L_, lf, 12, .5); L_ = L_[(L_[:, 2] > .07) & (L_[:, 2] < .40)]; ax = lambda z: np.c_[np.interp(z, zc, cx), np.interp(z, zc, cy)]
        zc = np.linspace(.09, .38, 16); cx = [np.ptp(L_[np.abs(L_[:, 2] - q) < .018][:, 0]) / 2 + L_[np.abs(L_[:, 2] - q) < .018][:, 0].min() for q in zc]; cy = [np.ptp(L_[np.abs(L_[:, 2] - q) < .018][:, 1]) / 2 + L_[np.abs(L_[:, 2] - q) < .018][:, 1].min() for q in zc]
        d = L_[:, :2] - ax(L_[:, 2]); t_, r_ = np.arctan2(d[:, 1], d[:, 0]), np.hypot(d[:, 0], d[:, 1]); pts = np.vstack([np.c_[(t_ + o) * .05, L_[:, 2]] for o in (-2 * np.pi, 0, 2 * np.pi)]); val = np.tile(r_, 3)
        from scipy.interpolate import LinearNDInterpolator
        th = np.linspace(-np.pi, np.pi, nu, endpoint=False); z = np.r_[np.linspace(low, top, nv - 4), top + .0014, top + .0012, top - .002, top - .012]; R = LinearNDInterpolator(pts, val)(*[q.ravel() for q in np.meshgrid(th * .05, z, indexing='ij')]).reshape(nu, nv)
        for _ in range(6): R[:, 1:-1] = .5 * R[:, 1:-1] + .25 * (R[:, 2:] + R[:, :-2]); R = .5 * R + .25 * (np.roll(R, 1, 0) + np.roll(R, -1, 0))
        rib = .00075 * np.abs(np.cos(th * 26))[:, None]; cuff = .0010 * smoothstep(top - .028, top - .026, z); sl = .0016 * np.sin((z[None] + .006 * np.sin(th * 2 + sg)[:, None] + .004 * np.sin(th * 3)[:, None]) / .0155 * np.pi) * smoothstep(top - .055, top - .11, z)[None]
        off = .0030 + rib + cuff[None] + sl; off[:, -4] -= .0008; off[:, -3] = .0016; off[:, -2] = .0002; off[:, -1] = -.0015; R = R + off; c2 = ax(z); G_ = np.zeros((nu, nv, 3)); G_[..., 0] = c2[None, :, 0] + R * np.cos(th)[:, None]; G_[..., 1] = c2[None, :, 1] + R * np.sin(th)[:, None]; G_[..., 2] = z[None]
        v = G_.reshape(-1, 3); f = tri(head.grid_faces(nu, nv)); f = f if np.einsum('ij,ij->i', vnormals(v, f), v - np.c_[ax(v[:, 2]), v[:, 2]]).mean() > 0 else f[:, ::-1]
        from scipy.spatial import cKDTree
        dd, q = cKDTree(V).query(v, 6); ww = 1 / (dd + .004); ww /= ww.sum(1, keepdims=True); w = np.einsum('vk,vkb->vb', ww, W[q]); P.append(Part(f'sock_{S}', v, f, 'sock', W=w, group='sock')); P[-1].grid = (nu, nv)
    # boots
    bt = feet.both(rest)
    for S in 'lr':
        for k, (v, f) in bt[S].items(): P.append(Part(f'{k}_{S}', v, tri(f), k, W=boot_weights(v, rest, S, B), group=k))
    # head pieces
    for k in ('cloth', 'knob', 'cord', 'knot'): P.append(Part(k, pk[k]['V'], tri(pk[k]['F']), 'patka', bone='head'))
    P[-4].grid = (pk['cloth']['nu'], pk['cloth']['nv']); P[-3].grid = (pk['knob']['nu'], pk['knob']['nv'])
    P.append(Part('beard', h['beard']['V'], h['beard']['F'], 'hair', bone='head')); P[-1].soft = h['beard']['soft']; P.append(Part('lip', h['lip']['V'], tri(h['lip']['F']), 'lip', bone='head')); P.append(Part('brows', h['brows']['V'], tri(h['brows']['F']), 'hair', bone='head'))
    e = h['eyes']; a = e['ang'][:, None]; P.append(Part('eyes', e['V'], tri(e['F']), 'white', bone='head', vcol=np.where(a < .20, srgb(COL['pupil']), np.where(a < .50, srgb(COL['iris']), srgb(COL['white'])))))
    P.append(Part('rim', h['rim']['V'], tri(h['rim']['F']), 'rim', bone='head')); P.append(Part('metal', h['metal']['V'], tri(h['metal']['F']), 'metal', bone='head'))
    v, f = kara(b); P.append(Part('kara', v, tri(f), 'steel', bone='lowerarm_twist_r')); (v, f), (v2, f2) = watch(b); P.append(Part('watch', v, tri(f), 'steel', bone='lowerarm_twist_l')); P.append(Part('dial', v2, tri(f2), 'dial', bone='lowerarm_twist_l'))
    pickle.dump((b, P, H.__dict__), open(f'{WORK}/parts.pkl', 'wb')); return b, P, H

def posed(part, M, bones):
    if part.bone: m = M[bones.index(part.bone)]; return part.V @ m[:3, :3].T + m[:3, 3]
    return pose.skin(M, part.W, part.V)

def cloth_colours(g):
    """colour name per triangle of a garment, from the pattern"""
    c = g.P[g.T].mean(1); out = np.full(len(g.T), {'tee': 'tee', 'shorts': 'shorts', 'vest': 'vest'}[g.name], object)
    if g.name == 'vest':
        (b0, b1), (b2, b3) = garments.BANDS['h']; v0, v1 = garments.BANDS['v']; y, z = np.abs(c[:, 0]), c[:, 1]; out[((z > b0) & (z < b1)) | ((z > b2) & (z < b3)) | ((y > v0) & (y < v1) & (z > b1))] = 'band'
    if g.name == 'tee':
        seg = [g.P[(g.lab == 'neck') & (g.pid == k)] for k in (0, 1)]; 
        for k in (0, 1):
            q = seg[k][np.argsort(seg[k][:, 0])]; d = garments.dist_poly(q, c); out[(d < .019) & (g.pid[g.T[:, 0]] == k)] = 'rib'
    return out

if __name__ == '__main__':
    import parts; b, P, H = parts.build()                      # through the module, so that the pickle finds its class
    for p in P: print(p.name, len(p.V), len(p.F))
