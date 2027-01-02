"""The band: real instruments out of a free library, synthesised ones, rooms, and the film's clock.

Instruments: MuseScore_General (MIT; strings from VSCO 2 CE, CC0; piano public domain), played by fluidsynth.
    apt-get install fluidsynth musescore-general-soundfont-lossless
Everything else is calculated. All times are seconds of the film."""
import warnings; warnings.filterwarnings("ignore")
import json, os, struct, subprocess, sys, tempfile, wave
import numpy as np
from scipy import signal
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from dsp import SR, TAU, db, secs, norm, fade, put, lp, hp, bp, peq, shelf, noise, compress, limit, loudness, modes, rng, _env

FONT = '/usr/share/sounds/sf2/MuseScore_General_Full.sf2'
PLAN = os.environ.get('PLAN', '/home/user/lab/reel/snd/plan.json')

# ------------------------------------------------------------------ the film's clock
P = json.load(open(PLAN))
LEN = P['frames'] / 30
N = secs(LEN)
T = np.arange(N) / SR
CUE = {}
for t, name, *a in P['cues']:
    CUE.setdefault(name, []).append(t)
LAMP, HAMMER, STEP = CUE['light'], CUE['hammer'], CUE['step']
OFF = CUE['lightOff']
FULL, PLATE, GATE, AIR, ROPE, HOLD, GO, SEAT, SUN, CUP = (CUE[k][0] for k in ('full', 'lastPlate', 'gate', 'surface', 'rope', 'hold', 'letGo', 'seat', 'sun', 'cup'))
CRACK, RUSH = GATE + 1.5, 29.57            # the gate breaks; slow motion is over
ST = P['states']
def state(k):
    return np.interp(T, np.arange(len(ST)) / 60, [s[k] for s in ST])
UNDER = state('under')
E8 = .2833333                              # one step of his run is one eighth: 105.9 to the minute
BAR = 8 * E8
def sun(bar, e=0):                         # the tune of the sunrise, counted from the sun's first light
    return SUN + bar * BAR + e * E8
def night(bar, e=0):                       # his hammer falls every four seconds
    return 7.3 + bar * 4 + e * .25


def auto(*pts):
    a = np.array(pts, float)
    return np.interp(T, a[:, 0], a[:, 1])
def wave_(*pts):                           # the same with round corners
    a = np.array(pts, float)
    x = np.interp(T, a[:, 0], np.arange(len(a)))
    i = np.clip(x.astype(int), 0, len(a) - 2)
    f = x - i
    return a[i, 1] + (a[i + 1, 1] - a[i, 1]) * f * f * (3 - 2 * f)


# ------------------------------------------------------------------ sampled instruments
def _var(n):
    b = [n & 127]
    while n > 127:
        n >>= 7
        b.append(n & 127 | 128)
    return bytes(b[::-1])


def sf(ev, prog, bank=0, drum=False, loose=.006, seed=1):
    """ev: (time, midi note, loudness 0..1, length). Dry stereo, as long as the film."""
    r = rng(seed)
    m = []
    for t, n, v, d in ev:
        t = max(0, t + r.normal(0, loose))
        v = int(np.clip(v * 127 * (1 + r.normal(0, .05)), 1, 127))
        m += [(int(t * 1000), 1, n, v), (int((t + d) * 1000), 0, n, 0)]
    m.sort()
    ch = 9 if drum else 0
    b = b'\0\xff\x51\x03' + (1000000).to_bytes(3, 'big')
    if not drum:
        b += bytes([0, 0xb0 | ch, 0, bank])
    b += bytes([0, 0xc0 | ch, prog])
    now = 0
    for t, on, n, v in m:
        b += _var(t - now) + bytes([(0x90 if on else 0x80) | ch, int(n), v])
        now = t
    b += _var(3000) + b'\xff\x2f\0'
    d = tempfile.mkdtemp()
    with open(d + '/a.mid', 'wb') as f:
        f.write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 1000) + b'MTrk' + struct.pack('>I', len(b)) + b)
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.7', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', d + '/a.wav', FONT, d + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    from scipy.io import wavfile
    _, x = wavfile.read(d + '/a.wav')
    x = x.T.astype(float)
    out = np.zeros((2, N))
    k = min(N, x.shape[1])
    out[:, :k] = x[:, :k]
    for f in os.listdir(d):
        os.remove(d + '/' + f)
    os.rmdir(d)
    return out


# ------------------------------------------------------------------ rooms and echoes
_rooms = {}
def room(t60=2.4, pre=.018, bright=5200, seed=3):
    k = (t60, pre, bright, seed)
    if k in _rooms:
        return _rooms[k]
    n = secs(t60 * 1.3)
    t = np.arange(n) / SR
    out = np.zeros((2, n + secs(pre)))
    for c in range(2):
        r = rng(seed * 10 + c)
        x = np.zeros(n)
        for lo, hi, k60 in ((90, 300, 1.15), (300, 1200, 1.0), (1200, 4000, .72), (4000, 11000, .38)):
            y = bp(r.standard_normal(n), lo, hi, 2)
            x += y / np.std(y) * 10 ** (-3 * t / (t60 * k60)) * (1 if lo < bright else .5) * (.55 if lo > 3000 else 1)
        x *= 1 - np.exp(-t / .012)
        for _ in range(14):
            i = secs(r.uniform(.004, .09))
            x[i] += r.choice([-1, 1]) * 7 * np.exp(-i / SR / .05)
        out[c, secs(pre):] = x
    out /= np.sqrt(np.sum(out ** 2) / 2)
    _rooms[k] = out
    return out


def wet(x, ir):
    return np.stack([signal.fftconvolve(x[c], ir[c])[:N] for c in range(2)])


def echo(x, gap, fb=.45, n=6, tone=3800):
    """Left, right, left: each repeat a little darker."""
    out = np.zeros_like(x)
    y = x.mean(0)
    for k in range(1, n + 1):
        y = lp(y, tone, 1) * fb
        i = secs(gap * k)
        out[k % 2, i:] += y[:N - i] * 1.0
        out[1 - k % 2, i:] += y[:N - i] * .35
    return out


def st(x, pan=0.0):
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)]) * 1.2


def hz(m):
    return 440 * 2 ** ((np.asarray(m, float) - 69) / 12)


def notes(ev, voice, spread=0.0, seed=1, loose=.004):
    """Every note calculated by voice(f, length, loudness) -> mono."""
    out = np.zeros((2, N))
    r = rng(seed)
    for i, (t, m, v, d) in enumerate(ev):
        put(out, st(voice(float(hz(m)), d, v), r.uniform(-spread, spread)), max(0, t + r.normal(0, loose)))
    return out


# ------------------------------------------------------------------ calculated voices
def kick(f=47, punch=1.0, dur=.5):
    t = np.arange(secs(dur)) / SR
    ph = TAU * np.cumsum(f * (1 + 3.2 * np.exp(-t / .018) + .5 * np.exp(-t / .07))) / SR
    x = np.sin(ph) * np.exp(-t / .16) * (1 - np.exp(-t / .0008))
    k = rng(5).standard_normal(len(t)) * np.exp(-t / .003)
    return fade(np.tanh(1.7 * x) + .22 * punch * bp(k, 1200, 5000), .0003, .05)


def stomp(seed=1, dur=.5):
    """A boot on planks."""
    r = rng(seed)
    t = np.arange(secs(dur)) / SR
    x = np.sin(TAU * np.cumsum(62 * (1 + 1.1 * np.exp(-t / .02))) / SR) * np.exp(-t / .09)
    e = r.standard_normal(len(t)) * np.exp(-t / .006)
    x += .5 * modes(np.array([118, 187, 263, 402]) * r.uniform(.96, 1.04), [.16, .11, .08, .05], [1, .7, .5, .3], dur)
    return fade(x + .5 * bp(e, 150, 1500), .0004, .05)


def clap(seed=1, people=7, dur=.34):
    r = rng(900 + seed)
    x = np.zeros(secs(dur))
    for i in range(people):
        m = secs(.1)
        e = r.standard_normal(m) * np.exp(-np.arange(m) / SR / r.uniform(.003, .007))
        f = r.uniform(900, 2100)
        put(x, norm(bp(e, f * .7, f * 1.8)) * r.uniform(.5, 1), abs(r.normal(.005, .005)))
    t = np.arange(len(x)) / SR
    x += .25 * bp(r.standard_normal(len(x)), 1000, 5000) * np.exp(-t / .05)
    return fade(norm(x), 0, .1)


def shaker(v=1.0, dur=.11, seed=1):
    r = rng(seed)
    t = np.arange(secs(dur)) / SR
    return hp(r.standard_normal(len(t)), 5200) * (1 - np.exp(-t / .012)) * np.exp(-t / .028) * v * .5


def tick(seed=1, f=6800, dur=.06):
    r = rng(seed)
    t = np.arange(secs(dur)) / SR
    return bp(r.standard_normal(len(t)), f * .7, min(f * 1.6, 20000)) * np.exp(-t / .009)


def sub(f, d, v):
    t = np.arange(secs(d + .12)) / SR
    x = np.sin(TAU * f * t) + .22 * np.sin(TAU * 2 * f * t) + .07 * np.sin(TAU * 3 * f * t)
    e = (1 - np.exp(-t / .006)) * np.where(t < d, 1, np.exp(-(t - d) / .03))
    return np.tanh(1.4 * x) * e * v * .7


def reese(f, d, v, bright=900, fall=.16):
    """A round analogue bass: two saws close together behind a filter that shuts."""
    n = secs(d + .15)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(1, 24):
        if f * k > 5000:
            break
        fc = 180 + bright * np.exp(-t / fall) * v
        g = 1 / np.sqrt(1 + (f * k / fc) ** 6)
        x += g / k * (np.sin(TAU * f * k * 1.003 * t) + np.sin(TAU * f * k * .997 * t + k)) * .5
    e = (1 - np.exp(-t / .003)) * np.where(t < d, 1, np.exp(-(t - d) / .03))
    return fade(np.tanh(1.5 * x) * e * v * .6, 0, .02)


def pluck(f, d, v, bright=5200, fall=.10, body=.55):
    """A synth pluck with a hard edge and a round tail."""
    n = secs(max(d, body * 2.2))
    t = np.arange(n) / SR
    x = np.zeros(n)
    fc = f * 1.15 + bright * v * np.exp(-t / fall)
    for k in range(1, 30):
        if f * k > 15000:
            break
        g = 1 / (1 + (f * k / fc) ** 4)
        x += g / k ** .9 * (np.sin(TAU * f * k * 1.0016 * t) + .8 * np.sin(TAU * f * k * .9984 * t + .4 * k))
    return fade(x * np.exp(-t / body) * (1 - np.exp(-t / .0012)) * v * .5, 0, .05)


def saws(chords, cutoff, detune=.11, voices=7, seed=2):
    """Wide pad. chords: (from, to, [midi]); cutoff: curve in Hz over the film."""
    out = np.zeros((2, N))
    r = rng(seed)
    for a, b, ms in chords:
        i, j = max(0, secs(a)), min(N, secs(b + .6))
        t = np.arange(j - i) / SR
        e = np.minimum(1, t / .25) * np.where(t < b - a, 1, np.exp(-(t - (b - a)) / .14))
        for m in ms:
            for k in range(voices):
                f = float(hz(m + detune * (k - (voices - 1) / 2) / ((voices - 1) / 2)))
                ph = (f * t + r.uniform()) % 1
                dt = f / SR
                x = 2 * ph - 1
                lo, hi = ph < dt, ph > 1 - dt          # round the jump so that it does not ring
                q = ph[lo] / dt
                x[lo] -= q + q - q * q - 1
                q = (ph[hi] - 1) / dt
                x[hi] -= q * q + q + q + 1
                p = (k / (voices - 1)) * 2 - 1
                out[:, i:j] += st(x * e, p * .8) / voices
    return sweep(out, cutoff)


def sweep(x, cutoff, q=.75, kind='low'):
    """A filter that moves with a curve: worked out in short overlapping pieces."""
    h = secs(.02)
    w = np.hanning(2 * h + 1)[:-1]
    c = np.asarray(cutoff)[::h]
    n = x.shape[-1]
    f = np.fft.rfftfreq(4 * h, 1 / SR)
    out = np.zeros((x.shape[0], n + 4 * h))
    y = np.pad(x, ((0, 0), (h, 3 * h)))
    for k in range(n // h + 1):
        fc = c[min(k, len(c) - 1)]
        s = f / fc
        g = 1 / np.sqrt((1 - s * s) ** 2 + (s / q) ** 2)
        if kind == 'high':
            g = g * s * s
        seg = y[:, k * h:k * h + 2 * h]
        if seg.shape[1] < 2 * h:
            break
        z = np.fft.irfft(np.fft.rfft(seg * w, 4 * h) * np.minimum(g, 2), 4 * h)
        m = min(4 * h, out.shape[1] - k * h)
        out[:, k * h:k * h + m] += z[:, :m]
    return out[:, h:h + n]


def whistle(line, vib=14, air=.16, seed=1, late=0.0, glide=.028):
    """A person whistling. line: (time, midi, loudness, length); the breath goes on inside a phrase."""
    r = rng(seed)
    f = np.full(N, float(hz(line[0][1])))
    a = np.zeros(N)
    since = np.zeros(N)
    for t, m, v, d in line:
        i, j = secs(t + late), min(N, secs(t + late + d))
        if i >= N:
            continue
        f[i:] = hz(m + r.normal(0, .05))
        u = np.arange(j - i) / SR
        since[i:j] = u
        e = (1 - np.exp(-u / .022)) * (.86 + .14 * np.exp(-u / .12)) * np.minimum(1, (d - u) / .05)
        a[i:j] = np.maximum(a[i:j] * 0, v * np.clip(e, 0, 1))
    from scipy.ndimage import gaussian_filter1d
    lf = gaussian_filter1d(np.log2(f), secs(glide) / 2)
    drift = gaussian_filter1d(r.standard_normal(N), secs(.08))
    lf = lf + drift / np.std(drift) * .0035
    lf = lf + vib / 1200 * np.sin(TAU * (5.3 * T + r.uniform())) * np.clip((since - .16) / .3, 0, 1)
    a = gaussian_filter1d(a, secs(.004))
    ph = TAU * np.cumsum(2 ** lf) / SR
    tone = np.sin(ph) + .035 * np.sin(2 * ph + .5) + .012 * np.sin(3 * ph)
    n = lp(r.standard_normal(N), 260, 1) * np.cos(ph) + lp(r.standard_normal(N), 260, 1) * np.sin(ph)
    n2 = bp(r.standard_normal(N), 1500, 7000)
    return tone * a + (air * n / np.std(n) + .022 * n2 / np.std(n2)) * a ** .7


def glass(f, d, v, long=2.6):
    """Struck glass, tuned."""
    k = np.array([1, 1.0035, 2.003, 3.01, 4.17, 5.43, 6.9])
    a = np.array([1, .55, .16, .22 * v, .12 * v, .07 * v, .03 * v])
    t60 = long * np.array([1.6, 1.5, .8, .55, .32, .2, .12]) * (523 / f) ** .35
    ok = f * k < 15000
    x = modes(f * k[ok], t60[ok], a[ok], float(t60.max() * .8))
    t = np.arange(len(x)) / SR
    return fade(x * (1 - np.exp(-t / .0016)) * v * .6, 0, .1)


def drop(f, d, v):
    """A drop of water that falls on the note."""
    t = np.arange(secs(.5)) / SR
    g = f * (1 - .42 * np.exp(-t / .016))
    x = np.sin(TAU * np.cumsum(g) / SR) * np.exp(-t / .075) * (1 - np.exp(-t / .002))
    return fade(x * v * .8, 0, .05)


def bowl(f, d, v):
    """A singing bowl: one low note that beats slowly."""
    k = np.array([1, 1.004, 2.71, 2.722, 5.1, 7.9])
    x = modes(f * k, [9, 9, 5, 5, 2.2, .9], np.array([1, .8, .5, .4, .16, .07]), max(d, 6))
    t = np.arange(len(x)) / SR
    return fade(x * (1 - np.exp(-t / .012)) * v * .5, 0, .5)


def boom(f=36, dur=3.2, seed=1):
    """Something very large arrives."""
    r = rng(seed)
    t = np.arange(secs(dur)) / SR
    x = np.sin(TAU * np.cumsum(f * (1 + .9 * np.exp(-t / .06))) / SR) * np.exp(-t / (dur * .22))
    x = np.tanh(1.6 * x) + .5 * lp(r.standard_normal(len(t)), 190) * np.exp(-t / .12) * 2.2
    return fade(x, .001, .3)


def riser(a, b, lo=300, hi=7000, seed=3):
    """Air that is drawn in until b."""
    x = np.stack([rng(seed + c).standard_normal(N) for c in range(2)])
    u = np.clip((T - a) / (b - a), 0, 1)
    x = sweep(x, lo * (hi / lo) ** u, 1.6)
    x = hp(x, 180)
    return x * u ** 2.4 * (T < b) * .3


def hits(times, make, pan=0.0, vel=None, spread=0.0, seed=1):
    out = np.zeros((2, N))
    r = rng(seed)
    for i, t in enumerate(times):
        v = 1 if vel is None else vel[i % len(vel)]
        if v:
            put(out, st(make(i) * v, pan + r.uniform(-spread, spread)), t)
    return out


def duck(times, depth=.55, rel=.16):
    """A pad makes room for the kick."""
    g = np.ones(N)
    for t in times:
        i = secs(t)
        n = min(N - i, secs(.6))
        u = np.arange(n) / SR
        g[i:i + n] = np.minimum(g[i:i + n], 1 - depth * np.exp(-u / rel) * np.minimum(1, u / .004))
    return g


def gate(x, *spans):
    """Only inside these stretches (from, to, fade out)."""
    g = np.zeros(N)
    for a, b, o in spans:
        g = np.maximum(g, np.clip((T - a) / .01 + 1, 0, 1) * np.where(T < b, 1, np.exp(-(T - b) / o)))
    return x * g


def finish(parts, fx, lufs=-15.5, fx_gain=1.0, name='x', out='.', lift=3):
    """Under the water everything is dull; the tools and the sea come on top."""
    m = sum(parts) * 10 ** (auto((0, lift), (GATE - 1, lift), (GATE, 0), (LEN, 0)) / 20)   # the night is quiet, but the tune has to be heard
    u = UNDER * UNDER * (3 - 2 * UNDER)
    dull = lp(lp(m, 420), 700)
    m = m * (1 - u) + dull * u * 1.5
    m = hp(m, 32)
    m = compress(m, -20, 2.0, .012, .16)
    lm = loudness(m)
    m = m * db(-17.0 - lm)
    # the tools step back when the tune is there
    mix = m + fx * fx_gain
    l = loudness(mix)
    mix = limit(mix * db(lufs - l), .87)
    l2 = loudness(mix)
    mix = fade(mix, 0, .35)
    from scipy.io import wavfile
    wavfile.write(f'{out}/{name}.wav', SR, (np.clip(mix.T, -1, 1) * 32767).astype(np.int16))
    wavfile.write(f'{out}/{name}.music.wav', SR, (np.clip((m * .7).T, -1, 1) * 32767).astype(np.int16))
    print(name, 'music', round(lm, 1), 'mix', round(l, 1), '->', round(l2, 1), 'peak', round(float(np.abs(mix).max()), 2))
    return m, mix


def effects(path='/home/user/lab/reel/snd/fx.f32'):
    return np.stack([np.fromfile(path + str(c), np.float32)[:N] for c in range(2)]).astype(float)


def top(x):
    """The loudest three seconds of a layer (LUFS)."""
    k = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    k = signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], k)
    c = np.cumsum((k * k).sum(0))
    w = secs(3)
    return -.691 + 10 * np.log10(max((c[w:] - c[:-w]).max() / w, 1e-12))


def desk(layers, rooms):
    """layers: name -> (sound, level of its loudest three seconds, how much of it goes to the rooms)
    rooms: (impulse response, level of its loudest three seconds, [which layers] or None)"""
    got, names = [], []
    send = {}
    for k, (x, level, s) in layers.items():
        y = x * db(level - top(x))
        got.append(y)
        names.append(k)
        send[k] = y * s
    for i, (ir, level, which) in enumerate(rooms):
        y = wet(sum(send[k] for k in (which or send)), ir)
        got.append(y * db(level - top(y)))
        names.append('room' + str(i))
    desk.names = names
    return got
