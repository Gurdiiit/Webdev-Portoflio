// The seam under the name: a running stitch sewn by a needle. How much of it is
// sewn is the load progress. When the thread is pulled, the name gathers with it.

import { svg, drawNeedle, clamp } from './util.js';
import { STITCHES } from './data.js';

const Y = 14;              // the seam line inside its 28px strip
const FILL = 0.62;         // share of each period that is thread; the rest is the gap
const LOOSE = 116;         // width axis of the name before the thread is pulled (100 when gathered)

export function createSeam({ el, nameEl, countEl }) {
  const gsap = window.gsap;
  const n = STITCHES;
  let width = 0;
  let period = 0;
  let stitchLen = 0;
  let inset = 0;
  let progress = 0;
  let loose = 100;
  let phase = 0;           // lets the needle breathe while it waits for the next file

  const nN = countEl.querySelector('.count__n');
  const nOf = countEl.querySelector('.count__of');

  const gStitch = svg('g', { class: 'seam__stitches' }, el);
  const lead = svg('path', { class: 'seam__lead', fill: 'none', 'stroke-linecap': 'round', 'stroke-width': 3.4 }, el);
  lead.style.stroke = 'var(--thread)';
  const needle = drawNeedle(el, 'needle-steel-seam');

  // each stitch is a shadow, the thread, and the light that catches its top edge
  const stitches = [];
  for (let i = 0; i < n; i++) {
    const g = svg('g', {}, gStitch);
    const mk = (stroke, op) => {
      const l = svg('line', { 'stroke-linecap': 'round', opacity: op }, g);
      l.style.stroke = stroke;
      return l;
    };
    g.style.visibility = 'hidden';
    stitches.push({ g, lines: [mk('#000', 0.2), mk('var(--thread)', 1), mk('var(--thread-lit)', 0.75)], x: 0, f: -1 });
  }

  // place the stitches for the strip's current width
  function layout() {
    width = el.getBoundingClientRect().width;
    if (!width) return;
    period = width / n;
    stitchLen = period * FILL;
    inset = (period - stitchLen) / 2;
    const thick = clamp(period * 0.27, 3.2, 5.4);
    const dys = [2.2, 0, -thick * 0.22];
    const ws = [thick, thick, thick * 0.3];
    for (let i = 0; i < n; i++) {
      const s = stitches[i];
      s.x = i * period + inset;
      s.f = -1;
      s.lines.forEach((l, k) => {
        l.setAttribute('x1', s.x);
        l.setAttribute('y1', Y + dys[k]);
        l.setAttribute('y2', Y + dys[k]);
        l.setAttribute('stroke-width', ws[k]);
      });
    }
    render();
  }

  function headX(k) {
    const whole = Math.floor(k + 1e-6);
    return whole >= n ? width - inset : stitches[whole].x + stitchLen * (k - whole);
  }

  function render() {
    if (!width) return;
    const k = progress * n;
    const whole = Math.floor(k + 1e-6);
    for (let i = 0; i < n; i++) {
      const s = stitches[i];
      const f = i < whole ? 1 : i === whole ? k - whole : 0;
      if (s.f === f) continue;
      s.f = f;
      s.g.style.visibility = f > 0.02 ? 'visible' : 'hidden';
      const x2 = s.x + stitchLen * f;
      s.lines.forEach((l) => l.setAttribute('x2', x2));
    }
    // the needle rides just ahead of the sewn end, dipping once per stitch
    const hx = headX(k);
    const dip = Math.sin((k % 1) * Math.PI);
    const ex = hx + 13 + 5 * dip;
    const ey = Y - 7 - 6 * dip + Math.sin(phase) * 0.9;
    const ang = -17 + 15 * dip + Math.sin(phase * 0.7) * 1.2;
    needle.setAttribute('transform', `translate(${ex.toFixed(2)},${ey.toFixed(2)}) rotate(${ang.toFixed(2)})`);
    // the free thread from the last stitch up to the eye
    lead.setAttribute('d', `M${hx.toFixed(2)},${Y} Q${(hx + 2).toFixed(2)},${(Y - 9).toFixed(2)} ${(ex - 3.2).toFixed(2)},${ey.toFixed(2)}`);
  }

  // The widest the name can be set without leaving its column.
  function looseWidth() {
    const room = nameEl.closest('.intro').getBoundingClientRect().width;
    let w = LOOSE;
    for (; w > 100; w -= 2) {
      nameEl.style.setProperty('--wdth', w);
      if (nameEl.getBoundingClientRect().width <= room) break;
    }
    return w;
  }

  return {
    layout,
    get progress() { return progress; },
    set(p) { progress = clamp(p); render(); },
    tick(dt) { phase += dt * 5; render(); },
    setCount(text, of) {
      if (nN.textContent !== text) nN.textContent = text;
      if (of !== undefined && nOf.textContent !== of) nOf.textContent = of;
    },
    showNeedle(on) {
      needle.style.visibility = on ? 'visible' : 'hidden';
      lead.style.visibility = on ? 'visible' : 'hidden';
    },
    // where the needle's eye is on screen right now
    eye() {
      const r = el.getBoundingClientRect();
      return { x: r.left + headX(progress * n) + 13, y: r.top + Y - 7, angle: -17 };
    },
    // set the name loose, ready to be gathered
    loosen() {
      loose = looseWidth();
      nameEl.style.setProperty('--wdth', loose);
      layout();
    },
    tighten() {
      loose = 100;
      nameEl.style.setProperty('--wdth', 100);
      layout();
    },
    // pull the thread: the letters draw together and the seam shortens with them
    gather(dur = 0.5) {
      const tl = gsap.timeline();
      if (loose === 100) return tl;
      const state = { w: loose };
      tl.to(state, {
        w: 100, duration: dur, ease: 'back.out(2.4)',
        onUpdate: () => { nameEl.style.setProperty('--wdth', state.w.toFixed(2)); layout(); },
      });
      tl.add(() => { loose = 100; });
      return tl;
    },
  };
}
