// Small helpers shared by the modules.

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const SVG_NS = 'http://www.w3.org/2000/svg';
export function svg(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}

// Loads and decodes an image, so its first frame on screen costs nothing.
// Never rejects: a broken file must not hold the page back.
export function loadImage(url) {
  return new Promise((resolve) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => {
      if (im.decode) im.decode().then(() => resolve(true), () => resolve(true));
      else resolve(true);
    };
    im.onerror = () => resolve(false);
    im.src = url;
  });
}

// A point on a cubic curve and the angle of travel there, in degrees.
export function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
  const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
  const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

// The needle, drawn pointing right with its eye at the origin. Used in the seam and in the thread layer.
export function drawNeedle(parent, id) {
  const g = svg('g', { class: 'needle' }, parent);
  const defs = svg('defs', {}, g);
  const grad = svg('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  [['0', '#ffffff'], ['0.45', '#c9ced3'], ['1', '#5b6168']].forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, grad));
  const shape = 'M-9,0 C-9,-2.7 -5,-3 -1,-2.7 L33,-1.35 L48,0 L33,1.35 L-1,2.7 C-5,3 -9,2.7 -9,0 Z';
  svg('path', { d: shape, fill: '#000', opacity: 0.22, transform: 'translate(2.5,5)' }, g);
  svg('path', { d: shape, fill: `url(#${id})`, stroke: '#3f444a', 'stroke-width': 0.5 }, g);
  svg('ellipse', { cx: -3.6, cy: 0, rx: 3.3, ry: 1.05, fill: '#2a2623' }, g);
  svg('path', { d: 'M2,-1.5 L32,-0.6', stroke: '#fff', 'stroke-width': 0.7, opacity: 0.8, 'stroke-linecap': 'round' }, g);
  return g;
}

export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
