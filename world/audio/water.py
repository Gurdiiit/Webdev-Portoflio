"""Everything that flows: liquid light, jets, the wall of water, the sea on stone, the underside of the sea.

Water is mostly bubbles. Each texture is a population of them (size, number, how the pitch rises) over turbulence
noise that is itself moving. All loops are built on a circle, so they have no seam."""
import numpy as np
from dsp import *


def pour_body(dur=8.0):
    """Molten glass in a deep steel bowl with a burner under it: a low roar that folds over itself, slow."""
    r = rng(21)
    n = secs(dur)
    z = noise(n, r)
    a = circ(z, band(34, 120, 2)) * wobble(n, r, 1.3, .32, .2)
    b = circ(noise(n, r), band(95, 260, 2)) * wobble(n, r, 2.6, .5, .1)
    # burner: combustion noise, peak near 130 Hz, with a flutter
    fl = 1 + .30 * circ(noise(n, r), band(4, 13, 2)) / .035 * .02
    c = circ(noise(n, r, -3), band(110, 620, 1)) * np.clip(wobble(n, r, 9, .38), .1, 3)
    d = circ(noise(n, r), band(420, 1500, 1)) * wobble(n, r, 4, .6, .05) ** 1.5
    s = lambda x: x / (np.std(x) + 1e-12)
    # heavy folds: big slow bubbles in something thick
    g = bubbles(dur, 46, r, 52, 190, 1.1, .35, 5.5)
    return s(1.0 * s(a) + .85 * s(b) + .62 * s(c) + .20 * s(d) + .75 * s(g))


def pour_grain(dur=8.0):
    """The light in it: blisters of glass, glowing grit, a fine sizzle. Kept apart so that it can climb by itself."""
    r = rng(22)
    n = secs(dur)
    s = lambda x: x / (np.std(x) + 1e-12)
    a = bubbles(dur, 520, r, 190, 900, 1.5, .5, 7)
    b = bubbles(dur, 2400, r, 700, 3600, 1.7, .22, 9) * wobble(n, r, 3, .5, .1)
    # grit: tiny impulses, never evenly spread
    e = np.zeros(n)
    k = int(900 * dur)
    dens = np.maximum(wobble(n, r, 6, .8), 0) ** 2
    c = np.cumsum(dens); t0 = np.searchsorted(c, r.random(k) * c[-1])
    np.add.at(e, t0 % n, r.lognormal(0, .9, k) * r.choice([-1, 1], k))
    grit = circ(e, band(900, 4200, 1))
    hiss = circ(noise(n, r, -3), band(1500, 6500, 1)) * wobble(n, r, 7, .5, .1)
    return s(np.tanh(.6 * s(.8 * s(a) + .75 * s(b) + .45 * s(grit) + .26 * s(hiss))))


def jets(dur=5.0):
    """High-pressure water through a gap as wide as a hand."""
    r = rng(23)
    n = secs(dur)
    s = lambda x: x / (np.std(x) + 1e-12)
    x = np.zeros(n)
    for lo, hi, g, rate in ((420, 1100, .8, 11), (1000, 2600, .9, 17), (2400, 5200, .5, 26), (5000, 10500, .42, 31)):
        x += g * s(circ(noise(n, r), band(lo, hi, 2)) * np.clip(wobble(n, r, rate, .42), .05, 3))
    x += .35 * s(bubbles(dur, 1500, r, 500, 2600, 1.6, .15, 6))
    sp = circ(noise(n, r), band(120, 420, 2)) * np.maximum(wobble(n, r, 5, 1.0), 0) ** 2
    return s(x + .40 * s(sp))


def roar(dur=9.0):
    """Thirty thousand tonnes of water coming in. Weight below, tearing in the middle, spray on top."""
    r = rng(24)
    n = secs(dur)
    s = lambda x: x / (np.std(x) + 1e-12)
    low = circ(noise(n, r, -3), band(28, 95, 2)) * wobble(n, r, 1.1, .35, .2)
    lm = circ(noise(n, r, -2), band(85, 300, 1.5)) * wobble(n, r, 2.3, .42, .1)
    mid = circ(noise(n, r, -3), band(260, 1100, 1)) * wobble(n, r, 4.5, .45, .1)
    top = circ(noise(n, r, -4), band(1100, 6500, 1)) * wobble(n, r, 6, .38, .15)
    big = bubbles(dur, 2600, r, 60, 420, 1.3, .18, 6)
    small = bubbles(dur, 9000, r, 380, 2600, 1.7, .12, 7)
    x = 1.0 * s(low) + 1.05 * s(lm) + .78 * s(mid) + .36 * s(top) + .75 * s(big) + .30 * s(small)
    return s(np.tanh(.55 * s(x)))


def slam(dur=3.4):
    """Slow motion ends and everything arrives at once: the wall hits the keel blocks and the lens."""
    r = rng(25)
    n = secs(dur)
    t = np.arange(n) / SR
    s = lambda x: x / (np.abs(x).max() + 1e-12)
    sub = np.sin(TAU * np.cumsum(38 + 62 * np.exp(-t / .05)) / SR) * np.exp(-t / .30) * (1 - np.exp(-t / .004))
    z = r.standard_normal(n)
    fc = 350 + 6800 * np.exp(-t / .55)
    from steel import _svf
    wall = np.zeros(n)
    k = 1 - np.exp(-TAU * fc / SR)
    wall = _onepole(z, k)
    wall = s(hp(wall, 70, 1) * (np.exp(-t / .55) * (1 - np.exp(-t / .006))))
    bub = s(bubbles(dur, 2600, r, 70, 1500, 1.5, .2, 7, wrap=False, density=np.exp(-np.linspace(0, dur, 200) / .7)))
    fall = s(hp(z, 900, 1) * np.exp(-((t - .9) / .55) ** 2) * (1 + .5 * lp(r.standard_normal(n), 14, 1) * 20))
    x = .95 * sub + .95 * wall + .28 * bub + .22 * fall
    return fade(hp(.9 * np.tanh(1.3 * x), 28), 0, .8)


from numba import njit


@njit(cache=True)
def _onepole(x, k):
    y = np.zeros_like(x)
    a = b = 0.0
    for i in range(len(x)):
        a += k[i] * (x[i] - a)
        b += k[i] * (a - b)
        y[i] = b
    return y


def under(dur=8.0):
    """Under water: pressure in the ears, the far roar through a wall, nothing above 500 Hz."""
    r = rng(26)
    n = secs(dur)
    s = lambda x: x / (np.std(x) + 1e-12)
    a = circ(noise(n, r), band(24, 62, 3)) * wobble(n, r, .5, .25, .3)
    b = circ(noise(n, r, -3), band(70, 240, 2)) * wobble(n, r, 1.2, .4, .1)
    c = circ(noise(n, r, -6), band(200, 620, 2)) * wobble(n, r, 2, .5, .1)
    g = bubbles(dur, 60, r, 95, 420, 1.2, .25, 12)
    return s(s(a) + .9 * s(b) + .35 * s(c) + .4 * s(g))


def gulp(seed=1, dur=1.5):
    """Slow bubbles going up past the ear: a few big ones in a string, each a little smaller and higher."""
    r = rng(30 + seed)
    out = np.zeros(secs(dur))
    t, f = 0.02, r.uniform(120, 190)
    for i in range(r.integers(4, 8)):
        b = bubbles(.45, 1, r, f * .98, f * 1.02, 1.3, .9, 9, wrap=False, density=np.array([1e6] + [1e-9] * 200))
        put(out, norm(b), t, r.uniform(.4, 1) * .9 ** i)
        put(out, norm(bubbles(.3, 5, r, f * 2, f * 5, 1.3, .5, 9, wrap=False)), t + .03, .18)
        t += r.uniform(.07, .2)
        f *= r.uniform(1.03, 1.25)
    return fade(norm(lp(out, 900), .8), .002, .2)


def surface(dur=3.0):
    """The lens comes up: the sea opens (muffled to bright in 80 ms), the sheet runs off the glass, drops, then air."""
    r = rng(27)
    n = secs(dur)
    t = np.arange(n) / SR
    s = lambda x: x / (np.abs(x).max() + 1e-12)
    z = noise(n, r, -2.5)
    fc = 250 + 8200 * (1 - np.exp(-t / .035)) * np.exp(-t / .40) + 500
    wall = s(_onepole(z, 1 - np.exp(-TAU * fc / SR)) * (1 - np.exp(-t / .012)) * (np.exp(-t / .20) + .22 * np.exp(-t / .7)))
    swell = np.sin(TAU * np.cumsum(62 + 40 * np.exp(-t / .1)) / SR) * np.exp(-t / .16) * (1 - np.exp(-t / .01))
    bub = s(bubbles(dur, 420, r, 320, 2600, 1.5, .35, 10, wrap=False, density=np.exp(-np.linspace(0, dur, 300) / .42)))
    dr = s(bubbles(dur, 46, r, 900, 3200, 1.2, .5, 16, wrap=False, density=np.exp(-np.linspace(0, dur, 300) / .9) * (np.linspace(0, dur, 300) > .3)))
    x = .9 * wall + .45 * swell + .42 * bub + .16 * dr
    return fade(.85 * np.tanh(1.2 * x), .001, .8)


def lap(r, size, dur=3.2):
    """One small wave on stone: it leans in, folds, runs up, drains away between the blocks."""
    n = secs(dur)
    t = np.arange(n) / SR
    at = r.uniform(.35, .6)
    up = np.where(t < at, (t / at) ** 2.2, np.exp(-(t - at) / r.uniform(.38, .7)))
    fc = 380 + 2600 * np.where(t < at, (t / at) ** 3, np.exp(-(t - at) / .34)) * size
    w = _onepole(noise(n, r, -2), 1 - np.exp(-TAU * fc / SR)) * up
    fizz = bp(r.standard_normal(n), 1400, 5200, 1) * np.where(t < at, 0, (1 - np.exp(-(t - at) / .08)) * np.exp(-(t - at) / .5)) * .10
    den = np.interp(np.linspace(0, dur, 300), [0, at * .8, at, at + .3, at + 1.2, dur], [0, .2, 1, .8, .15, 0]) + 1e-6
    b = bubbles(dur, int(60 + 150 * size), r, 260, 2300, 1.45, .4, 11, wrap=False, density=den)
    gl = bubbles(dur, 5, r, 130, 330, 1.1, .8, 8, wrap=False, density=den)
    k = lambda x, g: g * x / (np.std(x) + 1e-9)
    x = k(w, 1) + k(fizz, .18) + k(b, .55) + k(gl, .42)
    return fade(hp(x, 90, 1) * size, .05, .3)


def laps(dur=16.0):
    """The bay on the breakwater. Small waves, never two alike, real gaps between them."""
    r = rng(28)
    n = secs(dur)
    out = np.zeros(n)
    t = 0.2
    while t < dur - .9:
        sz = float(np.clip(r.lognormal(-.45, .45), .25, 1.25))
        put_wrap(out, lap(r, sz), t)
        if r.random() < .35:
            put_wrap(out, lap(r, sz * .5), t + r.uniform(.4, .8))
        t += r.uniform(1.5, 2.9)
    bed = circ(noise(n, r, -4), band(110, 1600, 1)) * wobble(n, r, .35, .35, .2)
    out = out / np.std(out) + .16 * bed / np.std(bed)
    return out / np.std(out)


def drop(seed=1, dur=.5):
    """One drop into still water: the small tick of the impact, then the bubble it takes down, which sings."""
    r = rng(40 + seed)
    f = (1180, 1560, 930, 2050)[seed % 4]
    n = secs(dur)
    t = np.arange(n) / SR
    x = .12 * bp(r.standard_normal(n), 2000, 8000, 1) * np.exp(-t / .0012)
    at = .016
    u = np.maximum(t - at, 0)
    x += np.sin(TAU * f * (u + 1.6 * u ** 2)) * np.exp(-u / .030) * (t > at) * (1 - np.exp(-u / .0008))
    u = np.maximum(t - at - .052, 0)
    x += .25 * np.sin(TAU * f * 1.32 * (u + 2 * u ** 2)) * np.exp(-u / .016) * (u > 0)
    return fade(norm(x, .6), 0, .1)


def falls(dur=8.0):
    """Water falling off a hull in sheets, sixty metres down onto water, heard from a hundred metres away."""
    r = rng(29)
    n = secs(dur)
    s = lambda x: x / (np.std(x) + 1e-12)
    body = circ(noise(n, r, -3), band(160, 900, 1)) * wobble(n, r, 1.6, .28, .2)
    top = circ(noise(n, r, -2), band(900, 6000, 1)) * wobble(n, r, 3, .32, .15)
    # sheets tear and land: patches of louder water
    sh = circ(noise(n, r, -2), band(300, 2800, 1)) * np.maximum(wobble(n, r, 1.1, 1.1), 0) ** 2.2
    land = bubbles(dur, 5200, r, 180, 1900, 1.6, .15, 7)
    low = circ(noise(n, r), band(45, 150, 2)) * wobble(n, r, .9, .45, .1)
    return s(.9 * s(body) + .42 * s(top) + .55 * s(sh) + .5 * s(land) + .6 * s(low))


def swell(dur=8.0):
    """The sun leaves the water: the swell it makes. Below 100 Hz you feel it, and the hull hums D over it."""
    r = rng(31)
    n = secs(dur)
    t = np.arange(n) / SR
    s = lambda x: x / (np.std(x) + 1e-12)
    a = circ(noise(n, r), band(26, 58, 3)) * wobble(n, r, .8, .35, .2)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.zeros_like(f)
    for hz, amp, w in ((36.71, 1, .7), (73.42, 1.1, .9), (110.1, .62, 1.1), (146.8, .42, 1.4), (220.2, .25, 1.8), (293.7, .16, 2.4), (440.5, .07, 3)):
        g += amp * np.exp(-((f - hz) / w) ** 2)
    hum = np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * g, n)
    b = circ(noise(n, r, -6), band(60, 260, 2)) * wobble(n, r, 1.7, .5, .1)
    return s(s(a) + 1.15 * s(hum) + .35 * s(b))


def boot(seed=1, dur=.42):
    """A heavy wet boot on rough stone: heel, sole, water squeezed out, grit."""
    r = rng(50 + seed)
    n = secs(dur)
    t = np.arange(n) / SR
    x = np.zeros(n)
    k = lambda f, d: modes(np.array(f) * r.uniform(.93, 1.07), d, [1, .7, .5, .3][:len(f)], .25)
    put(x, k([88, 143, 236], [.05, .04, .03]), .002, .8)
    put(x, bp(r.standard_normal(secs(.05)), 250, 2200, 1) * np.exp(-tt(.05) / .006), .002, 1.0)
    a = r.uniform(.055, .085)
    put(x, k([110, 190, 310], [.04, .03, .02]), a, .5)
    sq = bp(r.standard_normal(n), 500, 3600, 1) * np.exp(-((t - a - .02) / .035) ** 2)
    x += .55 * sq * (1 + .5 * np.sign(np.sin(TAU * 61 * t)))
    den = np.exp(-((np.linspace(0, dur, 200) - a - .05) / .06) ** 2) + 1e-6
    b = bubbles(dur, 26, r, 500, 2600, 1.4, .5, 9, wrap=False, density=den)
    x += .35 * norm(b)
    for _ in range(12):
        put(x, bp(r.standard_normal(secs(.006)), 1500, 6000, 1) * np.hanning(secs(.006)), r.uniform(.04, .24), r.uniform(.1, .5))
    return fade(norm(hp(x, 60, 1), .75), 0, .1)


def seat(dur=1.1):
    """He sits down hard on stone. Weight, cloth, one boot heel sliding away. No voice."""
    r = rng(60)
    n = secs(dur)
    t = np.arange(n) / SR
    x = np.zeros(n)
    th = np.sin(TAU * np.cumsum(58 + 55 * np.exp(-t / .018)) / SR) * np.exp(-t / .075)
    x += 1.0 * th + .55 * modes([132, 211, 317], [.09, .07, .05], [1, .7, .4], dur)
    x += .8 * bp(r.standard_normal(n), 180, 1500, 1) * np.exp(-t / .018)
    cloth = bp(r.standard_normal(n), 600, 3800, 1) * (np.exp(-((t - .05) / .05) ** 2) + .4 * np.exp(-((t - .30) / .09) ** 2))
    x += .55 * cloth
    sl = bp(r.standard_normal(n), 420, 2600, 1) * np.exp(-((t - .24) / .07) ** 2) * (1 + .7 * np.sign(np.sin(TAU * 83 * t)))
    x += .38 * sl
    put(x, modes([176, 290, 455], [.05, .04, .03], [1, .6, .4], .2), .33, .40)
    return fade(norm(hp(np.tanh(1.2 * x), 38), .85), 0, .3)


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '/home/user/lab/sound')
    from look import *
    import steel
    its = [(k, f() * .12) for k, f in (('pour_body', pour_body), ('pour_grain', pour_grain), ('jets', jets), ('roar', roar), ('under', under), ('laps', laps), ('falls', falls), ('swell', swell))]
    its += [('slam', slam()), ('gulp', gulp()), ('surface', surface()), ('drop', drop()), ('boot', boot()), ('seat', seat()),
            ('clunk', steel.clunk()), ('groan', steel.groan()), ('thunk', steel.thunk()), ('moan', steel.moan())]
    for n, x in its:
        print(f'{n:14s}', 'pk %.2f' % np.abs(x).max(), bandpk(x), 'tilt %.1f' % tilt(x)[0], tilt(x)[1] if np.std(x) and len(np.atleast_2d(x)[0]) > 8192 else '')
    sheet(its, '/home/user/lab/sound/pics/water.png', cols=5)
