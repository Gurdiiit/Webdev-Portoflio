"""The tumbi: one steel string, a stick for a neck, a small gourd with a skin over it.

The string is a set of stiff-string partials. The comb of the pluck point, the width of the nail, and a slow
partner for each partial (the string swings in two planes) are all in the amplitudes. The skin takes energy out
of the string where it resonates, so those partials die first and are heard most: that is the nasal colour.
The pitch starts a little sharp, as on every loud pluck of a slack string. One string means one note:
the next pluck stops the one before it, after the small buzz of the nail landing on the string."""
import numpy as np
from numba import njit
from dsp import *

# resonances of a small skin over a gourd: Hz, Q, gain
BODY = np.array([(232, 5, .35), (395, 6, .55), (610, 7, .8), (880, 8, 1.15), (1240, 8, 1.35), (1680, 9, 1.1),
                 (2250, 10, .95), (2950, 9, .72), (3900, 9, .55), (5200, 9, .50), (7000, 9, .34)])


def body_gain(f):
    f = np.asarray(f, float)
    g = np.zeros_like(f, dtype=complex)
    for k, (fc, q, a) in enumerate(BODY):
        g += a * (1j * f * fc / q) / (fc ** 2 - f ** 2 + 1j * f * fc / q) * (1 if k % 2 == 0 else -1)
    return np.abs(g) + 0.10


@njit(cache=True, fastmath=True)
def _string(n, fr, a, t1, t2, ph, B, sr, mix, det):
    """fr: fundamental per sample. a, t1, t2: amplitude and the two decays of every partial."""
    out = np.zeros(n)
    K = len(a)
    for k in range(K):
        h = (k + 1) * np.sqrt(1 + B * (k + 1) ** 2)
        d1, d2 = np.exp(-6.9078 / (t1[k] * sr)), np.exp(-6.9078 / (t2[k] * sr))
        e1, e2 = a[k] * (1 - mix), a[k] * mix
        p, q = ph[k], ph[k] + 0.9
        for i in range(n):
            w = 2 * np.pi * fr[i] * h / sr
            if w > 2.9:
                e1 *= d1; e2 *= d2
                p += w; q += w
                continue
            p += w
            q += w * det
            e1 *= d1; e2 *= d2
            out[i] += e1 * np.sin(p) + e2 * np.sin(q)
            if e1 + e2 < 1e-7:
                break
    return out


def pluck(f0, dur=0.9, vel=1.0, seed=1, up=False, bend=None, ring=1.0, bright=1.0):
    """One pluck. bend: list of (seconds, semitones) for what the left hand does afterwards."""
    r = rng(5000 + seed)
    n = secs(dur)
    t = np.arange(n) / SR
    semis = np.zeros(n)
    if bend:
        tb, sb = zip(*bend)
        semis = np.interp(t, tb, sb)
        k = np.hanning(secs(0.018)); semis = np.convolve(np.pad(semis, secs(0.009), 'edge'), k / k.sum(), 'same')[secs(0.009):-secs(0.009)]
    glide = 0.30 * vel ** 1.5 * np.exp(-t / 0.045) + 0.03 * np.sin(TAU * 5.1 * t + r.uniform(0, 6)) * np.minimum(1, t / 0.25)
    fr = f0 * 2 ** ((semis + glide) / 12)
    K = int(min(48, 15000 / f0))
    h = np.arange(1, K + 1)
    beta = (0.135 if not up else 0.115) * (1 + 0.05 * r.standard_normal())
    nail = (17 + 19 * vel) * bright * (1.15 if up else 1.0)
    a = np.abs(np.sin(np.pi * h * beta)) / h ** 0.72 * np.exp(-(h / nail) ** 1.6)
    g = body_gain(h * f0)
    a = a * g * (1 + 0.10 * r.standard_normal(K))
    t1 = ring * 1.15 / (1 + (h / 9.0) ** 1.25) / (1 + 1.15 * g)
    t2 = t1 * 2.3
    x = _string(n, fr, a, np.maximum(t1, 0.02), np.maximum(t2, 0.03), r.uniform(-0.35, 0.35, K), 6e-5, SR, 0.24, 1.0011)
    # nail and skin: a dry tick, and the thump of the skin itself
    e = np.zeros(n)
    m = secs(0.0035)
    e[:m] = r.standard_normal(m) * np.hanning(2 * m)[m:]
    tick = bank(e, BODY[:, 0] * 1.02, 2.2 * BODY[:, 1] / BODY[:, 0] * 0.6, BODY[:, 2] * 0.05)
    thump = modes([232, 305, 395], [0.07, 0.06, 0.05], [0.30, 0.16, 0.12], dur)
    y = x + 1.1 * vel * norm(tick, 0.35) * np.exp(-t / 0.03) + 0.35 * vel * thump
    y *= 1 - np.exp(-t / 0.00025)
    # bridge: thin and loose, so loud notes rattle a touch
    y = 0.72 * y + 0.28 * np.tanh(2.4 * y + 0.3) - 0.28 * np.tanh(0.3)
    return hp(y, 150, 2) * (0.35 + 0.65 * vel) * 0.42


def line(notes, dur, tail=1.2, seed=1, bright=1.0):
    """notes: (time, Hz, length, vel, opts). A monophonic string: each pluck cuts the last one."""
    out = np.zeros(secs(dur + tail))
    notes = sorted(notes, key=lambda q: q[0])
    for i, nt in enumerate(notes):
        t, f, ln, v = nt[:4]
        o = nt[4] if len(nt) > 4 else {}
        nxt = notes[i + 1][0] if i + 1 < len(notes) else t + 9
        d = min(nxt - t, ln + 0.25)
        d = max(d, 0.03)
        x = pluck(f, d + 0.012, v, seed * 100 + i, up=bool(i % 2), bright=bright, **o)
        x = fade(x, 0, 0.011)
        if d > ln:  # finger comes down on the string
            i0 = secs(ln)
            g = np.ones(len(x)); g[i0:] = np.exp(-(np.arange(len(x) - i0) / SR) / 0.035); x = x * g
        put(out, x, t)
    return out


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '/home/user/lab/sound')
    from look import *
    its = [(n, pluck(note(n), 1.2, 1.0, i)) for i, n in enumerate(('D4', 'A4', 'D5'))]
    q = 60 / 98 / 4
    its.append(('repeat', line([(i * q, note(n), q, .9) for i, n in enumerate(['D5', 'D5', 'C5', 'D5', 'A4', 'D4', 'A4', 'G4'])], 8 * q)))
    for n, x in its:
        print(n, 'pk %.2f' % np.abs(x).max(), bandpk(x), 'tilt %.1f' % tilt(x, 250, 8000)[0], partials(x, .02, .15, 16))
    sheet(its, '/home/user/lab/sound/pics/tumbi.png', cols=2)
