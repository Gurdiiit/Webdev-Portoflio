"""The sky's pictures, worked out once: fair-weather clouds marched through a layer of air, and the Milky Way.
   python clouds.py [width] out_dir      needs numpy, numba, pillow
clouds.webp: red = how much the cloud hides, green = how much sun reaches it, blue = how high in the cloud (light from the sky)
Across: once round the horizon, starting in the east (+x) towards the south (+z). Up: elevation / 40 degrees, to the power 1/1.35."""
import sys, numpy as np
from numba import njit, prange
W = int(sys.argv[1]); OUT = sys.argv[2]; H = W * 3 // 20; HIGH = 40.0      # degrees above the horizon, where the picture ends
@njit(cache=False)
def h3(i, j, k):
    n = (i * 374761393 + j * 668265263 + k * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff) / 16777215.0
@njit(cache=False)
def n3(x, y, z):
    i = int(np.floor(x)); j = int(np.floor(y)); k = int(np.floor(z))
    a = x - i; b = y - j; c = z - k
    a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); c = c * c * c * (c * (c * 6 - 15) + 10)
    s = 0.0
    for p in range(2):
        for q in range(2):
            for r in range(2):
                s += h3(i + p, j + q, k + r) * (a if p else 1 - a) * (b if q else 1 - b) * (c if r else 1 - c)
    return s
BASE, TOP = 1.0, 2.5          # kilometres
OX, OZ = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (101.6, 23.9)   # which piece of the sky
@njit(cache=False)
def dens(x, y, z, fine):
    u = (y - BASE) / (TOP - BASE)
    if u < 0 or u > 1: return 0.0
    c = .58 * n3(x * .42 + OX, 1.5, z * .42 + OZ) + .42 * n3(x * 1.15 + 9, 7.5, z * 1.15)
    far = np.sqrt(x * x + z * z)
    c += -.12 + .15 * min(1.0, far / 15)
    cov = (c - .565) / .32                          # where a cloud stands, and how tall it may grow
    if cov <= 0: return 0.0
    if cov > 1: cov = 1.0
    grow = .18 + .95 * cov ** .8
    if grow > 1: grow = 1.0
    if u > grow: return 0.0
    v = u / grow
    shape = min(1.0, v / .06) * (1 - v * v)
    d = cov * .55 + shape * .75 - .62
    if d < -.55: return 0.0
    f, a, s = 2.1, .5, 0.0
    for o in range(5 if fine else 3):               # puffs: folded noise makes round heads
        s += a * abs(2 * n3(x * f + o * 7, y * f * 1.1, z * f) - 1); f *= 2.1; a *= .52
    d += (.42 - s) * (.95 if v > .07 else .5)
    return min(1.0, max(0.0, d * 3.4)) * (1 if shape > 0 else 0)
SUN = np.array([.72, .50, -.48]); SUN /= np.linalg.norm(SUN)
@njit(parallel=True, cache=False)
def clouds(W, H, sx, sy, sz):
    out = np.zeros((H, W, 3))
    for row in prange(H):
        e = ((row + .5) / H) ** 1.35 * np.radians(40.0)
        for col in range(W):
            az = (col + .5) / W * 2 * np.pi
            rx = np.cos(e) * np.cos(az); ry = np.sin(e); rz = np.cos(e) * np.sin(az)
            if ry < .012: continue
            R = 6371.0                              # the earth is round: the layer comes down at the horizon
            b = R * ry
            t0 = -b + np.sqrt(b * b + 2 * R * BASE + BASE * BASE); t1 = -b + np.sqrt(b * b + 2 * R * TOP + TOP * TOP)
            if t0 > 75: continue
            n = int(min(150, 46 + 60 * (t1 - t0) / 6)); dt = (t1 - t0) / n
            T = 1.0; L = 0.0; A = 0.0; D = 0.0
            g = h3(col, row, 5)
            cosv = rx * sx + ry * sy + rz * sz
            ph = .55 + .45 * max(0., cosv) ** 2 + .9 * max(0., cosv) ** 10
            for k in range(n):
                t = t0 + (k + g) * dt
                x, z = rx * t, rz * t
                y = np.sqrt((R + ry * t) ** 2 + (t * t) * (1 - ry * ry)) - R
                d = dens(x, y, z, True)
                if d <= 0: continue
                o = 0.0; s = .045
                for m in range(6):                  # towards the sun
                    o += dens(x + sx * s, y + sy * s, z + sz * s, m < 2) * s * .9; s *= 1.75
                lit = .55 * np.exp(-6 * o) + .45 * np.exp(-1.1 * o)
                powder = 1 - .5 * np.exp(-d * 5)
                u = (y - BASE) / (TOP - BASE)
                a = 1 - np.exp(-d * dt * 13)
                L += T * a * lit * powder * ph; A += T * a * (.25 + .75 * u ** .6); D += T * a * t
                T *= 1 - a
                if T < .01: break
            al = 1 - T
            if al > 1e-4:
                far = np.exp(-(D / al) / 34)        # the farthest sink into the haze
                out[row, col, 0] = al * far * min(1., (ry - .012) / .02); out[row, col, 1] = L / al; out[row, col, 2] = A / al
    return out
@njit(parallel=True, cache=False)
def milky(W, H):
    out = np.zeros((H, W))
    for row in prange(H):
        for col in range(W):
            lo = (col + .5) / W * 2 * np.pi; la = ((row + .5) / H - .5) * .9        # along the band and across it, radians
            x, y, z = np.cos(la) * np.cos(lo), np.sin(la), np.cos(la) * np.sin(lo)
            def_ = 0.0; f, a = 2.2, .5
            for o in range(7): def_ += a * n3(x * f + 3, y * f * 1.6 + 8, z * f + o * 5); f *= 2.1; a *= .55
            dust = 0.0; f, a = 3.1, .5
            for o in range(7): dust += a * abs(2 * n3(x * f + 20, y * f * 2.4 + 4, z * f + o * 9) - 1); f *= 2.05; a *= .58
            wid = .11 * (1 + .7 * n3(x * 1.7, 4.2, z * 1.7))
            band = np.exp(-(la / wid) ** 2) * .75 + np.exp(-abs(la) / (wid * 1.9)) * .3
            lane = np.exp(-((la - .02 * np.sin(lo * 3)) / .045) ** 2)
            v = band * (.25 + 1.5 * max(0., def_ - .28)) * (1 - min(.85, lane * 1.5 * max(0., .62 - dust) * 2.2))
            s = h3(col, row, 77)
            if s > .9965: v += (s - .9965) / .0035 * .8 * band
            out[row, col] = v * max(0., 1 - (abs(la) / .44) ** 6)
    return out
from PIL import Image
c = clouds(W, H, *SUN)[::-1]
k = np.percentile(c[..., 1][c[..., 0] > .3], 99.5); c[..., 1] = np.clip(c[..., 1] / k, 0, 1); c[..., 2] = np.clip(c[..., 2], 0, 1)
# colours run on under the edge, so that no dark line shows round a cloud
from scipy.ndimage import gaussian_filter
w = c[..., 0] + 1e-5
for i in (1, 2):
    b = c[..., i] * w; s1, s2 = gaussian_filter(b, (3, 3), mode=('nearest', 'wrap')), gaussian_filter(w, (3, 3), mode=('nearest', 'wrap'))
    f = s1 / s2; m = np.clip(c[..., 0] / .15, 0, 1); c[..., i] = c[..., i] * m + f * (1 - m)
Image.fromarray((np.clip(c, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT + '/clouds.webp', quality=86, method=6)
m = milky(2048, 256)[::-1]
Image.fromarray((np.clip(m / np.percentile(m, 99.7), 0, 1) ** .7 * 255).astype(np.uint8)).save(OUT + '/milky.webp', quality=82, method=6)
s = np.array([.10, .36, .80]); o = c[..., :1]; im = s * (1 - o) + o * (np.array([.40, .55, .78]) * (.45 + .55 * c[..., 2:]) + np.array([.95, .85, .70]) * c[..., 1:2])
Image.fromarray((np.clip(im, 0, 1) ** (1 / 1.6) * 255).astype(np.uint8)).save(OUT + '/look.png')
