"""Three endings for the film's own sound: very little, and silence between it.

The film's sound stays as it is (recorded through src/sound.js without its sunrise music). From the moment the sun leaves
the water one instrument answers: a steel tongue drum, as if it were cut out of the sun's own plates, on the tones the six
lamps hummed in the first scene. No chords, no harmony that says how to feel.

    python endings.py            -> opt/end-<name>.wav and end-<name>-bare.wav (the run without its drums)"""
import sys
from band import *
from dsp import _env  # noqa

OUT = '/home/user/lab/reel/snd/opt/'
SRC = '/home/user/lab/reel/snd/'
D2, D3, G3, A3, B3, C4, D4, E4, A4 = 73.42, 146.83, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 440.0


def raw(name):
    return np.stack([np.fromfile(f'{SRC}{name}.f32{c}', np.float32).astype(float)[:N] for c in range(2)])


def steel(f, v=.6, seed=1, long=1.0):
    """One tongue of steel under a soft mallet: octave and twelfth are tuned in, the rest dies at once."""
    r = rng(seed + int(f))
    k = 1 if f < 200 else (200 / f) ** .35
    fs = f * np.array([1, 1.0016, 2.0, 2.003, 3.0, 4.21, 5.43, 7.1])
    t6 = np.array([7.5, 6.4, 3.6, 3.0, 1.9, .5, .28, .12]) * k * long
    a = np.array([1, .35, .34, .12, .10 + .10 * v, .05 * v, .04 * v, .03 * v])
    x = modes(fs, t6, a, min(9, 8 * long))
    n = len(x)
    t = np.arange(n) / SR
    x *= 1 - np.exp(-t / .0035)
    x += lp(r.standard_normal(n), 420, 2) * np.exp(-t / .014) * .55 * v            # the felt of the mallet
    return fade(x, .001, .4) * v


def thud(f=52, v=1.0):
    """A soft low beat: a palm on a big empty hull."""
    n = secs(1.3)
    t = np.arange(n) / SR
    ph = TAU * np.cumsum(f * (1 + .55 * np.exp(-t / .028))) / SR
    x = np.sin(ph) * np.exp(-t / .24) * (1 - np.exp(-t / .004)) + .22 * np.sin(2 * ph) * np.exp(-t / .07)
    return fade(x, .001, .3) * v


def tock(f=620, v=1.0):
    """Wood, far away."""
    x = modes(f * np.array([1, 2.42, 3.9]), [.10, .05, .03], [1, .3, .12], .3)
    return lp(x, 2400, 1) * v


def breath(f, t0, top, t1, v=1.0):
    """One tone that is not struck but breathed in and out: two almost equal tones beat slowly against each other."""
    x = np.zeros((2, N))
    e = np.interp(T, [t0, top, t1], [0, 1, 0])
    e = e * e * (3 - 2 * e)
    for c in range(2):
        for k, a in ((1, 1), (2, .22), (3, .10), (4.02, .03)):
            d = .11 * k * (1 if c else -1)
            x[c] += a * np.sin(TAU * (f * k + d) * T + c) * (e ** (1 + .5 * (k - 1)))
    return x * v


def lay(notes):
    x = np.zeros((2, N))
    for i, (t, f, v, pan) in enumerate(notes):
        s = st(steel(f, v, i), pan)
        for c in range(2):
            put(x[c], s[c], t)
    return x


def lampsback():
    """1. The tones of the lamps come back, one at a time. Between them only water."""
    x = lay([(SUN + .1, D3, .62, 0), (SUN + 2.9, A3, .50, -.25), (SUN + 5.9, G3, .46, .2), (SUN + 6.8, C4, .44, .3), (SUN + 10.3, B3, .40, -.15),
             (CUP - .35, A3, .30, .1), (CUP + 1.25, D3, .42, 0)])
    return x + wet(x, room(3.4, .03, 3200)) * .30


def slowbeat():
    """2. A slow beat, at his walking pace, and two tones that take turns. It thins out until only the sea is left."""
    B = 8 * E8                       # one beat is eight of his running steps' halves: 26 to the minute, with a light one between
    x, y = np.zeros((2, N)), []
    for i in range(7):
        t = SUN + .05 + i * B
        if t > CUP + 1:
            break
        for c in range(2):
            put(x[c], thud(49, .95 if i < 5 else .6), t)
            if i < 5:
                put(x[c], thud(49, .42), t + B * .375)
            if 1 <= i < 5:
                put(x[c], tock(590 if i % 2 else 520, .11), t + B * .5 + .004 * c)
                put(x[c], tock(470, .06), t + B * .75 + .006 * c)
    y = [(SUN + .05 + B * 1, D3, .46, 0), (SUN + .05 + B * 1.5, A3, .36, .2), (SUN + .05 + B * 3, D3, .44, 0), (SUN + .05 + B * 3.5, G3, .36, -.2), (SUN + .05 + B * 5, D3, .36, 0), (CUP + 1.25, A3, .32, .15)]
    z = lay(y)
    return x * .8 + wet(x, room(2.2, .02, 1800)) * .16 + z + wet(z, room(3.4, .03, 3200)) * .28


def onebreath():
    """3. Almost nothing: one long breath while it rises, one stroke when he drinks."""
    x = breath(D3, SUN + .4, SUN + 7.2, CUP + 1.5, .30) + breath(A3, SUN + 4.2, SUN + 8.6, CUP + .5, .10)
    y = lay([(SUN + .1, D3, .34, 0), (CUP + 1.25, A3, .44, .1)])
    return x + y + wet(x * .5 + y, room(4.2, .03, 2600)) * .30


QUIET = dict(lamps=-23.5, beat=-22.5, breath=-25.5)      # far below the run: it has to be listened for
ALL = dict(lamps=lampsback, beat=slowbeat, breath=onebreath)
if __name__ == '__main__':
    full, bare = raw('e1'), raw('e2')
    # without the drums: the same run on boots, rope and water, and under every eighth step one low beat
    low = np.zeros((2, N))
    for i, t in enumerate(STEP):
        if i >= 4 and i % 4 == 0:
            for c in range(2):
                put(low[c], thud(47, .30 + .012 * i), t)
    bare = bare + low * .55 + wet(low, room(1.8, .02, 1500)) * .08
    sea = auto((0, 1), (SUN - .2, 1), (SUN + 1.5, 1.25), (LEN, 1.35))        # with no music over it the sea may come nearer
    out = auto((0, 1), (LEN - 1.3, 1), (LEN - .03, 0))
    for name in sys.argv[1:] or ALL:
        m = ALL[name]()
        m *= 10 ** ((QUIET[name] - loudness(m[:, secs(SUN):])) / 20)
        for tag, b in (('', full), ('-bare', bare)):
            x = (b * sea + m) * out
            x = limit(x, .89)
            i, j = secs(SUN), secs(LEN)
            print(name + tag, 'ending', round(loudness(x[:, i:j]), 1), 'sea alone', round(loudness((b * sea)[:, i:j]), 1), 'tones alone', round(loudness(m[:, i:j]), 1), 'run', round(loudness(x[:, secs(42):secs(50)]), 1), 'peak', round(float(np.abs(x[:, i:]).max()), 2))
            with wave.open(f'{OUT}end-{name}{tag}.wav', 'wb') as w:
                w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
                w.writeframes((np.clip(x.T, -1, 1) * 32767).astype('<i2').tobytes())
