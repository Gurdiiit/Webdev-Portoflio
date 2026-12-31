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

// How many: every picker [data-by="1"], every number [data-n] and every total [data-sum] on the
// stage follow one count, so the bar at the foot and the button on the page always agree.
export const counter = (c, { price = 0, write = rupees, most = 12, pop = 'pops', onChange } = {}) => {
  let n = 1;
  const set = (goal) => {
    const to = clamp(goal, 1, most), was = n;
    if (to === was) return;
    n = to;
    for (const el of c.$$('[data-n]')) { el.textContent = n; again(el, pop); }
    for (const el of c.$$('[data-sum]')) roll(c, el, was * price, n * price, write);
    onChange?.(n);
  };
  c.press('[data-by]', (b) => { if (!b.closest('[data-line]')) set(n + +b.dataset.by); });
  return { get n() { return n; }, set };
};
// A button that says it worked, and goes back to what it said.
export const says = (c, b, text, { at = 'b', ms = 1400, cls = 'is-in' } = {}) => {
  const t = b.querySelector(at);
  b._was ??= t.innerHTML;
  t.textContent = text; b.classList.add(cls);
  b._back?.(); b._back = c.after(ms, () => { t.innerHTML = b._was; b._was = null; b.classList.remove(cls); });
};

// A panel that slides in over the page from the right: const d = drawer(c, '.cart-p', '.scrim').
// A finger can push it back out, Escape and the dark part close it, and the focus goes back to
// the button that opened it.
export const drawer = (c, panel, scrim, { from = 'right', onOpen, onShut } = {}) => {
  const el = c.$(panel), veil = c.$(scrim), way = from === 'right' ? 1 : -1;
  let t = 0, stop = null, up = false, opener = null;
  const put = (x) => {
    t = x;
    el.style.transform = x >= 1 ? 'none' : `translate3d(${(way * (1 - x) * 103).toFixed(2)}%,0,0)`;
    el.style.visibility = x > 0.002 ? 'visible' : 'hidden';
    veil.style.opacity = clamp(x).toFixed(3); veil.style.visibility = x > 0.02 ? 'visible' : 'hidden';
  };
  const go = (to, kind, done) => { stop?.(); stop = c.glide(kind, t, to, put, () => { stop = null; done?.(); }); };
  const open = () => { if (up) return; up = true; opener = c.root.activeElement; el.removeAttribute('inert'); go(1, 'land'); onOpen?.(); };
  const shut = () => {
    if (!up) return;
    up = false;
    const inside = el.contains(c.root.activeElement);
    el.toggleAttribute('inert', true); go(0, 'tap');
    if (inside && opener?.isConnected) opener.focus({ preventScroll: true });
    onShut?.();
  };
  c.press(scrim, shut); c.press('[data-shut]', shut);
  c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
  c.drag(el, {
    start: (e) => (up && !e.target.closest('input, textarea, [data-stay]') ? stop?.() : false),
    move(m) { put(1 - Math.max(0, (way * m.x) / el.offsetWidth)); },
    end(m) { if (!m.moved) { if (up && t < 1) go(1, 'land'); return; } if (way * m.x > el.offsetWidth * 0.3 || way * m.vx > 0.5) shut(); else go(1, 'land'); },
  });
  put(0); el.toggleAttribute('inert', true);
  return { open, shut, get up() { return up; } };
};

// What is in the cart. draw(id, n) gives a line's html, with [data-line="id"] on its outside,
// [data-by] on its buttons, [data-out] on "remove", and [data-n] and [data-cost] where the
// numbers go. onChange(count, total) hears about every change.
export const basket = (c, box, { draw, price, write = rupees, pop = 'pops', onChange }) => {
  const rows = new Map(), list = c.$(box);
  let was = 0;
  const tell = () => {
    let count = 0, total = 0;
    for (const [id, r] of rows) { count += r.n; total += r.n * price(id); }
    onChange(count, total, was); was = total;
  };
  const set = (id, to) => {
    const r = rows.get(id);
    if (to < 1) {
      rows.delete(id); r.el.toggleAttribute('inert', true);
      const h = r.el.offsetHeight; r.el.style.overflow = 'hidden';
      c.glide('tap', 1, 0, (t) => { r.el.style.height = `${Math.max(0, h * t).toFixed(1)}px`; r.el.style.opacity = clamp(t * 1.6 - 0.6).toFixed(2); }, () => r.el.remove());
    } else {
      const n = r.el.querySelector('[data-n]'), cost = r.el.querySelector('[data-cost]');
      if (cost) roll(c, cost, r.n * price(id), to * price(id), write);
      r.n = to; n.textContent = to; again(n, pop);
    }
    tell();
  };
  const add = (id, n = 1, quiet) => {
    if (rows.has(id)) { set(id, rows.get(id).n + n); return; }
    list.insertAdjacentHTML('afterbegin', `<div class="fold-in" data-line="${id}">${draw(id, n)}</div>`);
    const el = list.firstElementChild;
    rows.set(id, { n, el });
    if (!quiet) { const h = el.offsetHeight; el.style.overflow = 'hidden'; c.glide('land', 0, 1, (t) => { el.style.height = `${(h * Math.max(0, t)).toFixed(1)}px`; el.style.opacity = clamp(t * 1.4).toFixed(2); }, () => { el.style.height = el.style.overflow = ''; }); }
    tell();
  };
  c.press('[data-line] [data-by]', (b) => { const id = b.closest('[data-line]').dataset.line; if (rows.has(id)) set(id, rows.get(id).n + +b.dataset.by); });
  c.press('[data-out]', (b) => { const id = b.closest('[data-line]').dataset.line; if (rows.has(id)) set(id, 0); });
  return { add, set, has: (id) => rows.has(id), get size() { return rows.size; } };
};

// Pictures side by side that move one at a time: const g = slides(c, '.track', (i) => ...).
export const slides = (c, track, onChange) => {
  const el = c.$(track), n = el.children.length;
  let i = 0, x = 0, w = 1, stop = null, from = 0;
  const put = (to) => { x = to; el.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`; };
  const go = (to) => { const at = clamp(to, 0, n - 1); if (at !== i) { i = at; onChange?.(i); } stop?.(); stop = c.glide('land', x, i * w, put, () => { stop = null; }); };
  c.size(() => { w = el.parentElement.offsetWidth; stop?.(); stop = null; put(i * w); });
  c.drag(el, {
    start() { stop?.(); stop = null; from = x; },
    move(m) { const to = from - m.x, far = (n - 1) * w; put(to < 0 ? to * 0.35 : to > far ? far + (to - far) * 0.35 : to); },
    end(m) { if (m.moved || x !== i * w) go(m.moved ? i + (Math.abs(m.vx) > 0.35 ? -Math.sign(m.vx) : Math.round((x - i * w) / w)) : i); },
  });
  onChange?.(0);
  return { go, get i() { return i; }, n };
};
