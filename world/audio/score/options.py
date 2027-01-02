"""Four directions for the sound of the film. In each of them the six lamps ask a question of six notes
that stays open; only the sunrise gives the answer.   python options.py felt workshop whistle glass"""
import os, sys
from band import *

OUT = os.environ.get('OUT', '/home/user/lab/reel/snd/opt')
os.makedirs(OUT, exist_ok=True)
S = STEP + [ROPE]                                  # his steps, and the last one on which the rope goes tight
S14 = S[13]                                        # from here on he runs: three bars of eighths
DOCK = lambda: room(3.6, .03, 4200, 7)
HALL = lambda: room(2.8, .02, 5200, 3)
BAY = lambda: room(4.4, .03, 3600, 5)


def tune(bar, line, up=0, v=.8, long=.96):
    """line: (eighth, note, length in eighths[, loudness])"""
    return [(sun(bar, l[0]), l[1] + up, v * (l[3] if len(l) > 3 else 1), l[2] * E8 * long) for l in line]


def chord(bars, v=.6, up=0, hold=1.0):
    """bars: (bar, length in bars, [notes])"""
    return [(sun(b), m + up, v, n * BAR * hold) for b, n, ms in bars for m in ms]


def dips(line, back=True):
    return list(reversed(line)) if back else line


# =====================================================================================================  1  FELT
def felt():
    Q = [(0, 69, 1), (1, 74, 1), (2, 76, 1), (3, 78, 3, 1.1), (6, 81, 2), (8, 76, 7.5, .9)]
    H = [(0, 69, 1), (1, 74, 1), (2, 76, 1), (3, 78, 3, 1.1), (6, 83, 2, 1.1), (8, 81, 3), (11, 78, 1), (12, 76, 4, .9)]
    A = [(0, 69, 1), (1, 74, 1), (2, 76, 1), (3, 78, 3, 1.1), (6, 83, 2, 1.1), (8, 81, 3), (11, 78, 1), (12, 76, 3.6, .9), (16, 74, 9)]
    hook = [69, 74, 76, 78, 81, 76]
    bars = [(0, 1, [50, 57, 66, 69]), (1, 1, [49, 57, 64, 69]), (2, 1, [47, 54, 62, 66]), (3, 1, [43, 55, 59, 66]),
            (4, 1, [42, 57, 62, 69]), (5, 1, [45, 57, 61, 64]), (6, 1, [43, 55, 62, 66]), (7, 1, [45, 57, 62, 64]), (8, 1, [38, 50, 57, 66, 69])]

    pno = []
    for i, t in enumerate(LAMP):                                  # every lamp a note, each a little wider
        pno += [(t + .03, hook[i], .46 + .05 * i, 3.4)]
        if i in (0, 3, 5):
            pno += [(t + .03, [50, 0, 0, 55, 0, 57][i], .34, 3.6)]
    for k, (lo, hi) in enumerate((([47, 54], [(4, 74), (6, 78), (10, 76)]), ([43, 50], [(4, 74), (6, 71), (10, 78)]))):
        pno += [(night(k, 0), m, .36, 3.8) for m in lo] + [(night(k, e), m, .34, 2.2) for e, m in hi]
    ladder = [55, 59, 62, 66, 69, 71, 74, 78, 81, 83, 86, 90]     # the pour: the same three bars climb as it fills
    for k in range(1, 33):
        t = 11.55 + k * .25
        if t > FULL - .1:
            break
        u = (t - 11.55) / 8
        root = [55, 59, 62, 66] if t < 15.3 else [57, 62, 64, 69]
        o = 12 * int(u * 2.4)
        pno += [(t, root[k % 4] + o, .26 + .36 * u, .7)]
        if u > .5:
            pno += [(t + .125, root[(k + 2) % 4] + o + (12 if k % 2 else 0), .22 + .34 * u, .5)]
    pno += [(FULL + .02 + i * .022, m, .66 - i * .02, 3.2) for i, m in enumerate([38, 50, 57, 62, 66, 69, 76, 81])]
    pno += [(t + .02, n, .40 - .03 * i, 2.4) for i, (t, n) in enumerate(zip(sorted(OFF), dips(hook)))]
    pno += [(PLATE + .05, 38, .55, 3), (PLATE + .05, 45, .4, 3)]
    pno += [(CRACK, m, .95, 5) for m in (26, 38, 45, 50)]
    pno += [(CRACK + 1.0 + i * .52, m, .40, 2.5) for i, m in enumerate([81, 78, 76])]
    pno += [(RUSH, m, .9, 4) for m in (31, 43, 50, 59, 66)]
    pno += [(31.2 + i * .62, m, .6, 2.2) for i, m in enumerate([69, 74, 76, 78, 81, 76])]
    pno += [(AIR + i * .03, m, .58, 3.6) for i, m in enumerate([50, 57, 62, 69, 76, 81, 86])]
    # the tow: one string is plucked with every step, the chords change under it
    grid = [[50, 57, 62, 66]] * 5 + [[47, 54, 62, 66]] * 8 + [[43, 55, 59, 66]] * 8 + [[42, 57, 62, 69]] * 8 + [[45, 57, 61, 64]] * 8
    pat = [0, 2, 1, 3, 2, 3, 1, 2]
    pizz, low = [], []
    for i, t in enumerate(STEP):
        g = grid[i]
        j = (i - 5) % 8
        pizz += [(t, g[pat[j]] + (12 if pat[j] else 12), .62 + .3 * min(1, i / 24), .3)]
        pno += [(t, g[pat[j]] + 12, .36 + .24 * min(1, i / 30), .5)]
        if j in (0, 3, 6) or i < 5:
            low += [(t, g[0], .75, .4)]
        if j == 0:
            pno += [(t, g[0] - 12, .5 + .2 * i / 37, 1.6), (t, g[0], .5, 1.6)]
    run = [(S14 + b * BAR + e * E8, m, .62 + .1 * b, d * E8) for b, l in enumerate((Q[:5], [(0, 76, 7)], [(0, 69, 1), (1, 74, 1), (2, 76, 1), (3, 78, 2), (5, 81, 3)])) for e, m, d, *_ in l]
    lead = tune(0, Q, 0, .82) + tune(2, H, 0, .86) + tune(4, Q, 12, .84) + tune(4, Q, 0, .7) + tune(6, A, 0, .62)
    for b, n, ms in bars:                                         # left hand rolls through the chord
        soft = .8 if b >= 6 else 1
        if b < 8:
            pno += [(sun(b, e), ([ms[0] - 12] + ms + [ms[1] + 12, ms[2] + 12])[k], (.5 if e else .68) * soft, .9) for e, k in ((0, 0), (0, 1), (1, 2), (2, 3), (3, 2), (4, 4), (5, 3), (6, 2), (7, 3))]
        else:
            pno += [(sun(b) + i * .03, m, .52, 4) for i, m in enumerate([26, 38] + ms[1:] + [76])]
    pno += lead + [(GO + .01, m, 1.0, 1.6) for m in (26, 38, 50, 57, 62, 66)] + [(SEAT, 31, .9, 2), (SEAT, 43, .8, 2)]

    vio = [(a, m, .55, b - a) for a, b, ms in ((4.6, 7.4, [62, 69]), (7.2, 11.4, [62, 66]), (11.2, 15.4, [59, 66]), (15.2, FULL + .05, [64, 69]), (FULL, 22.6, [66, 69, 74]),
           (CRACK + .2, RUSH, [81, 86]), (RUSH, 34.5, [62, 67, 71]), (AIR, 41.0, [69, 74, 78]), (S[5], S14, [66, 71]), (S14, S[21], [67, 71]), (S[21], S[29], [69, 74]), (S[29], HOLD, [69, 76])) for m in ms]
    vio += [(HOLD - .02, 90, .5, GO - HOLD), (HOLD - .02, 78, .35, GO - HOLD)] + [(54.0, m, .6, 1.9) for m in (69, 76, 81)]
    hi = tune(0, Q, 12, .62) + tune(2, H, 12, .68) + tune(4, Q, 12, .8) + [(sun(6), 86, .5, BAR), (sun(7), 86, .5, BAR), (sun(8), 86, .5, 2)]
    mid = chord(bars[:6], .66, 12) + chord(bars[6:8], .5, 12) + [(sun(8), m, .5, 2) for m in (62, 66, 69)]
    cel = [(a, m, .7, b - a) for a, b, m in ((7.2, 11.4, 47), (11.2, 15.4, 43), (15.2, FULL, 45), (FULL, 22.6, 38), (22.9, CRACK, 38), (CRACK, RUSH, 38), (RUSH, 34.6, 43), (AIR, 41, 50), (S[5], S14, 47), (S14, S[21], 43), (S[21], S[29], 42), (S[29], HOLD, 45), (54.0, 55.9, 45))]
    bas = [(sun(b), ms[0], .8, BAR) for b, n, ms in bars]
    trem = [(GATE, m, .55, CRACK - GATE) for m in (57, 62, 64)]
    horn = [(sun(b), m, .55, BAR * .97) for b, n, ms in bars[:6] for m in (ms[1], ms[2])] + [(S[21], 57, .5, 8 * E8), (S[29], 57, .6, 8 * E8), (S[29], 64, .6, 8 * E8)]
    bell = tune(0, Q, 12, .5) + tune(4, Q, 24, .55) + tune(4, Q, 12, .4) + tune(6, A, 12, .34) + [(AIR + .1, 86, .4, 3), (AIR + .35, 93, .3, 3)]
    timp = [(CRACK, 38, 1, 3), (RUSH, 43, .9, 3), (GO, 38, 1, 2), (SEAT, 31 + 12, .8, 2), (SUN, 38, .9, 2), (sun(4), 42, .8, 2), (sun(6), 43, .5, 2)] + [(sun(3, 4 + k * .5), 45, .25 + .09 * k, .3) for k in range(8)]

    j = {}
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        for k, a in dict(pno=(pno, 0, 8), pz=(pizz, 45, 0), lo=(low, 45, 50), vio=(vio, 49, 20), hi=(hi, 48, 20), mid=(mid, 49, 0), cel=(cel, 49, 40), bas=(bas, 49, 50), trem=(trem, 44, 0), horn=(horn, 60, 0), bell=(bell, 10, 0), ce=(bell, 8, 0), run=(run, 48, 20), timp=(timp, 47, 0)).items():
            j[k] = ex.submit(sf, a[0], a[1], a[2], False, .008, len(k))
        x = {k: f.result() for k, f in j.items()}
    # felt between hammer and string: no edge, some wood
    p = x['pno']
    bite = auto((0, 1500), (FULL - 4, 1700), (FULL, 3000), (24, 1700), (CRACK, 4200), (36, 2400), (S14, 2300), (HOLD, 3600), (GO, 4600), (SUN, 5200), (sun(6), 3600), (LEN, 2400))
    p = sweep(p, bite, .62) * 1.5
    wood = hits([e[0] for e in pno if e[0] < 24 or e[0] > sun(6)], lambda i: bp(rng(i).standard_normal(secs(.06)) * np.exp(-np.arange(secs(.06)) / SR / .010), 180, 1100), 0, [.05], .2)
    strings = x['vio'] * wave_((0, 0), (4.6, .2), (11, .5), (15, .6), (FULL, 1.25), (22.3, 0), (CRACK, .2), (RUSH - .1, .9), (RUSH, 1.3), (35, .6), (AIR, 1.1), (39, .75), (S14, .9), (HOLD, 1.5), (HOLD + .1, .75), (GO - .05, .9), (GO, 0), (54, .1), (SUN, 1.5), (SUN + .4, 0), (LEN, 0)) \
        + x['hi'] * 1.15 + x['mid'] * 1.1 + x['cel'] * wave_((0, .6), (FULL, 1.1), (GATE, .4), (CRACK, 1.3), (RUSH, 1.2), (S[5], .9), (HOLD - .05, 1.5), (HOLD, 0), (54, .2), (SUN, 1.3), (LEN, 1)) + x['bas'] * 1.2 + x['trem'] * auto((GATE, 0), (CRACK - .05, 1.8), (CRACK, 0), (LEN, 0)) + x['run'] * 1.0
    k1 = [S[i] for i in range(5, 37) if (i - 5) % 4 == 0]
    k2 = [sun(b, e) for b in range(6) for e in (0, 3, 4)] 
    beat = hits(k1, lambda i: kick(50, .15), 0, [.55]) + hits(k2, lambda i: kick(48, .2), 0, [.62, .3, .45]) \
        + hits([S[i] for i in range(13, 37)] + [sun(b, e) for b in range(6) for e in range(8)], lambda i: shaker(1, seed=i), .3, [.10, .2, .13, .24]) \
        + hits([S[i] for i in range(13, 37) if (i - 5) % 8 == 4] + [sun(b, 4) for b in range(6)], lambda i: lp(clap(i), 3200), -.1, [.26]) \
        + hits([HOLD + .5, HOLD + 1.25], lambda i: kick(42, 0), 0, [.6, .5]) + hits([CRACK, RUSH, GO, SEAT, SUN], lambda i: boom(36.7, 3, i), 0, [.9, .8, .9, .7, .5])
    sh = riser(54.0, SUN, 400, 9000) + riser(FULL - 3, FULL, 300, 4000) * .35 + riser(28.2, RUSH, 300, 6000) * .6
    return desk(dict(piano=(p, -19, .5), wood=(wood, -40, 0), strings=(strings, -18, .55), horns=(x['horn'], -25, .8), bells=(x['bell'] + x['ce'] * .7, -27, .9), pizz=(x['pz'], -21, .5),
                     basses=(x['lo'], -22, .2), timp=(x['timp'], -24, .4), beat=(beat, -22, .04), air=(sh, -30, .2)), [(HALL(), -24, None), (DOCK(), -28, ['bells', 'pizz'])])


# =================================================================================================  2  WORKSHOP
def workshop():
    s = .5                                                         # a sixteenth, in eighths
    Q = [(0, 71, 1.4), (1.5, 76, 1.4), (3, 80, 1.8, 1.1), (5, 78, 1), (6, 71, 1, .85), (7, 73, 1, .9)]
    A = [(0, 71, 1.4), (1.5, 76, 1.4), (3, 80, 1.8, 1.1), (5, 83, 1, 1.1), (6, 80, 1), (7, 78, 1)]
    hook = [71, 76, 80, 78, 71, 73]
    prog = [[45, 61, 64, 68], [47, 59, 63, 66], [49, 59, 64, 68], [44, 59, 64, 71], [45, 61, 64, 68], [47, 59, 63, 66], [49, 59, 64, 68], [47, 59, 64, 66], [40, 59, 64, 68, 71]]
    pl, mar, sb = [], [], []
    for i, t in enumerate(LAMP):
        pl += [(t + .02, hook[i], .55 + .07 * i, .5), (t + .02, hook[i] - 12, .3, .5)]
        mar += [(t + .02, hook[i], .7, .5)]
        sb += [(t + .03, [33, 0, 0, 35, 0, 37][i], .5, .5)] if i in (0, 3, 5) else []
    nights = [[49, 64, 68, 71], [45, 64, 68, 73], [47, 63, 66, 71]]
    for k in range(2):                                             # the workshop ticks over: tune in fragments round his hammer
        for e, m in ((3, 71), (4.5, 76), (6, 80), (11, 71), (12.5, 73)):
            mar += [(night(k, e), m, .42, .3)]
            pl += [(night(k, e), m, .22, .3)]
        sb += [(night(k), nights[k][0] - 12, .7, 1.1), (night(k, 6), nights[k][0] - 12, .5, .3), (night(k, 11), nights[k][0] - 12, .5, .5)]
    for k in range(64):                                            # pour: sixteenths, the filter opens with the level
        t = 11.55 + k * .125
        if t > FULL - .06:
            break
        g = nights[1] if t < 15.3 else nights[2]
        u = (t - 11.55) / 8
        pl += [(t, g[1 + [0, 1, 2, 1, 2, 0, 1, 2][k % 8] % 3] + 12 * ([0, 0, 1][k % 3] if u > .35 else 0), .18 + .5 * u, .2)]
        if k % 3 == 0:
            mar += [(t, g[1 + (k // 3) % 3] + 12, .25 + .5 * u, .2)]
    sb += [(15.3, 35, .8, 3.9), (FULL + .02, 28, 1, 2.6)]
    pl += [(FULL + .02, m, .9, 1.2) for m in (64, 68, 71, 76, 80)]
    mar += [(FULL + .02, m, .9, 1.2) for m in (64, 71, 76, 83)]
    pl += [(t + .02, n, .42 - .04 * i, .4) for i, (t, n) in enumerate(zip(sorted(OFF), dips(hook)))]
    mar += [(t + .02, n, .6 - .05 * i, .4) for i, (t, n) in enumerate(zip(sorted(OFF), dips(hook)))]
    sb += [(PLATE + .04, 28, 1, 1.4), (GATE, 28, .5, CRACK - GATE), (CRACK, 28, 1, 2.6), (RUSH, 33, 1, 2.6)]
    pl += [(31.0 + k * .2833, hook[k % 6] + (0 if k < 6 else 12), .7, .4) for k in range(12)]
    pl += [(AIR + i * .07, m, .6, .8) for i, m in enumerate([64, 68, 71, 76, 80, 83, 88])]
    mar += [(AIR + i * .07, m, .6, .8) for i, m in enumerate([64, 68, 71, 76, 80, 83, 88])]
    g5 = [[52, 64, 68, 71]] * 5 + [[49, 64, 68, 71]] * 8 + [[45, 64, 68, 73]] * 8 + [[47, 63, 66, 71]] * 8 + [[49, 64, 68, 71]] * 8
    kicks, claps, hats, clank = [], [], [], []
    for i, t in enumerate(STEP):
        g, j = g5[i], (i - 5) % 8
        nx = S[i + 1] if i + 1 < len(S) else t + E8
        if i < 13:
            mar += [(t, g[1 + i % 3], .55 + .03 * i, .25)]
            (kicks if i % 2 == 0 else clank).append(t)
            if i >= 5:
                sb += [(t, g[0] - 12, .7, .2)] if j in (0, 3, 6) else []
            if i >= 8:
                hats += [t + (nx - t) / 2]
        else:
            if j % 2 == 0:
                kicks.append(t)
            if j in (2, 6):
                claps.append(t)
            hats += [t, (t + nx) / 2]
            sb += [(t, g[0] - 12, .9, .22)] if j in (0, 3, 5, 6) else []
    for b in range(3):
        u = [(S14 + b * BAR + e * E8, m, .6 + .12 * b, d * E8) for e, m, d, *_ in Q]
        mar += u
        pl += [(t, m, v * .8, d) for t, m, v, d in u] if b else []
    lead = tune(0, Q, 0) + tune(1, Q, 0) + tune(2, Q, 0) + tune(3, A, 0) + tune(4, Q, 0) + tune(5, A, 0) + tune(6, Q, 0, .7) + tune(7, A, 0, .6) + [(sun(8), 76, .8, 1.5)]
    pl += lead + [(t, m + 12, v * .55, d) for t, m, v, d in lead if sun(2) <= t < sun(6) - .01]
    mar += lead + [(t, m + 12, v * .6, d) for t, m, v, d in lead if t < sun(6) - .01]
    pl += [(GO, m, 1, 1) for m in (52, 64, 71, 76, 80)]
    for b in range(8):
        n = prog[b][0] - 12
        quiet = b >= 6
        sb += [(sun(b, e), n + o, .95 if not quiet else .6, d * E8) for e, o, d in (((0, 0, 1.3), (1.5, 0, 1.3), (3, 12, .5), (4, 0, .8), (5.5, 0, .5), (6, 0, .9), (7, 7, .8)) if not quiet else ((0, 0, 6),))]
        if not quiet:
            kicks += [sun(b, e) for e in (0, 2, 4, 6)] + ([sun(b, 7.5)] if b % 2 else [])
            claps += [sun(b, 2), sun(b, 6)]
            hats += [sun(b, k * .5) for k in range(16)]
            clank += [sun(b, 3.5), sun(b, 7)]
        else:
            hats += [sun(b, k) for k in range(8)]
    sb += [(sun(8), 28, .9, 1.7)]
    vox = [(sun(b), m, .7, BAR * .97) for b in range(2, 6) for m in prog[b][2:]] + [(sun(b), m, .45, BAR * .97) for b in (6, 7) for m in prog[b][2:]] + [(sun(8), m, .5, 1.6) for m in (64, 68, 71)] + [(AIR, m, .5, 3) for m in (64, 71, 76)]
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        a, b, c = ex.submit(sf, mar, 12, 0, False, .002), ex.submit(sf, vox, 53, 0), ex.submit(sf, [(t, m + 12, v * .6, d) for t, m, v, d in lead], 11, 0, False, .002)
        mar_, vox_, vib_ = a.result(), b.result(), c.result()
    open_ = auto((0, .55), (10.8, .5), (FULL, 1.9), (22, .5), (36, .8), (S14, .7), (HOLD, 1.5), (GO, 1.6), (SUN, 1.3), (sun(6), .8), (LEN, .7))
    early = [e for e in pl if e[0] < 24]; late = [e for e in pl if e[0] >= 24]
    p1 = np.zeros((2, N))
    for lo_, hi_, br, bo in ((0, 11.5, 2200, .5), (11.5, 24, 3600, .22), (24, 50, 4200, .34), (50, 99, 6000, .36)):
        p1 += notes([e for e in pl if lo_ <= e[0] < hi_], lambda f, d, v: pluck(f, d, v, br, .09, bo), .35, 4, .001)
    chords = [(5.3, 7.3, [64, 68, 71]), (7.3, 11.3, [61, 64, 68, 71]), (11.3, 15.3, [61, 64, 68, 73]), (15.3, FULL, [59, 63, 66, 71]), (FULL, 22.4, [52, 59, 64, 68, 76]), (GATE, CRACK, [52, 59]),
              (CRACK, RUSH, [52, 59, 64]), (RUSH, 35.4, [57, 61, 64, 68]), (AIR, S[5], [52, 59, 64, 68, 76]), (S[5], S14, [56, 61, 64, 71]), (S14, S[21], [57, 61, 64, 68]), (S[21], S[29], [59, 63, 66, 71]), (S[29], HOLD, [61, 64, 68, 71])]
    chords += [(GO, SUN - .1, [52, 59, 64, 71]), (HOLD, GO - .02, [71, 76])] + [(sun(b), sun(b + 1), prog[b][1:] + [prog[b][1] + 12]) for b in range(8)] + [(sun(8), LEN, [52, 59, 64, 68, 76])]
    cut = np.exp(np.interp(T, [0, 5, 11, 15, FULL - .05, FULL, 21, 23, GATE, CRACK - .05, CRACK, RUSH - .1, RUSH, 34, AIR, 39, S14, HOLD - .1, HOLD, GO - .05, GO, SUN - .1, SUN, sun(4), sun(6), sun(8), LEN],
                           np.log([300, 420, 420, 700, 4200, 3200, 700, 300, 200, 1800, 900, 1500, 3800, 1200, 3600, 900, 1200, 6500, 700, 1200, 5000, 500, 3400, 6500, 2600, 2400, 900])))
    pad = saws(chords, cut, .13, 7) * duck(kicks, .62, .15) * auto((0, .5), (FULL, 1), (22, .6), (LEN, .9))
    bass = notes(sb, lambda f, d, v: both(.62 * sub(f, d, v), .5 * reese(f * 2, d, v, 700, .14)), 0, 2, .001) * duck(kicks, .5, .07)
    import steel
    ham = [np.asarray(steel.hammer(k), float) for k in range(3)]
    k_ = hits(kicks, lambda i: kick(49, 1.1, .42), 0, None)
    c_ = hits(claps, lambda i: clap(i % 5, 6) + .30 * np.pad(norm(ham[i % 3][:secs(.25)]), (0, secs(.34) - secs(.25))), .05, [.9, 1])
    h_ = hits(sorted(hats), lambda i: tick(i % 9, 7600, .05), .22, [.20, .42, .24, .5])
    sk = hits([t for t in hats if t > SUN], lambda i: shaker(1, seed=i), -.35, [.3, .16])
    m_ = hits(clank, lambda i: peq(norm(resample_(ham[i % 3][:secs(.5)], [1, 1.19, .89][i % 3])), 2600, 3), -.3, [.42, .34])
    fx = riser(54.2, SUN, 300, 11000) + riser(FULL - 4, FULL, 300, 9000) * .5 + riser(S[29], HOLD, 400, 9000) * .6 + riser(28, RUSH, 300, 8000) * .6
    big = hits([CRACK, RUSH, GO, SEAT, SUN], lambda i: boom(41.2, 2.8, i), 0, [1, .9, 1, .7, .6]) + hits([HOLD + .45, HOLD + 1.2], lambda i: kick(41, 0), 0, [.7, .6])
    ech = echo(p1 * .5 + mar_ * .35, 1.5 * E8, .5, 6, 3200)
    return desk(dict(pluck=(p1, -20, .35), marimba=(mar_, -19, .4), vibes=(vib_, -29, .8), voices=(vox_, -25, .8), pad=(pad, -22, .25), bass=(bass, -18, 0), kick=(k_, -18, .02), clap=(c_, -23, .3),
                     hats=(h_, -32, .05), shaker=(sk, -34, .1), steel=(m_, -28, .5), air=(fx, -29, .2), big=(big, -20, .08), echo=(ech, -30, .3)), [(HALL(), -26, None)])


def both(a, b):
    n = max(len(a), len(b))
    return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))


def resample_(x, r):
    from dsp import resample
    y = resample(x, r)
    return y


# ==================================================================================================  3  WHISTLE
def whistled():
    Q = [(0, 83, 1.4), (1.5, 86, 1.4), (3, 88, 1, 1.1), (4, 86, 2), (6, 83, 1.6), (8, 81, 6.5, .9)]
    H = [(0, 83, 1.4), (1.5, 86, 1.4), (3, 88, 1, 1.1), (4, 91, 2, 1.1), (6, 86, 1.6), (8, 88, 3), (11, 86, 1), (12, 83, 1.8), (14, 81, 1.8)]
    A = [(0, 83, 1.4), (1.5, 86, 1.4), (3, 88, 1, 1.1), (4, 91, 2, 1.1), (6, 86, 1.6), (8, 83, 2.8), (11, 81, 1), (12, 83, 1.2), (13.5, 81, 2.2), (16, 79, 7)]
    hook = [83, 86, 88, 86, 83, 81]
    G_, D_, E_, C_ = [43, 47, 50, 55, 59, 67], [50, 57, 62, 66], [40, 47, 52, 55, 59, 64], [48, 52, 55, 60, 64]
    prog = [G_, D_, E_, C_, G_, D_, C_, D_, G_]
    wh, gt, uk, bs = [], [], [], []
    def strum(t, c, v, d=.5, up=False, rate=.011):
        return [(t + i * rate, m, v * (1 - .05 * i), d) for i, m in enumerate(reversed(c) if up else c)]
    for i, t in enumerate(LAMP):
        wh += [(t + .10, hook[i], .62 + .05 * i, [.9, .75, .6, .6, .6, 1.5][i])]
        gt += [(t + .02, hook[i] - 24, .6, 2), (t + .02, [43, 0, 0, 50, 0, 50][i], .5, 2)] if i in (0, 3, 5) else [(t + .02, hook[i] - 24, .6, 2)]
    for k, c in enumerate(([40, 47, 52, 55, 59], [48, 52, 55, 60, 64])):
        for e, n in ((0, 0), (2, 2), (3, 3), (6, 4), (8, 1), (10, 3), (12, 2), (14, 4)):
            gt += [(night(k, e), c[n], .5, 1.6)]
    wh += [(9.0, 79, .35, .35), (9.4, 83, .4, .9)]                # he whistles a bit of it to himself
    for k in range(64):
        t = 11.55 + k * .25
        if t > FULL - .1:
            break
        c = [48, 52, 55, 60, 64, 67] if t < 15.3 else [50, 57, 62, 66, 69, 74]
        u = (t - 11.55) / 8
        gt += [(t, c[[0, 2, 3, 4, 2, 3, 4, 5][k % 8]], .42 + .4 * u, .6)]
        uk += [(t + .125, c[[3, 4, 5, 4][k % 4]] + 12, .3 + .45 * u, .2)] if u > .3 else []
        uk += [(t, c[[4, 5, 3, 5][k % 4]] + 12, .3 + .45 * u, .2)] if u > .55 else []
    gt += strum(FULL + .01, [43, 47, 50, 55, 59, 67], .9, 3, rate=.016)
    wh += [(t + .05, n, .5 - .04 * i, .27) for i, (t, n) in enumerate(zip(sorted(OFF), dips(hook)))]
    gt += [(PLATE + .04, 40, .7, 2.4)] + [(CRACK, m, 1, 3) for m in (40, 47, 52)] + strum(RUSH, [48, 52, 55, 60, 64], 1, 3)
    wh += [(31.0 + e * .34, m, .8, d * .33) for e, m, d, *_ in Q]
    gt += strum(AIR, G_, .85, 3, rate=.02)
    wh += [(36.5, 86, .5, .28), (36.8, 91, .6, 1.1)]
    g5 = [G_] * 5 + [E_] * 8 + [C_] * 8 + [G_] * 8 + [D_] * 8
    st_, cl, sh, hey = [], [], [], []
    for i, t in enumerate(STEP):
        c, j = g5[i], (i - 5) % 8
        st_.append(t) if (i % 2 == 0 if i < 13 else j in (0, 4, 3)) else None
        if (i % 2 == 1 and i < 13) or (i >= 13 and j in (2, 6)):
            cl.append(t)
        if i < 5:
            gt += [(t, c[0] if i % 2 == 0 else c[3], .7, .3)]
        elif i < 13:
            gt += strum(t, c[1:], .5, .22, i % 2 == 1)
        else:
            gt += strum(t, c, .62 if j % 4 == 0 else .46, .25, j % 2 == 1)
            sh += [t, t + E8 / 2]
        bs += [(t, c[0] if c[0] < 46 else c[0] - 12, .85, .25)] if j in (0, 3, 4, 6) and i >= 5 else []
    wh += [(S[13 + e0] if False else S14 + b * BAR + e * E8, m, .75, d * E8) for b, l in ((0, Q[:5]), (1, [(0, 81, 6.5)]), (2, [(0, 83, 1.4), (1.5, 86, 1.4), (3, 88, 1), (4, 91, 3.9)])) for e, m, d, *_ in l]
    gt += strum(GO, G_, 1, 2.4, rate=.012)
    lead = tune(0, Q, 0, .85) + tune(2, H, 0, .9) + tune(4, Q, 0, .9) + tune(6, A, 0, .75)
    for b in range(8):
        c, quiet = prog[b], b >= 6
        for e, v, up in ((0, .8, 0), (2, .62, 0), (3, .5, 1), (4.0, .7, 0), (5, .5, 1), (6, .66, 0), (7, .5, 1)):
            gt += strum(sun(b, e), c if not up else c[2:], v * (.7 if quiet else 1), .34, bool(up), .008)
        n = c[0] if c[0] < 46 else c[0] - 12
        bs += [(sun(b, e), n + o, .9 * (.7 if quiet else 1), d * E8) for e, o, d in ((0, 0, 1.6), (3, 0, .8), (4, 7 if n < 43 else -5, 1.6), (7, 0, .7))]
        if not quiet:
            st_ += [sun(b, 0), sun(b, 3), sun(b, 4)]
            sh += [sun(b, k * .5) for k in range(16)]
            uk += [(sun(b, k * 1.0 + .5), c[-1 - (k % 3)] + 12, .55, .16) for k in range(8)]
        cl += [sun(b, 2), sun(b, 6)] + ([sun(b, 6.5)] if b == 5 else [])
    gt += strum(sun(8), G_, .8, 3, rate=.018)
    bs += [(sun(8), 43, .8, 2)]
    gl = tune(2, H, 0, .4) + tune(4, Q, 0, .5) + [(sun(8), 91, .4, 2), (AIR + .1, 91, .35, 2)]
    hum = [(a, m, .6, b - a) for a, b, ms in ((FULL, 22, [55, 59, 62]), (RUSH, 34.5, [55, 60, 64]), (AIR, 40, [55, 62, 67]), (S[21], S[29], [59, 62, 67]), (S[29], HOLD, [57, 62, 66]), (HOLD, GO, [74]), (54, SUN, [57, 62, 66])) for m in ms]
    hum += [(sun(b), m + 12 if m < 55 else m, .7, BAR * .96) for b in range(2, 6) for m in prog[b][2:5]] + [(sun(8), m, .5, 2) for m in (59, 62, 67)]
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        f = [ex.submit(sf, *a) for a in ((gt, 25, 0, False, .003), (uk, 24, 8, False, .003), (bs, 32, 0), (gl, 9, 0), (hum, 53, 0), ([(t, m - 24, v, d) for t, m, v, d in lead if sun(4) <= t < sun(6) - .01] + [(t, m - 12, v, d) for t, m, v, d in lead if sun(4) <= t < sun(6) - .01], 52, 0))]
        g_, u_, b_, gl_, h_, ch = [q.result() for q in f]
    solo = [n for n in wh if n[0] < 24 or n[0] > 35.5] + []
    w1 = whistle(sorted(wh + lead + [(HOLD - .03, 91, .55, GO - HOLD)]), 13, .15, 1)
    crew = [n for n in lead if n[0] < sun(6) - .01]
    w2 = whistle(crew, 20, .2, 5, .013, .04)
    w3 = whistle(crew, 9, .24, 8, .022, .035)
    wl = st(w1, .05) * .55 + st(w2, -.55) * .26 + st(w3, .55) * .24
    s1 = hits(st_, lambda i: stomp(i % 6) + .5 * kick(55, .3), 0, [1, .9]) + hits([t + .012 for t in st_], lambda i: stomp(i % 5 + 7), -.5, [.35]) + hits([t + .02 for t in st_], lambda i: stomp(i % 5 + 17), .5, [.3])
    c1 = hits(cl, lambda i: clap(i % 7, 8), -.25, [.9]) + hits(cl, lambda i: clap(i % 7 + 9, 6), .35, [.7])
    sh_ = hits(sorted(sh), lambda i: shaker(1, seed=i), .3, [.5, .22, .34, .22])
    big = hits([CRACK, RUSH, GO, SEAT, SUN], lambda i: boom(40, 2.8, i), 0, [1, .9, .9, .7, .5]) + hits([HOLD + .45, HOLD + 1.2], lambda i: stomp(3), 0, [.5, .45])
    fx = riser(54.2, SUN, 300, 8000) * .8 + riser(28, RUSH, 300, 7000) * .6
    g_ = peq(hp(g_, 90), 240, -3, .8)
    return desk(dict(whistle=(wl, -18.5, .4), guitar=(g_, -19, .18), ukulele=(u_, -27, .3), bass=(b_, -20, 0), bells=(gl_, -30, .8), hum=(h_, -24, .7), choir=(ch, -24, .7), stomps=(s1, -18.5, .12), claps=(c1, -22, .25),
                     shaker=(sh_, -33, .1), big=(big, -20, .08), air=(fx, -30, .2)), [(HALL(), -25, None), (DOCK(), -30, ['whistle'])])


# ====================================================================================================  4  GLASS
def glassy():
    Q = [(0, 65, 1), (1, 72, 1), (2, 79, 1), (3, 81, 3, 1.1), (6, 76, 2), (8, 72, 8, .9)]
    H = [(0, 65, 1), (1, 72, 1), (2, 79, 1), (3, 81, 3, 1.1), (6, 84, 2, 1.1), (8, 81, 4), (12, 79, 4, .9)]
    A = [(0, 65, 1), (1, 72, 1), (2, 79, 1), (3, 81, 3, 1.1), (6, 84, 2, 1.1), (8, 81, 4), (12, 79, 4, .9), (16, 77, 9)]
    hook = [65, 72, 79, 81, 76, 72]
    prog = [[41, 53, 60, 69], [40, 55, 60, 67], [38, 53, 57, 65], [46, 53, 62, 69], [45, 53, 60, 69], [48, 55, 60, 64], [46, 58, 62, 69], [48, 55, 60, 65], [41, 53, 60, 67, 69]]
    gl, dr, bw, pad, harp, kal = [], [], [], [], [], []
    for i, t in enumerate(LAMP):
        gl += [(t + .03, hook[i], .7 + .05 * i, 3)]
        dr += [(t + .03 + .5, hook[i] + 12, .3, 1)]
        bw += [(t, [41, 0, 0, 48, 0, 53][i], .45, 6)] if i in (0, 3, 5) else []
    for k, (r, l) in enumerate(((38, [(4, 77), (7, 81), (11, 84), (14, 76)]), (46, [(4, 77), (7, 74), (11, 81), (14, 79)]))):
        bw += [(night(k), r + 12, .6, 6)]
        gl += [(night(k, e), m, .38, 2) for e, m in l]
        dr += [(night(k, e + 1.5), m, .3, 1) for e, m in l]
    sc = [60, 62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91, 93]     # the pour: drops that climb and come closer together
    t, k = 11.6, 0
    while t < FULL - .08:
        u = (t - 11.6) / 7.9
        i = int(u * 11)
        dr += [(t, sc[min(14, i + [0, 2, 1, 3][k % 4])], .32 + .4 * u, 1)]
        if k % 2 == 0:
            kal += [(t, sc[min(14, i + [0, 1, 3, 2][k % 4])], .3 + .4 * u, .6)]
        t += .34 - .22 * u
        k += 1
    gl += [(FULL + .02 + i * .035, m, .75, 4) for i, m in enumerate([65, 72, 76, 79, 81, 88])]
    bw += [(15.3, 48, .6, 6), (FULL, 41, .9, 7), (FULL, 53, .7, 7)]
    gl += [(t + .03, n, .5 - .05 * i, 2) for i, (t, n) in enumerate(zip(sorted(OFF), dips(hook)))]
    bw += [(PLATE + .05, 41, .9, 6), (CRACK, 41, 1, 7), (RUSH, 46, 1, 7), (AIR, 53, .8, 6), (HOLD, 53, .6, 6), (GO, 41, 1, 7)]
    gl += [(CRACK + .8 + i * .55, m, .5, 3) for i, m in enumerate([88, 84, 81])] + [(31.0 + i * .6, m, .8, 3) for i, m in enumerate(hook)]
    gl += [(AIR + .05 + i * .11, m, .62, 4) for i, m in enumerate([65, 72, 76, 79, 81, 84, 88, 93])]
    g5 = [prog[0]] * 5 + [prog[2]] * 8 + [prog[3]] * 8 + [prog[4]] * 8 + [prog[5]] * 8
    hb = []
    for i, t in enumerate(STEP):
        g, j = g5[i], (i - 5) % 8
        up = [1, 2, 3, 2, 3, 1, 2, 3][j]
        kal += [(t, g[up] + 12, .5 + .3 * min(1, i / 28), .5)]
        if i >= 13:
            harp += [(t + E8 / 2, g[1 + (j * 2) % 3] + 24, .3 + .2 * (i - 13) / 24, .5)]
        if j in (0, 3) or i < 5:
            hb.append(t)
        if j == 0:
            bw += [(t, g[0] + 12, .5, 4)]
    gl += [(S14 + b * BAR + e * E8, m, .6 + .1 * b, 2) for b, l in enumerate((Q[:5], [(0, 72, 7)], [(0, 65, 1), (1, 72, 1), (2, 79, 1), (3, 81, 2), (5, 84, 3)])) for e, m, d, *_ in l]
    gl += [(HOLD + .5, 93, .4, 3), (HOLD + 1.1, 89, .3, 3)] + [(GO + i * .012, m, .9, 4) for i, m in enumerate([53, 65, 72, 79, 84])]
    lead = tune(0, Q, 0, .9) + tune(2, H, 0, .9) + tune(4, Q, 12, .75) + tune(4, Q, 0, .85) + tune(6, A, 0, .72)
    gl += lead
    for b in range(8):
        g, q = prog[b], b >= 6
        harp += [(sun(b, e), m, (.5 if not q else .35), 1.2) for e, m in zip(range(8), [g[1], g[2], g[3], g[1] + 12, g[2] + 12, g[3], g[2], g[3]])]
        if not q:
            kal += [(sun(b, e + .5), g[1 + e % 3] + 24, .34, .4) for e in range(8)]
            hb += [sun(b, 0), sun(b, 3)]
        bw += [(sun(b), g[0] + (12 if g[0] < 43 else 0), .55, 4)]
    harp += [(sun(8) + i * .04, m, .5, 3) for i, m in enumerate([41, 53, 60, 65, 69, 72, 79])]
    pads = [(5.2, 11.4, [53, 60, 69]), (11.2, 15.4, [58, 65, 69]), (15.2, FULL + .1, [55, 60, 67]), (FULL, 22.6, [53, 60, 67, 69]), (23, CRACK, [41, 53]), (CRACK, RUSH, [53, 60, 79]), (RUSH, 34.6, [58, 62, 69]), (AIR, S[5], [53, 60, 67, 76]), (S[5], S14, [57, 62, 65]), (S14, S[21], [58, 62, 69]), (S[21], S[29], [57, 60, 69]), (S[29], HOLD, [55, 60, 67]), (HOLD, GO, [77, 84]), (53.6, SUN, [55, 60, 67, 72])]
    pads += [(sun(b), sun(b + 1) + .1, prog[b][1:] + [prog[b][1] + 12]) for b in range(8)] + [(sun(8), LEN, prog[8][1:])]
    pe = [(a, m, .7, b - a) for a, b, ms in pads for m in ms]
    vo = [(a, m, .7, b - a) for a, b, ms in pads if a > 50 or a in (FULL, AIR, S[29]) for m in ms]
    cel = [(a, min(ms) - 12 if min(ms) > 50 else min(ms), .75, b - a) for a, b, ms in pads if a > SUN - 3 or 26 < a < 50]
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        f = [ex.submit(sf, *a) for a in ((pe, 92, 0), (pe, 89, 0), (vo, 52, 0), (harp, 46, 0), (kal, 108, 0), (cel, 49, 40), (lead, 11, 0), ([(t, m + 12, v, d) for t, m, v, d in lead], 48, 20))]
        p1, p2, v_, ha, ka, ce, vb, vi = [q.result() for q in f]
    swell = wave_((0, .4), (11, .6), (FULL - .3, 1.1), (FULL, 1.3), (22, .2), (GATE, .3), (CRACK, 1.1), (RUSH - .1, .8), (RUSH, 1.4), (35, .7), (AIR, 1.3), (40, .7), (S14, .8), (HOLD - .05, 1.5), (HOLD + .1, .7), (GO, 1), (54, .5), (SUN, 1.5), (sun(4), 1.4), (sun(6), .9), (LEN, .7))
    G1 = notes(gl, glass, .4, 3, .003)
    D1 = notes(dr, drop, .7, 4, .003)
    B1 = notes(bw, bowl, .15, 5, .0)
    beat = hits(hb, lambda i: kick(44, 0, .5), 0, [.7, .45]) + hits([HOLD + .4, HOLD + .68, HOLD + 1.3], lambda i: kick(42, 0), 0, [.55, .35, .5]) + hits([CRACK, RUSH, GO, SEAT, SUN], lambda i: boom(43.6, 3.4, i), 0, [1, .9, .9, .7, .7])
    sh = hits([sun(b, e) for b in range(6) for e in range(8)], lambda i: shaker(1, .16, i), .3, [.1, .2])
    air = riser(53.8, SUN, 300, 9000) * .9 + riser(FULL - 4, FULL, 300, 6000) * .4 + riser(28, RUSH, 300, 7000) * .6
    bed = (p1 * .5 + lp(p2, 2600) * .8 + v_ * .7) * swell
    ech = echo(G1 * .5 + D1 * .8 + ka * .4, 3 * E8, .5, 5, 4200)
    return desk(dict(glass=(G1, -19, .5), drops=(D1, -25, .8), bowls=(B1, -22, .2), bed=(bed, -20, .35), harp=(ha, -24, .6), kalimba=(ka, -22, .6), celli=(ce * swell, -23, .3), vibes=(vb, -27, .7), violins=(vi, -24, .6),
                     heart=(beat, -21, .05), shaker=(sh, -38, .2), air=(air, -29, .2), echo=(ech, -29, .3)), [(BAY(), -23, None)])


ALL = dict(felt=felt, workshop=workshop, whistle=whistled, glass=glassy)
if __name__ == '__main__':
    fx = effects()
    LEVEL = dict(glass=(.62, 3), felt=(.62, 8), workshop=(.75, 3), whistle=(.72, 4))     # tools and sea, and how much louder the night is
    for n in sys.argv[1:] or ALL:
        finish(ALL[n](), fx, name=n, out=OUT, fx_gain=LEVEL[n][0], lift=LEVEL[n][1])
