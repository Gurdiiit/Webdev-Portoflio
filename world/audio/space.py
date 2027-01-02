"""The two places of the film as impulse responses.

dock(): an open-topped box of concrete, 240 x 150 x 55 m, by image sources (no ceiling, so nothing comes back from
above), plus the diffuse tail that the steps in the walls make of it. bay(): open water. What answers there is the
stone under his feet and the hull he pulls, 50 m behind him: one soft slap after about 300 ms.

The same recipe runs in the browser (sound.js, makeSpace) from the tap list printed by taps(); this file is used for
sounds that carry their room with them, and to check that recipe."""
import numpy as np
from dsp import *

C = 343.0


def taps(size=(240, 150, 55), src=(30, 128, 48), ear=(150, 48, 20), wall=0.80, floor=0.72, tmax=1.25, keep=34):
    """Arrival times, gains and sides of the early echoes. Every one is relative to the direct sound."""
    out = []
    d0 = np.linalg.norm(np.subtract(src, ear))
    for nx in range(-4, 5):
        for ny in range(-5, 6):
            for fl in (0, 1):
                x = 2 * np.floor((nx + 1) / 2) * size[0] + (src[0] if nx % 2 == 0 else -src[0])
                y = 2 * np.floor((ny + 1) / 2) * size[1] + (src[1] if ny % 2 == 0 else -src[1])
                z = -src[2] if fl else src[2]
                v = np.array([x - ear[0], y - ear[1], z - ear[2]])
                d = np.linalg.norm(v)
                order = abs(nx) + abs(ny) + fl
                if order == 0:
                    continue
                t = (d - d0) / C
                # sound that has run along the dock leaks out of the open top a little at every bounce
                g = d0 / d * wall ** (abs(nx) + abs(ny)) * floor ** fl
                # he stands close to one wall: what he hears as the size of the place are the far walls, 120 to 500 ms
                g *= np.interp(t, [0, .09, .13, .5, .7], [.45, .5, 1.45, 1.45, 1.0])
                if t < tmax:
                    out.append((t, g, np.clip(v[1] / d, -1, 1), order))
    out.sort(key=lambda q: -q[1])
    out = sorted(out[:keep])
    return [(round(t, 4), round(float(g), 3), round(float(p), 2)) for t, g, p, o in out]


def space(dur, tp, t60, early=1.0, tail=0.25, onset=0.10, f0=7000, f1=500, spread=0.006, seed=7):
    """Stereo impulse response: taps as small bursts (rough concrete scatters), a noise tail, darker with time."""
    r = rng(seed)
    n = secs(dur)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for ch in range(2):
        x = np.zeros(n)
        for (a, g, p) in tp:
            w = secs(spread * (0.5 + 2.2 * a))
            if secs(a) + w >= n:
                continue
            side = np.sqrt(0.5 * (1 + (p if ch else -p) * 0.8))
            b = r.standard_normal(w) * np.exp(-np.arange(w) / (w * 0.28))
            x[secs(a):secs(a) + w] += early * g * side * b / np.sqrt(np.sum(b ** 2))
        env = 10 ** (-3 * t / t60) * (1 - np.exp(-(t / onset) ** 2))
        x += tail * env * r.standard_normal(n) / np.sqrt(SR * 0.1)
        # air and distance: a one-pole low pass that closes as time goes on
        fc = f1 + (f0 - f1) * np.exp(-t / (t60 * 0.2))
        k = 1 - np.exp(-TAU * fc / SR)
        out[ch] = _closing(x, k)
    return out * (1 - np.exp(-(dur - t) / 0.05))


from numba import njit


@njit(cache=True)
def _closing(x, k):
    y = np.zeros_like(x)
    a = b = 0.0
    for i in range(len(x)):
        a += k[i] * (x[i] - a)
        b += k[i] * 1.6 / (1 + 0.6 * k[i]) * (a - b)
        y[i] = b
    return y


def dock(dur=5.2):
    return space(dur, taps(), 5.6, 1.0, 0.80, 0.34, 6500, 520, 0.004)


BAY = [(.006, .50, -.4), (.013, .42, .5), (.021, .30, -.7), (.034, .20, .6), (.306, .42, -.25), (.319, .30, .35), (.347, .20, -.6), (.640, .12, .5)]


def bay(dur=3.4):
    return space(dur, BAY, 3.4, .9, .34, .30, 5200, 480, .005, 11)


def wet(x, ir, dur=None):
    """Mono in, stereo out, reverb only."""
    n = len(x) + ir.shape[1] - 1 if dur is None else secs(dur)
    return np.stack([signal.fftconvolve(x, ir[c])[:n] for c in range(2)])


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '/home/user/lab/sound')
    from look import *
    tp = taps()
    print(tp)
    ir = dock()
    e = ir[0] ** 2
    s = 10 * np.log10(np.cumsum(e[::-1])[::-1] / e.sum())
    print('EDT/T60 est', [(d, round(np.argmax(s < -d) / SR, 2)) for d in (5, 10, 20, 30, 40, 50, 60)], 'energy', (ir ** 2).sum(1), 'corr', np.corrcoef(ir)[0, 1])
    sheet([('dock IR', ir * 3)], '/home/user/lab/sound/pics/ir.png', cols=1)
