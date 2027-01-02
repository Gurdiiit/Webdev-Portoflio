"""Cameras, lights and materials for the test pictures (Cycles on the CPU, few samples, denoised)."""
import bpy, math, numpy as np
from mathutils import Vector, Matrix
from common import *

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = 24; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4
    c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    s.render.threads_mode = 'FIXED'; s.render.threads = THREADS
    s.render.film_transparent = False; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'None'
    s.render.use_persistent_data = True
    return s

def material(name, color, rough=.8, metal=0, emit=None, vcol=None, sheen=0, normal=None, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = .35
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    if vcol:
        n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = vcol; m.node_tree.links.new(n.outputs['Color'], b.inputs['Base Color'])
    return m

def mesh(name, V, F, mat=None, smooth=True, col=None):
    me = bpy.data.meshes.new(name)
    F = [tuple(int(i) for i in f if i >= 0) for f in F]
    me.from_pydata([tuple(map(float, v)) for v in V], [], F); me.update()
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if col is not None:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); c = np.ones((len(V), 4)); c[:, :3] = col; a.data.foreach_set('color', c.ravel().astype('f'))
    if mat: me.materials.append(mat)
    return o

def camera(pos, target, lens=70, ortho=None):
    s = bpy.context.scene; c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); s.collection.objects.link(o)
    o.location = pos; d = Vector(target) - Vector(pos); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    c.lens = lens; c.sensor_width = 36; c.clip_end = 2000; c.clip_start = .01
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    s.camera = o; return o

def area(pos, target, size, power, color=(1, 1, 1), shape='DISK', spread=180):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.size = size; l.color = color; l.shape = shape; l.spread = math.radians(spread)
    o = bpy.data.objects.new('a', l); bpy.context.scene.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o

def world(color, strength=1):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (*color, 1); w.node_tree.nodes['Background'].inputs[1].default_value = strength

def render(path, w, h, samples=None):
    s = bpy.context.scene; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    if samples: s.cycles.samples = samples
    s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)

def neutral(floor=True):
    """soft neutral studio"""
    world((.72, .74, .78), .55)
    area((3, -2.5, 3.2), (0, 0, 1), 1.6, 190); area((2.2, 3, 1.8), (0, 0, 1), 2.5, 60, (.85, .92, 1)); area((-3, .5, 2.6), (0, 0, 1.2), 1.2, 110)
    if floor: mesh('floor', [(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [(0, 1, 2, 3)], material('floor', (.42, .43, .45), .9))
