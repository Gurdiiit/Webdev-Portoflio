// The three names, each with its own way of arriving. Every function fills an SVG group once and
// gives back a function of time: 0 is when the name starts, and by `lasts` seconds it stands still.
import { LINE, DOTS, SOFT } from './letters.js';
import { soft } from './geometry.js';
import { spring, wobble, span, out, inOut, mix, clamp } from './time.js';

const NS = 'http://www.w3.org/2000/svg';
let count = 0;
export function make(parent, tag, attrs = {}) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; }
const move = (e, v) => e.setAttribute('transform', v);
const show = (e, on) => { if (e.on !== on) { e.on = on; e.style.display = on ? '' : 'none'; } };
export const tint = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join(' ')})`;

// 1. A line runs out level, the letters rise from it, then its end breaks upward and is the y.
export function lineName(g, { ink = [238, 240, 246], glow = [255, 177, 122], quick = 1 } = {}) {
  const { width, x0, foot, y0, y1, arm, short, letters } = LINE, id = `rise${++count}`, reach = 116, lying = 67;
  const clip = make(g, 'clipPath', { id }); make(clip, 'rect', { x: -60, y: -190, width: width + 120, height: 190 + y0 - 0.5 });
  const rising = make(g, 'g', { 'clip-path': `url(#${id})` });
  const list = letters.map(([ch, dx, d]) => ({ ch, dx, e: make(ch === 'y' ? g : rising, 'path', { d }) }));
  const whole = list.find((l) => l.ch === 'y');
  const bar = make(g, 'rect', { x: x0, y: y0, height: y1 - y0 }), swing = make(g, 'path', { d: arm }), kick = make(rising, 'path', { d: short });
  const order = list.filter((l) => l !== whole);
  return Object.assign((time) => {
    const n = time * quick, still = n > 1.5;
    show(whole.e, still); show(bar, !still && n > 0); show(swing, !still && n > 0.62); show(kick, !still && n > 0.68);
    order.forEach((l, i) => {
      const s = still ? 1 : spring(n - 0.1 - i * 0.032, [0.44, 0.3]);
      show(l.e, s > 0); move(l.e, `translate(${l.dx} ${((1 - s) * 128).toFixed(2)})`);
    });
    if (still || n <= 0) return;
    const run = out(span(n, 0, 0.42), 3), back = inOut(span(n, 0.36, 0.66)), up = spring(n - 0.62, [0.46, 0.4]);
    const end = n < 0.62 ? mix(mix(x0, width, run), foot + reach, back) : foot, thick = mix(0.3, 1, out(span(n, 0.3, 0.62)));
    bar.setAttribute('width', Math.max(0, end - x0).toFixed(2));
    move(bar, `translate(0 ${(y1 * (1 - thick)).toFixed(2)}) scale(1 ${thick.toFixed(4)})`);
    move(swing, `rotate(${(lying * (1 - up)).toFixed(3)} ${foot} ${y1})`);
    const pop = spring(n - 0.7, [0.36, 0.34]); move(kick, `translate(${(228.77 * (1 - pop)).toFixed(2)} ${(-1.12 * (1 - pop) + 26 * (1 - pop)).toFixed(2)}) scale(${pop.toFixed(4)})`);
    const c = tint(glow, ink, clamp((n - 0.62) / 0.5)); for (const e of [bar, swing, kick]) e.setAttribute('fill', c);
  }, { lasts: 1.5 / quick, width, top: -101, bottom: y1 });
}

// 2. Each letter's smooth top comes up over a level edge while its lower half, a grid of discs,
// turns over below the same edge.
const ROWS = -37.5;
function discs(cols, bits, cell, dia) {
  const r = (cell * dia) / 2, n = (v) => +v.toFixed(2); let d = '';
  bits.forEach((row, j) => { for (let i = 0; row >> i; i++) if ((row >> i) & 1) d += `M${n((cols + i + 0.5) * cell - r)} ${n(ROWS + (j + 0.5) * cell)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`; });
  return d;
}
export function dotName(g, { ink = [238, 240, 246], colour = true, quick = 1 } = {}) {
  const { width, cell, dia, letters } = DOTS.large, id = `over${++count}`;
  const clip = make(g, 'clipPath', { id }); make(clip, 'rect', { x: -60, y: -190, width: width + 120, height: 190 + ROWS - 0.35 });
  const above = make(g, 'g', { 'clip-path': `url(#${id})` });
  const list = letters.map(([ch, top, col, bits], i) => ({ ch, top: make(above, 'path', { d: top }), low: make(g, 'path', { d: discs(col, bits, cell, dia), fill: colour ? tint(dawnAt(i / (letters.length - 1)), ink, 0.12) : tint(ink, ink, 0) }) }));
  return Object.assign((time) => {
    const n = time * quick;
    list.forEach((l, i) => {
      const a = n - i * 0.035, s = spring(a, [0.42, 0.26]), turn = spring(a - 0.1, [0.5, 0.44]);
      show(l.top, a > 0); show(l.low, a > 0.1);
      move(l.top, `translate(0 ${((1 - s) * 70).toFixed(2)})`);
      move(l.low, `translate(0 ${ROWS}) scale(1 ${turn.toFixed(4)}) translate(0 ${-ROWS})`);
      
    });
  }, { lasts: 1.5 / quick, width, top: -101, bottom: 33 });
}
const STOPS = [[255, 201, 160], [255, 171, 152], [247, 155, 184], [207, 155, 230], [163, 166, 251], [143, 184, 255]];
const dawnAt = (t) => { const v = clamp(t, 0, 0.9999) * 5, i = Math.floor(v); return STOPS[i].map((c, k) => mix(c, STOPS[i + 1][k], v - i)); };

// 3. A small drop jumps off the big one, lands and splits into the D; the shock of it runs on along
// the line and the other letters spring up.
export function softName(g, { ink = [238, 240, 246], quick = 1 } = {}) {
  const { width, letters } = SOFT, small = make(g, 'g'), pill = make(small, 'path'), bowl = make(small, 'path'), ball = make(small, 'ellipse');
  const list = letters.map(([ch, dx, d]) => { const e = make(g, 'path', { d }); const b = box(d); return { ch, dx, e, mid: (b[0] + b[1]) / 2 }; });
  const still = soft();
  // `from`: where the small drop jumps off, in the letters' own measure
  return Object.assign((time, from = [42, -250], poke = 0) => {
    const n = time * quick, L = 0.36, b = n - L, on = n > 0, r = 44;
    // the drop on its way over, flat for a moment as it lands, then two shapes
    const u = clamp(n / L), split = span(b, 0.02, 0.2), hit = wobble(b, 0.34, 0.6), done = b > 1.1, hop = (d) => (poke > d ? wobble(poke - d, 0.46, 0.62) : 0);
    show(small, on); show(ball, on && split <= 0); show(pill, split > 0); show(bowl, split > 0);
    if (split <= 0) {
      const s = b < 0 ? 0.26 * Math.abs(2 * u - 0.7) : 0.3 * Math.exp(-b * 60) - 0.5 * hit, size = r * mix(quick > 1 ? 0 : 0.25, 1, out(clamp(u / 0.45)));
      const x = mix(from[0], 42, u), y = mix(from[1] - 60, -r * (1 + s), u) - 4 * 70 * u * (1 - u);
      ball.setAttribute('cx', x.toFixed(2)); ball.setAttribute('cy', y.toFixed(2)); ball.setAttribute('rx', (size / (1 + s)).toFixed(2)); ball.setAttribute('ry', (size * (1 + s)).toFixed(2));
      ball.setAttribute('fill', tint([250, 198, 205], ink, u * u));
    } else {
      const k = out(split, 2), go = spring(b - 0.02, [0.34, 0.36]), m = done ? still : soft({ wide: mix(8, 3, Math.min(1.15, go)), x: mix(-1.5, 0, go), horn: mix(0.02, 1.2, k), bite: mix(60, 16, k), from: mix(4, 5.5, go) });
      pill.setAttribute('d', m.pill); bowl.setAttribute('d', m.bowl);
      const sy = (done ? 1 : 1 - 0.34 * wobble(b, 0.42, 0.62)) - 0.3 * hop(0), t = `translate(0 0) scale(${(0.625 / sy).toFixed(4)} ${(0.625 * sy).toFixed(4)}) translate(0 -160)`; move(pill, t); move(bowl, t);
    }
    // the landing runs on to the right and throws the letters up, one after another
    list.forEach((l, i) => {
      const a = b - 0.06 - i * 0.034; show(l.e, a > 0); if (a <= 0) return;
      if (a > 1.1 && !poke) { if (!l.rest) { l.rest = true; move(l.e, `translate(${l.dx} 0)`); } return; } l.rest = false;
      const go = spring(a, [0.38, 0.34]), h = mix(0.05, 1, go) + 0.10 * wobble(a, 0.5, 0.6) + 0.2 * hop(0.05 + i * 0.028), w = mix(0.7, 1, out(clamp(a / 0.2))) / Math.sqrt(Math.max(0.6, h));
      move(l.e, `translate(${(mix(-34, 0, out(clamp(a / 0.3))) + l.mid + l.dx).toFixed(2)} 0) scale(${w.toFixed(4)} ${h.toFixed(4)}) translate(${(-l.mid).toFixed(2)} 0)`);
    });
  }, { lasts: 1.4 / quick, width, top: -101, bottom: 28 });
}
// the left and right end of a path, from its own numbers
function box(d) { let lo = 1e9, hi = -1e9; d.replace(/([MLCQZHV])([^A-Z]*)/gi, (_, c, rest) => { const v = (rest.match(/-?[\d.]+/g) || []).map(Number); if (c === 'H') v.forEach((a) => { lo = Math.min(lo, a); hi = Math.max(hi, a); }); else if (c !== 'V') v.forEach((a, i) => { if (i % 2 === 0) { lo = Math.min(lo, a); hi = Math.max(hi, a); } }); }); return [lo, hi]; }
