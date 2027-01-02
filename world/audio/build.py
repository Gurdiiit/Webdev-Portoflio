"""Makes every sound, packs them into three files, writes their places into ../src/sound.js.

    python build.py            everything
    python build.py --quick    reuse sounds already rendered (cache in $SOUND_CACHE or /tmp/daybreak-sound)
    python build.py name ...   render these again, take the rest from the cache

first.mp3  mono    all that is needed until the sixth light is on
rest.mp3   mono    the other sounds and loops
wide.mp3   stereo  the last plate and the morning music

Every file starts with a click at 50 ms. The browser looks for it after decoding, so that the padding each decoder
adds or removes does not matter. Loops are packed with 80 ms of themselves before and after, so that loopStart and
loopEnd fall inside unbroken sound."""
import json
import os
import re
import subprocess
import sys
import wave

os.environ.setdefault('NUMBA_NUM_THREADS', '2')
os.environ.setdefault('OMP_NUM_THREADS', '2')
CACHE = os.environ.get('SOUND_CACHE', '/tmp/daybreak-sound')
os.environ.setdefault('NUMBA_CACHE_DIR', os.path.join(CACHE, 'numba'))  # nothing but sources stays in this folder
sys.dont_write_bytecode = True
import numpy as np
from dsp import *
import air, dhol, music, space, steel, tumbi, water

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'audio')
JS = os.path.join(HERE, '..', 'src', 'sound.js')
MARK, GUARD, GAP = .05, .08, .06

R, L = 'shot', 'loop'


def seq(prefix, n, fn, kind=R, **k):
    return {f'{prefix}{i}': (kind, (lambda i=i: fn(i)), k) for i in range(n)}


def table():
    """name -> (kind, maker, options). peak: peak of a one-shot; grp: these share one gain so that their differences stay."""
    hi = lambda s: dhol.dagga(1.0, s + 1)
    first = {
        'key': (R, steel.key, dict(peak=.6)),
        **seq('relay', 3, lambda i: steel.relay(i + 1), peak=.8),
        **seq('thunk', 3, lambda i: steel.thunk(i + 1, 1.0, 1.3), peak=.85),
        'thunkBig': (R, lambda: steel.thunk(9, 1.55, 2.5), dict(peak=.85)),
        **seq('off', 2, lambda i: steel.lamp_off(i + 1), peak=.7),
        'toneLo': (L, lambda: steel.lamp_tone(note('A2'), 4.0, 1), dict(rms=.16)),
        'toneHi': (L, lambda: steel.lamp_tone(note('F#4'), 4.0, 2), dict(rms=.16)),
        'hum': (L, lambda: steel.mains_hum(2.0), dict(rms=.16)),
        'city': (L, lambda: air.city(9.0), dict(rms=.16)),
        **seq('hammer', 3, steel.hammer, peak=.75),
        'plank': (R, steel.plank, dict(peak=.75)),
        'dog': (R, air.dog, dict(peak=.7)),
    }
    rest = {
        'pourBody': (L, lambda: water.pour_body(8.0), dict(rms=.17)),
        'pourGrain': (L, lambda: water.pour_grain(7.0), dict(rms=.13)),
        'groan': (R, steel.groan, dict(peak=.85)),
        'crack': (R, steel.crack, dict(peak=.9)),
        'jets': (L, lambda: water.jets(4.0), dict(rms=.15)),
        'roar': (L, lambda: water.roar(8.5), dict(rms=.17)),
        'slam': (R, water.slam, dict(peak=.9)),
        'under': (L, lambda: water.under(8.0), dict(rms=.17)),
        'moan': (R, steel.moan, dict(peak=.8)),
        **seq('gulp', 3, lambda i: water.gulp(i + 1), peak=.7),
        'surface': (R, water.surface, dict(peak=.85)),
        'laps': (L, lambda: water.laps(14.0), dict(rms=.11)),
        'train': (R, air.train, dict(peak=.7)),
        **seq('dagga', 6, lambda i: dhol.dagga(1.0, i + 1), peak=.88, grp='d'),
        **seq('daggaS', 4, lambda i: dhol.dagga(.62, 21 + i), peak=.88, grp='d'),
        **seq('tilli', 6, lambda i: dhol.tilli(1.0, i + 1), peak=.85, grp='t'),
        **seq('tilliS', 4, lambda i: dhol.tilli(.55, 31 + i), peak=.85, grp='t'),
        **seq('tap', 5, lambda i: dhol.tilli(.28, 51 + i, dur=.3), peak=.5, grp='g'),
        **seq('boot', 5, lambda i: water.boot(i + 1), peak=.7),
        **seq('rope', 5, lambda i: steel.rope_creak(i + 1), peak=.75),
        **seq('fibre', 4, lambda i: steel.fibre(i + 1), peak=.6),
        'tumbiD': (R, lambda: tumbi.pluck(note('D4'), .8, .95, 1), dict(peak=.7, grp='s')),
        'tumbiF': (R, lambda: tumbi.pluck(note('F#4'), .8, .95, 2), dict(peak=.7, grp='s')),
        'tumbiA': (R, lambda: tumbi.pluck(note('A4'), .8, .95, 3), dict(peak=.7, grp='s')),
        'tumbiC': (R, lambda: tumbi.pluck(note('C5'), .8, .95, 4), dict(peak=.7, grp='s')),
        'bassD': (R, lambda: music.bass(note('D2'), .5), dict(peak=.7)),
        **seq('chimta', 4, lambda i: music.chimta(i + 1), peak=.6),
        **seq('clap', 2, lambda i: music.claps(i + 1), peak=.7),
        'smear': (L, lambda: music.smear(None, 8.0), dict(rms=.16)),
        'ropeCrack': (R, steel.rope_crack, dict(peak=.9)),
        'seat': (R, water.seat, dict(peak=.85)),
        **seq('drop', 4, lambda i: water.drop(i), peak=.6),
        'falls': (L, lambda: water.falls(8.0), dict(rms=.15)),
        'swell': (L, lambda: water.swell(6.0), dict(rms=.16)),
        'platesFew': (L, lambda: steel.plates(5.0, 9, 1), dict(rms=.07)),
        'platesMany': (L, lambda: steel.plates(5.0, 190, 2), dict(rms=.13)),
        'air': (L, lambda: air.morning_air(9.0), dict(rms=.15)),
        **seq('sparrow', 6, lambda i: air.sparrow(i + 1), peak=.6),
        **seq('koel', 3, air.koel, peak=.65),
        'scooter': (R, air.scooter, dict(peak=.6)),
        'cooker': (R, air.cooker, dict(peak=.65)),
        'glass': (R, steel.glass, dict(peak=.6)),
        'cup': (R, steel.cup, dict(peak=.75)),
        **seq('phrase', 3, music.phrase, peak=.7),
    }
    wide = {
        'clunk': (R, steel.clunk, dict(peak=.86)),
        'sun': (R, music.sun, dict(peak=.86)),
    }
    return dict(first=first, rest=rest, wide=wide)


def trim(x, floor=-66):
    """Cut the end where nothing is left, with a short fade."""
    m = np.max(np.abs(np.atleast_2d(x)), axis=0)
    k = np.nonzero(m > m.max() * db(floor))[0]
    n = min(len(m), k[-1] + secs(.02))
    return fade(x[..., :n], 0, min(.03, n / SR / 4))


def render(name, spec, fresh):
    p = os.path.join(CACHE, name + '.npy')
    if not fresh and os.path.exists(p):
        return np.load(p)
    x = np.asarray(spec[1](), dtype=np.float32)
    np.save(p, x)
    return x


def squash(x, target):
    """Loops: set the level, round off the few peaks that stand out."""
    x = x / (np.std(x) + 1e-12) * target
    return .85 * np.tanh(x / .85)


def pack(items, stereo, names_fresh, every):
    ch = 2 if stereo else 1
    got = {n: render(n, s, every or n in names_fresh) for n, s in items.items()}
    peaks = {}
    for n, (kind, _, o) in items.items():
        if 'grp' in o:
            peaks[o['grp']] = max(peaks.get(o['grp'], 0), float(np.abs(got[n]).max()))
    head = np.zeros((ch, secs(.25)))
    k = np.hanning(secs(.0005) * 2 + 1)
    head[:, secs(MARK) - len(k) // 2:secs(MARK) - len(k) // 2 + len(k)] = .9 * k
    parts, pos, places = [head], head.shape[1], {}
    for n, (kind, _, o) in items.items():
        x = got[n].astype(float)
        if stereo:
            x = np.atleast_2d(x)
        if kind == L:
            x = squash(x, o['rms'])
            g = secs(GUARD)
            y = np.concatenate([x[-g:], x, x[:g]])
            y = fade(y, .01, .01)
            places[n] = [round((pos + g) / SR, 6), round(len(x) / SR, 6), 1]
        else:
            x = trim(x)
            x = x * (o['peak'] / (peaks[o['grp']] if 'grp' in o else np.abs(x).max()))
            y = x
            places[n] = [round(pos / SR, 6), round(x.shape[-1] / SR, 6)]
        y = np.atleast_2d(y)
        gap = np.zeros((ch, secs(GAP)))
        parts += [y, gap]
        pos += y.shape[1] + gap.shape[1]
    parts.append(np.zeros((ch, secs(.1))))
    return np.concatenate(parts, axis=1), places


def encode(x, path, args):
    w = path[:-4] + '.wav'
    d = (np.clip(x.T, -1, 1) * 32767 + np.random.default_rng(1).uniform(-.5, .5, x.T.shape)).round().astype('<i2')
    with wave.open(w, 'wb') as f:
        f.setnchannels(x.shape[0]); f.setsampwidth(2); f.setframerate(SR); f.writeframes(d.tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-map_metadata', '-1', '-id3v2_version', '0', '-c:a', 'libmp3lame', *args, path], check=True)
    os.makedirs(CACHE, exist_ok=True)
    os.replace(w, os.path.join(CACHE, os.path.basename(w)))


ENC = dict(first=['-q:a', '5', '-cutoff', '13000'], rest=['-q:a', '6', '-cutoff', '11500'], wide=['-q:a', '4', '-joint_stereo', '1', '-cutoff', '16500'])


def main():
    argv = sys.argv[1:]
    quick = '--quick' in argv
    names = [a for a in argv if not a.startswith('-')]
    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    tab = table()
    total, files = 0, {}
    for f, items in tab.items():
        bad = [n for n in names if not any(n in t for t in tab.values())]
        if bad:
            sys.exit(f'no such sound: {bad}')
        x, places = pack(items, f == 'wide', set(names), not quick and not names)
        p = os.path.join(OUT, f + '.mp3')
        encode(x, p, ENC[f])
        size = os.path.getsize(p)
        total += size
        files[f] = places
        print(f'{f}.mp3  {x.shape[1] / SR:6.1f} s  {size / 1000:7.1f} kB  {size * 8 / (x.shape[1] / SR) / 1000:5.0f} kbit/s')
    print(f'together {total / 1000:.1f} kB')
    room = dict(dock=dict(dur=4.8, taps=[[float(v) for v in t] for t in space.taps()], t60=5.6, early=1.0, tail=.80, onset=.34, f0=6500, f1=520, spread=.004),
                bay=dict(dur=3.4, taps=[list(t) for t in space.BAY], t60=3.4, early=.9, tail=.34, onset=.30, f0=5200, f1=480, spread=.005))
    js = open(JS).read() if os.path.exists(JS) else '/* made by audio/build.py */ /* end made */'
    rows = ',\n'.join('  %s: %s' % (f, json.dumps(v, separators=(',', ':')).replace('"', '')) for f, v in files.items())
    sp = ',\n'.join('  %s: %s' % (k, json.dumps(v, separators=(',', ':')).replace('"', '')) for k, v in room.items())
    blk = f'/* made by audio/build.py: [start, length, 1 if it is a loop], in seconds */\nconst FILES = {{\n{rows},\n}};\nconst ROOMS = {{\n{sp},\n}};\n/* end made */'
    js = re.sub(r'/\* made by audio/build\.py.*?/\* end made \*/', lambda m: blk, js, count=1, flags=re.S)
    open(JS, 'w').write(js)


if __name__ == '__main__':
    main()
