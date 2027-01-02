"""Cloth for the movements. The clips are strung together into four long takes, so that the cloth has always lived through what came before.
   bpy.sh sims.py work|pull|run|brace [h]   ->  work/sim_<clip>.npz: shorts, tee, vest (frames, corners, 3), body matrices"""
import sys, time, numpy as np
from common import *
import pose, clips, drape, garments, rope
from head import tube, orient
from scipy.ndimage import gaussian_filter1d

N0, N1 = 12, 40                                                             # in the garment pose; on the way to the first pose
REL = dict(run=11)                                                          # so many frames (else 16) after the beginning the vest is put down on the shoulders. In the run the left arm is behind him then, or the front of the vest would end up on his forearm
# (clip, how often, which round is kept)
TAKES = dict(work=[('work', 2), ('notice', 1)], pull=[('pull', 3)], run=[('run', 7)], brace=[('brace', 2), ('letgo', 1), ('sit', 2), ('~', 18), ('sitcup', 1), ('cup', 1)])
STONE = ((-2.5, -1.8, -.33), (clips.SIT['edge'], 1.8, -.030)); PLANK = ((clips.WORK['plank'][0], -1.5, -.075), (clips.WORK['plank'][1], 1.5, -.030))

def take(rig, name):
    """-> poses, {clip: (first frame, length)}, loops"""
    out, at, loops = [], {}, {}
    for k, (c, n) in enumerate(TAKES[name]):
        if c == '~':                                                        # a hand changes its place between two clips
            b = clips.sample(rig, TAKES[name][k + 1][0])[0][0]; a = out[-1]; out += [clips.between(a, b, drape.smoother((i + 1) / (n + 1))) for i in range(n)]; continue
        fr, loop = clips.sample(rig, c); loops[c] = loop
        for r in range(n): at[c] = (len(out), len(fr)); out += fr
    return out, at, loops

def ropes_for(rig, P, at, n, c, rel):
    """the rope over the shoulder, pressed on to the vest in every frame of a cycle"""
    def f(T, g):
        s, m = at[c]; Q = []
        for i in range(m): X = T[s + i]; Q.append(rope.path(P[s + i - N0 - N1], X, vnormals(X, g.F), tail=False)[0][28:-16])
        Q = gaussian_filter1d(np.array(Q), 1.2, axis=0, mode='wrap'); V0, F = tube(Q[0], rope.R * 1.05, 10, caps=False); F = tri(orient(V0, F)); up = P[0].D2('spine_03') @ np.array([-.45, 0, 1.]); out = []
        for i in range(n): k = max(i - N0 - N1, 0) % m if i >= N0 + N1 else 0; out.append(tube(Q[k], rope.R * 1.05, 10, caps=False)[0] + up * .22 * (1 - drape.smoother((i - rel + 6) / 24)))
        return out, F
    return f

def run(name, h=.0115, which=('shorts', 'tee', 'vest')):
    t0 = time.time(); rel = N0 + N1 + REL.get(name, 16); body = pose.load(); rig = pose.Rig(body); V, W = body['V'][:13380], body['W'][:13380]; P, at, loops = take(rig, name); g = pose.garment(rig); PP = [drape.blend(g, P[0], drape.smoother((i - N0) / N1), rig) for i in range(N0 + N1)] + P; at = {c: (a + N0 + N1, m) for c, (a, m) in at.items()}; n = len(PP)
    M = np.array([p.mats() for p in PP]); BX = np.array([pose.skin(m, W, V) for m in M], 'f4').astype(float); print(name, n, 'frames', at, flush=True); kw = dict(hold=8.)
    if name in ('pull', 'run'): kw['ropes'] = ropes_for(rig, P, at, n, name, rel)
    if name == 'pull': kw.update(hands=('r', 'l'))                                                  # his shirt hangs forward on to the fists
    if name == 'run': kw.update(wind=(4., 1.5), hold=14., past=('lowerarm_l', 'lowerarm_twist_l', 'hand_l'))       # the swinging forearm would catch the front of the vest and carry it along
    if name == 'work': kw.update(slab=PLANK, hands=('r', 'l'))
    if name == 'brace': kw.update(slab=STONE, hands=('r',), hold=14., air=4., stiff=1.8)            # the vest is held and slowed down a little more, or its front folds back when the arms fly open
    X, G, Fc = drape.dress('take_' + name, body, rig, BX, M, rel, which, h=h, **kw)
    for c, (a, m) in at.items():
        d = {}
        for k, x in X.items():
            y = x[a:a + m].copy()
            if loops[c]:                                                     # the end of the round flows into its beginning: taken from the round before
                q = 16
                if a - m >= N0 + N1 and dict(TAKES[name])[c] > 1: t = drape.smoother((np.arange(m - q, m) - (m - q) + 1) / (q + 1))[:, None, None]; y[m - q:] = y[m - q:] * (1 - t) + x[a - q:a] * t
            d[k] = y.astype('f4')
        np.savez(f'{WORK}/sim_{c}.npz', M=M[a:a + m], **d)
    print(name, 'done in', round(time.time() - t0), 's', flush=True)

if __name__ == '__main__': run(sys.argv[1], *(float(x) for x in sys.argv[2:3]), **({'which': tuple(sys.argv[3].split(','))} if len(sys.argv) > 3 else {}))
