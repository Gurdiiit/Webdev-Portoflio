"""The figure in the light of the film (a, b, c: the exported figure in frame 5 of the pull) and in a neutral studio (d, e: the relaxed still pose).
   python render_m1.py OUTDIR a,b,c,d,e [scale]"""
import sys, pickle, numpy as np
from studio import *
from scipy.ndimage import gaussian_filter
import pose, asset, rope, garments
OUT1 = sys.argv[1]; SHOTS = sys.argv[2].split(','); K = float(sys.argv[3]) if len(sys.argv) > 3 else 1.

def figure(tag, far=(-60, .25, 1.30)):
    """the figure (and the rope, in the pull); returns its box and the head. tag: a still pose (after asset.py pull relaxed), or clip@frame for the figure as it is exported"""
    b = pose.load(); rig = pose.Rig(b); c, f = tag.split('@') if '@' in tag else (tag, 0)
    if '@' in tag:
        import clips
        f = int(f); pp = clips.sample(rig, c)[0][f]; d = pickle.load(open(f'{WORK}/asset_final.pkl', 'rb')); fit = pickle.load(open(f'{WORK}/fit_final.pkl', 'rb')); M = asset.joint_mats(fit, rig, fit['at'][c].start + f); d['V'], d['N'] = pose.skin(M, d['W'], d['V']), pose.skin_n(M, d['W'], d['N'])
    else: pp = pose.POSES[tag](rig); d = pickle.load(open(f'{WORK}/asset_{tag}.pkl', 'rb'))
    asset.blender_object(d)
    if c == 'pull':
        X = np.load(f'{WORK}/sim_pull.npz')['tee'][f].astype(float) if '@' in tag else np.load(f'{WORK}/{tag}.npz')['tee']; tg = garments.tee(rig, .0115); Q = rope.path(pp, X, vnormals(X, tg.F), far=far)[0]; rv, rf = rope.mesh(Q, detail=14.); mesh('rope', rv, rf, material('rope', srgb('#a88f63'), .9))
    V = d['V']; return V.min(0), V.max(0), pp.p['head'] + pp.D2('head') @ np.array([0, 0, .06]), pp

def nodes(m): return m.node_tree.nodes, m.node_tree.links

def disc(center, radius, normal, strength):
    """the light: a flat round of warm white, a little deeper towards the edge"""
    n = 128; a = np.linspace(0, 2 * np.pi, n, endpoint=False); nn = unit(np.array(normal, float)); u = unit(np.cross([0, 0, 1.], nn)); v = np.cross(nn, u); rings = np.linspace(0, 1, 24)[1:]; V = [np.array(center, float)]; C = [0.]
    for r in rings: V += list(center + radius * r * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * v)); C += [r] * n
    F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + k * n + i, 1 + (k + 1) * n + i, 1 + (k + 1) * n + (i + 1) % n, 1 + k * n + (i + 1) % n) for k in range(len(rings) - 1) for i in range(n)]
    t = smoothstep(.45, 1., np.array(C))[:, None]; col = srgb('#fff1cf') * (1 - t) + srgb('#ffc878') * t
    m = bpy.data.materials.new('sun'); m.use_nodes = True; N, L = nodes(m); N.clear(); e = N.new('ShaderNodeEmission'); e.inputs[1].default_value = strength; c = N.new('ShaderNodeVertexColor'); c.layer_name = 'Col'; o = N.new('ShaderNodeOutputMaterial'); L.new(c.outputs[0], e.inputs[0]); L.new(e.outputs[0], o.inputs[0]); return mesh('sun', V, F, m, col=col)

def stone(color, rough=(.25, .6), bump=.35, scale=3.):
    """dark, wet, worn stone"""
    m = material('stone', color, .5); N, L = nodes(m); b = N['Principled BSDF']; b.inputs['Specular IOR Level'].default_value = .5; tc = N.new('ShaderNodeTexCoord'); a = N.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = scale; a.inputs['Detail'].default_value = 6; r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .35; r.inputs[2].default_value = .65; r.inputs[3].default_value, r.inputs[4].default_value = rough
    f = N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = 28; f.inputs['Detail'].default_value = 8; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
    for q in (a, f): L.new(tc.outputs['Object'], q.inputs['Vector'])
    L.new(a.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Roughness']); L.new(f.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m

def box(a, b, mat, bevel=.02):
    (x0, y0, z0), (x1, y1, z1) = a, b; V = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; o = mesh('box', V, F, mat, smooth=False); m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 2; return o

def walkway(y0=-1.5, y1=1.6, step=2.4, n=14, seed=3):
    """the top of the breakwater: big worn slabs"""
    r = np.random.default_rng(seed); m = stone((.030, .034, .038)); x = -n * step + .9
    while x < n * step: w = step * r.uniform(.8, 1.2); box((x, y0, -.5), (x + w - .014, y1, r.uniform(-.006, 0)), m); x += w

def sky(top, low, strength=1.):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*low, 1); r.color_ramp.elements[1].color = (*top, 1); r.color_ramp.elements[0].position = .0; r.color_ramp.elements[1].position = .55; L.new(tc.outputs['Generated'], s.inputs[0]); L.new(s.outputs[2], r.inputs[0]); L.new(r.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = strength

def shoot(path, w, h, samples, bloom=0., look='None', exposure=0.):
    """render in linear light, add a soft glow round the brightest parts, then the film curve"""
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = int(w * K), int(h * K); s.cycles.samples = samples; s.render.filepath = TEST + '/m1.exr'; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(TEST + '/m1.exr', check_existing=False); W, H = im.size; a = np.empty(W * H * 4, 'f'); im.pixels.foreach_get(a); a = a.reshape(H, W, 4)
    if bloom: c = np.minimum(a[..., :3], 6.); g = sum(k * np.stack([gaussian_filter(c[..., i], H * q) for i in range(3)], 2) for q, k in ((.006, .5), (.03, .3), (.12, .2))); a[..., :3] = a[..., :3] * (1 - bloom) + g * bloom
    o = bpy.data.images.new('out', W, H, float_buffer=True); o.pixels.foreach_set(a.ravel()); s.view_settings.look = look; s.view_settings.exposure = exposure; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_depth = '8'; s.render.image_settings.color_mode = 'RGB'; o.save_render(path, scene=s); print(path, flush=True)

WARM = tuple(srgb('#ffdca0')); COLD = tuple(srgb('#9fc0e6')); FLOOD = tuple(srgb('#e8f1ff'))

def sunscene(frac, name, dist, hc, target_z, samples):
    """from his right side, straight on, against the light"""
    reset(); lo, hi, hd, pp = figure('pull@5'); walkway(); c = (lo + hi) / 2; Hf = (hi[2] - lo[2]) / frac; cam = np.array([c[0] + hc[0] * Hf, c[1] - dist, hc[1]]); tg = np.array([c[0] + hc[0] * Hf, c[1], target_z * Hf])
    o = camera(tuple(cam), tuple(tg)); o.data.sensor_fit = 'VERTICAL'; o.data.sensor_height = 24; o.data.lens = 24 * np.linalg.norm(tg - cam) / Hf
    D = 90.; k = (D + dist) / dist; f = (tg - cam); ctr = cam + k * (np.array([c[0] + hc[2] * Hf, c[1], hc[3] * Hf]) - cam); R = hc[4] * Hf * k; disc(ctr, R, (0, -1, 0), 3.2)
    mesh('sea', [(-900, -400, -1.1), (900, -400, -1.1), (900, 400, -1.1), (-900, 400, -1.1)], [(0, 1, 2, 3)], stone((.010, .016, .020), (.10, .24), .5, .6))
    sky(srgb('#0a1420') * 1., srgb('#1f3a50') * 1., .8)
    area((c[0] - 2.5, c[1] + 5, 4.2), tuple(c), 1.2, 1500, WARM)                                # a stronger edge of light from behind and above
    area((c[0] + 3.5, c[1] + 5, 2.6), tuple(c), 1.2, 900, WARM)
    area((c[0] + 1.0, c[1] - 6, 3.5), tuple(c), 4., 55, COLD)                                   # the cold night on the side towards us
    for q in bpy.data.objects:
        if q.type == 'LIGHT': q.visible_camera = False; q.visible_glossy = False
    shoot(f'{OUT1}/{name}.png', 1280, 720, samples, .16)

if 'a' in SHOTS: sunscene(.45, 'a_side_sun', 11., (.02, .75, .02, .30, .43), .32, 96)
if 'b' in SHOTS: sunscene(.12, 'b_far_sun', 34., (.20, 1.5, .03, .17, .34), .30, 96)
if 'c' in SHOTS:
    reset(); lo, hi, hd, pp = figure('pull@5'); walkway(-2.2, 2.6); c = (lo + hi) / 2; cam = np.array([-4.4, -3.1, 1.75]); tg = c + np.array([.10, .05, .06]); camera(tuple(cam), tuple(tg), 57)
    f = unit((tg - cam) * [1, 1, 0]); left = np.array([-f[1], f[0], 0]); p = c + left * 6.5 - f * 2.2 + np.array([0, 0, 6.5]); area(tuple(p), tuple(c), .30, 120, FLOOD, spread=34)
    mesh('sea', [(-900, -900, -1.1), (900, -900, -1.1), (900, 900, -1.1), (-900, 900, -1.1)], [(0, 1, 2, 3)], stone((.010, .016, .020), (.10, .24), .5, .6)); sky(srgb('#060b12'), srgb('#1a2f42'), .55); area(tuple(c - left * 4 + f * 3 + np.array([0, 0, 1.5])), tuple(c), 2.5, 10, COLD)
    for q in bpy.data.objects:
        if q.type == 'LIGHT': q.visible_camera = False
    shoot(f'{OUT1}/c_behind_floodlight.png', 1280, 720, 96, .08)
if 'd' in SHOTS:
    reset(); neutral(); lo, hi, hd, pp = figure('relaxed'); c = (lo + hi) / 2
    for n, v in (('d1_front34', (6.5, -3.8, .5)), ('d2_side', (0, -8, .3))): camera(tuple(c + np.array(v)), tuple(c), ortho=2.02); shoot(f'{OUT1}/{n}.png', 1280, 1280, 64)
if 'e' in SHOTS:
    reset(); neutral(); lo, hi, hd, pp = figure('relaxed'); t = hd + np.array([-.01, 0, -.035])
    for n, v in (('e1_head_side', (0, -5, .15)), ('e2_head_behind34', (-4, -3.2, .9))): camera(tuple(t + np.array(v)), tuple(t), ortho=.56); shoot(f'{OUT1}/{n}.png', 1024, 1024, 64)
