"""The world around him: the city far off at night, a dog, a train over the bay, and the morning."""
import numpy as np
from dsp import *


def city(dur=12.0):
    """A big city two kilometres away at four in the morning. No single car, only the sum of all of them, and air."""
    r = rng(901)
    n = secs(dur)
    s = lambda x: x / (np.std(x) + 1e-12)
    a = circ(noise(n, r, -4.5), band(55, 420, 1.5)) * wobble(n, r, .25, .25, .3)
    b = circ(noise(n, r, -3), band(300, 900, 1.5)) * wobble(n, r, .4, .45, .1)
    w = circ(noise(n, r, -3), band(500, 3200, 1)) * wobble(n, r, .5, .4, .2)
    return s(s(a) + .30 * s(b) + .11 * s(w))


def distance(x, metres, seed=1):
    """Air takes the top, the ground answers, the edges blur."""
    fc = max(700, 9000 * np.exp(-metres / 420))
    r = rng(seed)
    n = len(x) + secs(.5)
    y = np.zeros(n)
    y[:len(x)] = x
    y = lp(lp(y, fc, 1), fc * 1.6, 1)
    out = y.copy()
    for _ in range(14):
        d = r.uniform(.015, .42)
        put(out, lp(y, fc * .7, 1), d, .42 * np.exp(-d / .16) * r.choice([-1, 1]))
    return out


def dog(dur=1.5):
    """One dog on the far side, two barks. A bark is a falling growl through an open mouth."""
    r = rng(910)
    out = np.zeros(secs(dur))
    for at, g, p in ((0.02, 1, 1.0), (.46, .72, .93)):
        d = .23
        n = secs(d)
        t = np.arange(n) / SR
        f = p * (330 + 210 * np.sin(np.pi * np.minimum(1, t / .15)) ** .8 - 420 * t) * (1 + .03 * lp(r.standard_normal(n), 90, 1) * 8)
        ph = TAU * np.cumsum(f) / SR
        src = sum(np.sin(k * ph + .7 * np.sin(ph * .5)) / k ** .9 for k in range(1, 15)) + .9 * r.standard_normal(n)
        src *= (1 - np.exp(-t / .007)) * np.exp(-np.maximum(t - .07, 0) / .045)
        y = bank(src, [620, 1150, 2300], [.012, .010, .006], [1, .8, .3])
        put(out, norm(y), at, g)
    return norm(distance(out, 420, 3), .6)


def train(dur=5.6):
    """A diesel engine's air horn across three kilometres of water: three trumpets a little out of tune, one long, one short.
    Notes of the night: D, F sharp, C."""
    r = rng(920)
    n = secs(dur)
    t = np.arange(n) / SR
    env = np.interp(t, [0, .05, .28, 1.9, 2.15, 2.55, 2.75, 3.25, 3.6, dur], [0, 0, 1, .9, 0, 0, .85, .75, 0, 0])
    out = np.zeros(n)
    for f0, g in ((note('D4'), 1), (note('F#4') * .992, .8), (note('C5') * 1.005, .6)):
        sag = 1 - .028 * np.exp(-np.maximum(t, 0) / .10) - .02 * (1 - env) ** 2
        f = f0 * sag * (1 + .0016 * lp(r.standard_normal(n), 7, 1) * 60)
        ph = TAU * np.cumsum(f) / SR + r.uniform(0, 6)
        y = sum(np.sin(k * ph) * k ** -.55 * np.exp(-(k / 9) ** 2) for k in range(1, 15))
        out += g * y * env ** 1.4
    out += .5 * bp(r.standard_normal(n), 300, 1500, 1) * env
    x = distance(out, 1000, 5)
    # the hills give it back
    y = np.zeros(len(x) + secs(1.2))
    put(y, x, 0)
    for d, g in ((.52, .34), (.93, .24), (1.17, .18)):
        put(y, lp(x, 750, 1), d, g)
    return fade(norm(y, .6), .05, .6)


def sparrow(seed=1):
    """House sparrow, one bird: 'chirrup'. Two or three quick bends of a whistle with a hoarse edge, 3 to 5 kHz."""
    r = rng(930 + seed)
    out = np.zeros(secs(.55))
    at = .01
    for i in range(r.integers(2, 5)):
        d = r.uniform(.045, .10)
        n = secs(d)
        u = np.linspace(0, 1, n)
        a, b, c = r.uniform(3000, 3900), r.uniform(4100, 5300), r.uniform(2600, 3500)
        f = np.where(u < .35, a + (b - a) * np.sin(np.pi / 2 * u / .35), b + (c - b) * np.maximum((u - .35) / .65, 0) ** .8)
        ph = TAU * np.cumsum(f * (1 + .012 * np.sin(TAU * r.uniform(90, 140) * u * d))) / SR
        y = (np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(.5 * ph)) * np.sin(np.pi * u) ** .7 * (1 + .25 * np.sin(TAU * 210 * u * d))
        put(out, y, at, r.uniform(.5, 1))
        at += d + r.uniform(.012, .06)
    return fade(norm(lp(out, 6500, 1), .6), 0, .05)


def koel(seed=0, dur=1.5):
    """The koel: 'ko-EL'. A short first note, then the second that climbs and hangs, a clear whistle with a soft octave.
    Each call in a series starts higher than the last; seed 0, 1, 2 are three steps of it."""
    r = rng(950 + seed)
    st = 2 ** ((0, 1.1, 2.0)[seed % 3] / 12)
    n = secs(dur)
    t = np.arange(n) / SR
    f = np.interp(t, [0, .03, .12, .17, .21, .27, .46, .60, .74], np.array([780, 850, 900, 860, 1010, 1180, 1420, 1490, 1400]) * st)
    k = np.hanning(secs(.03)); f = np.convolve(np.pad(f, len(k) // 2, 'edge'), k / k.sum(), 'same')[len(k) // 2:len(k) // 2 + n]
    a = np.interp(t, [0, .02, .10, .165, .20, .28, .50, .62, .76], [0, .55, .6, .07, .25, .9, 1, .7, 0])
    ph = TAU * np.cumsum(f * (1 + .004 * np.sin(TAU * 27 * t))) / SR
    x = (np.sin(ph) + .20 * np.sin(2 * ph + .4) + .10 * np.sin(3 * ph) + .03 * np.sin(4 * ph)) * a ** 1.3
    x += .05 * bp(r.standard_normal(n), 900, 2600, 1) * a
    return fade(norm(distance(x, 130, 7 + seed), .6), .002, .1)


def scooter(dur=1.1):
    """A scooter horn three streets away: two quick presses of a disc horn, and the small engine under it."""
    r = rng(960)
    n = secs(dur)
    t = np.arange(n) / SR
    env = ((t > .03) & (t < .13)) * 1. + ((t > .21) & (t < .46)) * 1.
    env = np.convolve(env, np.hanning(secs(.012)) / np.hanning(secs(.012)).sum(), 'same')
    ph = TAU * np.cumsum(415 * (1 - .05 * np.exp(-((t % .18)) / .01))) / SR
    buzz = np.tanh(4 * np.sin(ph) + 1.2)
    y = bank(buzz * env, [840, 1260, 2080, 2900], [.008, .008, .006, .005], [1, .9, .8, .35])
    e = np.sin(TAU * np.cumsum(62 + 14 * t) / SR * 1.0)
    eng = lp(np.maximum(e, .6) - .7, 500, 1) * np.interp(t, [0, .3, dur], [.3, .8, 0])
    return fade(norm(distance(norm(y) + .25 * eng, 260, 11), .6), .005, .2)


def cooker(dur=3.4):
    """A pressure cooker two floors up: the weight lifts, steam, the whistle finds its note, sinks back."""
    r = rng(970)
    n = secs(dur)
    t = np.arange(n) / SR
    e = np.interp(t, [0, .12, .25, .55, 1.5, 2.1, 2.5, 3.0, dur], [0, .15, .35, 1, .95, .7, .22, .05, 0])
    z = r.standard_normal(n)
    from steel import _svf
    f = 1750 + 420 * e + 25 * np.sin(TAU * 11 * t) * e + 40 * lp(r.standard_normal(n), 9, 1) * 50
    wh = _svf(z, f, 26.0, SR)
    wh2 = _svf(z, f * 1.51, 18.0, SR)
    st = bp(z, 1800, 6000, 1)
    rat = np.sin(TAU * 23 * t) * np.exp(-((t - .18) / .1) ** 2)
    x = (wh / np.std(wh) * .9 + .25 * wh2 / np.std(wh2) + .55 * st / np.std(st) * (1 + .4 * rat)) * e ** 1.4
    return fade(norm(distance(x, 150, 13), .6), .01, .3)


def morning_air(dur=12.0):
    """Six in the morning: the same city awake. Lighter than the night, a little closer, leaves and open windows."""
    r = rng(980)
    n = secs(dur)
    s = lambda x: x / (np.std(x) + 1e-12)
    a = circ(noise(n, r, -4), band(80, 500, 1.5)) * wobble(n, r, .3, .3, .3)
    b = circ(noise(n, r, -3), band(400, 1500, 1.5)) * wobble(n, r, .5, .4, .2)
    c = circ(noise(n, r, -2), band(1800, 6000, 1)) * wobble(n, r, .8, .6, .05)
    x = s(a) + .42 * s(b) + .10 * s(c)
    # a few birds too far away to have a direction
    for i in range(26):
        put_wrap(x, lp(sparrow(200 + i), 3600, 1), r.random() * dur, .05 * r.uniform(.3, 1))
    return s(x)


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '/home/user/lab/sound')
    from look import *
    import steel, water
    its = [('city', city() * .1), ('dog', dog()), ('train', train()), ('sparrow1', sparrow(1)), ('sparrow2', sparrow(2)), ('koel0', koel(0)), ('koel1', koel(1)), ('scooter', scooter()), ('cooker', cooker()), ('air', morning_air() * .1), ('clunk', steel.clunk()), ('slam', water.slam())]
    for n, x in its:
        print(f'{n:14s}', 'pk %.2f' % np.abs(x).max(), '%.1f LUFS' % lufs(x), bandpk(x), 'tilt %.1f' % tilt(x)[0])
    sheet(its, '/home/user/lab/sound/pics/air.png', cols=4)
