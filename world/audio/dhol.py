"""The dhol: two real membranes on a wooden barrel, struck by two different sticks.

Each skin is a set of circular modes (m, n) with its own mass, shape and decay. A stick with mass hits it
through a stiff nonlinear contact, so a harder blow is also shorter and brighter. Big displacement raises the
tension of the whole skin, which is where the falling pitch comes from. The air in the barrel couples the
two skins, so each stroke also moves the other end a little. What the microphone hears is the near field
of every mode plus the volume the skin pushes."""
import numpy as np
from numba import njit
from scipy.special import jn_zeros, jv
from dsp import *

FS = 96000


def skin(radius, density, f01, ratios, split, t60, r0, rmic, zmic, thmic, stretch=1.0, m_max=9, n_max=5, fmax=7000, load=1.0):
    """Mode table for one skin. ratios overrides the first ones (loaded skin), the rest follow the ideal membrane."""
    rows = []
    j01 = jn_zeros(0, 1)[0]
    for m in range(m_max + 1):
        for n, j in enumerate(jn_zeros(m, n_max), 1):
            ratio = ratios.get((m, n), (j / j01) * stretch)
            f = f01 * ratio
            if f > fmax:
                continue
            mass = density * np.pi * radius ** 2 * jv(m + 1, j) ** 2 * (1.0 if m == 0 else 0.5)
            k = j / radius
            phi0 = jv(m, j * r0 / radius)
            near = jv(m, j * rmic / radius) * np.exp(-k * zmic) / k
            vol = 2 * np.pi * radius ** 2 * jv(1, j) / j if m == 0 else 0.0
            for s in range(1 if m == 0 else 2):
                # a real skin is never even: every m > 0 mode is a pair, a little apart
                ang = np.cos(m * thmic) if s == 0 else np.sin(m * thmic)
                cpl = phi0 * (1.0 if s == 0 else 0.30)
                rows.append((f * (1 + s * split), t60(f, m), cpl, near * ang, vol, mass * load, k))
    return np.array(rows).T


@njit(cache=True, fastmath=True)
def strike(n, A, B, mh, v0, K, p, lam, alpha, kappa, fs):
    """A: struck skin, B: the other one. Rows: f, t60, phi0, near, vol, mass, k."""
    dt = 1 / fs
    na, nb = A.shape[1], B.shape[1]
    qa, va = np.zeros(na), np.zeros(na)
    qb, vb = np.zeros(nb), np.zeros(nb)
    near, far, other, force = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
    xh, vh = 0.0, v0
    wa = (2 * np.pi * A[0]) ** 2
    wb = (2 * np.pi * B[0]) ** 2
    sa, sb = 6.9078 / A[1], 6.9078 / B[1]
    touching = True
    for i in range(n):
        u = 0.0; ud = 0.0; E = 0.0; vol = 0.0
        for k in range(na):
            u += A[2, k] * qa[k]; ud += A[2, k] * va[k]
            E += A[6, k] ** 2 * qa[k] ** 2 * A[5, k]
            vol += A[4, k] * qa[k]
        for k in range(nb):
            vol += B[4, k] * qb[k]
        d = xh - u
        F = 0.0
        if d > 0 and touching:
            F = K * d ** p * (1 + lam * (vh - ud))
            if F < 0: F = 0.0
        elif i > fs * 0.03:
            touching = False
        vh -= F / mh * dt
        xh += vh * dt
        ten = 1 + alpha * E
        pn = 0.0; pf = 0.0; po = 0.0
        for k in range(na):
            acc = -wa[k] * ten * qa[k] - 2 * sa[k] * va[k] + (A[2, k] * F - kappa * A[4, k] * vol) / A[5, k]
            va[k] += acc * dt; qa[k] += va[k] * dt
            pn += A[3, k] * acc; pf += A[4, k] * acc
        for k in range(nb):
            acc = -wb[k] * qb[k] - 2 * sb[k] * vb[k] - kappa * B[4, k] * vol / B[5, k]
            vb[k] += acc * dt; qb[k] += vb[k] * dt
            po += B[3, k] * acc + 0.25 * B[4, k] * acc
        near[i] = pn; far[i] = pf; other[i] = po; force[i] = F
    return near, far, other, force


def down(x):
    return signal.resample_poly(x, 1, 2)


def t_bass(f, m):
    return (0.80 if m == 0 else 0.66) / (1 + (f / 300) ** 1.25) + 0.03


def t_treb(f, m):
    return (0.24 if m == 0 else 0.36) / (1 + (f / 1700) ** 1.2) + 0.02


BASS_R = {(0, 1): 1.0, (1, 1): 1.90, (2, 1): 2.72, (0, 2): 2.96, (3, 1): 3.55, (1, 2): 3.96, (4, 1): 4.36, (2, 2): 4.9, (0, 3): 5.1}
TREB_R = {(0, 1): 1.0, (1, 1): 1.49, (2, 1): 1.985, (0, 2): 2.26, (3, 1): 2.47, (1, 2): 2.83, (4, 1): 2.96}


def bass_skin(r0, det=1.0, th=0.5, rmic=0.095):
    return skin(0.165, 1.05, 62 * det, BASS_R, 0.007, t_bass, r0, rmic, 0.010, th, stretch=1.36, fmax=5200)


def treb_skin(r0, det=1.0, th=0.45, rmic=0.10):
    return skin(0.15, 0.27, 293.66 * det, TREB_R, 0.006, t_treb, r0, rmic, 0.003, th, stretch=0.99, m_max=11, n_max=7, fmax=9000)


_cal = {}


def alpha_for(kind, glide):
    """Scale the tension term so that a reference blow lifts the pitch by the wanted ratio."""
    if kind not in _cal:
        a, b = (bass_skin(0.05), treb_skin(0.1)) if kind == 'b' else (treb_skin(0.1), bass_skin(0.05))
        args = (0.026, 8.0, 1.6e6, 1.9, 0.1) if kind == "b" else (0.0038, 17.0, 2.2e7, 1.6, 0.02)
        lo, hi = 0.0, 1e9
        # peak of sum k^2 q^2 M of the reference blow, measured from a linear run
        n = int(0.03 * FS)
        _cal[kind] = _peakE(n, a, args)
    return ((glide ** 2) - 1) / _cal[kind]


@njit(cache=True, fastmath=True)
def _peakE(n, A, args, fs=FS):
    mh, v0, K, p, lam = args
    dt = 1 / fs
    q = np.zeros(A.shape[1]); v = np.zeros(A.shape[1]); w = (2 * np.pi * A[0]) ** 2
    xh, vh, best = 0.0, v0, 0.0
    for i in range(n):
        u = 0.0; E = 0.0
        for k in range(len(q)):
            u += A[2, k] * q[k]; E += A[6, k] ** 2 * q[k] ** 2 * A[5, k]
        best = max(best, E)
        d = xh - u
        F = K * d ** p if d > 0 else 0.0
        vh -= F / mh * dt; xh += vh * dt
        for k in range(len(q)):
            v[k] += (-w[k] * q[k] + A[2, k] * F / A[5, k]) * dt; q[k] += v[k] * dt
    return best


WD, RB, HT = 2.6, 0.16, 110.0
CN, HP, SN = 1.3, 2.2, 0.9
WOOD = np.array([236, 388, 541, 742, 1015, 1390, 1870, 2460])


def dagga(vel=1.0, seed=1, dur=1.25, r0=0.062, soft=False, probe=False):
    """Bass skin, heavy hooked stick. vel about 0.3 .. 1.2."""
    r = rng(seed)
    j = lambda s: 1 + s * r.standard_normal()
    a = bass_skin(abs(r0 * j(0.18)), det=j(0.003), th=0.5 * j(0.15))
    b = treb_skin(0.1, det=j(0.002))
    v = 8.0 * vel * j(0.03)
    K = (2.0e5 if soft else 1.6e6) * j(0.08)
    near, far, other, F = strike(int(dur * FS), a, b, 0.026, v, K, 1.9, 0.1, alpha_for('b', 2.15), 1.5e4, FS)
    near, far, other, F = map(down, (near, far, other, F))
    F = np.maximum(F, 0) / 900
    # the wooden barrel and the stick itself, rung by the same blow
    wood = bank(np.diff(F, prepend=0), WOOD * j(0.012), np.linspace(0.085, 0.022, 8), np.array([.9, 1, .8, .9, .7, .6, .45, .3]) * r.uniform(.7, 1.3, 8))
    # leather: the skin rubs under the stick while they touch
    e = np.convolve(F, np.exp(-np.arange(secs(0.02)) / secs(0.0045)), 'full')[:len(F)]
    rub = bp(r.standard_normal(len(F)), 700, 3800, 1) * e * 0.10
    x = near / 620 + far / 700 + other / 1500
    hit = hp(np.gradient(F), 300, 1)
    if probe: return dict(near=near, far=far, other=other, wood=wood, rub=rub, hit=hit, F=F)
    s = 0.35 if soft else 1.0
    y = x + wood * WD * s + rub * RB * s + hit * HT * s
    # a little of the iron in every dhol recording: the low skin drives the microphone, which makes harmonics
    y = 0.45 * y + 0.55 * drive(y / max(0.35, vel), 2.6, 0.45) * max(0.35, vel) * 0.8
    y = peq(y, 62, -3.5, 1.1)
    y = peq(y, 185, 6.0, 0.7)
    y = peq(y, 420, 5.0, 0.8)
    y = lp(shelf(y, 900, 11), 5200, 1)
    y = peq(y, 3400, -4, 0.9)
    y = hp(y, 36)
    return fade(0.9 * np.tanh(y * 0.68), 0, 0.12)


def tilli(vel=1.0, seed=1, dur=0.62, r0=0.098, rim=0.35, probe=False):
    """Treble skin, thin cane. The crack is the cane on the skin near the rim, the ring is the skin."""
    r = rng(1000 + seed)
    j = lambda s: 1 + s * r.standard_normal()
    a = treb_skin(min(0.14, abs(r0 * j(0.07))), det=j(0.0025), th=0.45 * j(0.2))
    b = bass_skin(0.05)
    v = 17.0 * vel * j(0.03)
    near, far, other, F = strike(int(dur * FS), a, b, 0.0038, v, 2.2e7 * j(0.1), 1.6, 0.02, alpha_for('t', 1.09), 1.2e4, FS)
    near, far, other, F = map(down, (near, far, other, F))
    F = np.maximum(F, 0) / 400
    # cane: bending modes of a thin bamboo stick, very short
    dF = np.diff(F, prepend=0)
    cane = bank(dF, np.array([910, 1720, 2540, 3900, 5600]) * j(0.02), [0.02, 0.016, 0.012, 0.008, 0.006], np.array([.7, 1, .9, .5, .4]) * r.uniform(.7, 1.3, 5))
    hoop = bank(dF, WOOD * 1.13 * j(0.01), np.linspace(0.05, 0.018, 8), rim * np.array([.5, .9, 1, 1, .8, .6, .5, .3]))
    e = np.convolve(F, np.exp(-np.arange(secs(0.02)) / secs(0.0022)), 'full')[:len(F)]
    snap = bp(r.standard_normal(len(F)), 1200, 6500, 1) * e * 0.05
    x = near / 1000 + far / 2400 + other / 1800
    if probe: return dict(near=near, far=far, other=other, cane=cane, hoop=hoop, snap=snap, F=F)
    y = x + cane * CN + hoop * HP + snap * SN
    y = 0.7 * y + 0.3 * drive(y, 2.2, 0.15)
    y = peq(y, 438, -4, 2.0)
    y = peq(y, 1250, 4, 0.8)
    y = shelf(y, 1900, 11)
    y = peq(y, 3600, -3.5, 1.0)
    y = lp(y, 7000, 1)
    y = hp(y, 90, 1)
    return fade(0.9 * np.tanh(y * 0.36), 0, 0.06)


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '/home/user/lab/sound')
    from look import *
    its = []
    for s, v in ((1, .55), (2, 1.0), (3, 1.0)):
        x = dagga(v, s); its.append((f'dagga v{v}', x)); print('dagga', v, 'peak %.3f' % np.abs(x).max(), partials(x, .12, .4), 'tilt', tilt(x))
    for s, v in ((1, .5), (2, 1.0), (3, 1.0)):
        x = tilli(v, s); its.append((f'tilli v{v}', x)); print('tilli', v, 'peak %.3f' % np.abs(x).max(), partials(x, .01, .2), 'tilt', tilt(x))
    sheet(its, '/home/user/lab/sound/pics/dhol.png')
