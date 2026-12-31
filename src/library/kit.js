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
