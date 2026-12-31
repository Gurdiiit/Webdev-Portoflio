// What is painted on the wall. The front is a product page; its backs say what makes it sell.
// Places are in discs, measured from the page's top left corner.
import { write, wide } from '../wall/dots.js';
import { BACKS } from '../shared/words.js';

const INK = [250, 240, 226], LIME = [198, 255, 24], BAR = [[74, 96, 246], [150, 92, 238], [255, 118, 92], [255, 178, 84]];

// Where each part of the page is: x, y, wide, tall. `steps` is what turns over at each step of
// the telling: the part, where its words stand, how large they are and how many go on a line.
export const LAY = {
  desk: {
    page: [256, 160], photo: [111, 0, 145, 128], key: [181, 130, 66, 25], phone: [212, 22, 38, 82], center: [214, 142],
    steps: [null,
      { id: 'title', part: [0, 22, 111, 66], at: [12, 45], cut: [3, 2] },
      { id: 'photo', part: [111, 0, 145, 128], at: [120, 30], cut: [1, 2, 1], k: 2 },
      { id: 'shade', part: [0, 82, 150, 44], at: [12, 88], cut: [4], dots: [12, 104, 15, 8] },
      { id: 'buy', part: [0, 0, 256, 128], at: [22, 42], cut: [1, 2, 2], k: 2, past: [146, 0, 104, 126], stops: [70, 164] },
      { id: 'press', part: [0, 0, 256, 128], at: [172, 96], cut: [2, 2] }],
  },
  tall: {
    page: [84, 170], bare: [0, 0, 84, 17], photo: [0, 46, 84, 70], key: [42, 144, 38, 19], phone: [51, 72, 26, 42], center: [61, 153],
    steps: [null,
      { id: 'title', part: [0, 17, 84, 32], at: [7, 22], cut: [3, 2] },
      { id: 'photo', part: [0, 46, 84, 70], at: [7, 52], cut: [2, 2] },
      { id: 'shade', part: [0, 106, 84, 35], at: [7, 108], cut: [2, 2], dots: [7, 131, 9, 6] },
      { id: 'buy', part: [0, 0, 84, 140], at: [7, 112], cut: [2, 3], past: [0, 0, 84, 104], stops: [58, 128] },
      { id: 'press', part: [0, 0, 84, 140], at: [7, 108], cut: [2, 2] }],
  },
};
const SHADES = [[91, 58, 28], [28, 30, 34], [125, 138, 146]];

export class Boards {
  constructor(wall, { page, photo, still }, phone) {
    Object.assign(this, { wall, photo, phone, L: phone ? LAY.tall : LAY.desk });
    [this.pw, this.ph] = this.L.page; this.ox = Math.floor((wall.nx - this.pw) / 2); this.oy = Math.floor((wall.ny - this.ph) / 2);
    this.bare = wall.board();
    this.still = wall.lay(wall.board(), still, 0, 0, wall.nx, wall.ny); // at rest: the photo alone, as large as the wall
    const front = wall.lay(wall.board(), page, this.ox, this.oy, this.pw, this.ph), S = this.L.steps; if (this.L.bare) this.each(this.L.bare, (o) => { front[o] = 15; front[o + 1] = 42; front[o + 2] = 44; });
    this.label(front);
    // the page as customers see it, and the same page with one part turned over
    this.page = S.map((q) => { const b = front.slice(); if (q) { this.clear(b, q.part); this.say(b, q); } return b; });
    this.backs = wall.board(); for (const q of S.slice(1, 4)) { this.clear(this.backs, q.part); this.say(this.backs, q); } // what the pointer finds
    // the button, pressed: its face goes lime, its words stay
    const p = this.page[5]; this.each(this.L.key, (o) => { const l = p[o] + p[o + 1] + p[o + 2]; if (l > 620 || p[o + 3] < 20 || (p[o] < 40 && p[o + 1] < 70)) return; const d = l < 330; p[o] = d ? 24 : LIME[0]; p[o + 1] = d ? 34 : LIME[1]; p[o + 2] = d ? 14 : LIME[2]; });
  }
  // the words on the buy button, set in discs: a picture of small letters turns to mush
  label(b) {
    const p = this.phone, t = p ? 'Add' : 'Add to cart', [cx, cy] = this.L.center, w = wide(t), [x, y, a, c] = p ? [46, 147, 29, 13] : [186, 135, 56, 16];
    this.each([x, y, a, c], (o) => { b[o] = 227; b[o + 1] = 191; b[o + 2] = 134; b[o + 3] = 255; }); write(t, Math.round(cx - w / 2), Math.round(cy - 4), (i, j) => this.dot(b, i, j, [22, 40, 40]));
  }
  // The page further down, for the step where it scrolls and the buy bar stays: more frames,
  // a few lines, the lens close by. One long strip; each stop shows a window of it.
  further(frames) {
    const q = this.L.steps[4], [x, y, w, h] = q.past, z = 4, H = h + q.stops[1], c = Object.assign(document.createElement('canvas'), { width: w * z, height: H * z }), g = c.getContext('2d'), p = this.phone; g.imageSmoothingQuality = 'high';
    g.fillStyle = '#0f2a2c'; g.fillRect(0, 0, c.width, c.height); const box = (a, b, d, e, r) => { g.beginPath(); g.roundRect(a * z, b * z, d * z, e * z, r * z); }, m = p ? 6 : 4, iw = w - m * 2;
    const lines = (Y, ...ws) => ws.forEach((k, i) => { g.fillStyle = '#f3ead9b0'; box(m, Y + i * 5, iw * k, 2, 0); g.fill(); });
    const card = (X, Y, a, b, img) => { g.save(); box(X, Y, a, b, 4); g.clip(); g.fillStyle = '#f3ead9'; g.fillRect(X * z, Y * z, a * z, b * z); g.globalCompositeOperation = 'multiply'; const s = (a - 4) / 600; g.drawImage(img, 20, 150, 600, 240, (X + 2) * z, (Y + b / 2 - 120 * s) * z, 600 * s * z, 240 * s * z); g.restore(); };
    let Y = p ? 0 : 0; const ph = p ? 104 : 126; g.drawImage(this.photo, 560, 0, 520 * w / ph > 694 ? 694 : 520 * w / ph, 520, 0, 0, w * z, ph * z); Y = ph + (p ? 7 : 8);
    lines(Y, .62, .44); Y += p ? 14 : 16; const a = (iw - 4) / 2, b = p ? 30 : 38; card(m, Y, a, b, frames[0]); card(m + a + 4, Y, a, b, frames[1]); Y += b + 4; card(m, Y, a, b, frames[2]); card(m + a + 4, Y, a, b, frames[3]); Y += b + (p ? 7 : 8); lines(Y, .8, .7, .36); Y += p ? 19 : 21;
    g.save(); box(m, Y, iw, 70, 4); g.clip(); g.drawImage(this.photo, 630, 110, 330, 330 * 70 / iw, m * z, Y * z, iw * z, 70 * z); g.restore();
    this.down = q.stops.map((s) => { const o = this.page[4].slice(); return this.wall.lay(o, c, x + this.ox, y + this.oy, w, h, { crop: [0, s * z, w * z, h * z] }); });
  }
  dot(board, x, y, c, enamel = 255) { const X = x + this.ox, Y = y + this.oy; if (X < 0 || Y < 0 || X >= this.wall.nx || Y >= this.wall.ny) return; const o = (Y * this.wall.nx + X) * 4; board[o] = c[0]; board[o + 1] = c[1]; board[o + 2] = c[2]; board[o + 3] = enamel; }
  each([x, y, w, h], fn) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fn(((y + j + this.oy) * this.wall.nx + x + i + this.ox) * 4, x + i, y + j); }
  clear(board, part) { this.each(part, (o) => { for (let c = 0; c < 4; c++) board[o + c] = this.bare[o + c]; }); }
  say(board, { id, at: [x, y], cut, k = 1, dots }) {
    const all = BACKS[id].split(' '); let n = 0, row = 0;
    for (const c of cut) { write(all.slice(n, n + c).join(' '), x, y + row * (this.phone ? 11 : 12) * k, (a, b) => this.dot(board, a, b, INK), k); n += c; row++; }
    if (id === 'photo') this.device(board);
    if (dots) { const [X, Y, d, gap] = dots, r = d / 2 - .5; for (let q = 0; q < 4; q++) for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) { const l = Math.hypot(i - r, j - r); if (l > r + .35) continue; if (q < 3) this.dot(board, X + q * (d + gap) + i, Y + j, q === 1 && l > r - .55 ? [120, 124, 136] : SHADES[q]); else if (l > r - .75 || Math.abs(i - (d - 1 - j)) < .6) this.dot(board, X + q * (d + gap) + i, Y + j, INK, 170); } }
  }
  // the same picture, on the phone it is really seen on
  device(b) {
    const [x, y, w, h] = this.L.phone, r = this.phone ? 5 : 7, inside = (i, j, p) => { const q = Math.max(0, r - p), dx = Math.max(q - (i - p), i - (w - 1 - p - q), 0), dy = Math.max(q - (j - p), j - (h - 1 - p - q), 0); return i >= p && j >= p && i < w - p && j < h - p && dx * dx + dy * dy <= q * q + .3; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (inside(i, j, 0) && !inside(i, j, 1)) this.dot(b, x + i, y + j, INK);
    const m = this.phone ? 3 : 4, iw = w - m * 2, ih = Math.round(iw * .84), top = this.phone ? 5 : 8; this.wall.lay(b, this.photo, x + m + this.ox, y + top + this.oy, iw, ih, { crop: [606, 30, 580, 487] });
    const t = y + top + ih + (this.phone ? 3 : 5); for (let i = 0; i < iw * .7; i++) this.dot(b, x + m + i, t, INK, 150); for (let i = 0; i < iw * .45; i++) this.dot(b, x + m + i, t + (this.phone ? 2 : 3), INK, 150);
    const bh = this.phone ? 4 : 7, by = y + h - m - bh; for (let j = 0; j < bh; j++) for (let i = 0; i < iw; i++) if (!((j === 0 || j === bh - 1) && (i === 0 || i === iw - 1))) this.dot(b, x + m + i, by + j, [227, 191, 134]);
  }
  // The far side of the wall, where the orders land. Drawn the right way round for somebody
  // standing behind it, so it is written from right to left on the wall itself.
  // `up` is how far the last bar has come, in discs.
  dash(up = 0, bars = 1) {
    const b = this.wall.board(), W = this.pw, H = this.ph, put = (x, y, c, e) => this.dot(b, W - 1 - x, y, c, e), p = this.phone;
    const all = BACKS.order.split(' '), rows = [all.slice(0, 3).join(' '), all.slice(3).join(' ')], k = p ? 1 : 2, x0 = p ? 8 : 14, y0 = p ? 26 : 14;
    rows.forEach((t, i) => write(t, x0, y0 + i * 12 * k, (x, y) => put(x, y, INK), k));
    const n = p ? 8 : 14, w = p ? 6 : 12, gap = p ? 3 : 4.4, foot = p ? 146 : 132, tall = p ? 76 : 72, h = [.34, .46, .40, .55, .50, .62, .38, .58, .66, .52, .71, .64, .78, 1];
    for (let i = 0; i < n; i++) {
      const last = i === n - 1, X = Math.round(x0 + i * (w + gap)), high = last ? up : Math.round(h[p ? i * 1.5 | 0 : i] * tall * .86 * Math.min(1, Math.max(0, bars * 1.6 - i * .045)));
      for (let j = 0; j < high; j++) for (let q = 0; q < w; q++) put(X + q, foot - j, last ? LIME : BAR[Math.min(3, (j / tall * 4.4) | 0)]);
      for (let q = 0; q < w; q++) put(X + q, foot + 3, INK, 120);
    }
    this.last = { x: this.wall.nx / 2 - this.ox - (x0 + (n - 1) * (w + gap) + w / 2), foot: this.wall.ny / 2 - this.oy - foot, tall }; // on the wall
    return b;
  }
  // from the page's own places to a place on the wall
  at(x, y) { return [x + this.ox - this.wall.nx / 2, this.wall.ny / 2 - this.oy - y]; }
}
export { wide };
