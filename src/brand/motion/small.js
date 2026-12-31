// The header version: the finished logo as a small SVG, with a short arrival when the page opens
// and a small answer when it is touched. Only this one small picture is redrawn, and only while it
// moves.
import { LINE, DOTS, SOFT } from './letters.js';
import { line, soft, DISCS, FACE } from './geometry.js';
import { make, lineName, softName, tint } from './names.js';
import { spring, wobble, span, out, clamp, mix } from './time.js';

const put = (e, a) => { for (const k in a) if (e[`_${k}`] !== a[k]) e.setAttribute(k, e[`_${k}`] = a[k]); };
const GAP = 42, S = 134 / 160; // the mark is 134 high beside capitals of 100, with 42 between them

const KINDS = {
  'breaking-line': {
    box: [0, -134, 1158.4, 168],
    build(g, ink) {
      const mark = make(g, 'g', { transform: `translate(0 -100) scale(${S})` }), top = make(mark, 'path'), under = make(mark, 'path'), run = make(mark, 'path', { fill: 'none', 'stroke-width': 10 });
      const words = make(g, 'g', { transform: `translate(${120 * S + GAP - LINE.x0} 0)` }), tell = lineName(words, { ink, quick: 1.15 });
      return { lasts: 0.3 + tell.lasts, draw(t, poke) {
        const b = t - 0.34, go = spring(b, [0.46, 0.42]), shut = poke > 0 ? wobble(poke, 0.6, 0.6) : 0, up = out(span(b, 0.02, 0.36));
        const s = line({ gap: Math.max(0, spring(b - 0.02, [0.5, 0.3])) * (1 + 0.9 * shut), low: 0.75 * go + 0.05 * shut, high: 0.92 * go + 0.34 * shut });
        put(top, { d: s.top, transform: `translate(0 ${(100 * (1 - up)).toFixed(1)}) scale(1 ${up.toFixed(3)})` });
        put(under, { d: s.under, transform: `translate(0 ${(110 * (1 - up)).toFixed(1)}) scale(1 ${up.toFixed(3)})` });
        const lit = b < 0.5, r = out(span(t, 0, 0.3)); run.style.display = lit ? '' : 'none';
        if (lit) put(run, { d: `M0 105H${(40 * Math.min(1, r * 2.5)).toFixed(1)}${r > 0.4 ? `L${(40 + 74 * (r - 0.4) / 0.6).toFixed(1)} ${(105 - 61 * go * (r - 0.4) / 0.6).toFixed(1)}` : ''}`, stroke: tint([255, 177, 122], ink, clamp((b - 0.05) / 0.4)), opacity: (1 - span(b, 0.2, 0.5)).toFixed(3) });
        tell(t - 0.3);
      } };
    },
  },
  'smooth-over-dots': {
    box: [0, -128, 1090.95, 156],
    build(g) {
      const mark = make(g, 'g', { transform: `translate(0 -117) scale(${S})` }), face = make(mark, 'path', { d: FACE }), discs = DISCS.map(([x, y]) => ({ x, y, e: make(mark, 'ellipse', { cx: x * 10, cy: y * 10, rx: 8.8 }) }));
      const words = make(g, 'g', { transform: `translate(${120 * S + GAP - DOTS.left} 0)` }), letters = DOTS.letters.map(([, dx, d]) => ({ dx, e: make(words, 'path', { d }) }));
      return { lasts: 1.5, draw(t, poke) {
        const up = spring(t - 0.05, [0.42, 0.24]); put(face, { transform: `translate(0 ${(78.8 * (1 - up)).toFixed(1)}) scale(1 ${Math.max(0, up).toFixed(3)})` });
        for (const d of discs) { const k = d.x * 0.018 + d.y * 0.022, a = spring(t - 0.02 - k, [0.5, 0.44]), b = poke > 0 ? spring(poke - k * 0.9 + 0.18, [0.55, 0.3]) : 0; put(d.e, { ry: (8.8 * Math.abs(Math.cos(Math.PI * (0.5 - 1.5 * a + b * 2) + Math.PI)) + 0.3 * (a > 0)).toFixed(2), opacity: a > 0 ? 1 : 0 }); }
        letters.forEach((l, i) => { const a = spring(t - 0.22 - i * 0.03, [0.44, 0.38]); put(l.e, { transform: `translate(${l.dx} ${(-37 * (1 - a)).toFixed(1)}) scale(1 ${Math.max(0, a).toFixed(3)})`, opacity: a > 0 ? 1 : 0 }); });
      } };
    },
  },
  'two-soft-shapes': {
    box: [0, -128, 947.98, 156],
    build(g, ink) {
      const tell = softName(g, { ink, quick: 1.1 });
      return { lasts: tell.lasts, draw(t, poke) { tell(t, [42, -150], poke); } };
    },
  },
};

export class SmallLogo {
  // el: an empty element, a link for example. `ink` is its colour as three numbers.
  constructor(el, key, { ink = [238, 240, 246], play = true, label = 'Daybreak Labs' } = {}) {
    const kind = KINDS[key], svg = this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', kind.box.join(' ')); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); svg.style.cssText = 'display:block;width:auto;overflow:visible';
    const g = make(svg, 'g', { fill: tint(ink, ink, 0) }); el.append(svg);
    this.parts = kind.build(g, ink); this.t = this.parts.lasts; this.poke = 0; this.lasts = this.parts.lasts;
    if (play) this.play(); else this.draw();
  }
  // nothing shows before the first moment
  draw() { const off = this.t > 0 ? '' : 'hidden'; if (this.svg.style.visibility !== off) this.svg.style.visibility = off; this.parts.draw(this.t, this.poke); }
  at(t) { this.stop(); this.t = t; this.poke = 0; this.draw(); return this; }
  play() { this.t = 0; this.poke = 0; this.run(); }
  touch() { if (this.t >= this.lasts && (!this.poke || this.poke > 0.5)) { this.poke = 0.001; this.run(); } }
  run() {
    if (this.id) return; let last = 0;
    const step = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; this.t += dt; if (this.poke) { this.poke += dt; if (this.poke > 1.4) this.poke = 0; }
      this.draw(); this.id = this.t < this.lasts || this.poke ? requestAnimationFrame(step) : 0;
    };
    this.id = requestAnimationFrame(step);
  }
  stop() { cancelAnimationFrame(this.id); this.id = 0; }
}
