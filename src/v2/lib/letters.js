// A headline made of small lights. It draws the real headline's letters as a grid of windows
// (or dots), switches them on, closes the gaps and hands over to the real text. Afterwards the
// letters near the pointer open up again. The real text stays in the page the whole time, for
// reading, selecting and search engines.
import { clamp, dice, span, smooth } from './gl.js';

export class Letters {
  constructor(el, { cell = 0.085, dot = false, reach = 90, colour } = {}) {
    Object.assign(this, { el, share: cell, dot, reach, colour });
    this.canvas = document.createElement('canvas'); this.canvas.className = 'letters'; this.canvas.setAttribute('aria-hidden', 'true');
    el.style.position = 'relative'; el.append(this.canvas); this.g = this.canvas.getContext('2d');
    this.t = 0; this.near = 0; this.at = [-1e4, -1e4]; this.done = false;
    this.measure();
  }
  measure() {
    const { el, canvas } = this, box = el.getBoundingClientRect(), cs = getComputedStyle(el), pad = this.pad = 12;
    const w = Math.ceil(box.width) + pad * 2, h = Math.ceil(box.height) + pad * 2, r = this.r = Math.min(2, window.devicePixelRatio || 1);
    Object.assign(canvas.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${w}px`, height: `${h}px` });
    canvas.width = w * r; canvas.height = h * r; this.w = w; this.h = h;
    // the letters exactly where the browser put them
    const o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d', { willReadFrequently: true });
    c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.fillStyle = '#fff'; const m = c.measureText('H'), up = m.fontBoundingBoxAscent, tall = up + m.fontBoundingBoxDescent;
    const put = [], range = document.createRange(), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const n = walk.currentNode; for (let i = 0; i < n.length; i++) {
      if (!n.data[i].trim()) continue; range.setStart(n, i); range.setEnd(n, i + 1); const b = range.getClientRects()[0]; if (!b) continue;
      put.push([n.data[i], b.left - box.left + pad, b.top - box.top + pad + (b.height - tall) / 2 + up]);
    } }
    for (const [ch, x, y] of put) c.fillText(ch, x, y);
    // the same letters sharp, for the moments when nothing is open
    const f = this.full = document.createElement('canvas'); f.width = w * r; f.height = h * r; const k = f.getContext('2d');
    k.setTransform(r, 0, 0, r, 0, 0); k.font = c.font; k.fillStyle = this.ink ||= this.colour || cs.color; // asked for once: a page makes the real letters see-through when these are up
    for (const [ch, x, y] of put) k.fillText(ch, x, y);
    const s = this.s = Math.max(2.5, parseFloat(cs.fontSize) * this.share), px = c.getImageData(0, 0, w, h).data, rnd = dice(5), cells = this.cells = [];
    for (let y = s / 2; y < h; y += s) for (let x = s / 2; x < w; x += s) {
      let a = 0; for (const [i, j] of [[0, 0], [-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) a += px[(Math.min(h - 1, Math.max(0, Math.round(y + j * s))) * w + Math.min(w - 1, Math.max(0, Math.round(x + i * s)))) * 4 + 3];
      a /= 1275; if (a > .22) cells.push([x, y, Math.min(1, a * 1.25), rnd(), x / w, y / h]);
    }
    this.draw();
  }
  // t runs 0 to 1: lights on, then the gaps close
  set(t) { if (t === this.t && t >= 1) return; this.t = t; this.draw(); }
  point(x, y) { const b = this.canvas.getBoundingClientRect(); this.at = [x - b.left, y - b.top]; this.near = 1; }
  step(dt) { // the pointer's opening, eased; true while something moves
    if (this.t < 1) return true;
    this.open = (this.open || 0) + ((this.near ? 1 : 0) - (this.open || 0)) * (1 - Math.exp(-dt * 9));
    this.near = Math.max(0, this.near - dt * 1.6);
    if (this.open < .004) { if (!this.rest) { this.rest = true; this.draw(); } return false; }
    this.rest = false; this.draw(); return true;
  }
  draw() {
    const { g, r, s, t } = this, dot = (x, y, size) => { if (this.dot) { g.beginPath(); g.arc(x, y, size / 2, 0, 7); g.fill(); } else g.fillRect(x - size / 2, y - size / 2, size, size); };
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (t < 1) {
      const text = smooth(span(t, .82, 1)), close = smooth(span(t, .52, .9));
      g.globalAlpha = text; g.drawImage(this.full, 0, 0); g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = this.ink;
      for (const [x, y, a, q, u] of this.cells) {
        const from = u * .36 + q * .2, on = span(t, from, from + .05); if (!on) continue;
        g.globalAlpha = a * (1 - text) * (on < 1 ? .5 : q > .9 && t < .56 ? .4 : 1);
        dot(x, y, s * (.30 + .28 * on + .46 * close));
      }
    } else {
      g.drawImage(this.full, 0, 0); const open = this.open || 0; if (open < .004) return;
      g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = this.ink; const [px, py] = this.at, R = this.reach, near = [];
      for (const c of this.cells) { const d = Math.hypot(c[0] - px, c[1] - py) / R; if (d < 1) { near.push([c, (1 - d * d) * open]); g.clearRect(c[0] - s / 2 - .3, c[1] - s / 2 - .3, s + .6, s + .6); } }
      for (const [[x, y, a, q], k] of near) { g.globalAlpha = a * (q > .78 ? 1 - k * .75 : 1); dot(x, y - k * (q - .3) * 5, s * (1 - .55 * k)); }
    }
    g.globalAlpha = 1;
  }
}
