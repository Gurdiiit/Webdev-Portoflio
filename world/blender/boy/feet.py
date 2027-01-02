"""High-top boots, sculpted as distance fields and meshed: cream sole, brown leather upper, tongue, facings, white laces. Modelled for the left foot in the rest pose, sole on z = -SOLE."""
import numpy as np
from common import *
from head import tube, orient, merge, grid_faces, Noise3
from garments import curve, inside, dist_poly
SOLE = .032

def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def capsule(P, a, b, ra, rb, s=(1, 1, 1)):
    """round cone, optionally squashed"""
    s = np.array(s, float); p = P / s; a = np.array(a) / s; b = np.array(b) / s; ab = b - a; t = np.clip((p - a) @ ab / (ab @ ab), 0, 1); return (np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)) * s.min()

def mesh_sdf(f, lo, hi, h):
    from skimage.measure import marching_cubes
    lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * h for i in range(3)], indexing='ij'), -1); v = f(g.reshape(-1, 3)).reshape(n)
    V, F, _, _ = marching_cubes(v, 0, spacing=(h, h, h)); V = V + lo; F = F[:, ::-1]; V = smooth(V, F, 3, .5)
    vol = np.einsum('ij,ij->i', V[F[:, 0]], np.cross(V[F[:, 1]], V[F[:, 2]])).sum(); return V, (F if vol > 0 else F[:, ::-1])

def boot(ankle, h=.0026):
    """ankle: rest position of the left ankle. local frame: x forward from the ankle, y outwards (left), z from the ground of the bare foot"""
    ax, ay, az = ankle
    # outline of the sole seen from above, a little larger than life
    heel, toe = -.082, .212
    L = [(heel, .0), (heel + .006, .024), (-.045, .037), (.0, .036), (.05, .041), (.10, .053), (.145, .055), (.180, .044), (.203, .021), (toe, -.004), (.204, -.029), (.180, -.045), (.14, -.050), (.10, -.046), (.05, -.037), (.0, -.033), (-.045, -.034), (heel + .006, -.022), (heel, 0)]
    out = curve(L, .004); poly = out[:-1]
    def d2(P):
        d = dist_poly(out, P[:, :2]); return np.where(inside(poly, P[:, :2]), -d, d)
    def spring(x): return .010 * smoothstep(.10, .215, x) ** 1.3 + .003 * smoothstep(-.05, -.085, x)          # toe spring
    def sole(P):
        x, z = P[:, 0], P[:, 2] - spring(P[:, 0]); d = d2(P); top = .0015; bot = -SOLE
        body = smax(d, np.abs(z - (top + bot) / 2) - (top - bot) / 2, .006)
        groove = np.abs(z - (top - .0085)) - .0011; body = smax(body, -np.maximum(groove, -(d + .0022)), .0012)     # welt line
        arch = np.hypot((x - .030) / .034, (P[:, 2] + SOLE + .003) / .0105) - 1                                        # step in front of the heel
        body = smax(body, -arch * .0105, .003)
        tread = np.abs(((x + .004) / .0125) % 1 - .5) * .0125 - .0022; tr_ = np.maximum(np.maximum(tread, P[:, 2] - spring(x) + SOLE - .0045), -d - .010); return smax(body, -tr_, .0012)
    top_z = .168 + 0 * az
    def last(P, g=0.):
        """the closed shape of foot + shaft"""
        x, y, z = P.T
        f = capsule(P, (.155, .002, .030), (.095, .003, .033), .0385, .0455, (1, 1.06, .86)); f = smin(f, capsule(P, (.095, .003, .034), (.030, .000, .050), .0455, .0440, (1, .98, 1)), .020)
        f = smin(f, capsule(P, (.030, 0, .050), (-.036, 0, .036), .043, .0405, (1, .92, 1)), .018)
        f = smin(f, capsule(P, (.030, 0, .060), (-.012, 0, .110), .0420, .0440, (1, .90, 1)), .022)
        f = smin(f, capsule(P, (-.012, 0, .105), (-.024, 0, .215), .0455, .0545, (1, .92, 1)), .018)
        f = smin(f, capsule(P, (-.040, 0, .036), (-.026, 0, .120), .0395, .0420, (1, .96, 1)), .016)
        d = d2(P); ht = .046 - .010 * smoothstep(.06, .17, x) + .016 * smoothstep(.0, -.05, x)
        f = smin(f, smax(d + .0062 + .30 * np.maximum(z - .006, 0) + 6 * np.maximum(z - .016, 0) ** 2, z - ht, .018), .020)     # the leather comes straight down on to the welt
        return f - g
    n3 = Noise3(3)
    def crease(P):
        """leather breaks across the ball and round the ankle"""
        x, y, z = P.T; w = .0012 * np.sin((x + .25 * np.abs(y) - .3 * z) / .0105 * np.pi + n3(P / .03) * 1.6) * np.exp(-((x - .098) / .026) ** 2) * smoothstep(.030, .050, z)
        w = w + .0014 * np.sin((z + .42 * x + n3(P / .05) * .008) / .0135 * np.pi) * np.exp(-((z - .098 - .2 * x) / .024) ** 2) * smoothstep(.035, .01, np.abs(x - .005) * .5); return w
    # the instep line: where facings part and the tongue shows
    def instep(x, z): return None
    def gap(P):
        """negative inside the lacing gap: a band down the front from the collar to the vamp"""
        x, y, z = P.T; s = z - .070 + (0.085 - x) * .0; wid = .0085 + .0045 * smoothstep(.07, .18, z); front = -(x - (.012 + .55 * np.maximum(0, .135 - z))) ; return np.maximum(np.maximum(np.abs(y) - wid, front), .076 - z - .0)
    def upper(P):
        x, y, z = P.T; f = last(P) + crease(P); wall = smax(f, -(f + .0042), .0008)
        col = top_z - .010 * smoothstep(.02, -.03, x) + .010 * smoothstep(-.03, -.066, x)                                # collar dips at the ankle, rises at the back
        wall = np.where(z > .095, wall, f); g = gap(P)
        # facings: a second layer of leather along the lacing, and a heel counter
        fac = smax(f - .0022, np.maximum(g - .0235, .066 - z), .0016); cou = smax(f - .0016, np.maximum(x + .030 - .25 * (z - .03), z - .078), .0014); cap = smax(f - .0016, .128 - x + .6 * (z - .030) ** 1. * .4, .0014)
        wall = np.minimum(wall, np.maximum(fac, -(f + .0042))); wall = np.minimum(wall, cou); wall = np.minimum(wall, cap)
        wall = smax(wall, -g, .0020); wall = smax(wall, z - col, .0022); wall = smax(wall, -(z - spring(x) - .0005), .002); return wall
    def inner(P):
        """tongue and padding, sits just under the leather and stands out of the top"""
        x, y, z = P.T; f = last(P) + .0035; t = smax(f, -(f + .006), .001); t = smax(t, np.maximum(np.abs(y) - .0285, .016 - x), .004); tz = top_z + .020 - 2.2 * y ** 2 / .03; t = smax(t, np.maximum(z - tz, .070 - z), .004); return t
    def lining(P):
        x, y, z = P.T; f = last(P) + .0040; t = np.maximum(f, -(f + .0035)); col = top_z + .0016 - .010 * smoothstep(.02, -.03, x) + .010 * smoothstep(-.03, -.066, x); return smax(smax(smax(t, z - col, .0015), .130 - z, .001), -np.maximum(np.abs(y) - .010, .0 - x), .001)
    lo, hi = (-.10, -.075, -.040), (.235, .075, .215); parts = {}
    parts['sole'] = mesh_sdf(sole, lo, hi, h); parts['leather'] = mesh_sdf(upper, lo, hi, h); parts['tongue'] = mesh_sdf(inner, lo, hi, h); parts['lining'] = mesh_sdf(lining, lo, hi, h * 1.2)
    # laces: find the front line of the last and cross it
    def front(z, y, off=.0042):
        P = np.array([[x, y, z] for x in np.linspace(-.01, .17, 400)]); v = last(P); k = np.where(v < 0)[0][-1]; x = P[k, 0]; p = np.array([x, y, z]); e = 1e-3; g = np.array([(last((p + e * np.eye(3)[i])[None])[0] - last((p - e * np.eye(3)[i])[None])[0]) for i in range(3)]); return p + unit(g) * off, unit(g)
    rows = np.array([.083, .0985, .114, .1295, .145, .159]); laces, eyelets = [], []; E = {}
    for i, z in enumerate(rows):
        for sg in (1, -1):
            w = .0085 + .0045 * smoothstep(.07, .18, z) + .0075; p, n = front(z - .0, sg * w, .0026); E[i, sg] = (p, n)
            a = np.linspace(0, 2 * np.pi, 14, endpoint=False); t1 = unit(np.cross(n, [0, 1, 0])); t2 = np.cross(n, t1); ring = p + np.cos(a)[:, None] * .0036 * t1 + np.sin(a)[:, None] * .0036 * t2; v, f = tube(ring, .0012, 6, up=n, closed=True); eyelets.append((v, orient(v, f)))
    def strand(p, q, np_, nq, lift, r=.0021):
        t = np.linspace(0, 1, 11); c = p[None] * (1 - t)[:, None] + q[None] * t[:, None]; nn = unit((np_ + nq) / 2); zmid = []
        for k in range(1, 10):
            m, _ = front(c[k, 2], c[k, 1], .0044); c[k, 0] = max(c[k, 0], m[0] - .0005)
        c += nn * (lift * np.sin(t * np.pi))[:, None]; c[0] -= np_ * .002; c[-1] -= nq * .002; v, f = tube(c, np.c_[np.full(11, r * .62), np.full(11, r * 1.25)], 8, up=nn); return v, orient(v, f)
    laces.append(strand(E[0, 1][0], E[0, -1][0], E[0, 1][1], E[0, -1][1], .0005))
    for i in range(len(rows) - 1):
        laces.append(strand(E[i, 1][0], E[i + 1, -1][0], E[i, 1][1], E[i + 1, -1][1], .0012)); laces.append(strand(E[i, -1][0], E[i + 1, 1][0], E[i, -1][1], E[i + 1, 1][1], .0030))
    i = len(rows) - 1; a, na = E[i, 1]; b, nb = E[i, -1]; kn, nk = front(rows[i] + .004, 0, .0085); laces.append(strand(a, kn, na, nk, .001)); laces.append(strand(b, kn, nb, nk, .001))
    k = np.linspace(0, 2 * np.pi, 10, endpoint=False); v, f = tube(kn + np.c_[0 * k, np.cos(k) * .0016, np.sin(k) * .0030], .0030, 7, up=nk, closed=True); laces.append((v, orient(v, f)))
    for sg, ln, dr in ((1, .030, .020), (-1, .027, .024)):       # bow and ends, falling to the sides
        t = np.linspace(0, 1, 18); y = sg * (.003 + ln * np.sin(np.pi * t) ** .8 * (1 - .0 * t)); z = kn[2] + .004 * np.sin(2 * np.pi * t) - dr * np.sin(np.pi * t) ** 1.6; c = np.array([front(zz, np.clip(yy, -.037, .037), .0062 + .004 * np.sin(np.pi * tt))[0] for yy, zz, tt in zip(y, z, t)]); v, f = tube(c, np.c_[np.full(18, .0013), np.full(18, .0026)], 7, up=nk); laces.append((v, orient(v, f)))
        t = np.linspace(0, 1, 12); y = sg * (.002 + .018 * t ** .8); z = kn[2] - .044 * t ** 1.15; c = np.array([front(zz, yy, .0060 + .003 * np.sin(np.pi * tt))[0] for yy, zz, tt in zip(y, z, t)]); v, f = tube(c, np.c_[np.full(12, .0013), np.full(12, .0024)], 7, up=nk); laces.append((v, orient(v, f)))
    parts['lace'] = merge(laces); parts['eyelet'] = merge(eyelets)
    off = np.array([ax + .018, ay, 0.])
    return {k: (v + off, f) for k, (v, f) in parts.items()}

def both(rest):
    L = boot(rest['foot_l']); R = {k: (v * [1, -1, 1], np.array([[i for i in f if i >= 0][::-1] + [-1] * int((np.array(f) < 0).sum()) for f in F])) for k, (v, F) in L.items()}
    return dict(l=L, r=R)
