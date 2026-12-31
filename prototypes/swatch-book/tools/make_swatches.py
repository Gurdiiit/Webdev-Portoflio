"""Draws the six material swatches as images.

Each image is one quarter of a folded sample. The top and left edges are the
raw outer edges of the material. The right and bottom edges are folds, so the
page can mirror the image across them and get a seamless, book-matched spread.
Nothing in a texture may read wrongly when mirrored, so there is no lettering.

Run:  python3 make_swatches.py <out_dir>
Needs numpy, scipy and Pillow.
"""
import sys
import os
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw, ImageFilter

W, H = 720, 660                     # 12:11, the tile shape used by the page
LIGHT = np.array([-0.46, -0.58, 0.67])
LIGHT = LIGHT / np.linalg.norm(LIGHT)
rng = np.random.default_rng(1947)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def noise(sx, sy=None, seed=None, shape=(H, W)):
    """Smooth noise in -1..1 with feature size about (sx, sy) pixels."""
    sy = sx if sy is None else sy
    r = np.random.default_rng(seed) if seed is not None else rng
    n = r.standard_normal(shape).astype(np.float32)
    n = ndi.gaussian_filter(n, (sy, sx), mode="reflect")
    n -= n.mean()
    n /= (np.abs(n).max() + 1e-6)
    return n


def fbm(base, octaves=4, gain=0.5, seed=0, aniso=1.0):
    out = np.zeros((H, W), np.float32)
    amp, tot = 1.0, 0.0
    s = base
    for o in range(octaves):
        out += amp * noise(s * aniso, s, seed=seed + o)
        tot += amp
        amp *= gain
        s = max(s / 2.0, 0.6)
    return out / tot


def shade(height, strength=1.0, spec=0.0, spec_pow=24.0):
    """Diffuse and specular light for a height field. Returns (diffuse, specular)."""
    gy, gx = np.gradient(height.astype(np.float32))
    nx, ny, nz = -gx * strength, -gy * strength, np.ones_like(gx)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx, ny, nz = nx / ln, ny / ln, nz / ln
    diff = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]
    flat = LIGHT[2]
    diff = diff / flat                      # 1.0 on a flat surface
    hv = LIGHT + np.array([0, 0, 1.0])
    hv = hv / np.linalg.norm(hv)
    sp = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1) ** spec_pow
    return diff, sp * spec


def mix(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return a * (1 - t) + b * t


def rgb(hexstr):
    hexstr = hexstr.lstrip("#")
    return np.array([int(hexstr[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0 + 1e-9), 0, 1)
    return t * t * (3 - 2 * t)


def fold_crease(img, width=9.0, depth=0.16):
    """A soft dark line along the two fold edges, so the joins read as folds."""
    d = np.minimum(W - 1 - xx, H - 1 - yy)
    return img * (1 - depth * np.exp(-d / width))[..., None]


def save(name, rgb_img, alpha, out_dir):
    a = np.clip(alpha, 0, 1)
    arr = np.dstack([np.clip(rgb_img, 0, 255), a * 255]).astype(np.uint8)
    im = Image.fromarray(arr, "RGBA")
    im.save(os.path.join(out_dir, f"{name}.png"))
    return im


# ---------------------------------------------------------------- 01 khadi
def khadi():
    p = 8.0                                         # thread pitch in pixels
    wob = 1.6 * noise(40, seed=11)
    u = (xx + wob) / p
    v = (yy + 1.6 * noise(40, seed=12)) / p
    i = np.floor(u).astype(int)
    j = np.floor(v).astype(int)
    ncol, nrow = int(W / p) + 4, int(H / p) + 4

    # handspun yarn: every thread has its own thickness and slubs along it
    slub_w = np.clip(1 + 0.55 * noise(0.01, 26, seed=21, shape=(H, ncol)), 0.55, 1.7)
    slub_f = np.clip(1 + 0.55 * noise(26, 0.01, seed=22, shape=(nrow, W)), 0.55, 1.7)
    tw = slub_w[yy.astype(int), np.clip(i, 0, ncol - 1)]
    tf = slub_f[np.clip(j, 0, nrow - 1), xx.astype(int)]

    a = np.sin(np.pi * (u - i)) ** (1.0 / tw)
    b = np.sin(np.pi * (v - j)) ** (1.0 / tf)
    zw = a * (0.5 + 0.5 * np.cos(np.pi * v + np.pi * i)) * tw
    zf = b * (0.5 + 0.5 * np.cos(np.pi * u + np.pi * j + np.pi)) * tf
    warp_top = zw > zf
    height = np.maximum(zw, zf)

    # colour per thread
    tone_w = 1 + 0.10 * np.random.default_rng(31).standard_normal(ncol)
    tone_f = 1 + 0.10 * np.random.default_rng(32).standard_normal(nrow)
    tone = np.where(warp_top, tone_w[np.clip(i, 0, ncol - 1)], tone_f[np.clip(j, 0, nrow - 1)] * 1.06)

    green = rgb("#2f6140")
    red = rgb("#b5222c")
    haldi = rgb("#e0a21a")
    ecru = rgb("#efe5cf")

    col = np.ones((H, W, 3), np.float32) * green
    # woven border: a red band with a haldi pinstripe, parallel to both raw edges
    b0, b1 = 44, 92
    in_top = (yy > b0) & (yy < b1)
    in_left = (xx > b0) & (xx < b1)
    # warp threads carry the vertical band, weft threads carry the horizontal one
    band_v = in_left & warp_top
    band_h = in_top & ~warp_top
    cross = in_top & in_left
    col[(in_top | in_left)] = rgb("#7d1f23")
    col[band_v | band_h | cross] = red
    pin_top = (yy > b1 + 10) & (yy < b1 + 18) & ~warp_top
    pin_left = (xx > b1 + 10) & (xx < b1 + 18) & warp_top
    col[pin_top | pin_left] = haldi

    col = col * tone[..., None]
    # melange flecks of undyed cotton
    fleck = (noise(1.2, seed=41) > 0.62) & (noise(5, seed=42) > 0.1)
    col = mix(col, ecru, fleck.astype(np.float32) * 0.35)

    # running stitch in ecru thread along the middle of each band
    stitch = np.zeros((H, W), np.float32)
    im = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(im)
    mid = (b0 + b1) / 2
    L, G = 26, 15
    x = b1 + 24
    while x < W + L:
        d.rounded_rectangle([x, mid - 3.2, x + L, mid + 3.2], radius=3.2, fill=255)
        x += L + G
    y = b1 + 24
    while y < H + L:
        d.rounded_rectangle([mid - 3.2, y, mid + 3.2, y + L], radius=3.2, fill=255)
        y += L + G
    stitch = np.asarray(im.filter(ImageFilter.GaussianBlur(0.7)), np.float32) / 255
    twist = 0.82 + 0.18 * np.sin((xx + yy) * 1.15)
    col = mix(col, ecru * twist[..., None], stitch)
    height = height + stitch * 1.3

    wrinkle = fbm(120, 3, seed=51)
    diff, _ = shade(height * 3.2 + wrinkle * 26, 1.0)
    occl = 0.72 + 0.28 * np.clip(height, 0, 1.2) / 1.2          # darker between threads
    out = col * (0.30 + 0.70 * diff)[..., None] * occl[..., None]
    # stitch shadow
    sh = ndi.shift(stitch, (2.5, 2.0), order=1) * (1 - stitch)
    out *= (1 - 0.35 * sh)[..., None]
    out = fold_crease(out, 10, 0.20)

    # pinked edges with a little fray
    tooth, depth = 18.0, 9.0
    tri = lambda t: np.abs(((t / tooth) % 1.0) - 0.5) * 2 * depth
    edge = np.minimum(yy - tri(xx + 4), xx - tri(yy + 9))
    fray = 0.9 * noise(1.0, seed=61)
    alpha = smooth(-0.6, 0.9, edge - 1.5 + fray)
    return out, alpha


# ---------------------------------------------------------- 02 banana leaf
def leaf():
    und = fbm(170, 3, seed=101)                     # slow waves across the blade
    # veins run from the midrib (bottom fold) up to the margin, almost straight
    drift = 12 * noise(110, 240, seed=102) * smooth(H, 0, yy)
    xv = xx + drift
    # vein spacing varies across the blade
    spacing = 7.5 + 2.5 * noise(60, 400, seed=110)
    ph = np.cumsum(1.0 / spacing, axis=1) + 0.25 * noise(3, 220, seed=103)
    ph = ph + (drift / 9.0)
    ridge = np.abs(np.sin(np.pi * ph)) ** 0.8
    fine = 0.5 + 0.5 * np.sin(2 * np.pi * xv / 2.7 + 2.0 * noise(2, 180, seed=104))
    # every so often a vein is a deeper crease
    vid = np.floor(ph + 0.5).astype(int)
    creased = (np.random.default_rng(111).random(4000) > 0.88)[np.clip(vid, 0, 3999)]
    crease = creased * np.exp(-((ph - vid) / 0.16) ** 2)
    crease = ndi.gaussian_filter(crease.astype(np.float32), (14, 0.6))
    height = ridge * 0.55 + fine * 0.10 - crease * 1.1

    # panels between veins take slightly different greens
    ptone = (np.random.default_rng(112).random(4000) - 0.5)[np.clip(vid, 0, 3999)]
    ptone = ndi.gaussian_filter(ptone.astype(np.float32), (0, 1.2))

    # midrib: half of a rounded rib lying on the bottom fold
    rib_r = 26.0
    dy = (H - yy) / rib_r
    rib = np.sqrt(np.clip(1 - dy * dy, 0, 1))
    height = height * smooth(0.9, 1.6, dy) + rib * 7.0

    deep, mid_c, lit, yellow = rgb("#17481f"), rgb("#2a7029"), rgb("#4c9434"), rgb("#aebf52")
    t = smooth(-80, H, yy) * 0.62 + 0.38 * (und * 0.5 + 0.5)
    col = mix(np.ones((H, W, 3), np.float32) * deep, mid_c, t + ptone * 0.35)
    col = mix(col, lit, (ridge - 0.5) * 0.35 + ptone * 0.25 + 0.10)
    streak = smooth(0.45, 0.95, noise(5, 260, seed=105))
    col = mix(col, yellow, streak * 0.14)
    col *= (1 - 0.16 * crease)[..., None]
    rib_col = mix(np.ones((H, W, 3), np.float32) * rgb("#4f8433"), rgb("#9fbf62"), rib ** 4)
    col = mix(col, rib_col, smooth(1.08, 0.80, dy))
    # the blade dips where it meets the rib
    col *= (1 - 0.30 * np.exp(-((dy - 1.12) / 0.22) ** 2))[..., None]

    diff, sp = shade(height * 1.25 + und * 40, 1.0, spec=0.5, spec_pow=7)
    gloss = smooth(0.25, 1.0, noise(80, 170, seed=106) * 0.5 + 0.5 + und * 0.45)
    out = col * (0.36 + 0.64 * diff)[..., None]
    out += (255 * sp * (0.30 + 0.70 * gloss))[..., None] * np.array([0.90, 1.0, 0.84]) * 0.55
    out += (gloss * 26)[..., None] * np.array([0.8, 1.0, 0.72])

    # water drops
    drops = [(150, 190, 17), (432, 118, 11), (560, 300, 22), (250, 440, 10), (640, 520, 13), (96, 520, 8), (360, 280, 7), (505, 470, 6)]
    for cx, cy, r in drops:
        d2 = ((xx - cx) ** 2 + ((yy - cy) * 1.06) ** 2) / (r * r)
        inside = smooth(1.0, 0.86, d2)
        h = np.sqrt(np.clip(1 - d2, 0, 1))
        lightside = np.clip(((xx - cx) * 0.55 + (yy - cy) * 0.7) / r, -1, 1)
        out = out * (1 - inside * 0.25 * (1 - h))[..., None]
        out += (inside * np.clip(lightside, 0, 1) * 70 * (1 - h * 0.5))[..., None] * np.array([0.85, 1.0, 0.75])
        hl = np.exp(-(((xx - cx + r * 0.36) ** 2 + (yy - cy + r * 0.42) ** 2) / (r * r * 0.035)))
        out += (hl * 235)[..., None]
        shd = np.exp(-(((xx - cx - r * 0.5) ** 2 + (yy - cy - r * 0.62) ** 2) / (r * r * 0.9))) * (1 - inside)
        out *= (1 - 0.30 * shd)[..., None]

    out = fold_crease(out, 6, 0.10)

    # leaf margin along the top, with two splits that follow the veins
    margin = 7 + 5 * noise(60, seed=107)[0][None, :].repeat(H, 0) + 2.2 * noise(9, seed=108)[0][None, :].repeat(H, 0)
    edge_top = yy - margin
    alpha = smooth(-0.7, 0.9, edge_top)
    for sx_, depth_, wid in [(232, 150, 13), (498, 96, 9)]:
        cx = sx_ - drift
        half = wid * np.clip(1 - yy / depth_, 0, 1) ** 0.8
        gap = np.abs(xx - cx) - half
        cut = smooth(0.8, -0.8, gap) * (yy < depth_)
        alpha *= (1 - cut)
        rim = np.exp(-np.clip(gap, 0, None) / 3.5) * (yy < depth_ + 12) * (gap > -1)
        out = mix(out, np.ones((H, W, 3), np.float32) * rgb("#a8a04a"), rim * 0.55)
    out = mix(out, np.ones((H, W, 3), np.float32) * rgb("#b3a651"), np.exp(-np.clip(edge_top, 0, None) / 3.0) * 0.6)
    alpha *= smooth(-0.6, 0.8, xx - 1.5 - 0.8 * noise(6, seed=109))
    return out, alpha


# ---------------------------------------------------------------- 03 glass
def glass():
    R = 26.0                                        # outer corner radius
    cx, cy = R, R
    corner = (xx < R) & (yy < R)
    d_corner = R - np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    d_edge = np.where(corner, d_corner, np.minimum(xx, yy))    # distance in from the raw edges

    diag = (xx * 0.62 + yy * 0.78)
    t = smooth(0, 900, diag)
    deep, mid_c = rgb("#0b3133"), rgb("#17605c")
    col = mix(np.ones((H, W, 3), np.float32) * mid_c, deep, t * 0.85 + 0.1 * fbm(200, 2, seed=201))

    # the thickness of the pane shows as a lighter, greener band at its edge
    bevel = 13.0
    band = smooth(bevel, bevel - 2.5, d_edge)
    col = mix(col, np.ones((H, W, 3), np.float32) * rgb("#3f9d8f"), band * 0.62)
    inner = np.exp(-((d_edge - bevel) ** 2) / 2.2)
    col = mix(col, np.ones((H, W, 3), np.float32) * rgb("#062022"), inner * 0.55)
    hi = np.exp(-((d_edge - 1.6) ** 2) / 1.3)
    col += (hi * 150)[..., None] * np.array([0.9, 1.0, 0.97])
    lo = np.exp(-((d_edge - bevel + 3.2) ** 2) / 3.0)
    col += (lo * 38)[..., None]

    # an etched line set in from the edge, as on a display pane
    etch_d = 44.0
    etch = np.exp(-((d_edge - etch_d) ** 2) / 0.9)
    col += (etch * 34)[..., None] * np.array([0.8, 1.0, 0.95])

    # reflections: two soft bars of light across the pane
    s = (xx * 0.80 - yy * 0.60)
    bar1 = np.exp(-((s - 150) / 62) ** 2)
    bar2 = np.exp(-((s - 300) / 20) ** 2)
    refl = (bar1 * 0.22 + bar2 * 0.14) * smooth(640, 120, diag)
    refl *= 0.85 + 0.15 * noise(160, seed=202)
    col += (refl * 255)[..., None] * np.array([0.86, 1.0, 0.96])
    col += (noise(0.7, seed=203) * 2.2)[..., None]

    # panes butt against each other on the fold edges
    seam = np.minimum(W - 1 - xx, H - 1 - yy)
    col *= (1 - 0.5 * np.exp(-seam / 1.4))[..., None]
    col += (np.exp(-((seam - 3.0) ** 2) / 1.6) * 26)[..., None]

    alpha = smooth(-0.7, 0.8, d_edge) * (0.90 - 0.05 * refl)
    return col, alpha


# ---------------------------------------------------------------- 04 steel
def steel():
    brush = noise(90, 0.55, seed=301) * 0.6 + noise(260, 0.35, seed=302) * 0.4
    scratch = noise(30, 0.4, seed=303)
    scratch = np.sign(scratch) * np.abs(scratch) ** 3
    # the grain reflects light in broad bands; both ends flatten out for the mirror
    ty = yy / H
    lum = 0.62 + 0.22 * np.exp(-((ty - 0.34) / 0.16) ** 2) - 0.14 * np.exp(-((ty - 0.70) / 0.2) ** 2) \
        + 0.10 * np.exp(-((ty - 1.0) / 0.12) ** 2)
    lum += 0.05 * noise(220, 60, seed=304)
    lum += brush * 0.085 + scratch * 0.10
    tint = np.array([196, 203, 210], np.float32)
    col = lum[..., None] * tint * 1.18

    # knurled grip band along the left raw edge
    k0, k1 = 44, 92
    kmask = smooth(k0 - 1, k0 + 1, xx) * smooth(k1 + 1, k1 - 1, xx)
    kp = 9.0
    d1 = np.abs(((xx + yy) / kp) % 1.0 - 0.5) * 2
    d2 = np.abs(((xx - yy) / kp) % 1.0 - 0.5) * 2
    kh = np.minimum(d1, d2)                         # pyramids
    kd, ksp = shade(kh * 5.5, 1.0, spec=0.5, spec_pow=14)
    kcol = (0.50 + 0.42 * kd)[..., None] * tint + (ksp * 190)[..., None]
    col = mix(col, kcol, kmask)
    groove = np.exp(-((xx - k0) ** 2) / 2.2) + np.exp(-((xx - k1) ** 2) / 2.2)
    col *= (1 - 0.55 * np.clip(groove, 0, 1))[..., None]
    col += (np.exp(-((xx - k1 - 2.4) ** 2) / 1.5) * 46)[..., None]

    # enamel stripe in construction red along the top raw edge
    s0, s1 = 52, 74
    smask = smooth(s0 - 1, s0 + 1, yy) * smooth(s1 + 1, s1 - 1, yy) * smooth(k1 + 16, k1 + 18, xx)
    sy_ = (yy - s0) / (s1 - s0)
    red = np.ones((H, W, 3), np.float32) * rgb("#c4202a")
    red *= (0.86 + 0.22 * np.sin(np.pi * np.clip(sy_, 0, 1)))[..., None]
    red += (np.exp(-((sy_ - 0.24) / 0.09) ** 2) * 70)[..., None]
    red += (noise(40, 0.6, seed=305) * 5)[..., None]
    col = mix(col, red, smask)
    lip = np.exp(-((yy - s1 - 1.6) ** 2) / 1.6) * smooth(k1 + 16, k1 + 18, xx)
    col *= (1 - 0.4 * lip)[..., None]
    lip2 = np.exp(-((yy - s0 + 1.2) ** 2) / 1.2) * smooth(k1 + 16, k1 + 18, xx)
    col += (lip2 * 40)[..., None]

    # a countersunk hex screw in the outer corner
    sx_, sy2, sr = 150, 126, 17
    rr = np.sqrt((xx - sx_) ** 2 + (yy - sy2) ** 2)
    sink = smooth(sr + 5, sr, rr)
    col *= (1 - 0.42 * sink * smooth(sr - 2, sr + 4, rr))[..., None]
    head = smooth(sr, sr - 1.4, rr)
    ang = np.arctan2(yy - sy2, xx - sx_)
    hlum = 0.66 + 0.22 * np.cos(ang * 1.0 + 2.3) + 0.06 * np.cos(ang * 9)
    col = mix(col, hlum[..., None] * tint * 1.1, head)
    hexr = np.cos(np.pi / 6) / np.cos(((ang + np.pi / 6) % (np.pi / 3)) - np.pi / 6) * 8.2
    socket = smooth(hexr + 0.8, hexr - 0.8, rr)
    col *= (1 - 0.72 * socket)[..., None]
    col += (np.exp(-((rr - sr + 1.2) ** 2) / 1.2) * np.clip(-np.cos(ang - 0.9), 0, 1) * 70)[..., None]

    col = fold_crease(col, 2.0, 0.35)
    col += (np.exp(-((np.minimum(W - 1 - xx, H - 1 - yy) - 3.4) ** 2) / 1.8) * 30)[..., None]

    # chamfered outer corner and a lit edge
    ch = 34.0
    d_edge = np.minimum(np.minimum(xx, yy), (xx + yy - ch) / np.sqrt(2))
    col += (np.exp(-((d_edge - 1.5) ** 2) / 1.4) * 95)[..., None]
    col *= (1 - 0.30 * np.exp(-((d_edge - 4.5) ** 2) / 3.0))[..., None]
    alpha = smooth(-0.6, 0.7, d_edge)
    return col, alpha


# -------------------------------------------------------- 05 wood and resin
def wood():
    # walnut, grain running across: growth lines, fibres and pores, all nearly flat
    warp = 70 * fbm(220, 3, seed=401, aniso=3.5) + 10 * noise(60, 12, seed=402)
    c = yy * 0.55 + warp + 50 * np.sin(xx / 300.0 + 0.6) * smooth(0, H, yy)
    period = 15.0 + 7.0 * noise(200, 60, seed=409)
    ring = (c / period) % 1.0
    line = np.exp(-((ring - 0.5) / 0.16) ** 2)        # the dark late-wood line of each ring
    fibre = noise(60, 0.6, seed=403) * 0.55 + noise(18, 0.45, seed=404) * 0.45
    pores = (noise(9, 0.55, seed=405) > 0.58).astype(np.float32) * (noise(40, 8, seed=406) * 0.5 + 0.5)
    figure = noise(26, 90, seed=407)                  # soft cross-grain shimmer

    dark, mid_c, light = rgb("#2b180d"), rgb("#633a20"), rgb("#9a6638")
    t = 0.56 - 0.34 * line + 0.22 * fibre + 0.16 * noise(150, 40, seed=408) + 0.07 * figure
    col = mix(np.ones((H, W, 3), np.float32) * dark, mid_c, smooth(0.05, 0.55, t))
    col = mix(col, light, smooth(0.52, 1.0, t))
    col *= (1 - 0.30 * pores)[..., None]
    wd, wsp = shade(fibre * 0.9 - pores * 0.9, 1.0, spec=0.16, spec_pow=10)
    col = col * (0.55 + 0.45 * wd)[..., None]
    sheen = np.exp(-((yy / H - 0.40 + 0.05 * noise(140, seed=410)) / 0.26) ** 2) * (0.6 + 0.4 * figure)
    col += (sheen * 17 + wsp * 120)[..., None] * np.array([1.0, 0.86, 0.66])

    # the live edge of the slab meets a river of blue resin along the left raw edge
    e1 = noise(1, 70, seed=411)[:, 0]
    e2 = noise(1, 17, seed=412)[:, 0]
    e3 = noise(1, 4, seed=413)[:, 0]
    edge_x = 150 + 44 * e1 + 15 * e2 + 4 * e3
    # ease the edge to a level line at the bottom fold so the mirror joins cleanly
    ease = smooth(H, H - 90, np.arange(H, dtype=np.float32))
    edge_x = edge_x[-1] + (edge_x - edge_x[-1]) * ease
    ex = edge_x[:, None].repeat(W, 1)
    dist = xx - ex                                   # > 0 is wood
    wood_mask = smooth(-1.0, 1.0, dist)

    # resin: deep blue with pearl swirls
    wx = xx + 70 * fbm(90, 3, seed=421)
    wy = yy + 70 * fbm(90, 3, seed=422)
    sw = np.sin(wx / 23.0 + 3.0 * fbm(60, 3, seed=423) + wy / 61.0) * 0.5 + 0.5
    sw2 = fbm(26, 4, seed=424) * 0.5 + 0.5
    pearl = smooth(0.62, 0.98, sw * 0.7 + sw2 * 0.5)
    depth = smooth(0, 150, -dist)                    # deeper away from the wood
    r_deep, r_mid, r_lit = rgb("#06285c"), rgb("#0e5fa8"), rgb("#39b4dc")
    rcol = mix(np.ones((H, W, 3), np.float32) * r_mid, r_deep, depth * 0.85)
    rcol = mix(rcol, r_lit, smooth(0.3, 0.9, sw2) * 0.5)
    rcol = mix(rcol, np.ones((H, W, 3), np.float32) * rgb("#e6f6fb"), pearl * 0.62)
    # the wood shows through the shallow resin near the edge, and casts a shadow into it
    rcol = mix(rcol, np.ones((H, W, 3), np.float32) * rgb("#0a2f52"), np.exp(dist / 16.0) * 0.55)
    # gloss
    gl = fbm(110, 2, seed=425)
    gd, gsp = shade(gl * 22, 1.0, spec=0.9, spec_pow=38)
    rcol = rcol * (0.80 + 0.20 * gd)[..., None] + (gsp * 215)[..., None]
    streak = np.exp(-(((xx * 0.8 - yy * 0.6) - 40) / 26) ** 2) * 0.16
    rcol += (streak * 255)[..., None]

    # bark line on the live edge
    bark = np.exp(-((dist - 3.0) ** 2) / 14.0)
    col = mix(col, np.ones((H, W, 3), np.float32) * rgb("#1c0f08"), bark * 0.8)
    col += (np.exp(-((dist - 8.5) ** 2) / 5.0) * 26)[..., None] * np.array([1.0, 0.8, 0.6])

    out = mix(rcol, col, wood_mask)
    out = fold_crease(out, 2.2, 0.30)

    # sawn outer edges with a small eased corner
    d_edge = np.minimum(xx, yy)
    out += (np.exp(-((d_edge - 1.4) ** 2) / 1.5) * 60)[..., None]
    out *= (1 - 0.22 * np.exp(-((d_edge - 4.2) ** 2) / 3.2))[..., None]
    R = 12.0
    corner = (xx < R) & (yy < R)
    dc = R - np.sqrt((xx - R) ** 2 + (yy - R) ** 2)
    alpha = smooth(-0.6, 0.7, np.where(corner, dc, d_edge))
    return out, alpha


# ------------------------------------------------------ 06 block-print paper
def paper():
    base = rgb("#efe3c8")
    mott = fbm(60, 4, seed=501)
    col = np.ones((H, W, 3), np.float32) * base * (1 + 0.035 * mott)[..., None]
    # handmade paper fibres
    im = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(im)
    r = np.random.default_rng(502)
    for _ in range(900):
        x0, y0 = r.uniform(0, W), r.uniform(0, H)
        ang, ln = r.uniform(0, np.pi), r.uniform(8, 34)
        bend = r.uniform(-0.6, 0.6)
        pts = [(x0 + np.cos(ang + bend * k / 5) * ln * k / 5, y0 + np.sin(ang + bend * k / 5) * ln * k / 5) for k in range(6)]
        d.line(pts, fill=int(r.uniform(60, 200)), width=1)
    fib = np.asarray(im.filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
    sign = np.where(noise(30, seed=503) > 0, 1.0, -1.0)
    col *= (1 + 0.07 * fib * sign)[..., None]
    grain = noise(1.1, seed=504)

    terracotta, teal, gold = rgb("#b24a2c"), rgb("#1c6d68"), rgb("#c2922b")

    def layer():
        return Image.new("L", (W * 2, H * 2), 0)       # drawn at 2x, then reduced

    L_t, L_g, L_k = layer(), layer(), layer()
    dt, dg, dk = ImageDraw.Draw(L_t), ImageDraw.Draw(L_g), ImageDraw.Draw(L_k)

    def rosette(cx, cy, s, jit):
        cx, cy = cx * 2 + jit[0], cy * 2 + jit[1]
        s2 = s * 2
        for k in range(8):                              # eight petals
            a = k * np.pi / 4 + jit[2]
            px, py = cx + np.cos(a) * s2 * 0.60, cy + np.sin(a) * s2 * 0.60
            rx, ry = s2 * 0.30, s2 * 0.17
            pet = Image.new("L", (int(rx * 2 + 4), int(ry * 2 + 4)), 0)
            ImageDraw.Draw(pet).ellipse([2, 2, rx * 2, ry * 2], fill=255)
            pet = pet.rotate(-np.degrees(a), expand=True, resample=Image.BICUBIC)
            L_t.paste(255, (int(px - pet.width / 2), int(py - pet.height / 2)), pet)
        dk.ellipse([cx - s2 * 0.20, cy - s2 * 0.20, cx + s2 * 0.20, cy + s2 * 0.20], fill=255)
        for k in range(4):                              # four leaves between the petals
            a = k * np.pi / 2 + np.pi / 4 + jit[2]
            px, py = cx + np.cos(a) * s2 * 1.12, cy + np.sin(a) * s2 * 1.12
            rx, ry = s2 * 0.24, s2 * 0.10
            lf = Image.new("L", (int(rx * 2 + 4), int(ry * 2 + 4)), 0)
            ImageDraw.Draw(lf).ellipse([2, 2, rx * 2, ry * 2], fill=255)
            lf = lf.rotate(-np.degrees(a), expand=True, resample=Image.BICUBIC)
            L_g.paste(255, (int(px - lf.width / 2 + 3), int(py - lf.height / 2 + 2)), lf)

    def dot4(cx, cy, s):
        for ddx, ddy in [(0, -1), (1, 0), (0, 1), (-1, 0)]:
            x0, y0 = (cx + ddx * s) * 2, (cy + ddy * s) * 2
            dk.ellipse([x0 - 5, y0 - 5, x0 + 5, y0 + 5], fill=255)

    # the field: rosettes on a half-drop grid, set so the folds cut between or through centres
    gx, gy = 144.0, 132.0
    jr = np.random.default_rng(505)
    for row in range(0, 6):
        for colm in range(0, 6):
            cx = W - colm * gx - (gx / 2 if row % 2 else 0)
            cy = H - row * gy
            if cx < 150 or cy < 150:
                continue
            jit = (jr.uniform(-3, 3), jr.uniform(-3, 3), jr.uniform(-0.05, 0.05))
            if cx > W - 2 or cy > H - 2:
                jit = (0, 0, 0)                         # a motif on a fold must stay symmetric
            rosette(cx, cy, 30, jit)
            dot4(cx - gx / 2, cy, 8)

    # the border along the two raw edges: a teal rule and a row of terracotta arches
    def border(draw_t, draw_g, vertical):
        o_rule, o_arch = 100, 62
        if vertical:
            draw_g.rectangle([o_rule * 2, o_arch * 2, o_rule * 2 + 7, H * 2], fill=255)
            y = o_arch + 22
            while y < H + 30:
                draw_t.pieslice([(o_arch - 2) * 2, (y - 15) * 2, (o_arch + 30) * 2, (y + 15) * 2], 90, 270, fill=255)
                y += 36
        else:
            draw_g.rectangle([o_arch * 2, o_rule * 2, W * 2, o_rule * 2 + 7], fill=255)
            x = o_arch + 22
            while x < W + 30:
                draw_t.pieslice([(x - 15) * 2, (o_arch - 2) * 2, (x + 15) * 2, (o_arch + 30) * 2], 180, 360, fill=255)
                x += 36
    border(dt, dg, True)
    border(dt, dg, False)
    dt.rectangle([0, 0, 110 * 2, 110 * 2], fill=0)       # clear the corner, then set a corner block
    dg.rectangle([0, 0, 110 * 2, 110 * 2], fill=0)
    dt.ellipse([62 * 2, 62 * 2, 96 * 2, 96 * 2], fill=255)
    dk.ellipse([73 * 2, 73 * 2, 85 * 2, 85 * 2], fill=255)

    def ink(layer_img, colour, seed, strength=0.92):
        m = np.asarray(layer_img.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.5)), np.float32) / 255
        dens = 0.78 + 0.22 * noise(14, seed=seed) - 0.30 * smooth(0.45, 0.9, noise(1.6, seed=seed + 1))
        # a hand block prints heavier at its rim
        rim = np.clip(m - ndi.gaussian_filter(m, 2.2), 0, 1) * 1.4
        a = np.clip(m * dens * strength + rim * 0.25, 0, 1)
        return a, colour

    a, c = ink(L_g, teal, 511)
    col = col * (1 - a[..., None]) + (col * 0.12 + c * 0.88) * a[..., None]
    a, c = ink(L_t, terracotta, 513)
    col = col * (1 - a[..., None]) + (col * 0.10 + c * 0.90) * a[..., None]
    a, c = ink(L_k, gold, 515, 0.95)
    col = col * (1 - a[..., None]) + (col * 0.10 + c * 0.90) * a[..., None]

    pd, _ = shade(mott * 5 + grain * 0.9 + fib * 0.8, 1.0)
    out = col * (0.55 + 0.45 * pd)[..., None]
    out = fold_crease(out, 5, 0.13)
    out += (np.exp(-((np.minimum(W - 1 - xx, H - 1 - yy) - 5.0) ** 2) / 6.0) * 9)[..., None]

    # deckle edges
    rough = 5.0 * noise(7, seed=521) + 2.6 * noise(2.2, seed=522) + 1.2 * noise(0.8, seed=523)
    d_edge = np.minimum(xx, yy) - 6 + rough
    alpha = smooth(-1.2, 1.6, d_edge)
    feather = np.exp(-np.clip(d_edge, 0, None) / 5.0)
    out = mix(out, np.ones((H, W, 3), np.float32) * rgb("#f8f0dc"), feather * 0.55)
    return out, alpha


MAKERS = [("01-khadi", khadi), ("02-leaf", leaf), ("03-glass", glass),
          ("04-steel", steel), ("05-wood", wood), ("06-paper", paper)]

if __name__ == "__main__":
    out_dir = sys.argv[1] if len(sys.argv) > 1 else "."
    only = sys.argv[2:] or None
    os.makedirs(out_dir, exist_ok=True)
    for name, fn in MAKERS:
        if only and not any(o in name for o in only):
            continue
        img, alpha = fn()
        save(name, img, alpha, out_dir)
        print("made", name)
