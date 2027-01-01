// Draws with discs. One pixel of the canvas it is given is one disc on the wall, so nothing here
// is ever smoothed: every shape is whole discs. Pictures are laid out on a stage 72 wide and 64
// high; the pen fits that stage into the discs there are, on a phone or on a wall.
import sheet from './img/wall.webp';

export const LIME = '#d2ff3a', INK = '#eef0f6', SOFT = '#98a0ba', DIM = '#414860', COAL = '#171a23', PAPER = '#f3eee4', SAND = '#d9d0bf', ROSE = '#ff6f6a';
const SKY = [[255, 198, 140], [255, 138, 116], [222, 110, 164], [146, 124, 255], [98, 130, 255]];
export const dawn = (f) => {
  const x = Math.min(0.999, Math.max(0, f)) * (SKY.length - 1), i = Math.floor(x), m = x - i;
  return `rgb(${SKY[i].map((v, k) => Math.round(v + (SKY[i + 1][k] - v) * m)).join()})`;
};
export const ease = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

// The portrait and the products, already as small as the wall needs them.
export const PHOTOS = { me: [0, 0, 152, 152], shampoo: [153, 1, 121, 150], frame: [305, 1, 150, 125], dosa: [457, 1, 121, 150], tool: [609, 1, 120, 150], coasters: [1, 153, 150, 150], table: [153, 153, 150, 150], frame2: [305, 153, 150, 125], drill: [457, 153, 150, 64], frame3: [609, 153, 150, 125] };
export const photos = new Image();
export const loaded = new Promise((done) => { photos.onload = () => done(true); photos.onerror = () => done(false); });
photos.src = sheet;

// Letters come from the dot font itself, read once dot by dot. One dot is one disc.
const EXTRA = { '%': ['XX  X', 'XX  X', '   X ', '  X  ', ' X   ', 'X  XX', 'X  XX'] };
const glyphs = new Map(), S = 4;
let press;
export const lettersReady = document.fonts.load('800 40px Doto', 'AaBb09').catch(() => {});
function glyph(ch) {
  if (glyphs.has(ch)) return glyphs.get(ch);
  let dots = [];
  if (EXTRA[ch]) EXTRA[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === 'X') dots.push([i, j]); }));
  else if (ch !== ' ') {
    press ||= Object.assign(document.createElement('canvas'), { width: 6 * S, height: 11 * S }).getContext('2d', { willReadFrequently: true });
    press.clearRect(0, 0, 6 * S, 11 * S);
    press.font = `800 ${10 * S}px Doto`; press.textBaseline = 'alphabetic'; press.fillStyle = '#fff';
    press.fillText(ch, 0, 7 * S);
    const { data } = press.getImageData(0, 0, 6 * S, 11 * S);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) {
      // the middle four pixels of the dot
      let a = 0; for (const [dx, dy] of [[1, 1], [2, 1], [1, 2], [2, 2]]) a += data[((j * S + dy) * 6 * S + i * S + dx) * 4 + 3];
      if (a > 420) dots.push([i, j]);
    }
  }
  if (document.fonts.check('800 40px Doto')) glyphs.set(ch, dots);
  return dots;
}

export class Pen {
  /** room: discs left free on every side [left, top, right, bottom] */
  use(c, cols, rows, room) {
    const [l, top, r, b] = room, w = cols - l - r, h = rows - top - b;
    this.c = c; this.cols = cols; this.rows = rows;
    this.side = l > 12; this.free = this.side ? (cols + l - 6) / 2 : cols / 2; // the middle of what is not under the words
    this.u = Math.min(w / 72, h / 64);
    this.x0 = l + (w - 72 * this.u) / 2; this.y0 = top + (h - 64 * this.u) / 2;
    this.big = this.u > 1.25; this.tall = h / this.u; // the free height, never less than 64
    c.imageSmoothingQuality = 'high';
    return this;
  }
  X(x) { return Math.round(this.x0 + x * this.u); }
  Y(y) { return Math.round(this.y0 + y * this.u); }

  fill(color) { this.c.fillStyle = color; this.c.fillRect(0, 0, this.cols, this.rows); }
  box(x, y, w, h, color, r = 0) {
    const { c } = this, a = this.X(x), b = this.Y(y), W = this.X(x + w) - a, H = this.Y(y + h) - b;
    if (W <= 0 || H <= 0) return;
    c.fillStyle = color;
    const q = r ? Math.min(Math.round(r * this.u), W >> 1, H >> 1) : 0;
    for (let i = 0; i < q; i++) {
      const d = q - i - 0.5, cut = Math.round(q - Math.sqrt(q * q - d * d));
      c.fillRect(a + cut, b + i, W - 2 * cut, 1); c.fillRect(a + cut, b + H - 1 - i, W - 2 * cut, 1);
    }
    c.fillRect(a, b + q, W, H - 2 * q);
  }
  // only its edge, one disc wide
  frame(x, y, w, h, color, r = 0, inside = null) {
    this.box(x, y, w, h, color, r);
    const { c } = this, a = this.X(x) + 1, b = this.Y(y) + 1, W = this.X(x + w) - a - 1, H = this.Y(y + h) - b - 1, q = r ? Math.max(0, Math.min(Math.round(r * this.u) - 1, W >> 1, H >> 1)) : 0;
    const cut = (i) => (i < q ? Math.round(q - Math.sqrt(q * q - (q - i - 0.5) ** 2)) : 0);
    for (let i = 0; i < H; i++) { const k = cut(Math.min(i, H - 1 - i)); if (inside) { c.fillStyle = inside; c.fillRect(a + k, b + i, W - 2 * k, 1); } else c.clearRect(a + k, b + i, W - 2 * k, 1); }
  }
  dot(x, y, r, color, hole = 0) {
    const { c } = this, cx = this.x0 + x * this.u, cy = this.y0 + y * this.u, R = r * this.u, I = hole * this.u;
    c.fillStyle = color;
    for (let j = Math.floor(cy - R); j <= cy + R; j++) {
      const d = j + 0.5 - cy, s = R * R - d * d; if (s <= 0) continue;
      const h = Math.sqrt(s), a = Math.round(cx - h), b = Math.round(cx + h), k = I * I - d * d;
      if (k > 0) { const m = Math.sqrt(k), p = Math.round(cx - m), q = Math.round(cx + m); c.fillRect(a, j, p - a, 1); c.fillRect(q, j, b - q, 1); } else c.fillRect(a, j, b - a, 1);
    }
  }
  line(x1, y1, x2, y2, color, w = 1) {
    const { c } = this, a = this.X(x1), b = this.Y(y1), dx = this.X(x2) - a, dy = this.Y(y2) - b, n = Math.max(Math.abs(dx), Math.abs(dy), 1);
    c.fillStyle = color;
    for (let i = 0; i <= n; i++) c.fillRect(Math.round(a + (dx * i) / n), Math.round(b + (dy * i) / n), w, w);
  }
  /** Words, in whole dots, as large as the box allows. Returns the size of one dot in discs. */
  say(text, x, y, w, h, color, { align = 'left', k = 0, max = 4, shown = 1e9 } = {}) {
    const { c, u } = this, n = [...text], W = w * u, H = h * u;
    k ||= Math.max(1, Math.min(max, Math.floor((W + 1) / (n.length * 6 - 1)), Math.floor((H + 0.5) / 7)));
    const wide = (n.length * 6 - 1) * k, left = this.x0 + x * u, a = Math.round(align === 'left' ? left : align === 'center' ? left + (W - wide) / 2 : left + W - wide), b = Math.round(this.y0 + y * u + (H - 7 * k) / 2);
    n.forEach((ch, i) => {
      if (i >= shown) return;
      c.fillStyle = typeof color === 'function' ? color(i, n.length) : color;
      for (const [gx, gy] of glyph(ch)) c.fillRect(a + (i * 6 + gx) * k, b + gy * k, k, k);
    });
    this.end = (a + Math.min(shown, n.length) * 6 * k - this.x0) / u; // where the next letter would go
    return k;
  }
  // lines of dot letters, spread over the height there is
  list(lines, gap, draw) { const h = Math.min(gap, this.tall / lines.length), y = 32 - (h * lines.length) / 2; lines.forEach((line, i) => draw(line, y + i * h, h, i)); }
  // a photo inside a box; `fill` crops it, otherwise it is shown whole
  photo(name, x, y, w, h, fill = false) {
    const { c } = this, [sx, sy, sw, sh] = PHOTOS[name], a = this.X(x), b = this.Y(y), W = this.X(x + w) - a, H = this.Y(y + h) - b;
    if (!photos.naturalWidth || W <= 0 || H <= 0) return;
    if (fill) { const s = Math.max(W / sw, H / sh), cw = W / s, ch = H / s; c.drawImage(photos, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, a, b, W, H); } else { const s = Math.min(W / sw, H / sh), dw = Math.round(sw * s), dh = Math.round(sh * s); c.drawImage(photos, sx, sy, sw, sh, a + ((W - dw) >> 1), b + ((H - dh) >> 1), dw, dh); }
  }
  tick(x, y, s, color) { this.line(x, y + s * 0.5, x + s * 0.35, y + s * 0.85, color, this.big ? 2 : 1); this.line(x + s * 0.35, y + s * 0.85, x + s, y, color, this.big ? 2 : 1); }
  // the customer: the one thing on the wall that is lime
  me(x, y, r = 2.6) { this.dot(x, y, r, LIME); }
}
