// The nine solutions, each as a small model on a plot of 640 x 460: what stands where, and the
// few seconds in which it shows what it does. The block called `key` is the one that matters
// (the button, the bar of the day, your place on Google) and it is the same block in all nine.
import { FACES } from './faces.js';

export const LOT = [640, 460];
const SLATE = [.185, .245, .345], STEEL = [.255, .340, .475], DEEP = [.125, .170, .245], PAPER = [.930, .915, .895], DAWN = [1, .675, .440], ROSE = [.780, .420, .440], DUSK = [.370, .430, .720];
// [left, top, width, depth], how tall, paint, face, and the rest
const b = (x, y, w, h, tall, paint = SLATE, face = null, more = {}) => ({ x, y, w, h, tall, paint, face, r: 11, glow: 0, foot: .1, ...more });
const f = (x, y, face, tall, paint, more) => b(x, y, FACES[face][0], FACES[face][1], tall, paint, face, more);
const DAY = { glow: .55 };

export const NINE = {
  // Opens with your products, photos, prices and policies already in.
  store: {
    blocks: {
      bar: f(24, 14, 'shopbar', .12, DEEP), photo: f(24, 118, 'bottle', .56, PAPER, { r: 14 }), name: f(310, 92, 'name', .24, SLATE),
      price: f(310, 190, 'price', .30, STEEL), small: f(468, 190, 'small', .24, SLATE), large: f(548, 190, 'large', .24, SLATE), key: f(310, 280, 'add', .52, DAWN, { ...DAY, r: 14 }),
      a: f(310, 376, 'delivery', .18, DEEP), c: f(470, 376, 'returns', .18, DEEP), item: b(560, 24, 24, 24, .01, DAWN, null, { r: 6 }),
    },
    play(p) {
      p.lamp(.5, ['street', 'photo', 'large', 'key'], { on: { large: () => p.set('large', { paint: STEEL, tall: .40 }), key: () => p.press('key') } });
      p.later(2.75, () => p.throw('key', 'item', { tall: .42 })); p.later(3.5, () => p.press('bar', .4));
      p.later(5.6, () => { p.set('item', { tall: .01 }); p.set('large', { paint: SLATE, tall: .24 }); });
    }, again: 6.6,
  },
  // The page says what the ad said, and asks for one thing.
  landing: {
    blocks: { ad: f(28, 60, 'ad', 1.10, PAPER, { r: 14 }), same: f(250, 36, 'same', .40, STEEL, { r: 14 }), dish: f(250, 186, 'dish', .30, PAPER, { r: 14 }), why: f(438, 186, 'why', .22, SLATE, { r: 14 }), key: f(250, 350, 'book', .60, DAWN, { ...DAY, r: 16 }) },
    play(p) { for (const [i, t] of [.4, 2.1, 3.2].entries()) p.lamp(t, [['street', -2.4 + i * .5], 'ad', 'same', 'key'], { on: { ad: () => p.press('ad', .5), same: () => p.press('same', .5), key: () => p.press('key', 1 + i * .25) }, quick: 1 + i * .2 }); }, again: 7.2,
  },
  // Says what you do in one screen, and anyone in the office can change it.
  website: {
    blocks: {
      bar: f(24, 14, 'sitebar', .12, DEEP), photo: f(24, 100, 'tools', .42, PAPER, { r: 14 }), say: f(420, 82, 'whatwe', .26, SLATE, { r: 14 }), key: f(420, 244, 'enquire', .44, DAWN, { ...DAY, r: 14 }),
      s1: f(24, 324, 'service1', .30, STEEL, { r: 14 }), s2: f(227, 324, 'service2', .30, SLATE, { r: 14 }), s3: f(430, 324, 'service3', .30, STEEL, { r: 14 }),
    },
    play(p) {
      const at = NINE.website.blocks; p.lamp(.5, ['street', 's1'], { on: { s1: () => p.press('s1') } });
      p.later(1.9, () => { p.set('s1', { x: at.s3.x }, 1.5); p.set('s3', { x: at.s1.x }, .7); }); p.lamp(2.8, [['s2'], 'photo'], { on: { photo: () => p.press('photo', 2.2) } });
      p.later(3.72, () => p.set('photo', { face: 'wood' })); p.later(6.6, () => { p.set('photo', { face: 'tools' }); p.set('s1', { x: at.s1.x }, .7); p.set('s3', { x: at.s3.x }, 1.5); });
    }, again: 7.6,
  },
  // Sales, stock and open tasks on one screen, fed by your own files.
  dashboard: {
    blocks: {
      hi: f(428, 34, 'morning', .18, DEEP, { r: 14 }), f1: f(24, 374, 'file1', .34, PAPER), f2: f(128, 374, 'file2', .34, PAPER), f3: f(232, 374, 'file3', .34, PAPER), f4: f(336, 374, 'file4', .34, PAPER),
      ...Object.fromEntries([.52, .74, .60, .92, .80].map((h, i) => [`c${i}`, b(30 + i * 64, 150, 48, 84, h, i % 2 ? DUSK : STEEL, null, { r: 9 })])), key: b(350, 150, 48, 84, .40, DAWN, null, { r: 9, ...DAY }),
      t1: f(428, 118, 'task', .24, SLATE), t2: f(428, 190, 'task', .24, SLATE), t3: f(428, 262, 'task', .24, SLATE), rest: b(30, 252, 368, 62, .12, DEEP, null, { r: 12 }),
    },
    play(p) {
      const tall = [[1.02, .84], [1.28, 1.10], [.92, 1.34], [1.56, 1.22]]; for (let i = 0; i < 4; i++) { p.later(.5 + i * .34, () => p.throw(`f${i + 1}`, `c${i}`, { tall: tall[i][0] }, .5)); p.later(.5 + i * .34, () => p.set(`f${i + 1}`, { tall: .05 })); }
      p.later(1.5, () => p.set('c4', { tall: 1.30 })); p.later(2.25, () => { p.set('key', { tall: 1.95 }); p.kick('key'); }); for (let i = 1; i < 4; i++) p.later(2.9 + i * .28, () => { p.set(`t${i}`, { face: 'done', tall: .36 }); p.press(`t${i}`, .5); });
      p.later(6.0, () => { for (let i = 1; i < 5; i++) { p.set(`f${i}`, { tall: .34 }, i * .06); if (i < 4) p.set(`t${i}`, { face: 'task', tall: .24 }, i * .06); } [.52, .74, .60, .92, .80].forEach((h, i) => p.set(`c${i}`, { tall: h }, i * .05)); p.set('key', { tall: .40 }, .3); });
    }, again: 7.0,
  },
  // Customers, orders, stock, leave and pay in one system, set up around your team.
  systems: {
    start: { customers: { x: -16, y: 4, tall: 1.05 }, orders: { x: 360, y: -4, tall: .26 }, stock: { x: -20, y: 270, tall: .72 }, leave: { x: 229, y: 280, tall: .18 }, key: { x: 468, y: 262, tall: .90 } },
    blocks: { customers: f(18, 30, 'customers', .46, SLATE, { r: 14 }), orders: f(330, 30, 'orders', .46, SLATE, { r: 14 }), stock: f(18, 240, 'stock', .46, SLATE, { r: 14 }), leave: f(225, 240, 'leave', .46, SLATE, { r: 14 }), key: f(432, 240, 'pay', .46, SLATE, { r: 14, glow: .1 }) },
    play(p) {
      const five = ['customers', 'orders', 'key', 'leave', 'stock'], on = { customers: [6, 7], orders: [-6, 7], stock: [6, -7], leave: [0, -7], key: [-6, -7] };
      for (const n of five) { const o = NINE.systems.blocks[n]; p.set(n, { ...NINE.systems.start[n], paint: SLATE }); p.set(n, { x: o.x + on[n][0], y: o.y + on[n][1], tall: .62 }, 1.2); }
      p.later(1.5, () => five.forEach((n) => p.press(n, .6)));
      p.lamp(1.8, ['street', ...[...five].reverse(), 'stock'], { on: Object.fromEntries(five.map((n) => [n, () => p.flash(n, n === 'key' ? DAWN : STEEL)])), quick: 1.25 });
    }, again: 7.8,
  },
  // An order is typed once and the rest fills itself in. AI writes the draft, a person approves it.
  automation: {
    start: { ...Object.fromEntries(['two', 'three', 'four', 'draft'].map((n) => [n, { tall: .08, shown: 0 }])), key: { tall: .22, glow: 0, paint: ROSE } },
    blocks: { one: f(28, 352, 'typed', .58, STEEL, { r: 14 }), two: f(28, 250, 'invoice', .58, SLATE, { r: 14 }), three: f(28, 148, 'stocked', .58, SLATE, { r: 14 }), four: f(28, 46, 'sent', .58, SLATE, { r: 14 }), draft: f(408, 46, 'draft', .66, PAPER, { r: 14 }), key: f(408, 326, 'approve', .56, DAWN, { ...DAY, r: 16 }) },
    play(p) {
      for (const n of ['two', 'three', 'four']) p.set(n, { tall: .08, shown: 0 }); p.set('draft', { tall: .08, shown: 0 }); p.set('key', { tall: .22, glow: 0, paint: ROSE });
      p.lamp(.55, ['street', 'one'], { on: { one: () => p.press('one', 1.2) } });
      ['two', 'three', 'four'].forEach((n, i) => p.later(1.75 + i * .26, () => { p.set(n, { tall: .58 + i * .16, shown: 1 }); p.kick(n); })); p.later(2.75, () => { p.set('draft', { tall: .84, shown: 1 }); p.kick('draft'); });
      p.later(3.3, () => p.set('key', { tall: .56, glow: .55, paint: DAWN })); p.lamp(3.9, [['draft'], 'key'], { on: { key: () => { p.press('key', 1.3); ['draft', 'four', 'three', 'two', 'one'].forEach((n, i) => p.later(.12 + i * .08, () => p.press(n, .45))); } } });
    }, again: 7.8,
  },
  // Titles, pages and product data written for what your customers type into Google.
  seo: {
    blocks: { ask: f(60, 388, 'query1', .34, STEEL, { r: 20 }), r1: f(60, 22, 'found', 1.34, SLATE, { r: 14 }), r2: f(60, 92, 'found', 1.06, SLATE, { r: 14 }), r3: f(60, 162, 'found', .78, SLATE, { r: 14 }), key: f(60, 302, 'yours', .24, DAWN, { ...DAY, r: 14 }), r5: f(60, 232, 'found', .50, SLATE, { r: 14 }) },
    play(p) { // the results are stairs: yours climbs them one at a time and the others step down. It stops at the second: nobody can promise the first place
      const y = [22, 92, 162, 232, 302], tall = [1.34, 1.06, .78, .50, .24], order = ['r5', 'r3', 'r2']; p.lamp(.4, ['street', 'ask'], { on: { ask: () => p.press('ask', .8) } });
      order.forEach((n, i) => p.later(1.5 + i * .52, () => { const to = 3 - i; p.set('key', { y: y[to], tall: tall[to] }); p.kick('key', 1.1); p.set(n, { y: y[to + 1], tall: tall[to + 1] }, .10); }));
      p.lamp(4.0, [['ask'], 'key'], { on: { key: () => p.press('key', 1.2) } });
      p.later(7.0, () => { p.set('ask', { face: p.odd ? 'query1' : 'query2' }); p.odd = !p.odd; p.press('ask', .8); p.set('key', { y: y[4], tall: tall[4] }); p.kick('key', .5); ['r1', 'r2', 'r3', 'r5'].forEach((n, i) => p.set(n, { y: y[i], tall: tall[i] }, .12 + i * .05)); });
    }, again: 7.9,
  },
  // We find what slows the store down, take it out and shorten the checkout.
  speed: {
    blocks: { way: b(24, 196, 592, 68, .05, DEEP, null, { r: 30 }), one: f(24, 155, 'way1', .34, STEEL, { r: 14 }), h1: f(144, 155, 'slow1', 1.20, SLATE, { r: 14 }), h2: f(264, 155, 'slow2', 1.66, SLATE, { r: 14 }), h3: f(384, 155, 'slow3', .96, SLATE, { r: 14 }), key: f(504, 155, 'way2', .50, DAWN, { ...DAY, r: 14 }) },
    play(p) {
      p.lamp(.4, [['one'], 'h1', 'h2', 'h3', 'key'], { on: { h1: () => p.press('h1', .5), h2: () => p.press('h2', .5), h3: () => p.press('h3', .5), key: () => p.press('key') }, quick: .62 });
      ['h1', 'h2', 'h3'].forEach((n, i) => p.later(4.5 + i * .22, () => p.set(n, { tall: 0, foot: -.3, shown: 0 }))); for (const t of [5.6, 6.1, 6.6, 7.1]) p.lamp(t, [['one'], { run: 'key' }], { on: { key: () => p.press('key', .8) } });
      p.later(8.6, () => ['h3', 'h2', 'h1'].forEach((n, i) => p.set(n, { tall: NINE.speed.blocks[n].tall, foot: .1, shown: 1 }, i * .08)));
    }, again: 9.6,
  },
  // Every step to the checkout is counted, so the page that loses the most people gets fixed first.
  conversion: {
    blocks: { s1: f(26, 170, 'step1', 1.86, STEEL, { r: 14 }), s2: f(147, 170, 'step2', 1.62, STEEL, { r: 14 }), s3: f(268, 170, 'step3', 1.40, STEEL, { r: 14 }), key: f(389, 170, 'step4', .46, DAWN, { ...DAY, r: 14 }), s5: f(510, 170, 'step5', .34, SLATE, { r: 14 }) },
    play(p) { // visitors hop from step to step; most of them fall at the same one, until it is fixed
      for (const [i, t] of [.4, 1.0, 1.6].entries()) p.lamp(t, [['s1'], 's2', 's3', ...(i === 1 ? ['key', 's5'] : [{ fall: [442, 400 + i * 20] }])], { on: { s2: () => p.press('s2', .3), s3: () => p.press('s3', .3), key: () => p.press('key', .5) }, quick: 1.2 });
      p.later(3.7, () => p.set('key', { tall: 1.26 })); p.later(3.7, () => p.kick('key')); p.later(3.95, () => p.set('s5', { tall: 1.14, paint: STEEL }));
      for (const t of [4.5, 4.95, 5.4, 5.85]) p.lamp(t, [['s1'], 's2', 's3', 'key', 's5'], { on: { s5: () => p.press('s5', .6) }, quick: 1.55 });
      p.later(8.4, () => { p.set('key', { tall: .46 }); p.set('s5', { tall: .34, paint: SLATE }, .1); });
    }, again: 9.2,
  },
};
