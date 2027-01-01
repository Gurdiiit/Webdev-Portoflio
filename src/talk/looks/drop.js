// The scene for "One drop": a single drop of daybreak that becomes whatever is being asked
// about. A store when a store is chosen (and something goes in its cart), a search whose
// answer climbs to the top, a pile that grows with the budget, a pill as long as the business
// name. When the message has gone it takes it in, jumps out of the picture and comes back up
// as the sun.
//
// Every picture is a list of shapes on a stage 100 units wide and 62 high.
import { gel } from './gel.js';
import { art, trades } from '../art.js';
import { trade } from '../options.js';
import { sizeOf } from '../brief.js';

const G = [0, 0], D = [1, 0], W = [0, 1], K = [0, -1]; // grey gel, daybreak, near white, ink
const s = (x, y, w, h, r, tone = G, more) => ({ x, y, w, h, r, tone, ...more });
const dot = (x, y, d, tone = W) => s(x, y, d, d, d / 2, tone);
const bar = (x, y, w, h = 2.6, tone = W) => s(x + w / 2, y, w, h, h / 2, tone); // from its left end
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ---------- the pictures ---------- */
const rest = { id: 'rest', loose: 1.5, a: [dot(50, 31, 25, D), dot(46, 28, 17, D), dot(54, 34, 18, D), dot(53, 26, 13, D)] };

const things = {
  // something is bought: it goes up into the cart, and the bar at the foot comes in
  store: () => ({
    a: [s(50, 7, 86, 7, 3.5), s(29, 27, 44, 28, 5, D), s(73.500, 27, 39, 28, 5), ...range(4, (i) => s(17 + i * 22, 50.5, 20, 13.5, 4))],
    b: [dot(29, 27, 18, W), bar(12, 7, 10), bar(42, 7, 5, 1.8), bar(49, 7, 5, 1.8), bar(56, 7, 5, 1.8), dot(87.5, 7, 3.6, D), bar(58, 19.6, 23, 3.6), bar(58, 25.2, 16, 1.8), s(71, 34, 26, 7, 3.5, W), ...range(4, (i) => dot(17 + i * 22, 48.5, 6.5, i % 2 ? W : D)), ...range(4, (i) => bar(11.5 + i * 22, 54.5, 11, 1.6)), dot(71, 34, 0, D)].map((x, i) => (i === 0 ? { ...x, ring: 3 } : x)),
    then: [
      [760, (a, b) => { b[8].kick({ w: 60, h: -46 }); b[17].put({ x: 71, y: 34, w: 1 }).go({ w: 4.4, h: 4.4, r: 2.2, y: 24 }, [0.3, 0.3]); }],
      [900, (a, b) => { b[17].go({ x: 87.5, y: 7 }, [0.42, 0.1]).kick({ y: -80 }); }],
      [1160, (a, b) => { b[17].go({ w: 0, h: 0 }, [0.12, 0]); b[5].go({ w: 5.4, h: 5.4, r: 2.7 }, [0.34, 0.6]).kick({ w: 90, h: 90 }); }],
      [1300, (a, b) => {
        a[1].go({ y: 24.4, h: 23 }, [0.46, 0.3]); b[0].go({ y: 24.4 }, [0.46, 0.3]); carry(a, b, 2, { y: 24.4, h: 23 }, [0.46, 0.3]); b[8].go({ y: 30.6, h: 6.4 }, [0.46, 0.3]);
        range(4, (i) => carry(a, b, 3 + i, { y: 43.4, h: 11.6 }, [0.46, 0.36], i * 24));
        a[7].put({ x: 50, y: 74, w: 86, h: 8.6, r: 4.3, white: 1, dawn: 0 }).go({ y: 55.6 }, [0.5, 0.36], 40); for (const i of [18, 19, 20]) b[i].pin = a[7];
        b[18].put({ x: 12, y: 55.6, dawn: 1, white: 0, w: 5.4, h: 5.4, r: 2.7 }); b[19].put({ x: 31, y: 55.6, white: -1, w: 26, h: 2, r: 1 }); b[20].put({ x: 80, y: 55.6, white: -1, w: 17, h: 5, r: 2.5 }); b[20].go({}, [0.4, 0.5], 420).kick({ w: 30 });
      }],
    ],
  }),
  // one page, one button: it is pressed, and the enquiries come in
  landing: () => ({
    a: [s(50, 18, 42, 28, 5, D), s(50, 40.5, 42, 14, 4), s(50, 54, 42, 10, 4), s(85, 14, 0, 0, 0, W), s(85, 27, 0, 0, 0, W), s(85, 40, 0, 0, 0, W)],
    b: [bar(35, 11, 30, 3.8), bar(39, 16.6, 22, 2), s(50, 25.5, 25, 7, 3.5, W), dot(36, 40.5, 6, D), bar(42, 38.8, 20, 2), bar(42, 42.4, 13, 1.6), bar(34, 54, 32, 1.8)],
    then: [
      [720, (a, b) => { b[2].kick({ w: 70, h: -56 }); a[0].kick({ y: 14 }); }],
      ...[0, 1, 2].map((i) => [860 + i * 170, (a, b) => { if (!i) for (const n of [0, 1, 2]) carry(a, b, n, { x: 34 }, [0.5, 0.34], n * 30); a[3 + i].put({ x: 50, y: 25.5, r: 3 }).go({ x: 78 - (i % 2) * 5, y: 14 + i * 15.5, w: 29, h: 11.6, r: 5.8 }, [0.5, 0.4]); b[10 + i * 2].pin = b[11 + i * 2].pin = a[3 + i]; b[10 + i * 2].put({ x: 69.4 - (i % 2) * 5, y: 14 + i * 15.5, dawn: 1 }).go({ w: 6, h: 6, r: 3 }, [0.3, 0.4], 160); b[11 + i * 2].put({ x: 82.5 - (i % 2) * 5, y: 14 + i * 15.5, white: -1 }).go({ w: [15, 11, 13][i], h: 2.1, r: 1.05 }, [0.36, 0.2], 200); }]),
    ],
  }),
  // a company's site, whose blocks try out another order
  website: () => ({
    a: [s(50, 7, 86, 7, 3.5), s(50, 24, 86, 23, 5, D), ...range(3, (i) => s(20.300 + i * 29.7, 48.500, 26.6, 22, 5))],
    b: [bar(12, 7, 12), bar(56, 7, 7, 1.8), bar(65, 7, 7, 1.8), bar(74, 7, 7, 1.8), bar(14, 18.5, 40, 4.4), bar(14, 24.5, 26, 2), s(21.5, 30.6, 15, 4.6, 2.3, W), dot(78, 24, 14, W), ...range(3, (i) => dot(14 + i * 29.7, 43, 7, [W, D, W][i])), ...range(3, (i) => bar(10.5 + i * 29.7, 51.5, 17, 2)), ...range(3, (i) => bar(10.5 + i * 29.7, 55, 11, 1.6))],
    then: [
      [760, (a, b) => { swap(a, b, 2, 3); }],
      [1180, (a, b) => { swap(a, b, 3, 4); b[7].go({ x: 80, w: 17, h: 17, r: 8.5 }, [0.4, 0.5]); }],
    ],
  }),
  // the numbers of the day, still changing
  dashboard: () => {
    const rows = [[10, 15, 12, 19, 16, 23, 27], [13, 11, 18, 16, 24, 20, 30], [11, 17, 15, 24, 20, 27, 31]];
    return {
      a: [s(8, 31, 8.4, 56, 4.2), s(38.5, 12.5, 47, 19, 5, D), s(79.5, 12.5, 29, 19, 5), s(38.500, 41.5, 47, 35, 5), s(79.5, 41.5, 29, 35, 5)],
      b: [dot(8, 9, 4.4), dot(8, 16.5, 2.8), dot(8, 22, 2.8), bar(20, 9, 21, 3.8), bar(20, 15.500, 30, 2.200), dot(72.5, 12.5, 9.5), bar(80, 11, 9, 2.2), bar(80, 14.6, 6, 1.6), ...range(7, (i) => s(20.5 + i * 6, 55 - rows[0][i] / 2, 3.6, rows[0][i], 1.8, i === 6 ? W : D)), ...range(4, (i) => s(79.5, 30.5 + i * 7.400, 22, 4.4, 2.2, i === 1 ? D : W))],
      then: [1, 2].map((n) => [260 + n * 460, (a, b) => { rows[n].forEach((h, i) => b[8 + i].go({ h, y: 55 - h / 2 }, [0.42, 0.42], i * 26)); b[15 + ((n + 1) % 4)].kick({ w: 30 }); }]),
    };
  },
  // a customer moves on, from one list to the next
  systems: () => ({
    a: [s(50, 6.5, 87, 6.4, 3.2), ...range(4, (i) => s(16.800 + i * 22.15, 36.5, 20.4, 49, 5))],
    b: [bar(10, 6.5, 12), dot(89, 6.5, 3.4, D), ...[[0, 1, D], [0, 2, W], [1, 0, W], [2, 0, D], [2, 1, W], [3, 0, D], [0, 0, W]].map(([c, r, t]) => s(16.8 + c * 22.15, 20 + r * 10.5, 16.4, 8.4, 2.8, t))],
    then: [
      [700, (a, b) => { b[8].go({ y: 17 }, [0.24, 0.3]).kick({ w: 20 }); }],
      [860, (a, b) => { b[8].go({ x: 38.95, y: 20 }, [0.46, 0.3]); b[4].go({ y: 30.5 }, [0.4, 0.4], 40); b[2].go({ y: 20 }, [0.4, 0.4], 110); b[3].go({ y: 30.5 }, [0.4, 0.4], 150); }],
      [1330, (a, b) => { b[8].go({ x: 61.1 }, [0.46, 0.3]); b[4].go({ y: 20 }, [0.4, 0.4], 120); b[5].go({ y: 30.5 }, [0.4, 0.4], 40); b[6].go({ y: 41 }, [0.4, 0.4], 70); }],
      [1800, (a, b) => { b[8].go({ x: 83.25, dawn: 1, white: 0 }, [0.46, 0.3]); b[7].go({ y: 30.5 }, [0.4, 0.4], 40); b[5].go({ y: 20 }, [0.4, 0.4], 120); b[6].go({ y: 30.5 }, [0.4, 0.4], 150); }],
    ],
  }),
  // one thing sets off the next, and the pipe swells round it as it goes by
  automation: () => ({
    a: [s(17, 31, 24, 24, 7), dot(50, 31, 24, D), s(83, 31, 24, 24, 7), s(33.5, 31, 14, 3, 1.5), s(66.5, 31, 14, 3, 1.5), dot(17, 31, 0, G)],
    b: [bar(9.5, 26, 15, 2.200), bar(9.5, 31, 11, 2.2), bar(9.5, 36, 13, 2.2), s(79.6, 33.4, 8.4, 2.8, 1.4, W, { a: 45 }), s(85.6, 30.65, 15.2, 2.8, 1.4, W, { a: -49.9 }), dot(17, 31, 0, W), dot(50, 31, 9, W)],
    then: [0, 1250].flatMap((later, n) => [
      [660 + later, (a, b) => { a[0].kick({ w: -40, h: 40 }); b[5].put({ x: 24, y: 31, w: 1 }).go({ w: 6.500, h: 6.5, r: 3.2 }, [0.24, 0.3]); a[5].put({ x: 26, y: 31, w: 1, h: 1 }).go({ w: 10, h: 10, r: 5 }, [0.3, 0.2]); }],
      [780 + later, (a, b) => { b[5].go({ x: 50 }, [0.5, 0]); a[5].go({ x: 50 }, [0.5, 0]); }],
      [1080 + later, (a, b) => { a[1].kick({ w: 90, h: 90 }); b[6].go({ w: 11, h: 11, r: 5.5 }, [0.34, 0.6]).kick({ w: 60 }); b[5].go({ x: 80 }, [0.5, 0]); a[5].go({ x: 80 }, [0.5, 0]); }],
      [1420 + later, (a, b) => { b[5].go({ w: 0, h: 0 }, [0.12, 0]); a[5].go({ w: 0, h: 0 }, [0.2, 0]); a[2].kick({ w: 90, h: 90 }); a[2].go({ dawn: 1 }); b[3].kick({ w: 50 }); b[4].kick({ w: 70 }); if (!n) b[6].go({ w: 9, h: 9, r: 4.5 }); }],
    ]),
  }),
  // somebody searches, and the answer climbs to the top
  seo: () => ({
    a: [s(50, 10, 76, 13, 6.5, W), ...range(3, (i) => s(50, 26 + i * 12.6, 76, 10.8, 5, i === 2 ? D : G))],
    b: [s(20, 9.4, 6, 6, 3, K, { ring: 0.8 }), s(23, 12.6, 3.8, 1.5, 0.75, K, { a: 45 }), bar(28, 10, 0, 2.2, K), ...range(3, (i) => dot(19.5, 26 + i * 12.6, 5.6, i === 2 ? W : D)), ...range(3, (i) => bar(26, 24.5 + i * 12.6, [34, 28, 38][i], 2.4)), ...range(3, (i) => bar(26, 28.300 + i * 12.6, [20, 24, 26][i], 1.6))],
    then: [
      [420, (a, b) => { b[2].go({ x: 28 + 15, w: 30, h: 2.4, r: 1.2 }, [0.5, 0]); }],
      [980, (a, b) => { carry(a, b, 3, { y: 38.6 }, [0.36, 0.3]); carry(a, b, 2, { y: 51.2 }, [0.36, 0.3], 40); a[3].kick({ w: 46 }); }],
      [1300, (a, b) => { carry(a, b, 3, { y: 26 }, [0.36, 0.34]); carry(a, b, 1, { y: 38.6 }, [0.36, 0.3], 40); }],
      [1560, (a, b) => { a[3].go({ w: 82, h: 12.6, r: 6 }, [0.4, 0.5]).kick({ w: 60 }); }],
    ],
  }),
  // the needle goes round, quickly
  speed: () => {
    const n = 9, spot = (i, r) => { const t = Math.PI * (1 + i / (n - 1)); return [50 + Math.cos(t) * r, 45 + Math.sin(t) * r, (t * 180) / Math.PI]; };
    return {
      a: [s(50, 45, 78, 78, 39), s(50, 58, 34, 9, 4.500, D)],
      b: [...range(n, (i) => { const [x, y, t] = spot(i, 31); return s(x, y, 7, 2.6, 1.3, G, { a: t }); }), s(36, 45, 28, 3.4, 1.7, W, { a: 180 }), dot(50, 45, 8.5, W), bar(41, 58, 18, 2.4)],
      then: [
        [520, (a, b) => { turnTo(b[9], 306, [0.62, 0.42]); range(n, (i) => b[i].go({ dawn: 1, w: 8.6, h: 3.2 }, [0.3, 0.4], i * 34)); }],
        [1050, (a) => { a[1].kick({ w: 80, h: -30 }); }],
      ],
      on: (b) => { const t = b[9].a; b[9].x = b[9].to.x = 50 + Math.cos(t) * 14; b[9].y = b[9].to.y = 45 + Math.sin(t) * 14; },
    };
  },
  // of all who come in at the top, more get to the end
  conversion: () => {
    const wide = [88, 60, 38, 20], more = [88, 74, 60, 46], ys = [9, 24, 39, 54], col = [G, G, G, D];
    const spread = (w, n, i) => 50 + (i - (n - 1) / 2) * Math.min(7.6, (w - 8) / n);
    return {
      a: ys.map((y, i) => s(50, y, wide[i], 11.6, 5.8, col[i])),
      b: range(11, (i) => dot(spread(88, 11, i), 9, 4.6, W)),
      then: [
        [560, (a, b) => fallTo([1, 3, 5, 7, 9, 4], 1, 60, b, ys, spread)],
        [860, (a, b) => fallTo([3, 5, 7], 2, 38, b, ys, spread)],
        [1160, (a, b) => fallTo([5], 3, 20, b, ys, spread)],
        [1560, (a) => { a.slice(1, 4).forEach((p, i) => p.go({ w: more[i + 1] }, [0.5, 0.45], i * 60)); }],
        [1720, (a, b) => { fallTo([5, 3, 7, 1, 9], 3, 46, b, ys, spread); fallTo([4, 0, 10], 2, 60, b, ys, spread); fallTo([2, 6, 8], 1, 74, b, ys, spread); }],
      ],
    };
  },
  other: () => ({
    a: range(3, (i) => s(50, 31, 50, 11, 5.5, D, { a: 30 + i * 60 })), b: [dot(50, 31, 9)],
    then: [[40, (a) => a.forEach((p) => turnBy(p, 120, [0.9, 0.36]))]],
  }),
};
const fallTo = (who, row, w, b, ys, spread) => who.forEach((i, n) => b[i].go({ x: spread(w, who.length, n), y: ys[row] }, [0.44, 0.36], n * 28));
const turnTo = (p, deg, spring) => p.go({ a: (deg * Math.PI) / 180 }, spring);
const turnBy = (p, deg, spring) => { p.a -= (deg * Math.PI) / 180; p.go({}, spring); };
// a panel goes somewhere else and takes what lies on it along
function carry(a, b, i, to, spring, wait = 0) { const p = a[i], dx = (to.x ?? p.to.x) - p.to.x, dy = (to.y ?? p.to.y) - p.to.y; for (const c of b) if (c.on === p) { c.to.x += dx; c.to.y += dy; } p.go(to, spring, wait); }
function swap(a, b, i, j) { const x = a[i].to.x; carry(a, b, i, { x: a[j].to.x }, [0.5, 0.36]); carry(a, b, j, { x }, [0.5, 0.36], 40); a[i].kick({ y: -90 }); a[j].kick({ y: 60 }); }

/* what is asked after that */
const asked = {
  business(b, fit) {
    const text = b.business.trim(), show = text || 'Your business', f = fit(show, 9.4, 78);
    return { id: 'business', a: [s(50, 31, Math.max(26, f.wide + 15), 21, 10.5, D)], ink: [{ key: 'name', on: 0, text: show, size: f.size, dim: !text }] };
  },
  trade(b) {
    const pick = b.trade && trades[b.trade];
    if (pick) return { id: `trade-${b.trade}`, a: [s(50, 31, 42, 42, 12, D)], ink: [{ key: `t-${b.trade}`, on: 0, svg: pick, size: 27 }] };
    const all = trade.choices.slice(0, 10);
    return { id: 'trade', a: all.map((_, i) => s(14 + (i % 5) * 18, 20 + ((i / 5) | 0) * 21, 15.5, 17.5, 5, G)), ink: all.map((c, i) => ({ key: `t-${c.id}`, on: i, svg: trades[c.id], size: 10.5, light: true })) };
  },
  today(b) {
    const t = b.today;
    if (t === 'nothing') return { id: 'today-0', a: [dot(50, 31, 9, D), ...range(8, (i) => dot(50 + Math.cos(i * 0.785) * 19, 31 + Math.sin(i * 0.785) * 19, 4.500, G))], then: [[420, (a) => { a[0].go({ w: 17, h: 17, r: 8.5 }, [0.5, 0.5]); }]] };
    if (/sheets|paper/.test(t)) return { id: 'today-1', a: range(12, (i) => s(22.5 + (i % 4) * 18.400, 16 + ((i / 4) | 0) * 15, 16, 12.4, 3, i === 6 ? D : G)), b: range(12, (i) => bar(18 + (i % 4) * 18.4, 16 + ((i / 4) | 0) * 15, [8, 6, 9, 5][(i * 7) % 4], 2)) };
    if (/social|chat|market/.test(t)) return { id: 'today-2', a: [s(38, 19, 46, 15, 7.5, G), s(64, 37, 44, 15, 7.5, D), s(33, 54, 34, 11, 5.5, G)], b: [dot(23, 19, 6.5), bar(30, 17.4, 24, 2.2), bar(30, 21.2, 15, 1.8), bar(49, 35.4, 29, 2.2), bar(49, 39.200, 18, 1.8), bar(22, 54, 20, 2)] };
    return { id: 'today-3', a: [s(50, 31, 78, 52, 6, G), s(78, 48, 0, 0, 0, D)], b: [dot(17, 11.5, 2.6), dot(22, 11.5, 2.6), dot(27, 11.5, 2.6), bar(16, 21, 34, 4), bar(16, 27.5, 24, 2), bar(16, 32, 28, 2), s(24, 42, 16, 6, 3, W), s(70, 27, 28, 21, 4, W)], then: t ? [[360, (a) => { a[1].put({ x: 74, y: 46, r: 6 }).go({ x: 83, y: 50, w: 20, h: 20, r: 10 }, [0.5, 0.5]); }]] : [] };
  },
  size(b, _, list) {
    const at = Math.max(0, list.findIndex((c) => c.id === b.size)), [n, m, d] = [[3, 1, 17], [5, 2, 12.500], [7, 3, 9.5], [8, 4, 8.200]][Math.min(3, at)], gap = Math.min(d * 1.2, 84 / n);
    return { id: 'size', a: [s(50, 31, n * gap + 8, m * gap + 8, 7, G)], b: range(n * m, (i) => s(50 + ((i % n) - (n - 1) / 2) * gap, 31 + (((i / n) | 0) - (m - 1) / 2) * gap, d, d, d * 0.3, (i * 5) % 7 < 3 ? D : W)) };
  },
  matters(b) {
    const n = b.matters.length, tall = [40, 29, 21];
    return { id: 'matters', a: [50, 27.5, 72.5].map((x, i) => s(x, 57 - tall[i] / 2, 20.500, tall[i], 6, i < n ? D : G)), b: range(Math.max(0, Math.min(6, n - 3)), (i) => dot(20 + i * 12, 8, 6)), ink: range(3, (i) => ({ key: `n${i}`, on: i, text: String(i + 1), size: [15, 11, 9][i], light: i >= n, dim: i >= n })) };
  },
  site(b, fit) {
    const show = b.site.trim().replace(/^https?:\/\/(www\.)?/, '') || 'yourstore.com', f = fit(show, 7, 62);
    return { id: 'site', a: [s(50, 31, 86, 16, 8, W)], b: [s(17, 30.4, 7, 7, 3.5, K, { ring: 0.9 }), s(20.500, 34, 4.4, 1.7, 0.85, K, { a: 45 })], ink: [{ key: 'site', on: 0, text: show, size: f.size, dim: !b.site.trim(), x: 26, left: true }] };
  },
  when(b) {
    const at = { now: 1, soon: 6, later: 14 }[b.when], x = (i) => 25 + (i % 5) * 12.5, y = (i) => 28 + ((i / 5) | 0) * 11.5, i = at ?? 7;
    return { id: 'when', a: [s(50, 10, 68, 11, 5, D), s(50, 39, 68, 41, 6, G)], b: [s(x(i), y(i), b.when && at === undefined ? 58 : at === undefined ? 0 : 10, at === undefined ? 3 : 10, at === undefined ? 1.5 : 5, D), ...range(15, (n) => dot(x(n), y(n), 4, W)), bar(24, 10, 24, 3), dot(72, 10, 3.6), dot(77.5, 10, 3.6)] };
  },
  budget(b) {
    const n = b.budget === '' ? 1 : b.budget === 'unsure' ? 1 : 2 + Number(b.budget) * 2;
    return { id: 'budget', a: range(n, (i) => { const col = n > 4 ? i % 2 : 0, up = n > 4 ? (i / 2) | 0 : i; return s((n > 4 ? 33 : 50) + col * 34, 52 - up * 9.4, 31, 9.2, 4.6, D, { fall: true }); }), b: range(n, (i) => { const col = n > 4 ? i % 2 : 0, up = n > 4 ? (i / 2) | 0 : i; return bar((n > 4 ? 33 : 50) + col * 34 - 5, 52 - up * 9.4, 10, 2); }) };
  },
  name(b, fit) {
    const text = b.name.trim(), show = text || 'Your name', f = fit(show, 8, 50);
    return { id: 'name', a: [dot(20, 31, 25, D), s(37 + (f.wide + 14) / 2, 31, Math.max(24, f.wide + 14), 17, 8.5, W)], ink: [{ key: 'initial', on: 0, text: [...show][0].toUpperCase(), size: 14, dim: !text }, { key: 'who', on: 1, text: show, size: f.size, dim: !text }] };
  },
  reply(b) {
    if (b.reply === 'email') return { id: 'reply-mail', a: [s(50, 32, 66, 44, 7, W)], b: [s(36.200, 25.5, 35, 2.6, 1.3, K, { a: 36 }), s(63.8, 25.5, 35, 2.6, 1.3, K, { a: -36 }), dot(50, 36, 11, D)], then: [[520, (a, b2) => { b2[2].kick({ w: 60, h: 60 }); }]] };
    if (b.reply === 'call') return { id: 'reply-call', k: 1.7, a: [dot(50, 31, 54, D)], b: [s(47.6, 28.6, 31, 6.6, 3.3, W, { a: -45 }), s(42.3, 40.1, 8.6, 10, 3, W, { a: -45 }), s(59.1, 23.3, 8.6, 10, 3, W, { a: -45 })], then: [[460, ring], [980, ring]] };
    return { id: 'reply-chat', k: 2.2, a: [s(51, 27.5, 68, 36, 15, D), dot(27.5, 43, 13, D), dot(20.5, 51, 6, D)], b: b.reply ? [bar(27, 21.5, 40, 3.4), bar(27, 28, 30, 2.6), s(66.2, 37.2, 5.2, 1.8, 0.9, W, { a: 45 }), s(70.2, 35.45, 9.8, 1.8, 0.9, W, { a: -47.5 })] : range(3, (i) => dot(38 + i * 13, 27.5, 6.5)), then: b.reply ? [] : [0, 1, 2].map((i) => [500 + i * 120, (a, b2) => b2[i].go({}, [0.4, 0.6]).kick({ y: -90 })]) };
  },
  hours(b) {
    const h = { morning: 9, afternoon: 14.5, evening: 18.500, any: 12 }[b.hours] ?? 10, big = (h % 1) * 360 - 90, small = (h % 12) * 30 - 90, hand = (deg, l, w, t) => s(50 + (Math.cos((deg * Math.PI) / 180) * l) / 2, 31 + (Math.sin((deg * Math.PI) / 180) * l) / 2, l, w, w / 2, t, { a: deg });
    return { id: `hours-${b.hours}`, a: [dot(50, 31, 54, G)], b: [...range(12, (i) => dot(50 + Math.cos(i * 0.5236) * 21.500, 31 + Math.sin(i * 0.5236) * 21.5, i % 3 ? 2 : 3.6, W)), hand(big, 18, 2.6, W), hand(small, 13, 3.6, D), dot(50, 31, 6, W)] };
  },
  note: (b) => sheet('note', b.note),
  problem: (b) => sheet('problem', b.problem),
};
// a sheet of paper that fills with lines as it is written on
const sheet = (id, text) => {
  const n = Math.max(1, Math.min(8, Math.ceil(text.trim().length / 14)));
  return { id, a: [s(50, 31, 54, 54, 7, W)], b: range(n, (i) => bar(31, 12 + i * 5.7, i === n - 1 ? 10 + ((text.length * 2) % 26) : [38, 34, 37, 30][i % 4], 2.200, i ? K : D)) };
};
const ring = (a, b) => { a[0].kick({ w: 90, h: 90 }); b.slice(0, 3).forEach((p) => p.go({}, [0.34, 0.8]).kick({ a: 5, x: 44, y: -30 })); };
const at = { phone: 'reply', email: 'reply', from: null, own: null, kind: 'need' };

/* ---------- the scene ---------- */
export function drop(root, brief) {
  root.classList.add('tk-dropstage');
  const layer = document.createElement('div'), pen = document.createElement('canvas').getContext('2d');
  layer.className = 'tk-ink'; root.append(layer);
  // how large a word can be written, in units of the stage
  const fit = (text, size, most) => { pen.font = `640 100px "Onest", system-ui, sans-serif`; const wide = pen.measureText(text).width / 100 * 0.965; const z = Math.min(size, most / wide); return { size: z, wide: wide * z }; };

  /* words and drawings lie on a shape and go where it goes */
  let marks = [];
  const ink = {
    show(pic) {
      const old = marks.slice(); marks = [];
      for (const w of pic.ink || []) {
        let m = old.find((x) => x.key === w.key && !x.gone);
        if (m) old.splice(old.indexOf(m), 1);
        else { m = { key: w.key, el: document.createElement('span'), in: 0, wait: 0.13 + (w.on || 0) * 0.02 }; if (w.svg) m.el.innerHTML = w.svg; layer.append(m.el); }
        Object.assign(m, w, { gone: false }); m.el.className = `${w.light ? 'is-light' : ''} ${w.dim ? 'is-dim' : ''}`;
        if (w.text !== undefined) spell(m, w.text);
        marks.push(m);
      }
      for (const m of old) { m.gone = true; m.el.remove(); }
    },
    hide() { for (const m of marks) { m.gone = true; m.el.classList.add('is-gone'); const { el } = m; setTimeout(() => el.remove(), 120); } marks = []; },
    move(a, u, dt) {
      for (const m of marks) {
        const p = a[m.on]; m.wait -= dt; if (m.wait < 0) m.in += dt;
        const t = Math.min(1, m.in / 0.34), grown = m.in <= 0 ? 0 : 1 - Math.exp(-7 * t) * Math.cos(9 * t), fx = p.to.w ? p.w / p.to.w : 1, fy = p.to.h ? p.h / p.to.h : 1;
        m.el.style.opacity = m.in > 0 ? 1 : 0; m.el.style.fontSize = `${(m.size * u).toFixed(2)}px`;
        const x = m.left ? p.dx + (m.x - p.to.x) * fx * u : p.dx, sq = Math.max(0.6, Math.min(1.4, fy));
        m.el.style.transform = `translate(${x.toFixed(2)}px,${p.dy.toFixed(2)}px) translate(${m.left ? 0 : -50}%,-50%) scale(${(grown * Math.min(1.25, m.left ? 1 : fx)).toFixed(4)},${(grown * sq).toFixed(4)})`;
      }
    },
  };
  // letters come up one at a time, as they are typed
  function spell(m, text) {
    const now = [...text], was = m.letters || []; let same = 0;
    while (same < now.length && same < was.length && was[same].textContent === now[same]) same++;
    was.splice(same).forEach((el) => el.remove());
    const typed = m.letters && now.length - same < 4;
    m.letters = was; now.slice(same).forEach((c) => { const i = document.createElement('i'); i.textContent = c; if (c === ' ') i.className = 'is-gap'; else if (typed) i.classList.add('is-new'); m.el.append(i); was.push(i); });
  }

  const g = gel(root, { ink });
  let on = 'rest', last = brief.get('need').at(-1) || '';
  const picture = () => {
    const b = brief.all;
    if (on === 'need') return last ? { id: `need-${last}`, ...things[last]() } : rest;
    return on === 'rest' ? rest : asked[on](b, fit, sizeOf(b)?.choices || []);
  };
  // more than one thing chosen: they stay along the foot of the picture, a bead for each
  const beads = document.createElement('div'); beads.className = 'tk-beadline'; root.append(beads);
  function shelf(need) {
    const have = [...beads.children];
    for (const el of have) if (need.length < 2 || !need.includes(el.dataset.id)) el.remove();
    if (need.length < 2) return;
    for (const id of need) if (!beads.querySelector(`[data-id="${id}"]`)) { const el = document.createElement('span'); el.dataset.id = id; el.innerHTML = art[id]; beads.append(el); }
    for (const el of beads.children) el.classList.toggle('is-now', el.dataset.id === last);
  }
  function look(key) { on = key; const need = brief.get('need'); shelf(need); g.zoom(need.length > 1 ? 0.83 : 1); g.show(picture()); }

  /* it follows what is being answered, and what is about to be */
  const heard = (key, value, was) => {
    if (key === '*') { last = ''; sent = false; g.rise(0); look('rest'); return; }
    if (key === 'need') { const added = value.find((id) => !was?.includes(id)); last = added || value.at(-1) || ''; look(last ? 'need' : 'rest'); return; }
    const to = key in at ? at[key] : key; if (!to) return;
    if (to === 'need') { look('need'); g.a.forEach((p) => p.w > 1 && p.kick({ w: 46, h: -46 })); return; }
    look(to);
  };
  const off = brief.on(heard);
  const page = root.closest('[data-talk-page]') || root.ownerDocument;
  const near = (e) => {
    const el = e.target.closest?.('[data-slot], [data-drop], [data-pick], [data-budget]'); if (!el) return;
    const name = el.dataset.slot || el.dataset.drop || el.dataset.pick || 'budget', to = name.startsWith('kind') ? 'need' : name in at ? at[name] : name;
    if ((asked[to] || to === 'need') && to !== on) look(to);
  };
  page.addEventListener('focusin', near);

  let sent = false;
  async function send() {
    if (sent) return; sent = true; ink.hide(); beads.replaceChildren();
    const [first, ...others] = g.a, all = g.a, go = (ms) => new Promise((r) => { setTimeout(r, ms); });
    // it swallows, sinks, and is gone over the top
    g.show({ id: 'gulp', a: [dot(50, 33, 24, D)] }); await go(170);
    first.kick({ w: 150, h: -120 }); g.wake(); await go(230);
    first.go({ w: 32, h: 13, y: 45, r: 6.500 }, [0.24, 0]); g.wake(); await go(190);
    first.go({ x: 118, y: -30, w: 17, h: 17, r: 8.5 }, [0.62, 0]).kick({ y: -330, x: 40 });
    others.slice(0, 4).forEach((p, i) => p.put({ x: 50, y: 44, dawn: 1, white: 0, w: 1 }).go({ x: 118, y: -30, w: 9 - i * 1.8, h: 9 - i * 1.8, r: 4.5 }, [0.72 + i * 0.09, 0], 24 * i).kick({ y: -250 + i * 34 }));
    g.pull(0.9); g.wake(); await go(560);
    // and comes back up as the sun, with the name on it
    const name = brief.get('business').trim() || brief.get('name').trim(), f = name && fit(name, 11, 62);
    all.forEach((p) => p.put({ x: 50, y: 100, w: 0, h: 0 }));
    g.rise(1); root.classList.add('is-risen');
    first.put({ x: 50, y: 104, w: 66, h: 66, r: 33, dawn: 1, white: 0 });
    g.zoom(1);
    g.show({ id: 'sun', spring: [1, 0.34], a: [dot(50, 47, 72, D)], ink: name ? [{ key: 'sun', on: 0, text: name, size: f.size }] : [] }, { straight: true });
  }
  if (brief.get('need').length) look('need'); else look('rest');
  document.fonts?.load?.('640 20px "Onest"').then(() => { if (!sent) look(on); });
  return {
    sent(state) { if (state !== 'failed') send(); },
    gone() { off(); page.removeEventListener('focusin', near); g.gone(); layer.remove(); beads.remove(); root.classList.remove('tk-dropstage', 'is-risen'); },
  };
}
