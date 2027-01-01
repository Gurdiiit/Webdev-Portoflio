// Eight small scenes for the dot display, one for each stop from first load to checkout. Each is
// 52 dots wide and 36 high and is drawn for a moment in time: `t` is the seconds since its stop began.
// A few dots, a few colours, one thing that happens.
import { write } from '../wall/dots.js';

export const CREAM = [250, 240, 226], PEACH = [255, 168, 112], ROSE = [255, 112, 128], VIOLET = [168, 104, 248], BLUE = [92, 122, 250], DIM = [88, 92, 114], FAINT = [58, 61, 78];

export class Pen {
  constructor(board, nx, ny) { Object.assign(this, { board, nx, ny, ox: 0, oy: 0, x0: 0, y0: 0, x1: nx, y1: ny }); }
  // everything after this is measured from x, y, and nothing is drawn outside w by h
  at(x, y, w = this.nx, h = this.ny) { this.ox = x; this.oy = y; return this.clip(0, 0, w, h); }
  clip(x, y, w, h) { this.x0 = x; this.y0 = y; this.x1 = x + w; this.y1 = y + h; return this; }
  dot(x, y, c, e = 255) { if (x < this.x0 || y < this.y0 || x >= this.x1 || y >= this.y1) return; const X = x + this.ox, Y = y + this.oy; if (X < 0 || Y < 0 || X >= this.nx || Y >= this.ny) return; const o = (Y * this.nx + X) * 4, b = this.board; b[o] = c[0]; b[o + 1] = c[1]; b[o + 2] = c[2]; b[o + 3] = e; }
  off(x, y, w, h, bare) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.dot(i, j, bare, 0); }
  // a box, filled or only its edge, with its corners cut round
  box(x, y, w, h, c, { r = 0, edge = 0, e = 255 } = {}) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(r - i - .5, i + .5 - (w - r), 0), dy = Math.max(r - j - .5, j + .5 - (h - r), 0), d = Math.hypot(dx, dy); if (r && d > r + .05) continue;
      if (edge && i >= edge && j >= edge && i < w - edge && j < h - edge && !(r && d > r - edge)) continue; this.dot(x + i, y + j, c, e);
    }
  }
  ring(x, y, r, c, wide = 1) { for (let j = -Math.ceil(r); j <= r + 1; j++) for (let i = -Math.ceil(r); i <= r + 1; i++) { const d = Math.hypot(i, j); if (d <= r + .3 && d > r + .3 - wide) this.dot(x + i, y + j, c); } }
  text(t, x, y, c, k = 1) { write(t, x, y, (a, b) => this.dot(a, b, c), k); }
  bits(rows, x, y, inks) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = inks[row[i]]; if (c) this.dot(x + i, y + j, c); } }); }
}

const cut = (s) => s.split('|');
const LAMP = cut('...sss...|..sssss..|.sssssss.|sssssssss|....b....|....b....|....b....|....b....|..bbbbb..');
const CUP = cut('|sssssss..|ssssssss.|sssssss.s|sssssss.s|ssssssss.|sssssss..|.sssss...|sssssssss'), CHAIR = cut('ss.......|ss.......|ss.......|ss.......|sssssssss|sssssssss|ss.....ss|ss.....ss|ss.....ss');
const PLANT = cut('s..s..s..|.s.s.s...|..sss..s.|s..s..s..|.ssssss..|...s.....|.bbbbbb..|..bbbb...|..bbbb...'), FRAME = cut('sssssssss|s.......s|s.s.....s|s.......s|s...b...s|s..bbb..s|s.bbbbb.s|sbbbbbbbs|sssssssss');
const BAG = cut('..sss..|.s...s.|sssssss|sssssss|sssssss|sssssss|sssssss'), DOWN = cut('..s..|..s..|..s..|sssss|.sss.|..s..'), TICK = cut('.......s|......ss|ss...ss.|.ss.ss..|..sss...|...s....');
// how many of something have come: one every `each` seconds from `from` on
const come = (t, from, each, most = 99) => Math.max(0, Math.min(most, Math.floor((t - from) / each) + 1));

// the lamp, large: shade, light, stem and foot, 27 wide and 34 high
function lamp(p, x, y, shade, lit = true) {
  for (let j = 0; j < 13; j++) { const w = Math.round(13.4 * Math.sqrt(1 - ((13 - j) / 13.6) ** 2)); for (let i = -w; i <= w; i++) p.dot(x + 13 + i, y + j, shade); }
  if (lit) for (let j = 14; j < 31; j++) { const w = Math.round(8 + (j - 14) * .30); for (let i = -w; i <= w; i++) if (((i + j) & 1) === 0 && Math.abs(i) > 1) p.dot(x + 13 + i, y + j, [255, 214, 160], 190); }
  for (let j = 13; j < 31; j++) for (let i = -1; i <= 0; i++) p.dot(x + 13 + i + (i < 0 ? 0 : 0), y + j, CREAM); p.box(x + 6, y + 31, 14, 3, CREAM, { r: 1 });
}

export const SCENES = {
  // somebody types what they want, and the page that is titled that way is the one they see
  google(p, t) {
    p.box(0, 0, 52, 11, CREAM, { r: 5, edge: 1 }); p.ring(6, 4, 2, CREAM); p.dot(8, 6, CREAM); p.dot(9, 7, CREAM); const n = come(t, .55, .14, 4); p.text('lamp'.slice(0, n), 14, 2, CREAM); if (n < 4 || (t * 2.2 | 0) % 2) p.box(15 + [0, 2, 8, 14, 20][n], 2, 1, 7, PEACH);
    const rows = come(t, 1.25, .1, 3), found = t > 1.8; for (let i = 0; i < rows; i++) { const y = 14 + i * 8, mine = !i && found; p.box(0, y, [34, 30, 37][i], 3, mine ? PEACH : DIM); p.box(0, y + 4, [38, 41, 33][i], 1, mine ? CREAM : FAINT); }
    if (found) p.bits(LAMP, 43, 13, { s: PEACH, b: CREAM });
  },
  // the page is there at once; what is heavy waits for its turn
  load(p, t) {
    p.box(0, 0, 25, 36, CREAM, { r: 4, edge: 1 }); const k = Math.min(1, Math.max(0, (t - .45) / .38)); p.box(3, 3, Math.round(19 * k), 1, PEACH);
    if (t > .78) { p.box(3, 6, 19, 14, PEACH); p.bits(LAMP, 8, 8, { s: CREAM, b: [60, 30, 30] }); } if (t > .86) { p.box(3, 22, 15, 2, CREAM); p.box(3, 25, 9, 1, DIM); } if (t > .94) p.box(3, 28, 19, 5, PEACH, { r: 1 });
    for (let i = 0; i < 3; i++) { const on = t > 1.7 + i * .38; p.box(31, i * 13, 21, 10, on ? [VIOLET, BLUE, ROSE][i] : FAINT, { r: 2, edge: on ? 0 : 1 }); }
  },
  // twelve things, then only those they meant, then the one
  menu(p, t) {
    const sort = [LAMP, CUP, CHAIR, PLANT, FRAME, CHAIR, LAMP, CUP, PLANT, LAMP, CUP, FRAME], ink = [PEACH, BLUE, VIOLET, BLUE, ROSE, BLUE, PEACH, VIOLET, VIOLET, PEACH, ROSE, BLUE], all = come(t, .15, .05, 12);
    for (let i = 0; i < all; i++) { const x = 1 + (i % 4) * 13.6 | 0, y = (i / 4 | 0) * 13 + 1, lit = sort[i] === LAMP; if (t > 1.15 && !lit) { p.box(x + 3, y + 3, 3, 3, FAINT, { r: 1 }); continue; } if (t > 2 && i !== 6) { p.bits(sort[i], x, y, { s: DIM, b: DIM }); continue; } p.bits(sort[i], x, y, { s: ink[i], b: CREAM }); }
    if (t > 2) p.box(26, 12, 13, 13, CREAM, { r: 3, edge: 1 });
  },
  // the shade they ask for, and the three other things they would ask at the counter
  product(p, t) {
    const at = t < 1.1 ? 0 : t < 2 ? 1 : 2, inks = [PEACH, VIOLET, BLUE]; lamp(p, 0, 1, inks[at]);
    for (let i = 0; i < 3; i++) { p.box(32 + i * 7, 2, 5, 5, inks[i], { r: 2 }); if (i === at) p.box(32 + i * 7, 9, 5, 1, CREAM); }
    for (let i = 0; i < 3; i++) { const y = 14 + i * 8, on = t > .5 + i * .22; p.box(43, y + 1, [9, 7, 8][i], 3, on ? CREAM : FAINT); if (on) p.bits(TICK, 32, y, { s: inks[at] }); }
  },
  // the page goes up, its button with it, and a small one comes in below
  sticky(p, t) {
    const up = come(t, .7, .2, 8) * 4, stuck = up > 20; // four rows at a time: lines land on lines, so only what changes turns
    p.box(9, 0, 34, 36, CREAM, { r: 4, edge: 1 }); p.clip(11, 2, 30, stuck ? 23 : 32);
    const y = 3 - up; p.box(13, y, 26, 14, VIOLET); p.bits(LAMP, 21, y + 3, { s: CREAM, b: CREAM }); p.box(13, y + 16, 26, 6, PEACH, { r: 2 }); for (let i = 0; i < 11; i++) p.box(13, y + 24 + i * 4, [26, 22, 25, 12, 26, 20, 24, 26, 14, 26, 21][i], 2, i % 4 ? DIM : CREAM);
    p.clip(0, 0, 52, 36); if (stuck) { p.box(11, 26, 30, 8, PEACH, { r: 2 }); p.bits(BAG, 14, 26, { s: [40, 24, 18] }); p.box(25, 29, 13, 2, [40, 24, 18]); }
  },
  // three lines to fill in, on one screen, and it is paid
  checkout(p, t) {
    for (let i = 0; i < 3; i++) { const y = i * 8, n = come(t, .35 + i * .42, .05, [7, 9, 6][i]), on = t > .75 + i * .42; p.box(0, y, 52, 7, on ? CREAM : DIM, { r: 2, edge: 1 }); for (let q = 0; q < n; q++) p.box(4 + q * 3, y + 3, 2, 1, CREAM); if (on) p.bits(TICK, 41, y, { s: PEACH }); }
    const paid = t > 1.95; p.box(0, 25, 52, 11, paid ? PEACH : FAINT, { r: 3 }); if (paid) p.text('Paid', 15, 27, [40, 24, 18]); else p.box(18, 30, 16, 1, DIM);
  },
  // the question is already written, and somebody answers
  whatsapp(p, t) {
    p.box(0, 0, 47, 14, CREAM, { r: 4, edge: 1 }); p.dot(2, 13, CREAM); p.dot(1, 14, CREAM); p.dot(0, 15, CREAM); p.dot(1, 15, CREAM); const s = 'In stock?', n = come(t, .3, .07, 9); p.text(s.slice(0, n), 3, 3, CREAM);
    if (t > 1.5) { p.box(22, 18, 30, 14, VIOLET, { r: 4 }); p.box(48, 31, 4, 3, VIOLET); p.text('Yes', 29, 21, CREAM); } else if (t > 1.05) for (let i = 0; i < 3; i++) if ((t * 5 | 0) % 3 >= i) p.box(36 + i * 5, 24, 2, 2, DIM);
    if (t > 2.1) { p.bits(TICK, 0, 23, { s: BLUE }); p.bits(TICK, 6, 23, { s: BLUE }); }
  },
  // eight bars for eight stops: where the most people leave, and what happens once that is put right
  tracking(p, t) {
    const was = [34, 31, 28, 25, 23, 12, 9, 7], now = [34, 31, 28, 26, 24, 21, 19, 18], n = come(t, .2, .09, 8), seen = t > 1.3, good = t > 2.15;
    for (let i = 0; i < n; i++) { const h = good ? now[i] : was[i], c = i < 5 ? BLUE : good ? PEACH : i === 5 && seen ? ROSE : DIM; p.box(1 + i * 6, 36 - h, 5, h, c, { r: 1 }); if (good && i > 4) p.box(1 + i * 6, 36 - h, 5, 2, CREAM, { r: 1 }); }
    if (seen && !good) p.bits(DOWN, 31, 14, { s: ROSE });
  },
};
// the eight names as they stand on the display, in one line or two
export const lines = (name) => { const w = name.split(' '); return w.length === 1 ? w : [w.slice(0, -1).join(' '), w.at(-1)]; };
