"""The two things he holds: a club hammer and a steel tumbler. Modelled straight in low form, upright: z = axis, x = the side that strikes."""
import numpy as np
from common import *

def rings(R, flip=False):
    """closed sections (m, n, 3) -> tube with both ends capped"""
    m, n = R.shape[:2]; V = R.reshape(-1, 3); T = []
    for i in range(m - 1):
        for j in range(n): k = (j + 1) % n; a, b, c, d = i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j; T += [(a, b, c), (a, c, d)]
    for o, s in ((0, -1), ((m - 1) * n, 1)):
        for j in range(1, n - 1): T.append((o, o + j, o + j + 1)[::s])
    T = np.array(T); c = V.mean(0); N = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return V, T if (N * (V[T].mean(1) - c)).sum() > 0 else T[:, ::-1]

GRIP = .250                                                                 # from the middle of the fist to the middle of the head
FACE = .066                                                                 # from the handle to the striking face
def hammer():
    """-> list of (V, T, colour), origin in the fist"""
    a = np.linspace(0, 2 * np.pi, 8, endpoint=False) + np.pi / 8; z = np.array([-.088, -.080, -.045, .060, .175, GRIP + .020]); rx = np.array([.0120, .0175, .0165, .0150, .0125, .0125]); ry = np.array([.0085, .0125, .0118, .0112, .0095, .0095])
    H = np.stack([np.cos(a)[None] * rx[:, None], np.sin(a)[None] * ry[:, None], np.tile(z[:, None], (1, 8))], 2)
    b = np.linspace(0, 2 * np.pi, 10, endpoint=False) + np.pi / 10; x = np.array([-.060, -.052, -.018, .018, .036, .046, FACE - .004, FACE]); ry = np.array([.0195, .0215, .0225, .0225, .0190, .0235, .0245, .0215]); rz = np.array([.0050, .0085, .0225, .0225, .0190, .0235, .0245, .0215])
    K = np.stack([np.tile(x[:, None], (1, 10)), np.cos(b)[None] * ry[:, None], np.sin(b)[None] * rz[:, None] + GRIP], 2); return [(*rings(H), 'wood'), (*rings(K), 'steel')]

CUP = dict(r=.0365, h=.100)
def tumbler(n=18):
    """-> list of (V, T, colour), origin in the middle, with tea in it"""
    a = np.linspace(0, 2 * np.pi, n, endpoint=False); h = CUP['h'] / 2; pr = [(.0285, -h), (.0300, -h + .0015), (.0345, h - .008), (CUP['r'], h - .001), (.0352, h + .0004), (.0330, h - .010), (.0318, h - .022)]
    R = np.array([[(r * np.cos(t), r * np.sin(t), z) for t in a] for r, z in pr]); V, T = rings(R); T = T[:-(n - 2)]                 # the last lid is the tea
    o = vnormals(V, T); T = T if (o[:n] * [0, 0, 1]).sum() < 0 else T[:, ::-1]; t = R[-1]; F = np.array([(0, j, j + 1) for j in range(1, n - 1)]); return [(V, T, 'cup'), (t, F, 'tea')]
