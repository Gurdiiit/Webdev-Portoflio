"""Everything hard: contactors, arc lamps, hammer, the hull, the gate, the rope, the small plates."""
import numpy as np
from numba import njit
from dsp import *
import space


def knock(r, width, n):
    """Contact pulse of two hard things: half a sine, width in seconds."""
    x = np.zeros(n)
    w = max(3, secs(width))
    x[:w] = np.sin(np.pi * np.arange(w) / w) ** 1.5
    return x


# ------------------------------------------------------------------ lights

def relay(seed=1, dur=0.34):
    """A contactor as big as a shoe box: the armature slams, the contacts bounce, the steel box answers."""
    r = rng(100 + seed)
    n = secs(dur)
    f = np.array([178, 262, 415, 640, 905, 1330, 1910, 2720, 4100, 6300]) * (1 + 0.02 * r.standard_normal(10))
    t = np.array([.085, .07, .06, .045, .038, .03, .024, .02, .014, .01])
    a = np.array([.9, 1.0, .8, .9, .75, .8, .6, .32, .22, .16])
    ex = np.zeros(n)
    for at, g, w in ((0.0, .28, .0005), (.0105, 1.0, .0008), (.0172, .42, .0006), (.0231, .2, .0005), (.0268, .1, .0004)):
        ex += g * np.roll(knock(r, w, n), secs(at * (1 + .05 * r.standard_normal()) + .001))
    x = bank(np.diff(ex, prepend=0), f, t, a * r.uniform(.75, 1.25, 10))
    # return spring
    x += 0.020 * modes([1187, 1763, 2590], [.16, .13, .1], [1, .7, .4], dur) * (tt(dur) > .0115)
    x = x / np.abs(x).max()
    return fade(hp(0.9 * np.tanh(1.5 * x), 110), 0.0005, 0.05)


def thunk(seed=1, size=1.0, dur=1.5):
    """The arc strikes: a blow you feel (50 to 80 Hz), the lamp house rings, the arc spits at twice the mains."""
    r = rng(200 + seed)
    n = secs(dur)
    t = np.arange(n) / SR
    # body: the magnet and the whole housing jump on their bracket
    f = 54 + 30 * np.exp(-t / .032)
    ph = TAU * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (.13 * size)) * (1 - np.exp(-t / .0016))
    body2 = np.sin(ph * 2.02 + .4) * np.exp(-t / (.075 * size))
    hs = np.array([118, 171, 236, 333, 467, 702, 1040, 1520]) * (1 + .015 * r.standard_normal(8)) / size ** .25
    ex = np.diff(knock(r, .0022, n), prepend=0)
    house = bank(ex, hs, np.array([.42, .36, .30, .24, .18, .12, .08, .05]) * size, np.array([.8, .85, 1, 1, .95, .8, .6, .4]) * r.uniform(.8, 1.2, 8))
    house /= np.abs(house).max()
    # glass and reflector: two dull partials, no bell
    dish = modes(np.array([1835, 2410]) * (1 + .02 * r.standard_normal(2)), [.16, .1], [.05, .035], dur)
    # inrush: 50 Hz iron, so 100 Hz and its family, loud for a few cycles
    k = np.arange(1, 15)
    hum = (np.sin(TAU * 100 * np.outer(k, t) + r.uniform(0, 6, 14)[:, None]) / k[:, None] ** .9).sum(0) * np.exp(-t / .11) * (1 - np.exp(-t / .004))
    # arc: noise opened by the 100 Hz half cycles
    gate = np.abs(np.sin(TAU * 50 * t + .5)) ** 5
    arc = bp(r.standard_normal(n), 900, 5200, 1) * gate * np.exp(-t / .07) * (1 - np.exp(-t / .002))
    x = .86 * body + .38 * body2 + .78 * house + 1.5 * dish + .15 * hum + .20 * arc
    x = .8 * np.tanh(1.35 * x)
    return fade(hp(x, 30), 0, .25)


def lamp_tone(f0, dur, seed=1):
    """One lamp singing: the note is the iron and the glass resonating, excited by mains noise. A loop.
    Narrow bands of noise round each partial, so that it breathes like something real and never like an organ."""
    r = rng(300 + seed)
    n = secs(dur)
    f = np.fft.rfftfreq(n, 1 / SR)
    X = np.fft.rfft(r.standard_normal(n))
    g = np.zeros_like(f)
    for k, a in enumerate((1, .42, .30, .13, .10, .05, .035, .02), 1):
        w = .55 + .28 * k
        g += a * np.exp(-((f - f0 * k) / w) ** 2)
    x = np.fft.irfft(X * g, n)
    # steady core so that the note holds its level; whole cycles per loop
    core = np.zeros(n)
    t = np.arange(n) / SR
    for k, a in enumerate((1, .35, .22, .1), 1):
        ff = round(f0 * k * dur) / dur
        core += a * np.sin(TAU * ff * t + r.uniform(0, 6))
    x = x / np.std(x) * .6 + core / np.std(core) * .7
    trem = 1 + .10 * np.sin(TAU * round(100 * dur) / dur * t)
    return x * trem / np.std(x)


def mains_hum(dur=3.0, seed=1):
    """Transformers far up on the quay: 100 Hz and its family, with a little uneven 50. A loop."""
    r = rng(330 + seed)
    t = tt(dur)
    x = .35 * np.sin(TAU * 50 * t)
    for k, a in ((1, 1), (2, .55), (3, .42), (4, .2), (5, .17), (6, .1), (7, .07), (8, .05), (11, .03), (13, .02)):
        x += a * np.sin(TAU * 100 * k * t + r.uniform(0, 6)) * (1 + .1 * np.sin(TAU * t * r.integers(1, 4) / dur + r.uniform(0, 6)))
    b = circ(noise(len(t), r), band(300, 2600)) * np.abs(np.sin(TAU * 50 * t)) ** 3
    return x / np.std(x) + .16 * b / np.std(b)


def lamp_off(seed=1, dur=1.5):
    """Relay opens, the lamp goes out: a click, the arc falls, hot glass and tin tick as they cool."""
    r = rng(400 + seed)
    n = secs(dur)
    t = np.arange(n) / SR
    x = np.zeros(n)
    put(x, resample(relay(seed + 20, .3), .94), 0, .75)
    fr = 100 * np.exp(-t / .5)
    ph = TAU * np.cumsum(fr) / SR
    s = sum(np.sin(k * ph) / k ** .8 for k in range(1, 9))
    x += .07 * s * np.exp(-t / .16) * (t > .012)
    for a in (.42, .66, 1.08):
        f = r.uniform(1400, 3000)
        put(x, modes([f, f * 1.62, f * 2.4], [.03, .02, .012], [1, .5, .3], .12), a * r.uniform(.9, 1.1), .045 * r.uniform(.5, 1))
    return fade(x, 0, .2)


# ------------------------------------------------------------------ hammer

def hammer(seed=1, dur=1.3):
    """A one-kilo hammer on a hull plate: hard, bright, short, with the long low plate under it."""
    r = rng(500 + seed)
    base = 412 * (1, 1.055, .962)[seed % 3]
    ratio = np.array([.36, 1, 1.52, 2.31, 2.74, 3.62, 4.4, 5.43, 6.9, 8.7, 11.2])
    f = base * ratio * (1 + .006 * r.standard_normal(11))
    t = np.array([.6, .85, .7, .55, .48, .36, .28, .2, .13, .08, .05])
    a = np.array([.5, 1, .75, .8, .5, .55, .3, .28, .16, .12, .07]) * r.uniform(.6, 1.3, 11)
    x = modes(np.r_[f, f * 1.0035], np.r_[t, t * .8], np.r_[a, a * .5], dur, r.uniform(0, 6, 22))
    n = len(x)
    tick = bp(r.standard_normal(n), 1100, 6000, 1) * np.exp(-np.arange(n) / SR / .0022)
    thud = modes([146, 205], [.09, .07], [.5, .4], dur)
    x = x / np.abs(x).max() + .5 * tick + .5 * thud
    return fade(lp(.8 * np.tanh(1.2 * x), 9000, 1), 0, .2)


# ------------------------------------------------------------------ friction: stick and slip

@njit(cache=True)
def _slip(n, rate, jit, seed, sr):
    """Load builds up, lets go, builds up again. rate in slips per second."""
    np.random.seed(seed)
    x = np.zeros(n)
    load, thr = 0.0, 1.0
    for i in range(n):
        load += rate[i] / sr
        if load >= thr:
            x[i] += thr * (0.6 + 0.4 * np.random.random())
            load = 0.0
            thr = max(0.25, 1 + jit * np.random.randn())
    return x


def creak(dur, rate, f, t60, g, seed, jit=.25, width=.0006, breath=0.0, lo=700, hi=4000):
    n = secs(dur)
    rate = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(rate)), rate)
    ex = _slip(n, rate, jit, seed, SR)
    w = max(3, secs(width))
    p = np.hanning(w + 2)[1:-1]
    e = signal.fftconvolve(ex, p / p.sum())[:n]
    x = bank(np.diff(e, prepend=0), f, t60, g)
    if breath:
        r = rng(seed)
        k = np.exp(-np.arange(secs(.02)) / secs(.004))
        x = x / (np.abs(x).max() + 1e-9) + breath * bp(r.standard_normal(n), lo, hi, 1) * np.convolve(ex, k)[:n]
    return x


def plank(seed=1):
    """He turns round: 50 kilos move on a scaffold board."""
    dur = .62
    x = creak(dur, [38, 74, 52, 95, 60], np.array([310, 480, 745, 1130, 1660, 2380]), np.array([.05, .045, .036, .026, .018, .012]),
              np.array([.5, 1, .9, .7, .4, .25]), 11 + seed, .22)
    t = tt(dur)
    env = np.interp(t, [0, .05, .22, .30, .42, .55, .62], [0, .5, 1, .25, .7, .15, 0])
    x = norm(x * env, .7)
    put(x, modes([96, 168, 240], [.09, .07, .05], [.5, .35, .2], .3), .01, .5)
    return fade(x, .003, .05)


def rope_creak(seed=1, dur=.72):
    """Wet hemp, as thick as an arm, taking the load: many small slips close together."""
    r = rng(600 + seed)
    a, b = r.uniform(45, 70), r.uniform(120, 190)
    f = np.array([265, 430, 690, 1020, 1480, 2150, 3000]) * r.uniform(.9, 1.12)
    x = creak(dur, [a, b, (a + b) / 2, b * 1.15, a * .8], f, np.array([.03, .028, .022, .017, .012, .008, .006]),
              np.array([.8, 1, .9, .7, .5, .3, .18]) * r.uniform(.7, 1.3, 7), 600 + seed, .35, .0007, .10, 600, 3000)
    t = np.linspace(0, 1, len(x))
    env = np.sin(np.pi * t ** .7) ** 1.3 * (1 + .35 * np.sin(TAU * (2.5 * t + r.random())))
    return fade(norm(x * env, .8), .01, .08)


def fibre(seed=1):
    """One strand gives: a tick."""
    r = rng(660 + seed)
    f = r.uniform(900, 1700)
    x = modes([f * .42, f, f * 1.9, f * 2.9], [.03, .018, .011, .007], [.6, 1, .6, .3], .14)
    x += .4 * bp(r.standard_normal(len(x)), 800, 4500, 1) * np.exp(-np.arange(len(x)) / SR / .0016)
    return fade(norm(x, .6), 0, .03)


def groan(dur=1.9):
    """Two gate leaves, 55 m of steel each, that have not moved for a year. Low slips, long plates, rising load."""
    n = secs(dur)
    t = np.linspace(0, 1, n)
    f1 = np.array([41, 58, 87, 116, 155, 208, 277, 370, 494, 659, 880, 1245])
    t1 = np.array([.9, .8, .7, .6, .5, .42, .34, .26, .2, .15, .1, .07])
    g1 = np.array([1, 1, 1, .9, .85, .8, .65, .5, .38, .26, .17, .1])
    a = creak(dur, [9, 12, 10, 17, 26, 20, 34, 52], f1, t1 * .45, g1 * np.linspace(.5, 1.6, 12), 71, .38, .0022)
    b = creak(dur, [0.5, 14, 24, 17, 38, 26, 60, 110], f1 * 1.335, t1 * .4, g1 * np.linspace(.4, 1.8, 12), 72, .25, .0015)
    c = creak(dur, [110, 150, 128, 190, 240, 180, 290, 420], np.array([311, 466, 622, 932, 1244, 1865]), np.array([.12, .1, .08, .06, .04, .03]),
              np.array([1, 1, .8, .6, .35, .2]), 73, .1, .0008)
    ea = np.interp(t, [0, .01, .3, .45, .6, .8, 1], [0, .8, .8, .5, .9, 1, .9])
    eb = np.interp(t, [0, .25, .4, .55, .7, 1], [0, 0, .8, .2, .7, 1])
    ec = np.interp(t, [0, .1, .25, .38, .55, .72, .86, 1], [0, .05, .7, .1, .15, .8, .35, 1])
    x = norm(a * ea) + .8 * norm(b * eb) + .34 * norm(c * ec)
    x = .85 * np.tanh(1.25 * x / np.abs(x).max() * 1.6)
    return fade(hp(x, 30), .02, .06)


def crack(dur=1.3):
    """The seal lets go: a rifle at 200 m. Shock front, then the blow of the steel behind it."""
    r = rng(81)
    n = secs(dur)
    t = np.arange(n) / SR
    w = secs(.0016)
    nw = np.zeros(n)
    nw[:w] = np.linspace(1, -1, w)
    hiss = r.standard_normal(n)
    hiss = .8 * bp(hiss, 500, 7000, 1) * np.exp(-t / .006) + .45 * bp(hiss, 180, 2400, 1) * np.exp(-t / .035) + .2 * lp(hiss, 900) * np.exp(-t / .12)
    f = 47 + 60 * np.exp(-t / .02)
    low = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .16)
    plate = modes(np.array([83, 139, 211, 347, 522, 811, 1260]), [.8, .7, .6, .45, .3, .2, .1], [.5, .45, .4, .3, .2, .14, .08], dur, r.uniform(0, 6, 7))
    x = 1.3 * nw + 1.9 * hiss + .75 * low + .5 * plate
    return fade(hp(.9 * np.tanh(1.5 * x), 28), 0, .3)


# ------------------------------------------------------------------ the hull

def clunk(dur=9.5):
    """The last plate. One blow on a steel ball 120 m across. Shell modes come in pairs that beat slowly; the low ones
    start it, the high ones run round the hull from left to right and meet again on the far side."""
    r = rng(90)
    n = secs(dur)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    D = note('D2')
    # (ratio to D2, level, t60). Mostly the free-ring series of a shell, a few bent to D, A, Eb, F# so that it is his bell
    part = [(.5, .48, 8.0), (1, .85, 9.5), (1.498, .5, 7.0), (2.005, .42, 7.5), (2.83, .36, 6.0), (4.02, .34, 6.5), (4.24, .17, 6.0),
            (5.42, .34, 7.0), (6.0, .32, 7.0), (7.56, .26, 6.2), (8.77, .28, 6.0), (10.1, .25, 5.6), (12.86, .22, 5.2), (15.1, .17, 4.8),
            (17.7, .165, 4.3), (20.2, .125, 4.0), (23.3, .105, 3.5), (29.5, .078, 2.9), (36.4, .052, 2.3)]
    for k, (q, a, T) in enumerate(part):
        for s in (0, 1):
            f = D * q * (1 + s * (.0011 + .0016 * r.random()) * (1 if q > .8 else .6))
            # the wave leaves the plate and travels: high partials bloom later and wander across
            late = .02 * k ** 1.15 if k > 4 else 0
            att = .004 + .035 * (k / 18) * (1 + s) + late
            e = (1 - np.exp(-t / att)) * 10 ** (-3 * t / T)
            pan = np.clip(.5 + .5 * np.tanh((t - 1.1 - .9 * s) / .7) * 1.15 * (k / 18) ** .6 + .10 * (-1) ** k * (k > 2), .02, .98)
            if k > 5:
                # it comes round again
                e = e * (1 + .55 * np.exp(-((t - 1.9 - .06 * k) / .35) ** 2) + .3 * np.exp(-((t - 3.8 - .1 * k) / .5) ** 2))
            w = a * (1 if s == 0 else .7) * np.sin(TAU * f * t + r.uniform(0, 6)) * e
            out[0] += w * np.cos(pan * np.pi / 2)
            out[1] += w * np.sin(pan * np.pi / 2)
    out = np.stack([shelf(c, 520, 10) for c in out])
    # the blow itself: heavy, close, clean
    th = np.zeros(n)
    ex = np.diff(knock(r, .0016, n), prepend=0)
    hit = bank(ex, [88, 131, 196, 287, 418, 612, 890, 1310, 1920, 2800], np.array([.5, .4, .32, .26, .2, .15, .11, .08, .05, .03]),
               np.array([1, 1, .95, .9, .85, .8, .7, .55, .35, .18]))
    f = 49 + 38 * np.exp(-t / .03)
    th = norm(hit) * .95 + .9 * np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / .16)
    # the latch: a second, smaller clack 70 ms later, the plate falls home
    lat = relay(7, .3)
    x = out / np.abs(out).max() * .62
    c = np.sqrt(.5)
    dry = np.zeros(n)
    put(dry, th, 0, .75)
    put(dry, resample(lat, .55), .082, .30)
    x += dry * c
    ir = space.dock()
    send = lp(dry, 2600, 1) * .8 + hp((out[0] + out[1]) / np.abs(out).max() * .12, 120, 1)
    x = x + .55 * space.wet(send, ir, dur)
    x = .86 * np.tanh(x / np.abs(x).max() * 1.25) / np.tanh(1.25)
    return fade(x, 0, 2.2)


@njit(cache=True)
def _glide(n, f, amps, sr, ph):
    out = np.zeros(n)
    for k in range(amps.shape[0]):
        p = ph[k]
        for i in range(n):
            p += 2 * np.pi * f[i] * (k + 1) * (1 + .0007 * k * k) / sr
            out[i] += amps[k, i] * np.sin(p)
    return out


def moan(dur=9.0):
    """The hull goes over your head under water. A slow steel voice: a note that bends the way the raga bends,
    D, a little above, Eb, back to D, down to A, with the plates of the hull as its throat."""
    r = rng(95)
    n = secs(dur)
    t = np.arange(n) / SR
    pts = [(0, 'D2', -.9), (.9, 'D2', 0), (2.3, 'D2', .15), (3.0, 'Eb2', 0), (4.1, 'Eb2', -.1), (4.9, 'D2', 0), (5.9, 'D2', -.3), (7.1, 'A1', 0), (9, 'A1', -.8)]
    m = np.interp(t, [p[0] for p in pts], [12 * np.log2(note(p[1])) + p[2] for p in pts])
    k = np.hanning(secs(.6)); m = np.convolve(np.pad(m, len(k) // 2, 'edge'), k / k.sum(), 'same')[len(k) // 2:len(k) // 2 + n]
    f = 2 ** (m / 12) * (1 + .0035 * np.sin(TAU * 4.1 * t) * np.clip(t - 1, 0, 1)) * (1 + .0025 * wobble(n, r, 3, 1) - .0025)
    K = 26
    h = np.arange(1, K + 1)
    amps = np.zeros((K, n))
    throat = [(150 + 90 * np.sin(np.pi * t / dur) ** 2, 55, 1.0), (330 + 190 * np.exp(-((t - 3.4) / 1.3) ** 2), 90, .7), (760 + 160 * np.sin(1.1 * t), 170, .22)]
    for i in range(K):
        fi = f * h[i]
        g = .16 / h[i] ** .5
        for c, w, a in throat:
            g = g + a * np.exp(-((fi - c) / w) ** 2)
        # sea water and a hull of plates: each partial swells and sinks by itself, and little is left above 700 Hz
        amps[i] = g / h[i] ** .35 / (1 + (fi / 620) ** 3.2) * np.clip(1 + .55 * lp(r.standard_normal(n), .7, 1) * 170, .15, 2.2)
    x = _glide(n, f, amps, SR, r.uniform(0, 6, K))
    # friction in the voice
    x *= 1 + .22 * (lp(r.standard_normal(n), 28, 1) * 26)
    groany = creak(dur, [12, 18, 30, 24, 16, 9, 7], np.array([110, 165, 220, 311, 466]), np.array([.7, .6, .5, .4, .3]), np.array([1, .9, .8, .5, .3]), 96, .3, .003)
    env = np.interp(t, [0, 1.2, 3.2, 4.6, 5.4, 6.6, 7.8, 9], [0, .55, 1, .6, .16, .85, .35, 0])
    x = x / np.abs(x).max() * env + .16 * norm(groany) * env
    sub = np.sin(TAU * np.cumsum(f) / SR / 2) * env * .12
    return fade(norm(hp(np.tanh(1.3 * (x + sub)), 30), .85), .05, .6)


# ------------------------------------------------------------------ the thousands of small plates

def one_plate(r, size=1.0):
    """A steel shutter the size of a door turning over: the hinge, the slap, a short ring. No pitch to hold on to."""
    f0 = r.uniform(420, 1250) / size
    q = np.array([1, 1.58, 2.14, 2.92, 3.7, 5.1])
    f = f0 * q * (1 + .03 * r.standard_normal(6))
    x = modes(f, np.array([.075, .06, .045, .032, .022, .014]) * r.uniform(.7, 1.5), np.array([1, .8, .65, .4, .28, .15]) * r.uniform(.5, 1.3, 6), .2, r.uniform(0, 6, 6))
    n = len(x)
    x += .7 * bp(r.standard_normal(n), 700, 4200, 1) * np.exp(-np.arange(n) / SR / .003)
    return x


def plates(dur, rate, seed, clump=0.5):
    """A loop of plates. They go over in waves, each one a flurry that runs along a row of the hull."""
    r = rng(700 + seed)
    n = secs(dur)
    out = np.zeros(n)
    pool = [one_plate(r, r.uniform(.7, 1.6)) for _ in range(48)]
    cnt = int(rate * dur)
    runs = int(cnt * clump / 14)
    ts = list(r.random(cnt - runs * 14) * dur)
    for _ in range(runs):
        a, step = r.random() * dur, r.uniform(.018, .05)
        ts += [a + i * step * (1 + .12 * r.standard_normal()) for i in range(14)]
    for a in ts:
        put_wrap(out, pool[r.integers(48)], a % dur, r.lognormal(-.4, .6))
    out = circ(out, lambda f: band(220, 5200, 1)(f))
    return out / np.std(out)


# ------------------------------------------------------------------ the rope lets go

def rope_crack(dur=3.2):
    """A hundred metres of loaded rope let go at once. The end passes the speed of sound, then it is a tail
    whistling away over the water, turning, lower and lower, and far out it falls flat on the sea."""
    r = rng(770)
    n = secs(dur)
    t = np.arange(n) / SR
    nw = np.zeros(n)
    for a, g, w in ((0, 1, .0011), (.0135, -.55, .0015), (.031, .3, .002)):
        k = secs(w)
        nw[secs(a):secs(a) + k] += g * np.linspace(1, -1, k)
    z = r.standard_normal(n)
    snap = .95 * bp(z, 700, 7500, 1) * np.exp(-t / .0045) + .5 * bp(z, 250, 3000, 1) * np.exp(-t / .028)
    thump = np.sin(TAU * np.cumsum(70 + 110 * np.exp(-t / .016)) / SR) * np.exp(-t / .07)
    # the tail: air over a spinning rope end. Band of noise, falling (it flies away), opened once per turn
    fc = 420 + 1500 * np.exp(-t / .55)
    turn = 21 * np.exp(-t / 1.1) + 6
    ph = np.cumsum(turn) / SR
    sweep = np.zeros(n)
    y1 = y2 = 0.0
    sweep = _svf(z, fc * (1 + .22 * np.sin(TAU * ph)), 5.0, SR)
    flut = (.5 + .5 * np.sin(TAU * ph + 1)) ** 2.2
    tail = sweep * (.12 + flut) * np.exp(-t / .62) * (1 - np.exp(-t / .03))
    x = 1.25 * nw + snap + .7 * thump + .55 * tail / np.abs(tail).max()
    slap = bp(r.standard_normal(n), 250, 2600, 1)
    s0 = 1.95
    for i in range(7):
        a = s0 + i * .045 + r.uniform(0, .02)
        x += .035 * np.exp(-i * .25) * slap * np.where(t > a, np.exp(-np.maximum(t - a, 0) / .035), 0)
    return fade(hp(.9 * np.tanh(1.3 * x), 45), 0, .5)


@njit(cache=True)
def _svf(x, fc, q, sr):
    out = np.zeros_like(x)
    lo = bd = 0.0
    for i in range(len(x)):
        g = np.tan(np.pi * min(fc[i], sr * .4) / sr)
        k = 1 / q
        h = (x[i] - (k + g) * bd - lo) / (1 + g * (g + k))
        b = g * h + bd
        bd = g * h + b
        l = g * b + lo
        lo = g * b + l
        out[i] = b
    return out


# ------------------------------------------------------------------ small things of steel and glass

def cup(dur=1.0):
    """A thin steel tumbler, half full, put down on stone: it touches, tips, sits."""
    r = rng(810)
    f = np.array([742, 1610, 2870, 3330, 4680, 6900])
    t60 = np.array([.24, .34, .26, .2, .14, .08])
    a = np.array([.8, 1, .55, .35, .22, .1])
    x = np.zeros(secs(dur))
    for at, g, d in ((0, 1, 1.0), (.061, .42, 1.012), (.098, .2, .994), (.121, .09, 1.004)):
        y = modes(np.r_[f * d, f * d * 1.006], np.r_[t60, t60], np.r_[a, .5 * a] * r.uniform(.8, 1.2, 12), .6)
        put(x, y, at, g)
        put(x, bp(r.standard_normal(secs(.05)), 300, 2600, 1) * np.exp(-tt(.05) / .004), at, 1.2 * g)
        put(x, modes([165, 248], [.05, .04], [1, .6], .2), at, .9 * g)
    return fade(lp(norm(x, .7), 7000, 1), 0, .2)


def glass(dur=.9):
    """A small tea glass against a steel tray, at a stall down the road."""
    r = rng(820)
    f = np.array([2140, 2155, 4320, 5010, 7100])
    x = np.zeros(secs(dur))
    for at, g in ((0, 1), (.115, .5)):
        put(x, modes(f * (1 + .01 * at), [.3, .26, .16, .12, .07], [1, .7, .4, .25, .12], .6, r.uniform(0, 6, 5)), at, g)
        put(x, modes([560, 1180, 1710], [.12, .1, .07], [.5, .35, .25], .4), at, .7 * g)
    return fade(norm(x, .6), 0, .2)


def key(dur=.09):
    r = rng(830)
    x = modes([310, 742, 1390, 2260], [.03, .022, .014, .01], [.9, 1, .5, .25], dur)
    x += .35 * bp(r.standard_normal(len(x)), 900, 5000, 1) * np.exp(-tt(dur) / .0014)
    return fade(norm(x, .5), 0, .03)


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '/home/user/lab/sound')
    from look import *
    its = [('relay', relay(1)), ('thunk1', thunk(1)), ('thunk big', thunk(4, 1.5, 2.4)), ('tone D2', lamp_tone(note('D2'), 4)), ('hum', mains_hum()), ('lampoff', lamp_off()),
           ('hammer', hammer(0)), ('plank', plank()), ('rope', rope_creak(1)), ('fibre', fibre()), ('groan', groan()), ('crack', crack()),
           ('clunk', clunk()), ('moan', moan()), ('plates sparse', plates(5, 9, 1)), ('plates dense', plates(5, 190, 2)), ('ropecrack', rope_crack()), ('cup', cup()), ('glass', glass()), ('key', key())]
    its = [(n, x if 'tone' not in n and n not in ('hum',) and 'plates' not in n else x * .1) for n, x in its]
    for n, x in its:
        print(f'{n:14s}', 'pk %.2f' % np.abs(x).max(), bandpk(x), 'tilt %.1f' % tilt(x)[0])
    sheet(its, '/home/user/lab/sound/pics/steel.png', cols=5)
