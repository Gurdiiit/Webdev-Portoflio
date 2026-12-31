// The thread layer sits over the page. It carries the needle from the seam to the
// right edge, where the same thread sews down the page as you scroll.

import { svg, drawNeedle, cubic, clamp } from './util.js';

const STITCH = 12;
const GAP = 7;
const PERIOD = STITCH + GAP;

export function createThread({ el, hero }) {
  const gsap = window.gsap;
  let gx = 0;              // x of the thread in the viewport
  let y0 = 0;              // first stitch
  let track = 0;           // length the needle can travel
  let shown = 0;           // progress as drawn, eased toward the real scroll position
  let target = 0;
  let parked = false;      // true once the needle has taken its place at the edge
  let ticking = false;

  const defs = svg('defs', {}, el);
  const clip = svg('clipPath', { id: 'thread-sewn' }, defs);
  const clipRect = svg('rect', { x: 0, y: 0, width: 0, height: 0 }, clip);

  const rail = svg('g', { class: 'thread__rail', opacity: 0 }, el);
  const guide = svg('line', { 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-dasharray': `0.1 ${PERIOD - 0.1}`, opacity: 0.5 }, rail);
  guide.style.stroke = 'var(--ink-soft)';
  const sewn = svg('g', { 'clip-path': 'url(#thread-sewn)' }, rail);
  const mk = (dx, w, stroke, op) => {
    const l = svg('line', { 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-dasharray': `${STITCH - w} ${GAP + w}`, opacity: op }, sewn);
    l.style.stroke = stroke;
    l.dataset.dx = dx;
    l.dataset.w = w;
    return l;
  };
  const lines = [mk(1.8, 4.2, '#000', 0.2), mk(0, 4.2, 'var(--thread)', 1), mk(-1, 1.3, 'var(--thread-lit)', 0.75)];

  const trail = svg('path', { fill: 'none', 'stroke-width': 3.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, el);
  trail.style.stroke = 'var(--thread)';
  const trailLit = svg('path', { fill: 'none', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0.6 }, el);
  trailLit.style.stroke = 'var(--thread-lit)';
  const tail = svg('path', { fill: 'none', 'stroke-width': 2.6, 'stroke-linecap': 'round', opacity: 0 }, el);
  tail.style.stroke = 'var(--thread)';
  const needle = drawNeedle(el, 'needle-steel-thread');
  needle.style.visibility = 'hidden';

  function layout() {
    const cw = document.documentElement.clientWidth;
    const ch = window.innerHeight;
    const padR = parseFloat(getComputedStyle(hero).paddingRight) || 32;
    const barH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) || 64;
    gx = Math.round(cw - Math.max(13, padR * 0.5));
    y0 = barH + 22;
    const y1 = ch - 28;
    const count = Math.max(4, Math.floor((y1 - 62 - y0) / PERIOD));
    track = count * PERIOD;
    guide.setAttribute('x1', gx); guide.setAttribute('x2', gx);
    guide.setAttribute('y1', y0); guide.setAttribute('y2', y0 + track);
    lines.forEach((l) => {
      const x = gx + parseFloat(l.dataset.dx);
      const w = parseFloat(l.dataset.w);
      l.setAttribute('x1', x); l.setAttribute('x2', x);
      l.setAttribute('y1', y0 + GAP / 2 + w / 2 + 1); l.setAttribute('y2', y0 + track);
    });
    clipRect.setAttribute('x', gx - 12);
    clipRect.setAttribute('width', 24);
    clipRect.setAttribute('y', y0 - 4);
    draw();
  }

  // the resting place of the needle's eye for a given progress
  const eyeAt = (p) => ({ x: gx, y: y0 + track * p + 5 });

  function draw() {
    const head = track * shown;
    clipRect.setAttribute('height', Math.max(0, head + 4));
    if (!parked) return;
    const k = head / PERIOD;
    const dip = Math.sin((k % 1) * Math.PI);
    const e = eyeAt(shown);
    const ex = e.x + 4.5 * dip;
    needle.setAttribute('transform', `translate(${ex.toFixed(2)},${e.y.toFixed(2)}) rotate(${(90 - 13 * dip).toFixed(2)})`);
    // a short loose end hangs from the eye
    tail.setAttribute('d', `M${(ex - 1).toFixed(2)},${(e.y - 3).toFixed(2)} q-9,5 -8,15 t6,13`);
  }

  function tick() {
    const d = target - shown;
    if (Math.abs(d) < 0.0004) { shown = target; draw(); ticking = false; gsap.ticker.remove(tick); return; }
    shown += d * (1 - Math.exp(-gsap.ticker.deltaRatio(60) * 0.2));
    draw();
  }

  return {
    layout,
    setScroll(p, instant = false) {
      target = clamp(p);
      if (instant) { shown = target; draw(); return; }
      if (!ticking) { ticking = true; gsap.ticker.add(tick); }
    },
    // put the needle at the edge without the flight (return visits, reduced motion)
    park(instant = true) {
      parked = true;
      needle.style.visibility = 'visible';
      trail.setAttribute('d', ''); trailLit.setAttribute('d', '');
      draw();
      return gsap.to([rail, tail], { opacity: 1, duration: instant ? 0 : 0.5, ease: 'power1.out' });
    },
    reset() {
      parked = false;
      gsap.killTweensOf([rail, tail, needle]);
      gsap.set([rail, tail], { opacity: 0 });
      gsap.set(needle, { opacity: 1 });
      needle.style.visibility = 'hidden';
      trail.setAttribute('d', ''); trailLit.setAttribute('d', '');
    },
    // Carry the needle from the seam to the edge. "via" is a point the flight crosses half way.
    fly({ from, via, onCross }) {
      const to = eyeAt(target);
      const p0 = { x: from.x, y: from.y };
      const p3 = { x: to.x, y: to.y };
      const dx = p3.x - p0.x;
      // with "via": choose the last handle so the curve passes through it at its midpoint.
      // without (a phone, where the pile is below the text): a short hop straight to the edge.
      const p1 = via ? { x: p0.x + dx * 0.28, y: p0.y + 18 } : { x: p0.x + dx * 0.55, y: p0.y + 30 };
      const p2 = via
        ? { x: (8 * via.x - p0.x - p3.x) / 3 - p1.x, y: (8 * via.y - p0.y - p3.y) / 3 - p1.y }
        : { x: p3.x + 2, y: p3.y + 84 };
      const k = via ? 1 : 0.76;      // the short hop takes less time
      const s = { t: 0, tail: 0, turn: 0 };
      let crossed = false;
      const render = () => {
        const h = cubic(p0, p1, p2, p3, s.t);
        // the eye trails the point; the needle leads with its tip
        const ang = h.angle + (90 - h.angle) * s.turn;
        needle.setAttribute('transform', `translate(${h.x.toFixed(2)},${h.y.toFixed(2)}) rotate(${ang.toFixed(2)})`);
        let d = '';
        const a = s.tail;
        const b = s.t;
        if (b - a > 0.004) {
          const steps = 22;
          for (let i = 0; i <= steps; i++) {
            const q = cubic(p0, p1, p2, p3, a + ((b - a) * i) / steps);
            d += (i ? 'L' : 'M') + q.x.toFixed(1) + ',' + q.y.toFixed(1);
          }
        }
        trail.setAttribute('d', d);
        trailLit.setAttribute('d', d);
        if (!crossed && s.t >= 0.5) { crossed = true; if (onCross) onCross(); }
      };
      const tl = gsap.timeline();
      tl.add(() => { needle.style.visibility = 'visible'; gsap.set(trailLit, { attr: { transform: 'translate(-0.6,-0.9)' } }); render(); }, 0);
      tl.to(s, { t: 1, duration: 0.95 * k, ease: 'power2.inOut', onUpdate: render }, 0);
      // the far end lets go of the seam and is drawn through after the needle
      tl.to(s, { tail: 1, duration: 0.72 * k, ease: 'power2.in', onUpdate: render }, 0.34 * k);
      tl.to(s, { turn: 1, duration: 0.5, ease: 'back.out(2.6)', onUpdate: render }, 0.78 * k);
      tl.add(() => { parked = true; draw(); }, '>');
      tl.to([rail, tail], { opacity: 1, duration: 0.5, ease: 'power1.out' }, 0.8 * k);
      return tl;
    },
  };
}
