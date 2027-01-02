"""The morning music: a bhangra groove at 98 bpm in bright D, seven bars and a landing.

Bars 1-2 the riff, 3-4 its answer over G and A, 5 the riff again with everything, 6-7 a tihai (one phrase three times,
so that its last stroke falls on the one), bar 8 that stroke and its air. The pattern is the chaal:
Dha Na Na Na Na Dha Dha Na, so the bass skin speaks on 1, on the 'and' of 3 and on 4, and the offbeats lean back.
Riff and answer are written for this film."""
import numpy as np
from dsp import *
import dhol, tumbi, space

BPM = 98.0
BEAT = 60 / BPM
BAR = 4 * BEAT
SW = (0.0, 0.305, 0.61, 0.815)  # where the four sixteenths of a beat fall: the swing


def at(bar, six):
    """Time of sixteenth number six (may run past the bar) in bar (from 0)."""
    b, s = divmod(six, 4)
    return bar * BAR + (b + SW[s]) * BEAT


# ---------------------------------------------------------------- the other instruments

def chimta(seed=1, vel=1.0, dur=.5, open_=False):
    """Fire tongs with small steel cymbals along both arms: the arms clack, the jingles splash a moment later."""
    r = rng(1100 + seed)
    n = secs(dur)
    x = np.zeros(n)
    arm = modes(np.array([1130, 1890, 2710]) * (1 + .01 * r.standard_normal(3)), [.06, .045, .03], [.5, .4, .2], dur)
    x += .55 * arm
    for i in range(14):
        f = r.uniform(5200, 7600) * np.array([1, 1.19, 1.37, 1.71, 1.93])
        d = (.16 if open_ else .055) * r.uniform(.6, 1.4)
        y = modes(f, d * np.array([1, .8, .7, .5, .4]), r.uniform(.3, 1, 5), min(dur, .4), r.uniform(0, 6, 5))
        put(x, y, r.uniform(0, .010) + (i % 3) * .006, .16 * r.uniform(.4, 1))
    x += .10 * hp(r.standard_normal(n), 5500, 2) * np.exp(-np.arange(n) / SR / (.035 if open_ else .014))
    x = peq(x, 3600, -5, .8)
    return fade(lp(norm(x, .6), 11000, 1) * vel, 0, .08)


def claps(seed=1, people=9, dur=.5):
    """A few people in a street, not quite together."""
    r = rng(1200 + seed)
    x = np.zeros(secs(dur))
    for i in range(people):
        t0 = abs(r.normal(.006, .006))
        m = secs(.09)
        e = r.standard_normal(m) * np.exp(-np.arange(m) / SR / r.uniform(.0025, .005))
        f = r.uniform(820, 1700)
        y = bank(e, [f, f * 1.9, f * 2.7], [.016, .010, .007], [1, .5, .25])
        put(x, norm(y), t0, r.uniform(.4, 1))
    return fade(norm(peq(x, 3500, -3, .8), .7), 0, .1)


def bass(f0, dur, vel=1.0, slide=0.0, seed=1):
    """Round, short-necked, played with the thumb. Enough second and third partial for a small speaker."""
    n = secs(dur + .12)
    t = np.arange(n) / SR
    f = f0 * 2 ** (slide * np.exp(-t / .035) / 12) * (1 + .004 * np.exp(-t / .03))
    ph = TAU * np.cumsum(f) / SR
    x = np.zeros(n)
    for k, (a, d) in enumerate(((1, 1.3), (.62, .8), (.36, .5), (.20, .34), (.12, .25), (.08, .18), (.05, .13), (.03, .1)), 1):
        x += a * np.sin(k * ph + .3 * k) * 10 ** (-3 * t / (d * 1.5))
    x *= (1 - np.exp(-t / .0035))
    x += .10 * modes([410, 780, 1320], [.03, .02, .012], [1, .6, .3], dur + .12)
    x = np.tanh(1.3 * x) * np.where(t < dur, 1, np.exp(-(t - dur) / .022))
    return fade(x * vel * .7, 0, .02)


def harmonium(f0, dur, vel=1.0, seed=1):
    """Two brass reeds an octave apart, a hair out of tune, in a wooden box, and the bellows pushed hard."""
    r = rng(1300 + seed)
    n = secs(dur + .16)
    t = np.arange(n) / SR
    env = (1 - np.exp(-t / .011)) * (.72 + .28 * np.exp(-t / .09)) * np.where(t < dur, 1, np.exp(-(t - dur) / .03))
    x = np.zeros(n)
    for m, g, c in ((.5, .42, -2.5), (1, 1, 1.5), (1, .55, -4.0), (2, .26, 3.0)):
        f = f0 * m * 2 ** ((c + r.normal(0, .6)) / 1200) * (1 - .010 * np.exp(-t / .014))
        ph = TAU * np.cumsum(f) / SR + r.uniform(0, 6)
        K = int(min(26, 9000 / (f0 * m)))
        for k in range(1, K + 1):
            x += g * np.sin(k * ph) / k ** .95 * env ** (1 + .05 * k)
    x = x + .6 * bank(x, [310, 720, 1180, 1900], [.008, .006, .005, .004], [.05, .07, .06, .03])
    x = lp(x, 4200, 1)
    return x * vel


def brass(f0, dur, vel=1.0, seed=1):
    """One player of a wedding band. The louder the lip, the brighter the note; it speaks from below."""
    r = rng(1400 + seed)
    n = secs(dur + .18)
    t = np.arange(n) / SR
    env = np.minimum(1, t / .028) ** 1.3 * (.70 + .30 * np.exp(-t / .07)) * np.where(t < dur, 1, np.exp(-(t - dur) / .045))
    f = f0 * 2 ** ((-.55 * np.exp(-t / .020) + r.normal(0, .04)) / 12) * (1 + .003 * np.sin(TAU * 5.3 * t + r.uniform(0, 6)) * np.minimum(1, t / .3))
    ph = TAU * np.cumsum(f) / SR
    x = np.zeros(n)
    for k in range(1, int(min(22, 8500 / f0)) + 1):
        x += np.sin(k * ph + .2 * k) * k ** -.45 * np.exp(-((k * f0 - 900) / 1700) ** 2 * .5) * env ** (1 + .34 * k)
    return lp(x, 4800, 1) * vel


# ---------------------------------------------------------------- the riff. sixteenth, note, length, accent

FL = {'bend': [(0, 1.0), (.045, 1.0), (.075, 0)]}   # the flat second, only as a flick of the finger onto the note
UP = {'bend': [(0, -2.0), (.05, -2.0), (.085, 0)]}  # a slide up into the note
RIFF = [
    [(0, 'A4', 1, .95), (1, 'A4', 1, .7), (2, 'A4', 2, .85), (4, 'D5', 2, 1, FL), (6, 'B4', 1, .8), (7, 'A4', 1, .7), (8, 'F#4', 2, .95), (10, 'A4', 1, .75), (11, 'A4', 1, .65), (12, 'G4', 2, .9), (14, 'F#4', 2, .75)],
    [(0, 'D4', 2, .95), (2, 'D4', 1, .7), (3, 'F#4', 1, .7), (4, 'G4', 2, .9), (6, 'A4', 2, .85), (8, 'F#4', 2, .95, UP), (10, 'D4', 1, .75), (11, 'D4', 1, .65), (12, 'D4', 2, .9), (14, 'F#4', 1, .7), (15, 'G4', 1, .7)],
    [(0, 'B4', 1, .95), (1, 'B4', 1, .7), (2, 'B4', 2, .85), (4, 'D5', 2, 1), (6, 'C5', 1, .8), (7, 'B4', 1, .7), (8, 'A4', 2, .95), (10, 'B4', 1, .75), (11, 'B4', 1, .65), (12, 'A4', 2, .9), (14, 'G4', 2, .75)],
    [(0, 'A4', 2, .95), (2, 'A4', 1, .7), (3, 'B4', 1, .7), (4, 'A4', 2, .9), (6, 'G4', 1, .8), (7, 'F#4', 1, .75), (8, 'D4', 2, 1, FL), (10, 'D4', 1, .75), (11, 'D4', 1, .65), (12, 'D4', 3, .9)],
]
TIHAI = [(0, 'A4'), (2, 'A4'), (3, 'B4'), (4, 'D5'), (6, 'B4'), (7, 'A4')]  # and its last note on 8

CH = {'D': ('A3', 'D4', 'F#4', 'A4'), 'G': ('B3', 'D4', 'G4', 'B4'), 'A': ('A3', 'C#4', 'E4', 'A4'), 'C': ('G3', 'C4', 'E4', 'G4'), 'D5': ('A3', 'D4', 'F#4', 'D5')}


def hz(n):
    return note(n.replace('C#', 'Db'))


def kit():
    """Every stroke a different take."""
    return dict(
        da=[dhol.dagga(1.0, s) for s in range(1, 7)], ds=[dhol.dagga(.62, 20 + s) for s in range(1, 5)],
        ta=[dhol.tilli(1.0, s) for s in range(1, 9)], ts=[dhol.tilli(.55, 30 + s) for s in range(1, 7)], tg=[dhol.tilli(.28, 50 + s, dur=.3) for s in range(1, 9)],
        db=[dhol.dagga(1.05, 60 + s, r0=.07) for s in range(1, 5)], tb=[dhol.tilli(.9, 70 + s, r0=.108) for s in range(1, 6)],
        ch=[chimta(s) for s in range(1, 7)], co=[chimta(20 + s, 1, .6, True) for s in range(1, 4)], cl=[claps(s) for s in range(1, 5)])


def groove(k=None, stems=False):
    k = k or kit()
    r = rng(42)
    T = 7 * BAR + 4.6
    N = secs(T)
    tr = {n: np.zeros(N) for n in ('dagga', 'tilli', 'dhol2', 'tumbi', 'tumbi2', 'bass', 'harm', 'brassL', 'brassR', 'chimta', 'claps')}
    cnt = {}

    def hit(track, name, t, g, hum=.004):
        i = cnt.get(name, 0)
        cnt[name] = i + 1
        put(tr[track], k[name][i % len(k[name])], t + .010 + r.normal(0, hum), g * (1 + .06 * r.standard_normal()))

    # --- dhol
    for b in range(5):
        full = b in (1, 3, 4)
        for e, (B, a) in enumerate(((1, 1), (0, .66), (0, .82), (0, .60), (0, .86), (1, .72), (1, 1), (0, .70))):
            s = e * 2
            hit('tilli', 'ta' if a > .8 else 'ts', at(b, s), .80 * a + .18, .003)
            if B:
                hit('dagga', 'da', at(b, s), 1.0 if e != 5 else .84, .002)
                hit('dhol2', 'db', at(b, s), .62, .007)
            hit('dhol2', 'tb', at(b, s), .30 * a + .04, .009)
        # ghost strokes: the cane never stops
        for s in (1, 3, 5, 7, 9, 13, 15):
            if s in (3, 7, 15) or full:
                hit('tilli', 'tg', at(b, s), .75 if s in (3, 15) else .5, .004)
        if b in (1, 3):  # roll into the next phrase
            for i, s in enumerate((13, 14, 15)):
                hit('tilli', 'ts', at(b, s), .55 + .16 * i)
            hit('dagga', 'ds', at(b, 15), .8)
        if b == 4:  # turnaround before the tihai
            for i, s in enumerate((11, 12, 13, 14, 15)):
                hit('tilli', 'ts' if i < 3 else 'ta', at(b, s), .55 + .10 * i)
            hit('dagga', 'ds', at(b, 13), .9); hit('dagga', 'ds', at(b, 15), 1.0)
    # --- tihai: p = 12 sixteenths, last stroke on 8: 0..8, 12..20, 24..32 = bar 8, beat 1
    for c in range(3):
        o = 12 * c
        up = 1 + .07 * c
        for s, v in ((0, 1), (2, .7), (3, .6), (4, 1), (6, .8), (7, .7)):
            hit('tilli', 'ta' if v > .75 else 'ts', at(5, o + s), .95 * v * up, .002)
            if s in (0, 4):
                hit('dagga', 'da', at(5, o + s), .95 * up, .002)
                hit('dhol2', 'db', at(5, o + s), .6, .006)
        last = c == 2
        for nm, tk, g in (('da', 'dagga', 1.12 * up if last else 1.05), ('ta', 'tilli', 1.05), ('db', 'dhol2', .8 if last else .6), ('co', 'chimta', .5 if last else .35), ('cl', 'claps', .62 if last else .5)):
            hit(tk, nm, at(5, o + 8), g, .0015)
        if not last:  # in the gap only the cane, very light, and hands
            for s, g in ((9, .35), (10, .5), (11, .45)):
                hit('tilli', 'tg', at(5, o + s), g)
            hit('claps', 'cl', at(5, o + 10), .30)

    # --- tumbi
    nt = []
    for b in range(5):
        for ev in RIFF[b % 4]:
            s, nm, ln, v = ev[:4]
            opt = ev[4] if len(ev) > 4 else {}
            nt.append((at(b, s) + .010 + r.normal(0, .0025), hz(nm), ln * BEAT / 4 * .97, v, opt))
    for c in range(3):
        for s, nm in TIHAI:
            nt.append((at(5, 12 * c + s) + .010, hz(nm), (2 if s in (0, 4) else 1) * BEAT / 4 * .97, .9 + .05 * c, FL if nm == 'D5' else {}))
        nt.append((at(5, 12 * c + 8) + .010, hz(('F#4', 'A4', 'D5')[c]), BEAT * (1.0 if c < 2 else 3.2), 1.05, {'ring': 1.0 if c < 2 else 1.9}))
    tu = tumbi.line(nt, T - 1.2, 1.2, 3)
    put(tr['tumbi'], tu, 0)
    # second player an octave up, answering and doubling where it opens
    nt2 = []
    for b in (3, 4):
        for ev in RIFF[b % 4]:
            s, nm, ln, v = ev[:4]
            if (b == 3 and s >= 8) or b == 4:
                nt2.append((at(b, s) + .016 + r.normal(0, .004), 2 * hz(nm) if nm in ('D4', 'F#4', 'G4') else hz(nm), ln * BEAT / 4 * .9, .7 * v, {}))
    for c in range(3):
        for s, nm in TIHAI:
            nt2.append((at(5, 12 * c + s) + .015, hz(nm) if nm == 'D5' else 1.5 * hz(nm) if nm == 'A4' else hz('D5'), BEAT / 4 * .9, .6, {}))
    put(tr['tumbi2'], tumbi.line(nt2, T - 1.2, 1.2, 9, bright=.85), 0)

    # --- bass: with the low skin, and a step into each new chord
    roots = ['D2', 'D2', 'G2', 'A2', 'D2']
    for b, rt in enumerate(roots):
        f = hz(rt)
        for s, ln, v in ((0, 3.2, 1), (4, 1.4, .55), (8, 1.5, .7), (10, 1.6, .9), (12, 2.6, 1)):
            put(tr['bass'], bass(f, ln * BEAT / 4, v, slide=-1.2 if s == 0 else 0), at(b, s) + .010)
        nx = {0: ('A2', .6), 1: ('F#2', .8), 2: ('A2', .7), 3: ('C2', .8), 4: ('A2', .7)}[b]
        put(tr['bass'], bass(hz(nx[0]), BEAT * .30, nx[1]), at(b, 15) + .010)
    for c in range(3):
        o = 12 * c
        for s, nm, ln in ((0, 'D2', 1.6), (4, 'G2' if c < 2 else 'A2', 1.6), (6, 'A2', 1)):
            put(tr['bass'], bass(hz(nm), ln * BEAT / 4, .95), at(5, o + s) + .010)
        put(tr['bass'], bass(hz('D2'), BEAT * (.9 if c < 2 else 1.5), 1.1, slide=-2 if c == 2 else 0), at(5, o + 8) + .010)

    # --- chords: struck and let go, never held
    def stab(t, ch, ln, v):
        for i, nm in enumerate(CH[ch]):
            d = .004 * i
            put(tr['harm'], harmonium(hz(nm), ln, v * (.9 if i else 1), i), t + d, .25)
            put(tr['brassL' if i % 2 else 'brassR'], brass(hz(nm), ln * .92, v, 7 * i + 1), t + .006 + d, .25)
    for b, c in enumerate(('D', 'D', 'G', 'A', 'D')):
        pat = ((6, 1.0, .75), (10, 1.0, .9), (12, 1.8, 1)) if b % 2 == 0 else ((2, .9, .7), (6, 1.0, .85), (12, 2.4, 1))
        if b == 0:
            pat = ((0, 1.2, 1),) + pat
        for s, ln, v in pat:
            stab(at(b, s) + .010, 'D' if (b == 3 and s == 12) else c, ln * BEAT / 4, v)
    for c, (x, y) in enumerate((('D', 'G'), ('D', 'A'), ('D', 'D5'))):
        o = 12 * c
        stab(at(5, o) + .010, x, .9 * BEAT / 4, .9)
        stab(at(5, o + 4) + .010, 'G' if c < 2 else 'A', .9 * BEAT / 4, .9)
        stab(at(5, o + 8) + .010, y if c == 2 else x, (1.1 if c < 2 else 1.7) * BEAT / 4, 1.05 if c < 2 else 1.2)

    # --- metal and hands
    for b in range(5):
        for s in (2, 6, 10, 14):
            hit('chimta', 'ch', at(b, s), .42 if b < 1 else .55)
            if b in (3, 4):
                hit('chimta', 'ch', at(b, s + 1), .22)
        if b in (2, 4):
            hit('chimta', 'co', at(b, 0), .40)
        for s in (4, 12):
            if b >= 1:
                hit('claps', 'cl', at(b, s), .50)
    return tr


def mix(tr):
    """Dhol in front. Then tumbi, then the low end, then the rest round them."""
    N = len(tr['dagga'])
    body = secs(7 * BAR + .5)
    LV = {k: db(LU[k] - loudness(v[:body])) for k, v in tr.items()}
    L, R, W = np.zeros(N), np.zeros(N), np.zeros(N)

    def add(x, g, pan=0.0, send=0.0):
        nonlocal L, R, W
        a = (pan + 1) * np.pi / 4
        L += g * np.cos(a) * 1.414 * x
        R += g * np.sin(a) * 1.414 * x
        W += g * send * x

    def delay(x, ms):
        k = secs(ms / 1000)
        return np.concatenate([np.zeros(k), x[:-k]])

    dh = compress(peq(peq(tr['dagga'], 66, -1.5, .9), 240, 2.5, .7), -12, 2.2, .014, .10)
    th = compress(tr['tilli'], -14, 2.2, .007, .08)
    add(dh, LV['dagga'], 0, .10)
    add(th, LV['tilli'], .10, .22)
    d2 = lp(tr['dhol2'], 6000, 1)
    add(d2, LV['dhol2'], -.7, .5)
    add(delay(hp(d2, 180, 1), 13), LV['dhol2'] * .9, .75, .3)
    tb = compress(peq(tr['tumbi'], 1250, 1.5, .8), -18, 2.5, .006, .09)
    add(tb, LV['tumbi'], -.14, .26)
    add(tr['tumbi2'], LV['tumbi2'], .48, .4)
    duck = 1 - .45 * np.clip(_env_of(tr['dagga']) * 2.2, 0, 1)
    add(hp(tr['bass'], 45) * duck, LV['bass'], 0, .02)
    hm = compress(hp(tr['harm'], 170), -16, 2.5, .01, .1)
    add(hm, LV['harm'], .45, .30)
    add(delay(hm, 17), LV['harm'] * .8, -.75, 0)
    add(hp(tr['brassL'], 170), LV['brassL'], -.75, .35)
    add(hp(tr['brassR'], 170), LV['brassR'], .75, .35)
    add(tr['chimta'], LV['chimta'], .55, .25)
    add(delay(tr['chimta'], 9), LV['chimta'] * .6, -.8, 0)
    add(tr['claps'], LV['claps'], -.35, .5)
    add(delay(tr['claps'], 14), LV['claps'] * .6, .7, 0)
    # a street at sunrise: walls 6 to 20 m away, one long slap from the far side
    tp = [(.018, .5, -.7), (.027, .46, .8), (.041, .4, -.3), (.058, .36, .5), (.083, .3, -.9), (.112, .26, .9), (.151, .2, -.4), (.306, .16, .6), (.332, .13, -.7)]
    ir = space.space(1.9, tp, 1.25, .8, .9, .03, 7500, 1400, .005, 17)
    w = space.wet(hp(W, 160, 1), ir, N / SR)
    x = np.stack([L, R]) + ROOM * w
    # the landing is the only stroke that gets the whole bay: the hull answers after 300 ms, then the hills
    last = secs(7 * BAR - .01)
    z = W * (np.arange(N) >= last)
    x += 1.9 * space.wet(hp(z, 110, 1), space.bay(), N / SR)
    return x


# loudness of every part in the mix, LUFS: the order of importance, written down
LU = dict(dagga=-18.0, tilli=-20.5, dhol2=-25.5, tumbi=-20.5, tumbi2=-27, bass=-24.5, harm=-27, brassL=-29.5, brassR=-29.5, chimta=-30.5, claps=-28.5)
ROOM = 1.5


def _env_of(x):
    from dsp import _env
    return _env(np.abs(x), np.exp(-1 / (.002 * SR)), np.exp(-1 / (.09 * SR)))


def master(x, lufs_target=None, drive_=1.15):
    """Glue, gentle tilt, a limiter that only catches the tops."""
    x = np.stack([hp(c, 34, 2) for c in x])
    x = np.stack([shelf(peq(c, 320, -1.5, .8), 7000, MS['air']) for c in x])
    x = compress(x, -15, 2.0, .022, .16, 2.0)
    x = np.tanh(drive_ * x) / drive_
    # low end in the middle
    m, s = (x[0] + x[1]) / 2, (x[0] - x[1]) / 2
    s = hp(s, 140, 1)
    x = np.stack([m + s, m - s])
    return x


MS = dict(air=1.5)


def sun(k=None):
    x = master(mix(groove(k)))
    x = limit(x * 1.0, .84)
    n = secs(7 * BAR + 4.2)
    return fade(x[:, :n], 0, 1.6)


# ---------------------------------------------------------------- after the sun is up

def phrase(i):
    """He is not playing, somebody on a roof is, for himself. Three short thoughts, all ending at home."""
    e = BEAT * 1.12
    P = [
        [(0, 'A4', 1.4, .6), (1.5, 'B4', .45, .5), (2, 'A4', .9, .55), (3, 'F#4', .9, .55, UP), (4, 'G4', .45, .45), (4.5, 'F#4', .45, .45), (5, 'D4', 2.4, .6)],
        [(0, 'D5', 1.6, .6, FL), (2, 'B4', .45, .5), (2.5, 'A4', .9, .5), (3.5, 'B4', .3, .4), (3.8, 'A4', .2, .35), (4, 'F#4', 2.2, .55)],
        [(0, 'D4', .5, .5), (.5, 'F#4', .5, .45), (1, 'A4', 1.8, .6), (3, 'G4', .45, .45), (3.5, 'A4', .3, .4), (3.8, 'G4', .2, .35), (4, 'F#4', .9, .5), (5, 'D4', 2.4, .55, FL)],
    ][i]
    nt = [(t * e + .01, hz(nm), ln * e, v, {**(o[0] if o else {}), 'ring': 1.8}) for t, nm, ln, v, *o in P]
    return fade(tumbi.line(nt, nt[-1][0] + 1.6, .5, 40 + i, bright=.72), 0, .4)


def smear(k=None, dur=10.0):
    """Time stops: the long-term spectrum of his own groove, with its clock taken out. One loop, tuned to D."""
    tr = groove(k)
    src = (tr['dagga'] + .55 * tr['tilli'] + .9 * tr['tumbi'] + .5 * tr['bass'])[:secs(5 * BAR)]
    f0 = note('D2')

    def shape(f):
        q = np.maximum(f, 20) / f0
        near = np.zeros_like(f)
        for p, a in ((1, .8), (1.498, .7), (2, 1), (2.997, 1.1), (4, 1.2), (5.99, .9), (8, .7), (8.476, .35), (11.99, .35)):
            near += a * np.exp(-((12 * np.log2(q / p)) / .55) ** 2)
        return (near + .05) * 1 / (1 + (f / 1100) ** 2)
    return stretch_loop(src, dur, rng(77), .5, shape)


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '/home/user/lab/sound')
    from look import *
    k = kit()
    x = sun(k)
    save('/home/user/lab/sound/wav/sun.wav', x)
    print('sun %.2f s  %.1f LUFS  TP %.1f' % (x.shape[1] / SR, lufs(x[:, :secs(17.2)]), truepeak(x)), 'tilt %.1f' % tilt(x)[0], tilt(x)[1], 'corr %.2f' % np.corrcoef(x)[0, 1])
    sh = compress  # noqa
    tr = groove(k)
    for n, t in tr.items():
        print(f'  {n:8s} pk %.2f  %.1f LUFS' % (np.abs(t).max(), lufs(t)))
    fig, ax = plt.subplots(3, 1, figsize=(18, 12), gridspec_kw={'height_ratios': [3, 1, 1.4]})
    spec(ax[0], x, nfft=2048); m = x.mean(0); q = np.abs(m[:len(m) // 240 * 240]).reshape(-1, 240).max(1)
    ax[1].plot(np.arange(len(q)) * 240 / SR, q, lw=.6); ax[1].set_xlim(0, len(m) / SR)
    for b in range(8): ax[1].axvline(b * BAR, c='r', lw=.5)
    f, P = signal.welch(m, SR, nperseg=16384); ax[2].semilogx(f[1:], 10 * np.log10(P[1:])); ax[2].set_xlim(30, 18000); ax[2].grid(alpha=.3)
    c = 10 * np.log10(P[(f > 90) & (f < 110)].mean()); ax[2].plot([100, 12800], [c, c - 4.5 * 7], 'r--')
    plt.tight_layout(); plt.savefig('/home/user/lab/sound/pics/sun.png', dpi=60)
    its = [('phrase%d' % i, phrase(i)) for i in range(3)] + [('smear', smear(k) * .1), ('chimta', chimta()), ('claps', claps()), ('bass', bass(73.4, .5)), ('harm', harmonium(293, .3) * .2), ('brass', brass(293, .3) * .2)]
    for n, y in its: print(n, 'pk %.2f %.1f LUFS' % (np.abs(y).max(), lufs(y)), bandpk(y))
    sheet(its, '/home/user/lab/sound/pics/music.png', cols=3)
