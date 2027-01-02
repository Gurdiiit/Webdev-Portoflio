"""Drapes the patterns on the posed body with Blender's cloth solver. Layers: shorts, T-shirt, vest (each collides with what is below)."""
import bpy, struct, sys, pickle, numpy as np
from common import *
import pose, garments, studio, rope
from scipy.spatial.transform import Rotation as Ro
from head import tube, orient

def write_pc2(path, frames):
    f = np.asarray(frames, '<f4')
    with open(path, 'wb') as o: o.write(struct.pack('<12siiffi', b'POINTCACHE2\0', 1, f.shape[1], 0.0, 1.0, f.shape[0])); o.write(f.tobytes())

def read_pc2(path):
    with open(path, 'rb') as i: h = struct.unpack('<12siiffi', i.read(32)); return np.frombuffer(i.read(), '<f4').reshape(h[5], h[2], 3).astype(float)

def blend(a, b, t, rig):
    """between two poses, bone by bone"""
    q = pose.Pose(rig, a.p['pelvis'] * (1 - t) + b.p['pelvis'] * t)
    for k in rig.bones:
        A, B = a.D2(k), b.D2(k); q.D[k] = Ro.from_rotvec(Ro.from_matrix(B @ A.T).as_rotvec() * t).as_matrix() @ A
    q.update(); return q

def smoother(t): t = np.clip(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10)

def body_frames(body, rig, target, n0, n1, n2, seq=None):
    """garment pose for n0 frames, move in n1, hold for n2 -> (frames, V) and the matrices"""
    V, W = body['V'][:13380], body['W'][:13380]; g = pose.garment(rig); out, M = [], []
    for i in range(n0 + n1 + n2):
        t = smoother((i - n0) / max(n1, 1)); p = blend(g, target, t, rig); m = p.mats(); M.append(m); out.append(pose.skin(m, W, V))
    return np.array(out), np.array(M)

def add_cache(ob, path):
    m = ob.modifiers.new('cache', 'MESH_CACHE'); m.cache_format = 'PC2'; m.filepath = path; m.frame_start = 1; m.interpolation = 'LINEAR'; return m

def simulate(name, X0, F, flat, colliders, nframes, pins=None, pinframes=None, mass=.3, tension=15, shear=8, bend=.5, seam=None, quality=7, air=1, damp=5, gap=.003, selfcol=True, friction=12, seambend=.02, cq=3, grav=1., release=None, hold=.5, slab=None, wind=None):
    studio.reset(); s = bpy.context.scene; s.frame_start = 1; s.frame_end = nframes; s.render.fps = 30; s.gravity = (0, 0, -9.81 * grav)
    for k, (V, f, path) in enumerate(colliders):
        o = studio.mesh(f'col{k}', V, f); add_cache(o, path); o.modifiers.new('col', 'COLLISION')
        o.collision.thickness_outer = gap; o.collision.thickness_inner = .03; o.collision.cloth_friction = friction; o.collision.use_normal = False; o.collision.damping = .2
        if release:                                                            # slippery until the vest has been put down, so that no slack stays at the top
            for f, v in ((1, 0.), (release + 4, 0.), (release + 10, friction)): o.collision.cloth_friction = v; o.collision.keyframe_insert('cloth_friction', frame=f)
    if slab is not None:                                                        # the stone or the plank he sits on
        (x0, y0, z0), (x1, y1, z1) = slab; o = studio.mesh('slab', [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], smooth=False); o.modifiers.new('col', 'COLLISION'); o.collision.thickness_outer = gap; o.collision.thickness_inner = .03; o.collision.cloth_friction = 15
    if wind is not None:                                                        # the air he runs into, with a flutter
        bpy.ops.object.effector_add(type='WIND', location=(4, 0, 1), rotation=(0, -np.pi / 2, 0)); w = bpy.context.object.field; w.strength = wind[0]; w.noise = wind[1]; w.seed = 3; w.flow = 0
    o = studio.mesh(name, X0, F)
    o.shape_key_add(name='Basis'); k = o.shape_key_add(name='flat'); k.value = 0
    k.data.foreach_set('co', flat.astype('f').ravel())
    if pinframes is not None: add_cache(o, pinframes)
    c = o.modifiers.new('cloth', 'CLOTH'); st = c.settings; st.quality = quality; st.mass = mass; st.air_damping = air
    st.tension_stiffness = tension; st.compression_stiffness = tension; st.shear_stiffness = shear; st.bending_stiffness = bend; st.bending_model = 'ANGULAR'
    st.tension_damping = damp; st.compression_damping = damp; st.shear_damping = damp; st.bending_damping = .5
    st.rest_shape_key = o.data.shape_keys.key_blocks['flat']
    if seam is not None and seambend is not None:
        g = o.vertex_groups.new(name='bend')
        for i, w in enumerate(np.where(seam, 0., 1.)): g.add([i], float(w), 'REPLACE')
        st.vertex_group_bending = 'bend'; st.bending_stiffness = seambend; st.bending_stiffness_max = bend
    if pins is not None:
        g = o.vertex_groups.new(name='pin')
        for i, w in enumerate(pins):
            if w > 0: g.add([i], float(w) * (.99 if release else 1.), 'REPLACE')     # a weight of 1 would be nailed for good
        st.vertex_group_mass = 'pin'; st.pin_stiffness = 1
        if release:
            for f, v in ((1, 45.), (release, 45.), (release + 14, hold), (nframes, hold)): st.pin_stiffness = v; st.keyframe_insert('pin_stiffness', frame=f)
    cs = c.collision_settings; cs.use_collision = True; cs.distance_min = gap; cs.collision_quality = cq; cs.use_self_collision = selfcol; cs.self_distance_min = .003; cs.self_friction = 5
    c.point_cache.frame_start = 1; c.point_cache.frame_end = nframes
    out = []
    import time; t = time.time()
    for f in range(1, nframes + 1):
        s.frame_set(f); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.data; X = np.empty(len(X0) * 3, 'f'); m.vertices.foreach_get('co', X); out.append(X.reshape(-1, 3).copy())
    print(f'{name}: {len(X0)} verts, {nframes} frames, {time.time() - t:.0f}s, last move {np.abs(out[-1] - out[-2]).max() * 1000:.2f} mm', flush=True)
    return np.array(out)

def ease(X, g, it=3):
    """take the knife edge off the sewn seams"""
    d = np.min([np.linalg.norm(g.Pv[:, None] - g.Pv[g.seamv][None], axis=2).min(1)], 0); return smooth(X, g.F, it, .5, mask=np.exp(-(d / (1.2 * g.h)) ** 2) * (1 - .75 * (g.labv != '')))

def collar(body, rig, g, X0, M, B0, n):
    """the neckline is held on a ring round the base of the neck, moved with the body"""
    from scipy.spatial import cKDTree
    W = body['W'][:13380]; names = body['bones']; nk = B0[(W[:, names.index('neck_01')] > .35)]; zn = rig.rest['neck_01'][2]; c = np.array([nk[:, 0].mean() - .004, 0, 0])
    e = np.array([str(l) == 'neck' for l in g.labv]); sd = g.sidev; fr = (e & (sd > 0)); bk = (e & (sd < 0)); top = (g.Pv[:, 1] == g.Pv[e][:, 1].max()); ring = np.where(e | (top & g.seamv))[0]
    # angle round the neck by arc position in the pattern: front middle 0, shoulder 90, back middle 180
    ang = np.zeros(g.nv)
    for m, a0, a1 in ((fr, 0, 90), (bk, 180, 90)):
        for s in (1, -1):
            k = np.where(m & (g.Pv[:, 0] * s >= -1e-9))[0]; k = k[np.argsort(np.abs(g.Pv[k, 0]))]; P = np.vstack([g.Pv[k], g.Pv[top & (g.Pv[:, 0] * s > 0)][:1]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; ang[k] = s * (a0 + (a1 - a0) * L[:-1] / L[-1])
    for s in (1, -1): ang[top & (g.Pv[:, 0] * s > 0)] = 90 * s
    a = np.radians(ang[ring]); zr = zn + np.interp(np.abs(ang[ring]), [0, 45, 90, 135, 180], [-.050, -.032, .004, .014, .016])
    Ft = tri(body['F'][body['G'] == 'body']); Ft = Ft[(Ft < 13380).all(1)]; c0 = B0[Ft].mean(1); Fn = Ft[(c0[:, 2] > zn - .10) & (c0[:, 2] < zn + .10) & (np.abs(c0[:, 1]) < .16)]
    D = np.c_[np.cos(a), np.sin(a), -.35 + 0 * a]; D = unit(D); O = np.c_[np.full(len(a), c[0]), 0 * a, zr + .03]; loc, ir, _ = raycast(B0, Fn, O, D); T = X0[ring].copy(); T[ir] = loc[ir] + D[ir] * .0055
    pin = np.zeros(g.nv); pin[ring] = 1; d, q = cKDTree(B0).query(T, 6); ww = 1 / (d + .003); ww /= ww.sum(1, keepdims=True); bw = np.einsum('vk,vkb->vb', ww, W[q]); XP = np.repeat(X0[None], n, 0)
    for f in range(n): t = smoother(f / 10); XP[f, ring] = pose.skin(M[f], bw, pose.unskin(M[0], bw, X0[ring] * (1 - t) + T * t))
    return pin, XP

def straps(body, rig, g, X0, M, B0, n, T, down):
    """where the shoulder seams of the vest lie: measured along the ridge of the shoulder from the neck outwards, just above the T-shirt"""
    from scipy.spatial import cKDTree
    from scipy.ndimage import gaussian_filter1d
    W = body['W'][:13380]; names = body['bones']; top = np.array([str(l) == 'seam_top' for l in g.labv]) | (g.seamv & (g.Pv[:, 1] > 1.25)); ring = np.where(top)[0]; tgt = np.zeros((len(ring), 3)); Wc = W[:, [names.index(x) for x in ('spine_03', 'clavicle_l', 'clavicle_r', 'neck_01', 'upperarm_l', 'upperarm_r')]].sum(1); cand = B0[Wc > .6]
    for s in (1, -1):
        ys = np.linspace(.075, .26, 60); z = np.array([np.sort(cand[np.abs(cand[:, 1] * s - y) < .012][:, 2])[-4:].mean() for y in ys]); x = np.array([(lambda q: q[np.argsort(q[:, 2])[-10:], 0].mean())(cand[np.abs(cand[:, 1] * s - y) < .012]) for y in ys])
        k = np.ones(9) / 9; z = np.convolve(np.pad(z, 4, 'edge'), k, 'valid'); x = np.convolve(np.pad(x, 4, 'edge'), k, 'valid'); R = np.c_[x, ys * s, z + .019]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(R, axis=0), axis=1))]
        j = np.where(g.Pv[ring, 0] * s > 0)[0]; j = j[np.argsort(np.abs(g.Pv[ring[j], 0]))]; q = g.Pv[ring[j]]; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))] + np.interp(.114, ys, L); tgt[j] = np.stack([np.interp(l, L, R[:, c]) for c in range(3)], 1)
    keep = [names.index(x) for x in ('spine_03', 'clavicle_l', 'clavicle_r', 'neck_01')]; W2 = np.zeros_like(W); W2[:, keep] = W[:, keep]; ok = W2.sum(1) > .15; W2 = W2[ok] / W2[ok].sum(1, keepdims=True); dd, q = cKDTree(B0[ok]).query(tgt, 16); w = 1 / (dd + .01); w /= w.sum(1, keepdims=True); bw = np.einsum('vk,vkb->vb', w, W2[q])
    pin = np.zeros(g.nv); pin[ring] = 1; XP = np.repeat(X0[None], n, 0); bind0 = pose.unskin(M[0], bw, X0[ring]); bind1 = pose.unskin(M[0], bw, tgt)
    tg, TX = T; Nz = np.zeros((n, len(ring), 3)); oy = np.argsort(g.Pv[ring, 0]); sd = g.Pv[ring[oy], 0] > 0
    for f in range(n):                                                          # down on to the T-shirt, whatever its folds do there
        t = smoother(f / 12); Q = pose.skin(M[f], bw, bind0 * (1 - t) + bind1 * t); tn = vnormals(TX[f], tg.F); tr = cKDTree(TX[f]); Y = Q.copy()
        for _ in range(4):
            dd, q = tr.query(Y, 10); nn = unit(tn[q].mean(1)); s = ((Y[:, None] - TX[f][q]) * nn[:, None]).sum(2); Y += nn * (np.clip(.0045 - np.sort(s, 1)[:, 1], -.03, .02) * (dd[:, 0] < .12))[:, None]
        Nz[f] = nn; XP[f, ring] = Q * (1 - t) + Y * t
    for s in (True, False): o = ring[oy[sd == s]]; XP[:, o] = gaussian_filter1d(gaussian_filter1d(XP[:, o], 1.2, axis=1, mode='nearest'), 1.5, axis=0, mode='nearest')
    # held a hand above the shoulders like on a hanger while he moves, so that the panels fall straight; then put down
    for f in range(n): XP[f, ring] += unit(Nz[f].mean(0)) * .055 * (smoother(f / 12) * (1 - smoother((f - down) / 18)))
    return pin, XP

FRAMES = (12, 40, 75)
def collider_faces(body, hands=()):
    """the body as the cloth feels it: no fingers, no toes, no face; `hands`: 'l', 'r' when a hand lies on him"""
    names = list(body['bones']); W = body['W'][:13380]; Ft = tri(body['F'][body['G'] == 'body']); Ft = Ft[(Ft < 13380).all(1)]
    drop = W[:, [i for i, b in enumerate(names) if b.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb', 'hand', 'ball', 'foot', 'head') and not any(b in (f'hand_{S}', *(f'{f}_0{k}_{S}' for f in ('index', 'middle', 'ring', 'pinky') for k in (1, 2))) for S in hands)]].sum(1) > .6; return Ft[~drop[Ft].any(1)]

def dress(tag, body, rig, BX, M, release, which=('shorts', 'tee', 'vest'), ropes=None, slab=None, wind=None, h=.0115, hold=3., hands=(), air=1, stiff=1., past=()):
    """run the layers over a whole sequence of body frames; a layer that is not asked for is read back from disk. `past`: joints that the vest does not feel"""
    from scipy.spatial import cKDTree
    n = len(BX); Fc = collider_faces(body, hands); path = f'{WORK}/{tag}_body.pc2'; W = body['W'][:13380]; write_pc2(path, BX); col = [(BX[0], Fc, path)]; B = dense(BX[0], Fc); out = {}; pc = lambda k: f'{WORK}/{tag}_{k}.pc2'
    # shorts: the waistband rides on the hips
    g = garments.shorts(rig, h)
    if 'shorts' in which:
        X0 = g.inflate(B[B[:, 2] > .3], .008); z = g.Pv[:, 1]; pin = smoothstep(.915, .945, z); hips = np.where((BX[0][:, 2] > .86) & (BX[0][:, 2] < 1.02) & (np.abs(BX[0][:, 1]) < .24))[0]; d, q = cKDTree(BX[0][hips]).query(X0, 6); ww = 1 / (d + .003); ww /= ww.sum(1, keepdims=True); bw = np.einsum('vk,vkb->vb', ww, W[hips[q]])
        d1, q1 = cKDTree(BX[0][hips]).query(X0, 8); near = BX[0][hips[q1]].mean(1); tgt = near + unit(X0 - near) * .008; tgt[:, 2] = X0[:, 2]; XP = []
        for f in range(n): t = smoother(f / 8); Y = X0 * (1 - t * pin[:, None]) + tgt * (t * pin[:, None]); XP.append(pose.skin(M[f], bw, pose.unskin(M[0], bw, Y)))
        write_pc2(pc('shorts_pin'), XP); r = simulate('shorts', X0, g.F, g.flat(), [(BX[0], collider_faces(body), path)], n, pins=pin, pinframes=pc('shorts_pin'), mass=.25, tension=20, shear=12, bend=.8, seam=g.seamv, slab=slab); write_pc2(pc('shorts'), r)
    r = read_pc2(pc('shorts')); out['shorts'] = r; gs = g; col.append((r[0], g.F, pc('shorts'))); B = np.vstack([B, dense(r[0], g.F)])
    # T-shirt: held at the collar
    g = garments.tee(rig, h)
    if 'tee' in which:
        X0 = g.inflate(B, .010); pin, XP = collar(body, rig, g, X0, M, BX[0], n); write_pc2(pc('tee_pin'), XP)
        r = simulate('tee', X0, g.F, g.flat(), col, n, pins=pin, pinframes=pc('tee_pin'), mass=.3, tension=15, shear=6, bend=.40, seam=g.seamv, slab=slab, wind=wind); write_pc2(pc('tee'), r)
    r = read_pc2(pc('tee')); out['tee'] = r; gt = g; col.append((r[0], g.F, pc('tee'))); B = np.vstack([B, dense(r[0], g.F)])
    if ropes is not None:                                                       # the rope comes down on to the shoulder and presses the vest
        rp = ropes(out['tee'], gt); write_pc2(pc('rope'), rp[0]); col.append((rp[0][0], rp[1], pc('rope')))
    g = garments.vest(rig, h)
    if 'vest' in which:
        # while he moves into the pose the straps are held on the ridge of the shoulders; then they are let go, all but a little
        X0 = g.inflate(B, .010); pin, XP = straps(body, rig, g, X0, M, BX[0], n, (gt, out['tee']), release - 14); write_pc2(pc('vest_pin'), XP)
        slip = W[:, [i for i, b in enumerate(body['bones']) if b in past]].sum(1) > .5; r = simulate('vest', X0, g.F, g.flat(), [(BX[0], Fc[~slip[Fc].any(1)], path)] + col[2:], n, pins=pin, pinframes=pc('vest_pin'), mass=.25, tension=25, shear=12, bend=2.0 * stiff, seam=g.seamv, release=release, hold=hold, friction=18, slab=slab, wind=wind, air=air); write_pc2(pc('vest'), r)
    out['vest'] = read_pc2(pc('vest')); return out, dict(shorts=gs, tee=gt, vest=g), Fc

def iron(g):
    """the straps of the vest lie flat: how much they are smoothed, by height in the pattern"""
    return smoothstep(1.24, 1.36, g.Pv[:, 1])

def finish(X, G, body, Fc):
    """one frame made clean: soft seams, every layer clear of the one below"""
    s = push_out(ease(X['shorts'], G['shorts']), G['shorts'].F, body, Fc, .003, reach=.02); t = push_out(ease(X['tee'], G['tee']), G['tee'].F, body, Fc, .0035, reach=.02); t = push_out(t, G['tee'].F, s, G['shorts'].F, .0035, reach=.025); g = G['vest']; v = smooth(ease(X['vest'], g), g.F, 12, .5, mask=iron(g), mu=-.32); v = push_out(v, g.F, t, G['tee'].F[(np.abs(G['tee'].Pv[G['tee'].F, 0]).max(1) < .30) | (G['tee'].Pv[G['tee'].F, 1].max(1) < 1.0)], .0035); return dict(shorts=s, tee=t, vest=v)

def still(target, which=('shorts', 'tee', 'vest')):
    """garment pose -> pose -> hold, for a still picture"""
    body = pose.load(); rig = pose.Rig(body); tp = pose.POSES[target](rig); n = sum(FRAMES); BX, M = body_frames(body, rig, tp, *FRAMES); ropes = None
    if target == 'pull':
        def ropes(T, g):
            Q = rope.path(tp, T[-1], vnormals(T[-1], g.F), tail=False)[0][28:-16]; V, F = tube(Q, rope.R * 1.05, 10, caps=False); F = tri(orient(V, F)); up = tp.D2('spine_03') @ np.array([-.45, 0, 1.]); k0 = FRAMES[0] + FRAMES[1] + 16; return [V + up * .22 * (1 - smoother((f - k0 + 6) / 24)) for f in range(n)], F
    X, G, Fc = dress(target, body, rig, BX, M, FRAMES[0] + FRAMES[1] + 16, which, ropes); res = finish({k: v[-1] for k, v in X.items()}, G, BX[-1], Fc); g0 = FRAMES[0] - 1
    res.update({k + '_g': v[g0] for k, v in X.items()}); res['body'] = BX[-1]; res['M'] = M[-1]; res['body_g'] = BX[g0]; np.savez(f'{WORK}/{target}.npz', **res); return res

if __name__ == '__main__':
    a = sys.argv[1:]; still(a[0], tuple(a[1].split(',')) if len(a) > 1 else ('shorts', 'tee', 'vest'))
