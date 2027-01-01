// The headline, as something soft to lie on. Its letters are drawn in boxes that can be pushed
// flat while their strokes keep their weight (src/browse/elastic/type.js). Each letter is on its
// own spring and pulls at its neighbours, so a weight that lands on one sends a wave through
// the whole line, and the lines below give way as well.
import { drawLetter, setWord } from '../../browse/elastic/type.js';
import { clamp, mix } from '../lib/gl.js';

export class Bed {
  // canvas: lies over the hero. lines: the words, in capitals
  constructor(canvas, lines) { Object.assign(this, { canvas, lines, g: canvas.getContext('2d'), up: 0, time: 0, light: [0, 0, 0], dim: .36 }); this.letters = []; } // dim: how bright they are lying flat, when something else is shown on them
  // x, y: top left of the first line; w: how wide; high: one line at rest; gap: between lines
  // the canvas itself starts at 0, `top` and is `tall` high
  measure({ x, y, w, high, gap, flat, top, tall, wide }) {
    Object.assign(this, { x, y, w, high, gap, flat, top, tall }); const { canvas: c, lines } = this, r = Math.min(3, window.devicePixelRatio || 1); this.ratio = r;
    c.width = Math.round(wide * r); c.height = Math.round(tall * r); c.style.width = `${wide}px`; c.style.height = `${tall}px`; c.style.top = `${top}px`;
    const old = this.letters; this.letters = []; const n = lines.length, s = lines.map((_, i) => (n - i) ** 1.1), sum = s.reduce((a, b) => a + b); this.share = s.map((v) => v / sum);
    lines.forEach((t, l) => setWord(t, x, w, .13).forEach((b, i) => { if (b.c === ' ') return; const k = this.letters.length; this.letters.push({ c: b.c, line: l, i, x: b.x, w: b.w, m: b.x + b.w / 2, h: old[k]?.h ?? 0, v: old[k]?.v ?? 0, up: old[k]?.up ?? this.up, rise: old[k]?.rise ?? this.up, at: 1e9 }); }));
    this.rows = lines.map((_, l) => this.letters.filter((b) => b.line === l)); this.base = y + n * high + (n - 1) * gap; this.drawn = null;
  }
  // stands every letter up (1) or lays it flat (0), as a wave from a place
  stand(up, x = this.x + this.w / 2, speed = 2200) { this.up = up; for (const b of this.letters) { b.next = up; b.at = this.time + Math.abs(b.m - x) / speed + b.line * .03; } }
  // height of the upper edge at x, without any weight on it; `real` gives where it is now
  surface(x, real = false) {
    let y = this.base; for (let l = this.rows.length - 1; l >= 0; l--) { y -= real ? this.level(l, x) : mix(this.flat, this.high, this.standing(l, x)); if (l) y -= this.space(l, x); } return y;
  }
  near(l, x) { const r = this.rows[l]; let a = r[0], d = 1e9; for (const b of r) { const q = Math.abs(b.m - x); if (q < d) { d = q; a = b; } } return a; }
  // between two letters it goes from one height to the other
  between(l, x, f) { const r = this.rows[l]; let i = 0; while (i < r.length - 1 && r[i + 1].m < x) i++; const a = r[i], b = r[Math.min(i + 1, r.length - 1)], k = b === a ? 0 : clamp((x - a.m) / (b.m - a.m)); return mix(f(a), f(b), k); }
  level(l, x) { return this.between(l, x, (b) => b.h); }
  standing(l, x) { return this.between(l, x, (b) => b.rise); }
  space(l, x) { return this.gap * mix(.35, 1, this.standing(l, x)); }

  // load: { x, reach, deep }: something lies at x and has sunk in `deep` pixels
  step(dt, load) {
    this.time += dt; const { rows, high, flat } = this, n = Math.max(1, Math.round(dt * 240)), h = dt / n; let moved = 0;
    for (const b of this.letters) if (this.time >= b.at) { b.up = b.next; b.at = 1e9; b.v += (b.next ? 1 : -1) * high * 5; }
    for (const b of this.letters) if (b.rise !== b.up) { const d = b.up - b.rise, s = dt / .15; b.rise = Math.abs(d) <= s ? b.up : b.rise + Math.sign(d) * s; }
    for (let s = 0; s < n; s++) rows.forEach((r, l) => {
      const deep = load ? load.deep * this.share[l] * (l ? 1 : 1.05) : 0, reach = load ? load.reach * (1 + l * .28) : 1;
      for (let i = 0; i < r.length; i++) {
        const b = r[i], rest = mix(flat, high, b.up), w = deep > 0 ? Math.exp(-(((b.m - load.x) / reach) ** 2)) : 0, most = Math.max(flat * .6, mix(flat, high, b.rise) - deep * w);
        const pull = ((r[i - 1]?.h ?? b.h) + (r[i + 1]?.h ?? b.h) - 2 * b.h) * 260;
        b.v += ((rest - b.h) * 330 + pull - b.v * 9.5) * h; b.h += b.v * h;
        if (w > .02 && b.h > most) { b.h = most; if (b.v > 0) b.v *= 1 - w; } if (b.h < flat * .5) { b.h = flat * .5; b.v = Math.abs(b.v) * .3; }
        moved = Math.max(moved, Math.abs(b.v));
      }
    });
    this.moving = moved > 1.5; return this.moving;
  }
  // light: x, y, how much: the glow of the thing that lies on them
  draw(light = this.light) {
    const { g, ratio: r, letters, rows } = this; if (!rows) return false;
    let y = letters.map(() => 0), k = 0; const far = this.drawn, boxes = [];
    for (let l = rows.length - 1; l >= 0; l--) for (const b of rows[l]) { let foot = this.base; for (let q = rows.length - 1; q > l; q--) foot -= this.level(q, b.m) + this.space(q, b.m); boxes.push([b, foot - b.h, foot]); }
    let change = !far || Math.abs(light[0] - this.lit[0]) + Math.abs(light[1] - this.lit[1]) > 1.2 || Math.abs(light[2] - this.lit[2]) > .01; if (!change) for (const [i, q] of boxes.entries()) if (Math.abs(q[1] - far[i][1]) > .12 || Math.abs(q[2] - far[i][2]) > .12) { change = true; break; }
    if (!change) return false; this.drawn = boxes; this.lit = [...light];
    g.setTransform(r, 0, 0, r, 0, -this.top * r); g.clearRect(0, this.top, this.canvas.width / r, this.tall);
    const [lx, ly, on] = light, R = this.high * 3.6; let ink = '#eceef6';
    if (on > .01) { ink = g.createRadialGradient(lx, ly, this.high * .2, lx, ly, R); const c = (a) => (v) => Math.round(mix(v[0], a, 1 - on)); const at = (t, col) => ink.addColorStop(t, `rgb(${col.map((v, i) => Math.round(mix([236, 238, 246][i], v, on))).join()})`); at(0, [255, 196, 140]); at(.30, [255, 176, 168]); at(.62, [222, 196, 246]); at(1, [236, 238, 246]); }
    g.strokeStyle = ink; const W = this.stroke;
    for (const [b, top, foot] of boxes) { if (foot - top < 1.5) continue; const v = Math.min(b.w * .30, W.most), s = Math.min(v * W.level, (foot - top) * .205); g.globalAlpha = mix(this.dim, 1, clamp((foot - top - this.flat * 1.4) / (this.high * .45))); drawLetter(g, b.c, b.x, top, b.w, foot - top, v, s); }
    g.globalAlpha = 1;
    return true;
  }
}
