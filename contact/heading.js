// The heading, as on each home page. First light: its letters are small lit windows. Both sides:
// they settle out of dots. One drop: they are something soft to lean on. It comes in once, and
// answers a mouse that passes over it or a finger that is put on it. The real heading stays in
// the page for reading, selecting and search engines; its ink is only taken away while the
// picture that lies over it is moving.
import { Letters } from '../src/v2/lib/letters.js';

const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Letters that give under a weight: each stands on its own spring and is pressed down towards
// the line it stands on, and the ones beside it come up a little.
class Soft {
  constructor(el, { reach, colour }) {
    Object.assign(this, { el, reach, colour, letters: [], at: null });
    this.canvas = document.createElement('canvas'); this.canvas.className = 'letters'; this.canvas.setAttribute('aria-hidden', 'true');
    el.style.position = 'relative'; el.append(this.canvas); this.g = this.canvas.getContext('2d');
    this.measure();
  }
  measure() {
    const { el, canvas, g } = this, box = el.getBoundingClientRect(), css = getComputedStyle(el), size = parseFloat(css.fontSize), pad = this.pad = Math.ceil(size * 0.3), r = this.r = Math.min(2, window.devicePixelRatio || 1);
    const w = this.w = Math.ceil(box.width) + pad * 2, h = this.h = Math.ceil(box.height) + pad * 2;
    Object.assign(canvas.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${w}px`, height: `${h}px` }); canvas.width = w * r; canvas.height = h * r;
    this.font = g.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    const m = g.measureText('H'), up = m.fontBoundingBoxAscent, tall = up + m.fontBoundingBoxDescent, old = this.letters, range = document.createRange(), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    this.letters = []; this.size = size;
    while (walk.nextNode()) { const n = walk.currentNode; for (let i = 0; i < n.length; i++) {
      if (!n.data[i].trim()) continue;
      range.setStart(n, i); range.setEnd(n, i + 1); const b = range.getClientRects()[0]; if (!b) continue;
      const was = old[this.letters.length], x = b.left - box.left + pad, y = b.top - box.top + pad + (b.height - tall) / 2 + up;
      this.letters.push({ ch: n.data[i], x, y, m: x + b.width / 2, w: b.width, q: was?.q ?? 0, v: was?.v ?? 0, wait: 0 });
    } }
    this.draw();
  }
  // lays every letter flat and lets go of them from left to right
  begin() { for (const l of this.letters) { l.q = 1; l.v = 0; l.wait = 0.02 + (l.x / this.w) * 0.2 + (l.y / this.h) * 0.08; } this.draw(); }
  point(x, y) { const b = this.canvas.getBoundingClientRect(); this.at = [x - b.left, y - b.top]; this.near = 1; }
  step(dt) {
    const { reach, size, at } = this; let busy = false;
    this.near = Math.max(0, (this.near || 0) - dt * 2.4);
    const n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n, K = 190, C = 9.5;
    for (const l of this.letters) {
      if (l.wait > 0) { l.wait -= dt; busy = true; continue; }
      let to = 0;
      if (this.near && at) { const dx = (l.m - at[0]) / reach, dy = (l.y - size * 0.36 - at[1]) / (size * 0.9), d = dx * dx + dy * dy; to = Math.min(1, this.near * 1.6) * (0.46 * Math.exp(-d * 2.2) - 0.1 * Math.exp(-((Math.sqrt(d) - 1.25) ** 2) * 5)); }
      for (let i = 0; i < n; i++) { l.v += ((to - l.q) * K - l.v * C) * h; l.q += l.v * h; }
      if (Math.abs(l.q - to) + Math.abs(l.v) * 0.04 > 0.002 || to) busy = true; else l.q = l.v = 0;
    }
    this.draw(); return busy;
  }
  draw() {
    const { g, r, letters } = this; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height); g.fillStyle = this.colour; g.font = this.font; g.textAlign = 'center';
    for (const l of letters) { const s = Math.max(0.02, 1 - l.q), wide = 1 + Math.max(-0.06, l.q * 0.16); g.setTransform(r * wide, 0, 0, r * s, l.m * r, l.y * r); g.fillText(l.ch, 0, 0); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
}

const MAKE = {
  'first-light': (el, more) => new Letters(el, more),
  'both-sides': (el, more) => new Letters(el, { ...more, dot: true, cell: 0.088 }),
  'one-drop': (el, more) => new Soft(el, more),
};
const LASTS = { 'first-light': 0.85, 'both-sides': 0.7 };

// `fresh`: the heading has not been seen yet, so it comes in
export async function heading(el, name, fresh) {
  const css = getComputedStyle(el);
  try { await document.fonts.load(`${css.fontWeight} ${css.fontSize} ${css.fontFamily.split(',')[0]}`); } catch { /* the next best face, then */ }
  const colour = getComputedStyle(el.parentElement).color, it = MAKE[name](el, { colour, reach: Math.max(70, innerWidth * 0.06) });
  let t = fresh ? 0 : 1, last = 0, on = false;
  const ink = (real) => { el.classList.toggle('is-drawn', !real); it.canvas.style.visibility = real ? 'hidden' : ''; };
  const frame = (now) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    let busy;
    if (LASTS[name] && t < 1) { t = Math.min(1, t + dt / LASTS[name]); it.set(t); busy = true; } else busy = it.step(dt);
    if (busy) requestAnimationFrame(frame); else { on = false; ink(true); }
  };
  const wake = () => { if (on) return; on = true; last = 0; ink(false); requestAnimationFrame(frame); };

  if (LASTS[name]) it.set(t); else if (fresh) it.begin();
  if (fresh) wake(); else ink(true);

  const point = (e) => { const b = el.getBoundingClientRect(); if (e.clientY < b.top - 30 || e.clientY > b.bottom + 30 || e.clientX > b.right + 60) return; if (t < 1 && LASTS[name]) return; it.point(e.clientX, e.clientY); wake(); };
  if (mouse) addEventListener('pointermove', point, { passive: true }); else el.addEventListener('pointerdown', point, { passive: true });
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth === width) return; width = innerWidth; it.measure(); });
  return it;
}
