"""The human base: MakeHuman's CC0 mesh + shape targets -> his build, in metres, facing +x, with a skeleton and weights."""
import json, gzip, os, numpy as np
from common import *

def load_target(name):
    idx, d = [], []
    with gzip.open(os.path.join(MPFB, 'targets', name + '.target.gz'), 'rt') as f:
        for l in f:
            p = l.split()
            if len(p) == 4 and p[0][0] != '#': idx.append(int(p[0])); d.append([float(x) for x in p[1:]])
    return np.array(idx, int), np.array(d).reshape(-1, 3)

def load_obj():
    V, F, G, g = [], [], [], ''
    for l in open(os.path.join(MPFB, '3dobjs', 'base.obj')):
        p = l.split()
        if not p: continue
        if p[0] == 'v': V.append([float(x) for x in p[1:4]])
        elif p[0] == 'g': g = p[1]
        elif p[0] == 'f':
            f = [int(x.split('/')[0]) - 1 for x in p[1:]]; F.append(f + [-1] * (4 - len(f))); G.append(g)
    return np.array(V), np.array(F), np.array(G)

def split(v, names):
    """position 0..1 between neighbouring targets"""
    k = v * (len(names) - 1); i = min(int(k), len(names) - 2); t = k - i
    return [(names[i], 1 - t), (names[i + 1], t)]

# ---- who he is -------------------------------------------------------------------------------------------------
MUSCLE, WEIGHT, HEIGHT = .62, .700, .445
RACE = dict(caucasian=.62, asian=.22, african=.16)
DETAIL = {                                   # single targets, hand-set from the two photos
    'head/head-round': .45, 'head/head-fat-incr': .35, 'head/head-scale-horiz-incr': .15,
    'expression/units/caucasian/mouth-corner-puller': .26,
    'eyes/l-eye-height2-incr': .35, 'eyes/r-eye-height2-incr': .35,
    'neck/neck-scale-horiz-incr': .25, 'neck/neck-scale-vert-decr': .25,
    'chin/chin-width-incr': .35, 'chin/chin-bones-incr': .2, 'chin/chin-prominent-incr': .25,
    'nose/nose-scale-depth-incr': .10, 'nose/nose-point-up': .25, 'nose/nose-scale-vert-decr': .2, 'nose/nose-width2-incr': .3, 'nose/nose-hump-incr': .12, 'nose/nose-volume-incr': .25,
    'torso/measure-shoulder-dist-incr': .55, 'torso/torso-vshape-incr': .25, 'torso/torso-scale-depth-incr': .1,
    'hands/r-hand-scale-incr': .55, 'hands/l-hand-scale-incr': .55,
    'hands/r-hand-fingers-diameter-incr': .55, 'hands/l-hand-fingers-diameter-incr': .55,
    'arms/r-lowerarm-fat-incr': .25, 'arms/l-lowerarm-fat-incr': .25,
    'legs/r-lowerleg-muscle-incr': .45, 'legs/l-lowerleg-muscle-incr': .45, 'legs/r-lowerleg-fat-incr': .35, 'legs/l-lowerleg-fat-incr': .35,
    'legs/r-upperleg-muscle-incr': .3, 'legs/l-upperleg-muscle-incr': .3, 'legs/measure-knee-circ-incr': .25,
}
HEAD_SCALE = 1.10

def build():
    V, F, G = load_obj(); D = np.zeros_like(V)
    def add(name, w):
        if abs(w) < 1e-6: return
        i, d = load_target(name); np.add.at(D, i, d * w)
    for r, w in RACE.items(): add(f'macrodetails/{r}-male-young', w)
    mus = split(MUSCLE, ['minmuscle', 'averagemuscle', 'maxmuscle']); wei = split(WEIGHT, ['minweight', 'averageweight', 'maxweight'])
    for m, a in mus:
        for w, b in wei:
            add(f'macrodetails/universal-male-young-{m}-{w}', a * b)
            h = 'minheight' if HEIGHT < .5 else 'maxheight'
            add(f'macrodetails/height/male-young-{m}-{w}-{h}', a * b * abs(HEIGHT - .5) * 2)
    for k, w in DETAIL.items(): add(k, w)
    V = (V + D) * .1
    V = V[:, [2, 0, 1]]                         # (x left, y up, z front) -> (x front, y left, z up)
    rig = json.load(open(os.path.join(MPFB, 'rigs/standard/rig.game_engine.json'))); rig = rig.get('bones', rig)
    vg = json.load(open(os.path.join(MPFB, 'mesh_metadata/basemesh_vertex_groups.json')))
    def cube(n): a, b = vg[n][0]; return V[a:b + 1].mean(0)
    def joint(s):
        if s['strategy'] == 'CUBE': return cube(s['cube_name'])
        if s['strategy'] == 'MEAN': return V[s['vertex_indices']].mean(0)
        if s['strategy'] == 'VERTEX': return V[s['vertex_index']]
        raise KeyError(s['strategy'])
    names = [b for b in rig if b != 'Root']
    parent = {b: (rig[b]['parent'] if rig[b]['parent'] not in ('', 'Root', None) else None) for b in names}
    order = []
    def visit(b):
        if b in order: return
        if parent[b]: visit(parent[b])
        order.append(b)
    for b in names: visit(b)
    head = {b: joint(rig[b]['head']) for b in order}; tail = {b: joint(rig[b]['tail']) for b in order}
    nb = 13380
    W = np.zeros((len(V), len(order))); ww = json.load(open(os.path.join(MPFB, 'rigs/standard/weights.game_engine.json')))['weights']
    for j, b in enumerate(order):
        for i, w in ww[b]: W[i, j] = w
    # ground at z=0 between the feet
    z0 = V[:nb, 2].min(); c = np.array([(head['foot_l'][0] + head['foot_r'][0]) / 2 + .03, 0, z0])
    V -= c
    for b in order: head[b] = head[b] - c; tail[b] = tail[b] - c
    # head a tenth bigger than life, blended through the neck
    hw = W[:, order.index('head')] + .0; nk = W[:, order.index('neck_01')]
    piv = head['head'] + np.array([0, 0, -.01])
    s = 1 + (HEAD_SCALE - 1) * np.clip(hw + .35 * nk, 0, 1); V = piv + (V - piv) * s[:, None]
    tail['head'] = piv + (tail['head'] - piv) * HEAD_SCALE
    F = np.where(F >= 0, F, -1)
    return dict(V=V, F=F, G=G, W=W, bones=order, parent=parent, head=head, tail=tail)

if __name__ == '__main__':
    b = build(); V = b['V'][:13380]
    print('height', np.ptp(V[:, 2]), 'shoulder w', np.ptp(V[V[:, 2] > 1.2][:, 1]), b['bones'])
    for k in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'): print(k, b['head'][k].round(3), b['tail'][k].round(3))
    import pickle; pickle.dump(b, open(os.path.join(WORK, 'body.pkl'), 'wb'))
