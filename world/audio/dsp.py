"""Shared tools: noise, filters, modal banks, grains, loops. Everything is 48 kHz float64."""
import numpy as np
from numba import njit
from scipy import signal

SR = 48000
TAU = 2 * np.pi


def db(x):
    return 10 ** (x / 20)


def secs(t):
    return int(round(t * SR))


def tt(dur):
    return np.arange(secs(dur)) / SR


def note(name):
    """'D4' -> Hz, equal temperament, A4 = 440."""
    names = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
    return 440.0 * 2 ** ((names[name[:-1]] + 12 * (int(name[-1]) + 1) - 69) / 12)


def rng(seed):
    return np.random.default_rng(seed)


def norm(x, peak=1.0):
    return x * (peak / (np.max(np.abs(x)) + 1e-12))


def rms(x):
    return float(np.sqrt(np.mean(np.square(x)) + 1e-20))


def fade(x, a=0.002, b=0.01):
    x = x.copy()
    na, nb = secs(a), secs(b)
    if na:
        w = 0.5 - 0.5 * np.cos(np.pi * np.arange(na) / na)
        x[..., :na] *= w
    if nb:
        w = 0.5 + 0.5 * np.cos(np.pi * (np.arange(nb) + 1) / nb)
        x[..., -nb:] *= w
    return x


def put(dst, src, t, gain=1.0):
    """Add src into dst at time t (seconds)."""
    i = int(round(t * SR))
    if i < 0:
        src = src[..., -i:]
        i = 0
    n = min(src.shape[-1], dst.shape[-1] - i)
    if n > 0:
        dst[..., i:i + n] += gain * src[..., :n]
    return dst


def put_wrap(dst, src, t, gain=1.0):
    """Add src into a loop, wrapping over its end, so that the loop has no seam."""
    n = dst.shape[-1]
    i = int(round(t * SR)) % n
    idx = (i + np.arange(src.shape[-1])) % n
    np.add.at(dst, idx, gain * src)
    return dst


# ---------------------------------------------------------------- filters

def sos(kind, f, q=None, order=2):
    nyq = SR / 2
    if kind in ('lp', 'hp'):
        return signal.butter(order, min(f / nyq, 0.98), {'lp': 'low', 'hp': 'high'}[kind], output='sos')
    lo, hi = f
    return signal.butter(order, [max(lo, 5) / nyq, min(hi / nyq, 0.98)], 'band', output='sos')


def lp(x, f, order=2):
    return signal.sosfilt(sos('lp', f, order=order), x)


def hp(x, f, order=2):
    return signal.sosfilt(sos('hp', f, order=order), x)


def bp(x, lo, hi, order=2):
    return signal.sosfilt(sos('bp', (lo, hi), order=order), x)


def peq(x, f, gain_db, q=1.0):
    """Peaking EQ (RBJ)."""
    a = 10 ** (gain_db / 40)
    w = TAU * f / SR
    al = np.sin(w) / (2 * q)
    b = np.array([1 + al * a, -2 * np.cos(w), 1 - al * a])
    c = np.array([1 + al / a, -2 * np.cos(w), 1 - al / a])
    return signal.lfilter(b / c[0], c / c[0], x)


def shelf(x, f, gain_db, high=True):
    a = 10 ** (gain_db / 40)
    w = TAU * f / SR
    al = np.sin(w) / 2 * np.sqrt(2)
    c = np.cos(w)
    s = 2 * np.sqrt(a) * al
    k = -1 if high else 1
    b0 = a * ((a + 1) - k * (a - 1) * c + s)
    b1 = 2 * k * a * ((a - 1) - k * (a + 1) * c)
    b2 = a * ((a + 1) - k * (a - 1) * c - s)
    a0 = (a + 1) + k * (a - 1) * c + s
    a1 = -2 * k * ((a - 1) + k * (a + 1) * c)
    a2 = (a + 1) + k * (a - 1) * c - s
    return signal.lfilter(np.array([b0, b1, b2]) / a0, np.array([1, a1 / a0, a2 / a0]), x)


def circ(x, curve):
    """Filter a loop in the frequency domain (periodic, so the loop stays seamless). curve(f) -> gain."""
    n = x.shape[-1]
    f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) * curve(f), n)


def band(lo, hi, slope=2):
    """Smooth band shape for circ()."""
    def g(f):
        f = np.maximum(f, 1e-3)
        return 1 / np.sqrt(1 + (lo / f) ** (2 * slope)) / np.sqrt(1 + (f / hi) ** (2 * slope))
    return g


def noise(n, r, tilt=0.0):
    """White noise, tilt in dB per octave (-3 pink, -6 brown). Periodic over n."""
    x = r.standard_normal(n)
    if tilt:
        f = np.fft.rfftfreq(n, 1 / SR)
        f[0] = f[1]
        x = np.fft.irfft(np.fft.rfft(x) * (np.maximum(f, 20) / 1000) ** (tilt / 6.0206), n)
    return x / (np.std(x) + 1e-12)


def wobble(n, r, rate, depth=1.0, floor=0.0):
    """Slow periodic random modulation, mean 1, never below floor."""
    f = np.fft.rfftfreq(n, 1 / SR)
    x = np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * np.exp(-(f / rate) ** 2), n)
    x /= np.std(x) + 1e-12
    return np.maximum(1 + depth * x, floor)


# ---------------------------------------------------------------- modal synthesis

@njit(cache=True, fastmath=True)
def _modes(f, t60, a, ph, n, sr):
    out = np.zeros(n)
    for k in range(len(f)):
        if f[k] >= sr * 0.49 or a[k] == 0:
            continue
        r = np.exp(-6.9078 / (t60[k] * sr))
        w = 2 * np.pi * f[k] / sr
        c, s = np.cos(w) * r, np.sin(w) * r
        x, y = a[k] * np.cos(ph[k]), a[k] * np.sin(ph[k])
        for i in range(n):
            out[i] += y
            x, y = c * x - s * y, s * x + c * y
            if abs(x) + abs(y) < 1e-9:
                break
    return out


def modes(f, t60, a, dur, ph=None):
    """Sum of decaying sines."""
    f = np.atleast_1d(np.asarray(f, float))
    t60 = np.broadcast_to(np.asarray(t60, float), f.shape).copy()
    a = np.broadcast_to(np.asarray(a, float), f.shape).copy()
    ph = np.zeros_like(f) if ph is None else np.asarray(ph, float)
    return _modes(f, t60, a, ph, secs(dur), SR)


@njit(cache=True, fastmath=True)
def _bank(x, f, t60, g, sr):
    """Resonators driven by a signal (an excitation hits a body)."""
    n = len(x)
    out = np.zeros(n)
    for k in range(len(f)):
        if f[k] >= sr * 0.49:
            continue
        r = np.exp(-6.9078 / (t60[k] * sr))
        w = 2 * np.pi * f[k] / sr
        a1, a2 = 2 * r * np.cos(w), -r * r
        b = g[k] * np.sin(w)
        y1 = y2 = 0.0
        for i in range(n):
            y = a1 * y1 + a2 * y2 + b * x[i]
            y2, y1 = y1, y
            out[i] += y
    return out


def bank(x, f, t60, g):
    f = np.atleast_1d(np.asarray(f, float))
    t60 = np.broadcast_to(np.asarray(t60, float), f.shape).copy()
    g = np.broadcast_to(np.asarray(g, float), f.shape).copy()
    return _bank(np.asarray(x, float), f, t60, g, SR)


@njit(cache=True, fastmath=True)
def _grains(n, t0, f0, rise, tau, amp, wrap, sr):
    """Bubbles and drops: decaying sines whose pitch rises as the surface closes over them."""
    out = np.zeros(n)
    for k in range(len(t0)):
        i0 = int(t0[k] * sr)
        m = int(min(tau[k] * 7, 1.2) * sr)
        ph = 0.0
        for j in range(m):
            i = i0 + j
            if i >= n:
                if not wrap:
                    break
                i -= n
                if i >= n:
                    break
            t = j / sr
            f = f0[k] * (1 + rise[k] * t / tau[k])
            if f > sr * 0.45:
                break
            ph += 2 * np.pi * f / sr
            att = 1 - np.exp(-t / (0.12 / f0[k] + 1e-5))
            out[i] += amp[k] * att * np.exp(-t / tau[k]) * np.sin(ph)
    return out


def bubbles(dur, count, r, fmin, fmax, power=1.3, rise=0.12, q=14, wrap=True, density=None):
    """A population of bubbles. Small ones are many and quiet, big ones few and loud (Minnaert: f = 3.26 / radius)."""
    n = secs(dur)
    u = r.random(count)
    e = 1 - power
    f = ((fmin ** -e) + u * (fmax ** -e - fmin ** -e)) ** (-1 / e) if abs(e) > 1e-6 else fmin * (fmax / fmin) ** u
    f = np.clip(f, fmin, fmax)
    amp = (fmin / f) ** 0.75 * r.lognormal(0, 0.55, count)
    tau = q / (np.pi * f) * r.uniform(0.6, 1.5, count)
    if density is None:
        t0 = r.random(count) * dur
    else:
        c = np.cumsum(density)
        t0 = np.interp(r.random(count) * c[-1], c, np.linspace(0, dur, len(c)))
    return _grains(n, t0, f, rise * r.random(count) ** 2, tau, amp, wrap, SR)


def drive(x, k, bias=0.0):
    """Gentle saturation with a little even harmonic."""
    return (np.tanh(k * x + bias) - np.tanh(bias)) / np.tanh(k)


def resample(x, ratio):
    """Play x back ratio times faster (cubic)."""
    n = int(len(x) / ratio)
    p = np.arange(n) * ratio
    i = np.clip(p.astype(int), 1, len(x) - 3)
    f = p - i
    a, b, c, d = x[i - 1], x[i], x[i + 1], x[i + 2]
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))


def stretch_loop(x, dur, r, win=0.28, shape=None):
    """Turn a sound into a still: its long-term spectrum with new phases, overlapped. Periodic."""
    n = secs(dur)
    w = secs(win)
    out = np.zeros(n)
    hop = w // 4
    k = n // hop
    hop = n / k
    wn = np.hanning(w)
    for j in range(k):
        p = int((len(x) - w) * ((j * 0.6180339) % 1.0))
        sp = np.abs(np.fft.rfft(x[p:p + w] * wn))
        if shape is not None:
            sp = sp * shape(np.fft.rfftfreq(w, 1 / SR))
        y = np.fft.irfft(sp * np.exp(1j * r.uniform(0, TAU, len(sp))), w) * wn
        put_wrap(out, y, j * hop / SR)
    return out / (np.std(out) + 1e-12)


def compress(x, thr_db=-18, ratio=3, att=0.008, rel=0.12, makeup=0.0):
    """Bus compressor, linked over channels."""
    m = np.max(np.abs(np.atleast_2d(x)), axis=0)
    g = _env(m, np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)))
    lv = 20 * np.log10(g + 1e-9)
    over = np.maximum(lv - thr_db, 0)
    return x * db(-over * (1 - 1 / ratio) + makeup)


@njit(cache=True)
def _env(m, a, r):
    y = np.zeros_like(m)
    e = 0.0
    for i in range(len(m)):
        c = a if m[i] > e else r
        e = c * e + (1 - c) * m[i]
        y[i] = e
    return y


def limit(x, ceil=0.89, look=0.003, rel=0.06):
    """Look-ahead peak limiter."""
    m = np.max(np.abs(np.atleast_2d(x)), axis=0)
    need = np.minimum(1, ceil / (m + 1e-9))
    w = secs(look)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = minimum_filter1d(need, 2 * w + 1)
    g = 1 - _env(1 - g, 0.0, np.exp(-1 / (rel * SR)))
    g = uniform_filter1d(g, w)
    return x * g


def loudness(x):
    """Integrated loudness, ITU-R BS.1770 with its gates (x: samples or channels x samples)."""
    x = np.atleast_2d(x)
    k = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    k = signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], k)
    n, h = secs(.4), secs(.1)
    c = np.concatenate([np.zeros((k.shape[0], 1)), np.cumsum(k * k, axis=1)], axis=1)
    i = np.arange(0, max(1, k.shape[1] - n), h)
    p = ((c[:, np.minimum(i + n, k.shape[1])] - c[:, i]) / n).sum(0) + 1e-14
    p = p[p > 10 ** ((-70 + .691) / 10)]
    if not len(p):
        return -99.0
    g = p[p > p.mean() * .1]
    return float(-.691 + 10 * np.log10(g.mean()))
