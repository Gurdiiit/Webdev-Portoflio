"""Writes the plain GLB (floats); pack.mjs then quantises and compresses it. One skinned mesh, one skeleton, one material.
   glTF axes: x forward, y up, his left is -z."""
import sys, json, struct, io, pickle, numpy as np
from common import *
import pose
C3 = np.array([[1., 0, 0], [0, 0, 1], [0, -1, 0]])                          # Blender -> glTF
MASK = dict(band=0., skin=.5, lip=.5)                                       # alpha of the vertex colour

def quat(R):
    """rotation matrices (n,3,3) -> xyzw, neighbouring frames on the same side"""
    from scipy.spatial.transform import Rotation as Ro
    q = Ro.from_matrix(R).as_quat()
    for i in range(1, len(q)):
        if (q[i] * q[i - 1]).sum() < 0: q[i] = -q[i]
    return q if q[0, 3] >= 0 else -q

class Skeleton:
    """joints without rest rotation: the local rotation of a joint is the turn relative to its parent, the local offset is fixed"""
    def __init__(s, rig):
        s.names = ['root'] + list(rig.bones); s.parent = {'root': None, **{b: (rig.parent[b] or 'root') for b in rig.bones}}; s.rest = {'root': np.zeros(3), **{b: np.array(rig.rest[b]) for b in rig.bones}}; s.hidden = set(); s.turn = {}
    def add(s, name, parent, at, hidden=False, turn=None):
        """an extra joint that rides on `parent`; `turn`: fixed rotation relative to it"""
        s.names.append(name); s.parent[name] = parent; s.rest[name] = np.array(at, float); s.hidden |= {name} if hidden else set()
        if turn is not None: s.turn[name] = np.array(turn)
        return s

STEP = dict(sit=3, sitcup=3, cup=2)                                            # slow clips need fewer keys: every third, every second frame

class Out:
    def __init__(s): s.bin = bytearray(); s.views = []; s.acc = []
    def view(s, b, target=None):
        while len(s.bin) % 4: s.bin += b'\0'
        v = dict(buffer=0, byteOffset=len(s.bin), byteLength=len(b)); s.bin += b
        if target: v['target'] = target
        s.views.append(v); return len(s.views) - 1
    def put(s, a, kind, target=None, norm=False, mm=False):
        a = np.ascontiguousarray(a); ct = {'float32': 5126, 'uint8': 5121, 'uint16': 5123, 'uint32': 5125, 'int8': 5120, 'int16': 5122}[a.dtype.name]; d = dict(bufferView=s.view(a.tobytes(), target), componentType=ct, count=len(a), type=kind)
        if norm: d['normalized'] = True
        if mm: d['min'] = a.reshape(len(a), -1).min(0).tolist(); d['max'] = a.reshape(len(a), -1).max(0).tolist()
        s.acc.append(d); return len(s.acc) - 1

def write(path, mesh, sk, default, clips, images, extras=None):
    """mesh: V N UV C T J W (Blender axes, rest pose); default: {bone: (R, t or None)} world; clips: [(name, [frame dicts])] with {bone: (R world, p world, scale)}"""
    o = Out(); f4 = lambda a: np.asarray(a, 'f4'); idx = {n: i for i, n in enumerate(sk.names)}
    at = dict(POSITION=o.put(f4(mesh['V'] @ C3.T), 'VEC3', 34962, mm=True), NORMAL=o.put(f4(unit(mesh['N'] @ C3.T)), 'VEC3', 34962), TEXCOORD_0=o.put(f4(np.c_[mesh['UV'][:, 0], 1 - mesh['UV'][:, 1]]), 'VEC2', 34962), COLOR_0=o.put(f4(mesh['C']), 'VEC4', 34962), JOINTS_0=o.put(np.asarray(mesh['J'], 'u1'), 'VEC4', 34962), WEIGHTS_0=o.put(f4(mesh['W']), 'VEC4', 34962)); T = np.asarray(mesh['T'], 'u2').reshape(-1); ind = o.put(T, 'SCALAR', 34963)
    J = len(sk.names); ibm = np.tile(np.eye(4), (J, 1, 1)); ibm[:, :3, 3] = -np.array([sk.rest[n] for n in sk.names]) @ C3.T; ib = o.put(f4(ibm.transpose(0, 2, 1).reshape(J, 16)), 'MAT4')
    def local(fr):
        """world rotations and places of one frame -> per joint local quaternion matrix, offset"""
        R = {}; p = {}
        for n in sk.names: R[n], p[n] = fr[n][0], fr[n][1]
        out = {}
        for n in sk.names:
            q = sk.parent[n]
            out[n] = (R[n], p[n]) if q is None else (R[q].T @ R[n], R[q].T @ (p[n] - p[q]))
        return out
    nodes = []; d = local(default); Ls = [[local(f) for f in frames] for _, _, frames in clips]
    # a joint that stands still in a clip needs no track there when it stands as in the plain figure: the fingers of the plain figure take the shape they have most often
    for j in sk.names:
        if j.split('_')[0] not in ('index', 'middle', 'ring', 'pinky', 'thumb'): continue
        R = [np.array([f[j][0] for f in L]) for L in Ls]; still = [r[0] for r in R if np.abs(r - r[0]).max() < 2e-4]
        if still: n = [sum(np.abs(q - r).max() < 2e-3 for q in still) for r in still]; d[j] = (still[int(np.argmax(n))], d[j][1])
    for n in sk.names:
        R, t = d[n]; nodes.append(dict(name=n, translation=(C3 @ t).tolist(), rotation=quat((C3 @ R @ C3.T)[None])[0].tolist(), **({'scale': [0, 0, 0]} if n in sk.hidden else {}))); ch = [idx[m] for m in sk.names if sk.parent[m] == n]
        if ch: nodes[-1]['children'] = ch
    nodes.append(dict(name='boy', mesh=0, skin=0)); anims = []; tm = {}; count = [0, 0]
    for (name, loop, frames), L in zip(clips, Ls):
        n = len(L); A = dict(name=name, samplers=[], channels=[]); k = np.unique(np.r_[np.arange(0, n, STEP.get(name, 1)), n - 1]); L = [L[i] for i in k]; frames = [frames[i] for i in k]
        def time(one):
            q = (0,) if one else tuple(k)
            if q not in tm: tm[q] = o.put(f4(np.array(q) / 30.), 'SCALAR', mm=True)
            return tm[q]
        def track(j, path, a, kind, plain):
            a = f4(a); e = 2e-4 if path == 'rotation' else 5e-5; still = np.abs(a - a[0]).max() < e
            if still and min(np.abs(a[0] - plain).max(), np.abs(a[0] + plain).max() if path == 'rotation' else 9) < 2 * e: count[0] += 1; return
            a = a[:1] if still else a; count[1] += 1
            A['samplers'].append(dict(input=time(still), output=o.put(a, kind), interpolation='LINEAR')); A['channels'].append(dict(sampler=len(A['samplers']) - 1, target=dict(node=idx[j], path=path)))
        for j in sk.names:
            if j == 'root': continue
            R = np.array([f[j][0] for f in L]); t = np.array([f[j][1] for f in L]); N_ = nodes[idx[j]]; track(j, 'rotation', quat(C3 @ R @ C3.T), 'VEC4', np.array(N_['rotation'])); track(j, 'translation', t @ C3.T, 'VEC3', np.array(N_['translation']))
            if j in sk.hidden: s = np.array([[f[j][2]] * 3 if len(f[j]) > 2 else [0.] * 3 for f in frames]); track(j, 'scale', s, 'VEC3', np.zeros(3))
        anims.append(A)
    print('tracks', count[1], 'left out', count[0])
    tex, ims, ext = [], [], []
    for k, (mime, data) in images.items():
        ims.append(dict(name=k, mimeType=mime, bufferView=o.view(data))); i = len(ims) - 1
        if mime == 'image/webp': tex.append(dict(sampler=0, extensions=dict(EXT_texture_webp=dict(source=i)))); ext = ['EXT_texture_webp']
        elif mime == 'image/avif': tex.append(dict(sampler=0, extensions=dict(EXT_texture_avif=dict(source=i)))); ext = ['EXT_texture_avif']
        else: tex.append(dict(sampler=0, source=i))
    names = list(images); mat = dict(name='boy', doubleSided=True, pbrMetallicRoughness=dict(baseColorFactor=[1, 1, 1, 1], metallicFactor=1, roughnessFactor=1, metallicRoughnessTexture=dict(index=names.index('orm'))), normalTexture=dict(index=names.index('normal')))
    if mesh.get('ao'): mat['occlusionTexture'] = dict(index=names.index('orm'))
    g = dict(asset=dict(version='2.0', generator='boy/export.py'), scene=0, scenes=[dict(nodes=[0, len(nodes) - 1])], nodes=nodes, meshes=[dict(name='boy', primitives=[dict(attributes=at, indices=ind, material=0, mode=4)])], skins=[dict(joints=list(range(J)), inverseBindMatrices=ib, skeleton=0)], materials=[mat], textures=tex, images=ims, samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], accessors=o.acc, bufferViews=o.views, animations=anims, buffers=[dict(byteLength=len(o.bin))])
    if ext: g['extensionsUsed'] = ext; g['extensionsRequired'] = ext
    if extras: g['asset']['extras'] = extras
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); b = bytes(o.bin) + b'\0' * (-len(o.bin) % 4)
    with open(path, 'wb') as f: f.write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(b)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(b), b'BIN\0') + b)
    print(path, round(os.path.getsize(path) / 1024), 'KB raw,', J, 'joints'); return g

def jw(W, names, sk):
    """dense weights over `names` -> 4 joints + weights, sum exactly 1"""
    k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w[w < 1e-4] = 0; w /= w.sum(1, keepdims=True); m = np.array([sk.names.index(n) for n in names]); j = m[k]; j[w == 0] = 0; return j, w

def encode(nm, orm):
    """images in the order the browser wants them: first row on top"""
    from PIL import Image
    a = lambda x: Image.fromarray((np.clip(x[::-1], 0, 1) * 255 + .5).astype('uint8')); b = io.BytesIO(); a(nm).save(b, 'JPEG', quality=86, subsampling=0, optimize=True); c = io.BytesIO(); s = orm.reshape(512, 2, 512, 2, 3).mean((1, 3)); a(s).save(c, 'PNG', optimize=True); print('normal', len(b.getvalue()) // 1024, 'KB, orm', len(c.getvalue()) // 1024, 'KB'); return dict(normal=('image/jpeg', b.getvalue()), orm=('image/png', c.getvalue()))

def hold_bones(sk, rig):
    """joints for the things in the right hand; local z (Blender) = axis of the thing, x = the side that strikes. Their size is 0 when they are not there"""
    import rope, props; from clips import CUP
    p = pose.pull(rig); c, w, n = rope.grip(p, 'r'); D = p.D2('hand_r'); h = rig.h['r']; r = rig.rest['hand_r']; sk.add('hammer', 'hand_r', r + D.T @ (c - p.p['hand_r']), hidden=True, turn=np.stack([h['f'], np.cross(h['w'], h['f']), h['w']], 1)); sk.add('cup', 'hand_r', r + h['f'] * CUP['grip'][0] + h['n'] * CUP['grip'][1], hidden=True, turn=np.stack([h['f'], np.cross(h['w'], h['f']), h['w']], 1)); return sk
SHOW = dict(work='hammer', notice='hammer', cup='cup', sitcup='cup')

def add_props(mesh, sk, slot):
    """hammer and tumbler behind the other triangles"""
    import props; from parts import COL
    for j, L in (('hammer', props.hammer()), ('cup', props.tumbler())):
        for V, T, m in L:
            # sharp edges: corners are split where faces meet at more than 50 degrees
            fn = unit(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])); ar = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); X, N, F = [], [], []; seen = {}
            for i, t in enumerate(T):
                f = []
                for v in t:
                    q = np.where((T == v).any(1))[0]; q = q[fn[q] @ fn[i] > .64]; n = unit((fn[q] * ar[q, None]).sum(0)); k = (int(v), *np.round(n, 2))
                    if k not in seen: seen[k] = len(X); X.append(V[v]); N.append(n)
                    f.append(seen[k])
                F.append(f)
            o = len(mesh['V']); n = len(X); J = np.zeros((n, 4), int); J[:, 0] = sk.names.index(j); W = np.zeros((n, 4)); W[:, 0] = 1; mesh['V'] = np.vstack([mesh['V'], np.array(X) + sk.rest[j]]); mesh['N'] = np.vstack([mesh['N'], N]); mesh['UV'] = np.vstack([mesh['UV'], np.tile(slot[m], (n, 1))]); mesh['C'] = np.vstack([mesh['C'], np.tile(np.r_[srgb(COL[m]), 1.], (n, 1))]); mesh['T'] = np.vstack([mesh['T'], np.array(F) + o]); mesh['J'] = np.vstack([mesh['J'], J]); mesh['W'] = np.vstack([mesh['W'], W])
    return mesh

def frame_of(p, sk, extra=None, show=None):
    """Pose -> {joint: (R, p, scale)}"""
    fr = {'root': (np.eye(3), np.zeros(3))}; M = None
    for n in sk.names:
        if n == 'root': continue
        if extra and n in extra: fr[n] = extra[n]; continue
        if n in p.rig.bones: fr[n] = (p.D2(n), p.p[n]); continue
        q = sk.parent[n]; R, t = fr[q][0], fr[q][1]; at = t + R @ (sk.rest[n] - sk.rest[q]); R = R @ sk.turn.get(n, np.eye(3)); fr[n] = (R, at, float(n == show)) if n in sk.hidden else (R, at)
    return fr

def rope_bones(sk, rig):
    """empties for the rope: one in each fist, one where it lies on the right shoulder; local +y (glTF) points along the rope to the weight"""
    import rope, garments
    p = pose.pull(rig); up = lambda w, f: np.stack([f, np.cross(w, f), w], 1)
    for S, n in (('l', 'rope_hand_front'), ('r', 'rope_hand_back')):
        c, w, nn = rope.grip(p, S); D = p.D2(f'hand_{S}'); h = rig.h[S]; sk.add(n, f'hand_{S}', rig.rest[f'hand_{S}'] + D.T @ (c - p.p[f'hand_{S}']), turn=up(h['w'], h['f']))
    r = np.load(f'{WORK}/pull.npz'); g = garments.tee(rig, .0115); Q, at, *_ = rope.path(p, r['tee'], vnormals(r['tee'], g.F)); i = int(np.argmin(np.linalg.norm(Q - at, axis=1))); d = unit(Q[i - 3] - Q[i + 1]); D = p.D2('spine_03'); u = D.T @ d; s = unit(np.cross(u, [0, 1., 0]))
    sk.add('rope_shoulder', 'spine_03', rig.rest['spine_03'] + D.T @ (at - p.p['spine_03']), turn=up(u, unit(np.cross([0, 1., 0], u)))); return sk

def rope_lies(d, ft, rig, sk, s0, fr):
    """where the rope lies on the right shoulder, frame by frame: on top of the T-shirt and the vest, pressed in a little. -> [(R, p)]"""
    import asset, rope
    from scipy.ndimage import gaussian_filter1d
    base, h = [], []
    for i, p in enumerate(fr):
        M = asset.joint_mats(ft, rig, s0 + i); D = p.D2('spine_03'); at = p.p['spine_03'] + D @ (sk.rest['rope_shoulder'] - sk.rest['spine_03']); R = D @ sk.turn['rope_shoulder']; up = unit(D @ np.array([-.2, 0, 1.])); al = unit(R[:, 2] - up * (R[:, 2] @ up)); side = np.cross(up, al); base.append((R, at, up)); best = -1.
        for k in ('tee', 'vest'):
            X = asset.posed(M, d['lay'][k]); T = d['lay'][k]['F']; T = T[np.linalg.norm(X[T].mean(1) - at, axis=1) < .12]; a = X[T[:, 0]]; e, g = X[T[:, 1]] - a, X[T[:, 2]] - a; q = np.cross(-up, g); det = (e * q).sum(1)
            for s in (-.03, -.015, 0, .015, .03):
                for t in (-.008, 0, .008):
                    o = at + al * s + side * t + up * .10; c = o - a; u = (c * q).sum(1) / det; r = np.cross(c, e); v = (r @ -up) / det; z = (g * r).sum(1) / det; m = (u >= 0) & (v >= 0) & (u + v <= 1) & (z > 0) & (z < .2)
                    if m.any(): best = max(best, .10 - z[m].min())
        h.append(best)
    h = np.array(h); assert h.min() > -.1; h = np.minimum(gaussian_filter1d(h, 1., mode='wrap'), h + .002) + rope.R - .002; print('   rope on the shoulder: moved by', np.round(h.min() * 1000), '..', np.round(h.max() * 1000), 'mm'); return [(R, at + up * x) for (R, at, up), x in zip(base, h)]

def final(names=None, out=f'{WORK}/boy_raw.glb', asset=f'{WORK}/asset_final.pkl', fitf=f'{WORK}/fit_final.pkl', default='relaxed'):
    """the whole figure: body joints, extra joints for the clothes, rope, hammer and cup; all clips"""
    import clips, fit
    b = pose.load(); rig = pose.Rig(b); d = pickle.load(open(asset, 'rb')); ft = pickle.load(open(fitf, 'rb')); F = ft['fit']; sk = Skeleton(rig); par = {h: v[0] for k in fit.HELP.values() for h, v in k.items()}
    for h in d['helps']: sk.add(h, par[h], d['rest'][h])
    hold_bones(rope_bones(sk, rig), rig); J, w = jw(d['W'], d['names'], sk); al = np.array([MASK.get(m, 1.) for m in d['mat']]); mesh = dict(V=d['V'], N=d['N'], UV=d['UV'], C=np.c_[d['C'], al], T=d['T'], J=J, W=w); mesh = add_props(mesh, sk, d['slot']); print('triangles', len(mesh['T']), 'corners', len(mesh['V'])); L = []; R = {h: (F[k]['R'][h], F[k]['T'][h]) for k in F for h in F[k]['help']}
    for n in names or [c for c in fit.ORDER if c in ft['at']]:
        fr, loop = clips.sample(rig, n); s0 = ft['at'][n].start; lie = rope_lies(d, ft, rig, sk, s0, fr) if n in ('pull', 'run') else None; ex = lambda i: {**{h: (R[h][0][s0 + i], R[h][0][s0 + i] @ d['rest'][h] + R[h][1][s0 + i]) for h in d['helps']}, **({'rope_shoulder': lie[i]} if lie else {})}; L.append((n, loop, [frame_of(fr[i % len(fr)], sk, ex(i % len(fr)), show=SHOW.get(n)) for i in range(len(fr) + (1 if loop else 0))]))
    q = fit.stand(rig, F, default) if default else None; df = frame_of(pose.POSES[default](rig), sk, {h: (q[h][0], q[h][0] @ d['rest'][h] + q[h][1]) for h in d['helps']}) if default else L[0][2][0]
    write(out, mesh, sk, df, L, encode(d['nm'], d['orm']))

if __name__ == '__main__':
    if sys.argv[1] == 'final': final(sys.argv[2].split(',') if len(sys.argv) > 2 else None); sys.exit()
    # only the movement of the body, the clothes hang on the joints of the body: quick looks while animating
    import clips
    b = pose.load(); rig = pose.Rig(b); d = pickle.load(open(f'{WORK}/asset_pull.pkl', 'rb')); sk = hold_bones(rope_bones(Skeleton(rig), rig), rig); W = d['W']; V = pose.unskin(d['M'], W, d['V']); B = np.einsum('vb,bij->vij', W, d['M'])[:, :3, :3]; N = unit(np.linalg.solve(B, d['N'][:, :, None])[:, :, 0]); J, w = jw(W, rig.bones, sk); al = np.array([MASK.get(m, 1.) for m in d['mat']]); mesh = dict(V=V, N=N, UV=d['UV'], C=np.c_[d['C'], al], T=d['T'], J=J, W=w); mesh = add_props(mesh, sk, d['slot'])
    L = []
    for n in sys.argv[1].split(','):
        fr, loop = clips.sample(rig, n); L.append((n, loop, [frame_of(p, sk, show=SHOW.get(n)) for p in (fr + fr[:1] if loop else fr)]))
    write(f'{WORK}/boy_raw.glb', mesh, sk, frame_of(pose.POSES['relaxed'](rig), sk), L, encode(d['nm'], d['orm']))
