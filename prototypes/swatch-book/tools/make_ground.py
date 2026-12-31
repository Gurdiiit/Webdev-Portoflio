"""Draws the tileable cloth ground: a grey weave that the page multiplies over
the ground colour, so one small file serves both the day and night grounds.

Run:  python3 make_ground.py <out_file.webp>
"""
import sys
import numpy as np
from scipy import ndimage as ndi
from PIL import Image

N, P = 512, 4.0            # tile size and thread pitch; shown at half size on the page


def tn(sx, sy, seed):
    n = np.random.default_rng(seed).standard_normal((N, N)).astype(np.float32)
    n = ndi.gaussian_filter(n, (sy, sx), mode="wrap")
    n -= n.mean()
    return n / np.abs(n).max()


def make():
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    u, v = xx / P, yy / P
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    nc = int(N / P)
    slw = np.clip(1 + 0.45 * tn(0.01, 40, 1)[:, :nc], 0.6, 1.6)
    slf = np.clip(1 + 0.45 * tn(40, 0.01, 2)[:nc, :], 0.6, 1.6)
    tw, tf = slw[yy.astype(int), i % nc], slf[j % nc, xx.astype(int)]
    a = np.sin(np.pi * (u - i)) ** (1 / tw)
    b = np.sin(np.pi * (v - j)) ** (1 / tf)
    zw = a * (0.5 + 0.5 * np.cos(np.pi * v + np.pi * i)) * tw
    zf = b * (0.5 + 0.5 * np.cos(np.pi * u + np.pi * j + np.pi)) * tf
    h = np.maximum(zw, zf)
    tone_w = 1 + 0.016 * np.random.default_rng(3).standard_normal(nc)
    tone_f = 1 + 0.016 * np.random.default_rng(4).standard_normal(nc)
    tone = np.where(zw > zf, tone_w[i % nc], tone_f[j % nc])
    hp = np.pad(h, 2, mode="wrap")
    gy, gx = np.gradient(hp)
    gy, gx = gy[2:-2, 2:-2], gx[2:-2, 2:-2]
    light = 1 + (gx * 0.46 + gy * 0.58) * 0.16
    g = 0.965 * tone * (0.955 + 0.045 * np.clip(h, 0, 1.2) / 1.2) * light
    g *= 1 + 0.012 * tn(70, 70, 5)
    # neps: the husk flecks that mark unbleached cotton
    nep = (tn(1.0, 1.0, 6) > 0.84) & (tn(5, 5, 8) > 0.30)
    nepm = ndi.gaussian_filter(nep.astype(np.float32), 0.7, mode="wrap")
    g *= 1 - 0.38 * np.clip(nepm * 1.8, 0, 1)
    return np.clip(g, 0, 1)


if __name__ == "__main__":
    out = sys.argv[1]
    Image.fromarray((make() * 255).astype(np.uint8), "L").save(out, "WEBP", quality=62, method=6)
