"""The tow rope: taut from far behind, over the right shoulder, through the right fist, down to the left fist, a short end."""
import numpy as np
from scipy.spatial import cKDTree
from common import *
from head import tube, orient, curve3
R = .0125

def grip(p, S):
    """centre of the closed hand and the axis that runs through it (towards the thumb)"""
    r = p.rig.rest; P = lambda b: p.p[b]
    c = np.mean([P(f'{f}_01_{S}') for f in ('index', 'middle', 'ring', 'pinky')] + [P(f'{f}_03_{S}') for f in ('index', 'middle', 'ring', 'pinky')] * 1, 0)
    H = p.D2(f'hand_{S}'); h = p.rig.h[S]; return c + H @ h['n'] * .004, H @ h['w'], H @ h['n']

def path(p, X, N, far=(-9, .25, 1.55), y_shoulder=-.138, off=.0085, tail=True):
    """X, N: surface the rope lies on (T-shirt), posed"""
    gr, wr, _ = grip(p, 'r'); gl, wl, _ = grip(p, 'l'); C = p.D2('spine_03'); o = p.p['neck_01']
    s = o + C @ np.array([-.01, y_shoulder, .10]); A = np.array(far, float) + np.array([0, s[1], 0]) * 1.0
    near = s + unit(A - s) * 1.2
    Q = np.vstack([curve3(np.array([near, s + C @ np.array([-.03, 0, .03])]), 60)[:-1], curve3(np.array([s + C @ np.array([-.03, 0, .03]), s + C @ np.array([.07, 0, .01]), gr]), 34)]); tr = cKDTree(X)
    lat = C @ np.array([0, 1., 0]); q0 = Q @ lat
    for it in range(900):
        Q[1:-1] = .5 * Q[1:-1] + .25 * (Q[2:] + Q[:-2]); Q[1:-1] += lat * ((q0[1:-1] - Q[1:-1] @ lat) * .35)[:, None]
        d, j = tr.query(Q, 5); g = ((Q[:, None] - X[j]) * N[j]).sum(2).mean(1); m = (d.min(1) < .07) & (g < R + off); Q[m] += N[j[m]].mean(1) * (R + off - g[m])[:, None]; Q[-1] = gr; Q[0] = near
    for _ in range(26): Q[1:-1] = .5 * Q[1:-1] + .25 * (Q[2:] + Q[:-2])                             # a rope this thick does not turn a sharp corner
    d, j = tr.query(Q, 5); g = ((Q[:, None] - X[j]) * N[j]).sum(2).mean(1); m = (d.min(1) < .05) & (g < R + .5 * off); push = np.where(m, R + .5 * off - g, 0); push = np.convolve(np.pad(push, 4, 'edge'), np.ones(9) / 9, 'valid'); Q[1:-1] += (N[j].mean(1) * push[:, None])[1:-1]
    contact = Q[np.argmax((Q - o) @ (C @ np.array([-.2, 0, 1.])))]
    a = curve3(np.array([A, near]), 30)[:-1]
    k = np.linspace(0, 1, 14)[1:, None]; L = np.linalg.norm(gl - gr); h = lambda p0, t0, p1, t1: (2 * k ** 3 - 3 * k ** 2 + 1) * p0 + (k ** 3 - 2 * k ** 2 + k) * t0 + (-2 * k ** 3 + 3 * k ** 2) * p1 + (k ** 3 - k ** 2) * t1
    b = h(gr, -wr * L * .7, gl, -wl * L * .9) if np.dot(-wr, gl - gr) > 0 else gr + (gl - gr) * k
    out = [a, Q, b]
    if tail: e = gl + np.array([.02, 0, -.34]); out.append(h(gl, -wl * .16, e, np.array([-.02, .01, -.30])))
    return np.vstack(out), contact, gr, gl

def mesh(P, n=12, detail=3.2):
    """three-strand look: the section turns along the length"""
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; near = P[d > d[-1] - detail]; L = np.linalg.norm(np.diff(near, axis=0), axis=1).sum(); q = curve3(near, int(L / .006)); far = P[d <= d[-1] - detail]; q = np.vstack([curve3(far, 200)[:-1], q]) if len(far) > 1 else q; m = len(q); n = 24
    T = unit(np.gradient(q, axis=0)); u = np.zeros_like(q); v = np.array([0, 1., 0]); v = unit(v - T[0] * (v @ T[0]))
    for i in range(m): v = unit(v - T[i] * (v @ T[i])); u[i] = v
    w = np.cross(T, u); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; a = np.linspace(0, 2 * np.pi, n, endpoint=False); ph = a[None] - (s / .085 * 2 * np.pi)[:, None] * 1.0
    r = R * (.80 + .22 * np.abs(np.cos(1.5 * ph)) ** .55); V = q[:, None] + r[..., None] * (np.cos(a)[None, :, None] * u[:, None] + np.sin(a)[None, :, None] * w[:, None]); V = V.reshape(-1, 3)
    i, j = np.meshgrid(np.arange(m - 1), np.arange(n), indexing='ij'); k = (j + 1) % n; F = np.stack([i * n + j, (i + 1) * n + j, (i + 1) * n + k, i * n + k], -1).reshape(-1, 4); return V, orient(V, F)
