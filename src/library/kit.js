// Small helpers the elements are written with.

// Only here so an editor colours the text inside; they change nothing.
const plain = (parts, ...values) => String.raw({ raw: parts }, ...values);
export const html = plain, css = plain;

const pics = import.meta.glob(['../sites/img/*.webp', './pics/*.webp', '../khadi/tex/*.jpg'], { eager: true, query: '?url', import: 'default' });
const byName = Object.fromEntries(Object.entries(pics).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]));
// The address of a picture by its file name, without the ending.
export const pic = (name) => {
  if (!byName[name]) throw new Error(`There is no picture called ${name}`);
  return byName[name];
};

// A store's stylesheet is written for a whole window. On a stage the window is the stage, so
// widths and heights are measured against that, and page-wide rules move to the stage itself.
export const adapt = (text) => text
  .replace(/@media\s*([^{]*)\{/g, (whole, when) => (/(min|max)-(width|height)/.test(when) && !/hover|prefers/.test(when) ? `@container stage ${when}{` : whole))
  .replace(/(\d)(?:s|d|l)?vw\b/g, '$1cqw').replace(/(\d)(?:s|d|l)?vh\b/g, '$1cqh')
  .replace(/:root\b/g, ':host')
  // so an element can be shown pressed or hovered while it plays by itself
  .replace(/:hover\b/g, ':is(:hover,.is-over)').replace(/:active\b/g, ':is(:active,.is-down)');

export const icon = (d, size = 20, width = 1.5) => `<svg class="i" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${/^</.test(d) ? d : `<path d="${d}"/>`}</svg>`;
export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
// A number that rolls to its new value instead of jumping: roll(c, el, 185, 370, rupees)
export const roll = (c, el, from, to, write = String) => { el._stop?.(); el._stop = c.glide('land', 0, 1, (t) => { el.textContent = write(Math.round(from + (to - from) * clamp(t))); }); };
// Restarts a CSS animation that is set by a class.
export const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };

// Something that opens and closes by its height, on a spring: const go = fold(c, el); go(true).
// The box needs overflow: hidden, and one child that holds everything.
export const fold = (c, box, kind = 'land') => {
  let h = 0, stop = null;
  box.style.height = '0px';
  return (open, then) => {
    stop?.();
    box.toggleAttribute('inert', !open);
    stop = c.glide(open ? kind : 'tap', h, open ? box.firstElementChild.offsetHeight : 0, (x) => { h = Math.max(0, x); box.style.height = `${h.toFixed(1)}px`; }, () => { stop = null; if (open) box.style.height = 'auto'; then?.(); });
    if (box.style.height === 'auto') box.style.height = `${h}px`;
  };
};

// Things that come in one after another: enter(c.$$('h4, p'), { step: 70, y: 18 }).
export const enter = (all, { step = 70, y = 16, ms = 620, wait = 0 } = {}) => all.forEach((el, i) => el?.animate([{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: '0 0' }], { duration: ms, delay: wait + i * step, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' }));
// A thing that can be picked up and thrown a little, and springs back to its place.
export const loose = (c, el, { turn = 0.05, reach = 70 } = {}) => {
  let x = 0, y = 0, stop = null;
  const put = () => { el.style.transform = x || y ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(x * turn).toFixed(2)}deg)` : ''; };
  const soft = (v) => reach * Math.tanh(v / reach);
  el.style.cursor = 'grab';
  c.drag(el, {
    axis: 'xy',
    start() { stop?.(); },
    move(m) { x = soft(m.x); y = soft(m.y); put(); },
    end() { const a = x, b = y; stop = c.glide('land', 1, 0, (t) => { x = a * t; y = b * t; put(); }); },
  });
};
