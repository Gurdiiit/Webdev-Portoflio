// The eight small stories, and two more for Solutions. Each shows one thing in five seconds:
// what happens, what we build for it, and what is there in the morning.
//
// Measures: from the middle of the floor, [across, up (negative), wide, high], in units of the
// room. The hero on a computer is a low wide room (1120 by 318), on a phone, and in Solutions
// everywhere, it is a compact one (354 by 236). k.narrow says which.
import shampoo from './pics/shampoo.webp';
import dining from '../../sites/img/tanjore-dining.webp';
import wordmark from '../../sites/img/tanjore-wordmark.webp';

const two = (a, b) => `<b>${a}</b><small>${b}</small>`;
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.6l4.2 4.2 8.8-9.4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// a pile: each new one falls on top, and the ones below feel it
function pile(k, list, x, w, h, gap = 6) {
  const all = [];
  return (from, html, kind = '', look = {}, time = .52) => {
    const i = all.length, t = k.day([x, -(h / 2 + i * (h + gap)), w, h], html, `bit--row ${kind}`, { layer: 2, feet: true, r: Math.min(h / 2, 22), ...look }); all.push(t);
    k.send(from, t, { time, then: () => all.slice(0, i).forEach((o, j) => o.knock((5 - (i - 1 - j) * 1.6) * t.unit)) }); return t;
  };
}

export const SCENES = {
  // Orders come in while you sleep.
  store: {
    time: 4.7,
    play(k) {
      const n = k.narrow;
      const tray = k.tray(n ? [-91, -115, 164, 214] : [-256, -152, 540, 276]);
      const photo = k.day(n ? [-91, -147, 142, 128] : [-414, -152, 192, 244], `<img src="${shampoo}" alt="">`, 'bit--shot', { r: n ? 17 : 20 });
      const name = k.words(n ? [-91, -68, 138, 16] : [-160, -226, 268, 64], n ? '<b>Herbal shampoo</b>' : two('Herbal shampoo', 'Reetha and honey, 210 ml'), n ? 'bit--small' : 'bit--name');
      const buy = k.dawn(n ? [-91, -35, 142, 38] : [-160, -66, 268, 68], 'Add to cart', 'bit--mid bit--key', { layer: 2 });
      k.enter([tray, photo, name, buy], 0, .07);
      const put = pile(k, null, n ? 91 : 304, n ? 166 : 448, n ? 58 : 78);
      [['1:20 am', 1.25], ['4:45 am', 2.05], ['6:10 am', 2.7]].forEach(([at, t]) => k.tap(buy, t, () => put(buy, `<span class="bit__shot"><img src="${shampoo}" alt=""></span>${two('New order', at)}`)));
    },
  },

  // The ad and the page say the same thing, and the names come in.
  landing: {
    time: 4.9,
    play(k) {
      const n = k.narrow, line = 'Free trial class, Saturday';
      const ad = k.day(n ? [-122, -174, 104, 116] : [-446, -176, 216, 208], `<small>Ad</small><b>${line}</b>`, 'bit--pad bit--ad', { r: n ? 18 : 24 });
      k.enter([ad], 0);
      const page = k.tray(n ? [34, -115, 188, 214] : [-60, -152, 470, 276]);
      const head = k.words(n ? [34, -166, 160, 80] : [-60, -206, 400, 120], `<b>${line}</b>`, 'bit--head');
      const go = k.dawn(n ? [34, -44, 156, 42] : [-60, -66, 400, 68], 'Save my place', 'bit--mid bit--key', { layer: 2 });
      k.tap(ad, .55, () => k.enter([page, head, go], 0 + k.t, .06, ad));
      const spots = n ? [[-143, -18], [-103, -18], [-123, -50], [-143, -82], [-103, -82]] : [[240, -36], [316, -36], [392, -36], [468, -36], [278, -102], [354, -102], [430, -102], [316, -168], [392, -168]];
      const who = ['A', 'R', 'M', 'K', 'S', 'D', 'P', 'N', 'V'];
      spots.slice(0, n ? 5 : 9).forEach(([x, y], i) => k.tap(go, 1.65 + i * (n ? .34 : .2), () => { const b = k.ball(x, y, n ? 17 : 34, { dawn: 0, light: 1, clear: 0, glow: 0 }, who[i], 'bit--ink bit--face'); k.send(go, b, { time: .5, then: () => 0 }); }));
      if (!n) { const say = k.words([354, -262, 330, 60], '<b>New sign-ups</b>', 'bit--say bit--mid'); k.enter([say], 2.6); }
    },
  },

  // Someone reads the page, presses once, and your phone rings.
  website: {
    time: 5,
    play(k) {
      const n = k.narrow;
      const tray = k.tray(n ? [-70, -115, 206, 214] : [-228, -152, 600, 276]);
      const photo = k.day(n ? [-70, -147, 184, 128] : [-376, -152, 272, 244], `<img src="${dining}" alt="">`, 'bit--fill', { r: n ? 17 : 20, light: .3 });
      const name = k.words(n ? [-116, -35, 92, 34] : [-90, -206, 250, 90], `<img src="${wordmark}" alt="">`, 'bit--mark');
      const call = k.dawn(n ? [-22, -35, 88, 38] : [-90, -66, 250, 68], 'Call us', 'bit--mid bit--key', { layer: 2 });
      k.enter([tray, photo, name, call], 0, .07);
      const cell = k.dark(n ? [106, -104, 118, 192] : [262, -140, 196, 252], `<small>Mobile</small><b>New client</b>`, 'bit--mid bit--phone', { layer: 2, r: n ? 26 : 36, bev: 14, feet: true });
      const yes = k.ball(n ? 106 : 262, n ? -42 : -62, n ? 19 : 29, { layer: 3, glow: .5 }, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.6l2.6 4.7-2 2.2c1 2.4 3.4 4.8 5.9 5.9l2.2-2 4.7 2.6c-.3 2.6-2.3 3.9-4.6 3.5C9.700 19.400 4.600 14.300 3.500 8.200 3.100 5.900 4.400 3.900 7 3.600z" fill="currentColor"/></svg>', 'bit--warm bit--icon');
      k.tap(call, 1.15, () => { cell.fly(call); k.at2(.16, () => yes.fly(call)); });
      // it rings, twice
      for (const t of [2.0, 2.75]) for (let i = 0; i < 6; i++) k.at(t + i * .075, () => { const s = i % 2 ? -1 : 1; cell.v.turn += s * (i ? 1.9 : 1) * 1.6; yes.push(s * 60, 0); if (i % 3 === 0) yes.knock(-3 * k.room.u); });
      const hello = k.day(n ? [84, -100, 184, 38] : [424, -128, 256, 76], n ? 'Do you cater for sixty?' : 'Do you cater for sixty?', 'bit--mid bit--talk', { layer: 4, r: 38 });
      k.at(3.45, () => { yes.knock(6 * k.room.u); hello.fly(cell, { time: .42 }); });
    },
  },

  // Five files fall down and stand up again as one picture.
  dashboard: {
    time: 4.6,
    play(k) {
      const n = k.narrow, names = ['Stores', 'Trade', 'Phone', 'WhatsApp', 'Website'], tall = n ? [82, 104, 66, 122, 140] : [120, 158, 96, 186, 222];
      const w = n ? 54 : 108, gap = n ? 9 : 24, x0 = n ? -126 : -470, step = w + gap, turn = [-.10, .07, -.05, .12, -.08], up = n ? [-60, -96, -52, -104, -62] : [-92, -150, -84, -168, -96];
      const files = names.map((t, i) => k.day([x0 + i * step, up[i], w, n ? 70 : 128], `<b>${t}</b><small>.csv</small>`, 'bit--file', { layer: 2, r: n ? 10 : 16, turn: turn[i], dawn: 0 }));
      k.enter(files, 0, .10);
      const tray = k.tray(n ? [0, -118, 348, 228] : [0, -158, 1080, 300]);
      k.at(1.35, () => tray.fly({ x: k.X(0), y: k.Y(-20) }, { time: .34 }));
      files.forEach((f, i) => k.at(1.62 + i * .10, () => {
        const h = tall[i]; f.label.classList.add('is-bar'); f.to({ turn: 0, y: k.Y(-(h / 2 + (n ? 14 : 20))), h: h * k.room.u / 2, w: (n ? 44 : 92) * k.room.u / 2, r: (n ? 10 : 18) * k.room.u, light: 0, dawn: 1, glow: .12 }, 'land'); f.v.h += 900 * k.room.u;
      }));
      const say = k.words(n ? [-62, -194, 190, 44] : [348, -158, 360, 190], two('Yesterday', 'Every channel is in.'), 'bit--say bit--big'); k.enter([say], 1.85);
      k.at(2.9, () => files.forEach((f, i) => { if (i < 4) { f.to({ dawn: .55, glow: 0 }); } else { f.to({ glow: .5 }); f.knock(-9 * k.room.u); } }));
    },
  },

  // Four places to look become one.
  systems: {
    time: 5,
    play(k) {
      const n = k.narrow, u = k.room.u, rows = [['Customers', 'Called back'], ['Orders', 'Packed'], ['Stock', 'Ordered again'], ['Leave', 'Approved']];
      const far = n ? [[-98, -178, 128, 74, -.12], [92, -150, 128, 74, .10], [-84, -62, 128, 74, .08], [100, -48, 128, 74, -.09]] : [[-430, -200, 240, 120, -.10], [-150, -84, 240, 120, .07], [150, -210, 240, 120, .06], [430, -98, 240, 120, -.11]];
      const W = n ? 170 : 516, H = n ? 108 : 138, near = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => [x * W * .507, -(n ? 118 : 156) + y * H * .512]);
      const parts = rows.map(([a, b], i) => { const [x, y, w, h, turn] = far[i]; return k.dark([x, y, w, h], `<b>${a}</b><small data-late>${b}</small>`, 'bit--cell', { r: 22, bev: 14, turn, layer: 1 }); });
      k.enter(parts, 0, .09);
      k.at(1.2, () => parts.forEach((p, i) => { const [x, y] = near[i]; p.goal.melt = 15 * u; p.to({ x: k.X(x), y: k.Y(y), w: W * u / 2, h: H * u / 2, turn: 0 }, 'slide'); }));
      // something is done in one place, and the next one knows
      const spot = (i) => [near[i][0] + W * .5 - (n ? 27 : 58), near[i][1] + (n ? H * .5 - 27 : 0)], beads = [0, 1, 2, 3].map((i) => k.ball(...spot(i), n ? 13 : 25, { layer: 3, glow: .5 }, TICK, 'bit--warm bit--icon'));
      const done = (i) => { parts[i].label.classList.add('is-done'); parts[i].knock(4 * u); };
      k.at(2.05, () => beads[0].fly({ x: k.X(0), y: k.Y(-340) }, { time: .42, then: () => done(0) }));
      [[0, 1], [1, 3], [3, 2]].forEach(([a, b], s) => k.at(2.8 + s * .44, () => beads[b].fly(beads[a], { time: .36, then: () => done(b) })));
    },
  },

  // Typed once.
  automation: {
    time: 5,
    play(k) {
      const n = k.narrow, u = k.room.u, line = '40 chairs for Mehta Traders';
      const field = k.day(n ? [0, -196, 330, 52] : [0, -250, 700, 76], '<span></span><i></i>', 'bit--type', { layer: 2, r: n ? 20 : 28 }); k.enter([field], 0);
      const say = field.label.firstChild; const type = (text, t, each = .034) => { for (let i = 0; i <= text.length; i++) k.at(t + i * each, () => { say.textContent = text.slice(0, i); if (i % 5 === 2) field.knock(1.2 * u); }); return t + text.length * each; };
      const jobs = ['Invoice', 'Stock', 'Delivery note'], xs = n ? [-118, 0, 118] : [-372, 0, 372], w = n ? 110 : 348, h = n ? 136 : 172, y = n ? -76 : -96;
      const cards = jobs.map((j, i) => k.tray([xs[i], y, w, h], `<b>${j}</b>`, 'bit--job')), ticks = jobs.map((_, i) => k.ball(n ? xs[i] : xs[i] + 118, n ? -44 : y, n ? 20 : 34, { layer: 3, glow: .45 }, TICK, 'bit--warm bit--icon'));
      k.enter(cards, .28, .07);
      const once = (text, t, each) => { const end = type(text, t, each) + .16; k.at(end, () => { field.knock(9 * u); }); ticks.forEach((b, i) => k.at(end + .04 + i * .09, () => { b.fly({ x: field.now.x + (i - 1) * 60 * u, y: field.now.y + field.now.h * .6 }, { time: .42, then: () => cards[i].knock(6 * u) }); })); return end + .7; };
      const next = once(line, .75); k.at(next + .55, () => { ticks.forEach((b) => { b.to({ dawn: .4, glow: .1 }); }); say.textContent = ''; });
      once('12 tables for Hill View School', next + .6, .02);
    },
  },

  // People fall off on the way to paying. Close the gap and they arrive.
  conversion: {
    time: 5.3,
    play(k) {
      const n = k.narrow, u = k.room.u, w = n ? 74 : 214, xs = n ? [-138, -54, 46, 138] : [-440, -208, 156, 440], hs = n ? [128, 110, 94, 128] : [150, 128, 108, 150], names = ['Google', 'Product', 'Cart', 'Paid'];
      const steps = names.map((t, i) => k.dark([xs[i], -hs[i] / 2, w, hs[i]], `<b>${t}</b>`, 'bit--step', { layer: 1, r: n ? 16 : 24, bev: 14, feet: true })); k.enter(steps, 0, .08);
      const r = n ? 11.5 : 21, hole = n ? -4 : -26, top = (i) => -hs[i] - r; let paid = 0;
      const people = (t, falls) => { // hops from step to step
        const b = k.ball(xs[0], top(0), r, { layer: 4, glow: .35 }); k.at(t, () => b.fly({ x: k.X(xs[0] - (n ? 60 : 160)), y: k.Y(n ? -236 : -330) }, { time: .36, then: () => steps[0].knock(3 * u) }));
        const hop = (i, at, x, y, then) => k.at(at, () => { const f = { x: b.now.x, y: b.now.y }; b.goal.x = k.X(x); b.goal.y = k.Y(y); b.fly(f, { time: .34, then }); });
        hop(1, t + .42, xs[1], top(1), () => steps[1].knock(3 * u));
        if (falls) hop(2, t + .84, hole, n ? 6 : 10, () => { b.gone = true; b.on = 0; });
        else { const i = paid++, up = i > 2; hop(2, t + .84, xs[2], top(2), () => steps[2].knock(3 * u)); hop(3, t + 1.26, xs[3] + (up ? i - 3.5 : i - 1) * r * 2.02, top(3) - (up ? r * 1.74 : 0), () => { steps[3].knock(5 * u); steps[3].to({ dawn: Math.min(1, steps[3].goal.dawn + .28), glow: Math.min(.4, steps[3].goal.glow + .1) }, 'land'); }); }
      };
      [.7, 1.0, 1.3].forEach((t) => people(t, true));
      const patch = k.dawn([(xs[1] + xs[2]) / 2, -(n ? 78 : 88), Math.abs(xs[2] - xs[1]) - w + (n ? 14 : 22), n ? 30 : 52], n ? '' : 'Guest checkout', 'bit--mid bit--key', { layer: 2, r: n ? 12 : 22 });
      k.at(2.35, () => patch.fly({ x: k.X(hole), y: k.Y(n ? -240 : -330) }, { time: .42, then: () => { steps[1].push(-90 * u, 0); steps[2].push(90 * u, 0); } })); if (n) k.enter([k.words([hole, -172, 160, 24], '<b>Guest checkout</b>', 'bit--mid')], 2.4);
      [2.75, 2.98, 3.2, 3.42, 3.62].forEach((t) => people(t, false));
    },
  },

  // Anything else: it listens.
  other: {
    time: 3.8,
    play(k) {
      const n = k.narrow, u = k.room.u, say = k.day(n ? [0, -138, 300, 110] : [0, -170, 620, 150], 'Tell us what you need.', 'bit--mid bit--loud', { r: 60, bev: 18 }); say.mute = true;
      const tail = [k.day(n ? [-96, -66, 40, 40] : [-196, -78, 58, 58], '', '', { r: 40, bev: 18, melt: 0 }), k.day(n ? [-126, -30, 20, 20] : [-240, -28, 28, 28], '', '', { r: 20 })]; k.enter([say, ...tail], 0, .09);
      const dots = [-1, 0, 1].map((i) => k.ball(i * (n ? 38 : 58), n ? -138 : -170, n ? 9 : 14, { layer: 3, dawn: 0, clear: 0, glow: 0 })); k.enter(dots, .45, .06, { x: k.X(0), y: k.Y(n ? -200 : -260) });
      for (let r = 0; r < 3; r++) dots.forEach((d, i) => k.at(1.15 + r * .5 + i * .09, () => d.push(0, -250 * u)));
      k.at(2.7, () => { dots.forEach((d) => { d.to({ w: 1, h: 1 }, 'calm'); k.at2(.16, () => { d.gone = true; }); }); say.knock(9 * u); k.at2(.13, () => { say.mute = false; say.age = 0; }); });
    },
  },

  // Two that only Solutions has a key for.
  seo: {
    time: 4.8,
    play(k) {
      const n = k.narrow, u = k.room.u, text = 'herbal shampoo'; const w = n ? 330 : 640, field = k.day([0, n ? -200 : -272, w, n ? 46 : 62], '<span></span><i></i>', 'bit--type', { layer: 2, r: 30 }); k.enter([field], 0);
      const say = field.label.firstChild; for (let i = 0; i <= text.length; i++) k.at(.6 + i * .05, () => { say.textContent = text.slice(0, i); if (i % 4 === 2) field.knock(1.2 * u); });
      const h = n ? 40 : 58, ys = [0, 1, 2, 3].map((i) => -(n ? 146 : 200) + i * (h + (n ? 7 : 9))), rows = ['A big marketplace', 'Another shop', 'A blog from 2016', 'Your store'].map((t, i) => k.dark([0, ys[i], w, h], `<b>${t}</b>`, 'bit--row', { layer: i === 3 ? 2 : 1, r: 18, bev: 10 })); k.enter(rows, 1.45, .06, field);
      k.at(2.7, () => { const y = rows[3]; y.to({ dawn: 1, glow: .4 }); y.label.classList.add('bit--warm'); });
      [2, 1].forEach((at, s) => k.at(2.95 + s * .3, /* stops at second: nobody can promise the first place */ () => { rows[3].to({ y: k.Y(ys[at]) }, 'land'); rows[3].knock(-3 * u); rows[at].to({ y: k.Y(ys[at + 1]) }, 'land'); }));
    },
  },
  speed: {
    time: 4.6,
    play(k) {
      const n = k.narrow, u = k.room.u, W = n ? 160 : 420, H = n ? 206 : 270, x = n ? 90 : 240, names = ['Before', 'After'];
      const pages = [-x, x].map((cx, i) => k.tray([cx, -H / 2 - 8, W, H], `<small>${names[i]}</small>`, 'bit--corner')); k.enter(pages, 0, .1);
      const part = (cx, i) => { const p = n ? [[0, -148, 136, 74], [0, -92, 136, 22], [-24, -64, 88, 22], [0, -30, 136, 32]] : [[-98, -140, 188, 200], [102, -206, 176, 34], [82, -160, 136, 34], [102, -72, 176, 60]], [a, b, c, d] = p[i]; return i === 3 ? k.dawn([cx + a, b, c, d], '', '', { layer: 2 }) : k.day([cx + a, b, c, d], '', '', { r: i ? 9 : 16, layer: 2, light: i ? .55 : 1 }); };
      const slow = [0, 1, 2, 3].map((i) => part(-x, i)), fast = [0, 1, 2, 3].map((i) => part(x, i));
      const wait = [-1, 0, 1].map((i) => k.ball(-x + i * (n ? 18 : 30), n ? -106 : -146, n ? 5 : 8, { dawn: 0, light: .8, clear: 0, glow: 0 })); k.enter(wait, .55, .05, { x: k.X(-x), y: k.Y(-H) }); for (let r = 0; r < 4; r++) wait.forEach((d, i) => k.at(1.05 + r * .55 + i * .09, () => d.push(0, -170 * u)));
      k.enter(fast, .95, .06, pages[1]); k.at(1.7, () => pages[1].knock(-6 * u)); k.at(3.2, () => wait.forEach((d) => { d.gone = true; })); k.enter(slow, 3.3, .22, pages[0]);
    },
  },
};
