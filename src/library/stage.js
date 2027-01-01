// Puts one element on its stage, gives it what it needs to work, and takes it off again.
// Each stands in a shadow root, so a store's own stylesheet can be used as it is and never
// touches the page or its neighbours.
import base from './stage.css?inline';
import { Spring, SPRINGS } from '../spring.js';
import { takeTurns } from './turns.js';
import { project } from './projects.js';

// The page round an element may have a hand of its own (spring.js, `feel`). What stands on a
// stage belongs to a store and moves the way it does there, so the plain springs are kept here.
const OWN = { ...SPRINGS };

const files = import.meta.glob(['./elements/*/*.js', '!./elements/*/_*.js'], { import: 'default' });
export const known = (key) => `./elements/${key}.js` in files;

/* ---------- style sheets, each read once and shared by every stage that needs it ---------- */
const sheets = new Map();
const canShare = 'adoptedStyleSheets' in Document.prototype && 'replaceSync' in CSSStyleSheet.prototype;
function dress(root, texts) {
  if (!canShare) { root.prepend(...texts.map((t) => Object.assign(document.createElement('style'), { textContent: t }))); return; }
  root.adoptedStyleSheets = texts.map((text) => {
    let sheet = sheets.get(text);
    if (!sheet) { sheet = new CSSStyleSheet(); sheet.replaceSync(text); sheets.set(text, sheet); }
    return sheet;
  });
}

/* ---------- one clock and one scroll reading for all of them ---------- */
const ticking = new Set();
let raf = 0, last = 0;
function tick(now) {
  const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
  last = now;
  for (const t of ticking) if (t.act.seen) t.fn(dt, now / 1000);
  raf = ticking.size ? requestAnimationFrame(tick) : 0;
}
const travellers = new Set();
let due = false;
function moved() {
  if (due || !travellers.size) return;
  due = true;
  requestAnimationFrame(() => { due = false; for (const go of travellers) go(); });
}
addEventListener('scroll', moved, { passive: true });
addEventListener('resize', moved, { passive: true });

const eyes = new IntersectionObserver((list) => { for (const e of list) { const act = acts.get(e.target); if (act) act.seen = e.isIntersecting; } });

/* ---------- up and down ---------- */
const acts = new Map(); // stage -> what is standing on it
export const isUp = (stage) => acts.has(stage);
export const howMany = () => acts.size;
export const inUse = (stage) => stage.contains(document.activeElement) || acts.get(stage)?.held === true;

export async function raise(stage) {
  const key = stage.dataset.stage;
  if (acts.has(stage) || !known(key)) return;
  const stop = new AbortController(), act = { stage, key, stop, seen: true, held: false };
  acts.set(stage, act);
  try {
    const piece = await files[`./elements/${key}.js`]();
    if (stop.signal.aborted) return;
    const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' });
    host.className = 'lb-host';
    const c = context(act, host, root);
    const of = project(key.split('/')[0])?.name;
    const inside = typeof piece.html === 'function' ? piece.html(c) : piece.html;
    root.innerHTML = `<div class="lb-room"><div class="all ${piece.store?.cls ?? ''}${piece.middle ? ' middle' : ''}">${inside}</div></div>`;
    // a headline of the store's is not one of the page it is shown on, also when it is written later
    const quiet = () => root.querySelectorAll(':is(h1, h2, h3, h4, h5, h6):not([role])').forEach((h) => h.setAttribute('role', 'presentation')), watch = new MutationObserver(quiet);
    quiet(); watch.observe(root, { childList: true, subtree: true }); stop.signal.addEventListener('abort', () => watch.disconnect(), { once: true });
    for (const n of root.querySelectorAll('nav[aria-label]')) n.setAttribute('aria-label', `${n.getAttribute('aria-label')}, ${of}`); // five menus that are all called "Main" can't be told apart
    dress(root, [base, ...(piece.store?.css ? [piece.store.css] : []), ...(piece.css ? [piece.css] : [])]);
    c.box = root.querySelector('.lb-room');
    if (piece.ground) stage.style.setProperty('--ground', piece.ground);
    stage.prepend(host);
    act.host = host;
    eyes.observe(stage);
    piece.start?.(c);
    basics(c, of); // last, so that it knows which presses were answered
    // it fades up once its pictures are there, and never waits long for them
    const soon = [...root.querySelectorAll('img')].filter((i) => i.loading !== 'lazy').map((i) => i.decode().catch(() => {}));
    await Promise.race([Promise.all(soon), new Promise((go) => setTimeout(go, 350))]);
    if (!stop.signal.aborted) requestAnimationFrame(() => stage.classList.add('is-up'));
  } catch (e) {
    console.error(`The element ${key} could not be put up:`, e);
  }
}
export function lower(stage) {
  const act = acts.get(stage);
  if (!act) return;
  acts.delete(stage);
  eyes.unobserve(stage);
  act.stop.abort();
  act.host?.remove();
  stage.classList.remove('is-up');
  act.note?.remove();
}

/* ---------- what an element is given ---------- */
function context(act, host, root) {
  const { stage, stop } = act, { signal } = stop;
  const over = (undo) => signal.addEventListener('abort', undo, { once: true });
  const c = {
    stage, host, root, signal,
    // a visitor whose device asks for less motion is not shown the self-playing part
    calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
    $: (s) => root.querySelector(s),
    $$: (s) => [...root.querySelectorAll(s)],
    get width() { return host.offsetWidth; },
    get narrow() { return host.offsetWidth < 750; },
    // c.on('.card', 'pointerenter', (e, el) => ...)
    on(what, type, fn, options) {
      const all = typeof what === 'string' ? c.$$(what) : [what].flat();
      for (const el of all) el.addEventListener(type, (e) => fn(e, el), { signal, ...options });
    },
    // c.press('[data-add]', (el, e) => ...): works for things that are put in later too
    press(selector, fn) {
      root.addEventListener('click', (e) => { const el = e.target.closest?.(selector); if (el) { e.answered = true; fn(el, e); } }, { signal });
    },
    after(ms, fn) { const id = setTimeout(fn, ms); over(() => clearTimeout(id)); return () => clearTimeout(id); },
    // c.frame((dt, seconds) => ...): every frame while the stage is on the screen
    frame(fn) {
      const t = { act, fn };
      ticking.add(t);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      const end = () => ticking.delete(t);
      over(end);
      return end;
    },
    // c.glide('land', 0, 1, (x) => ...): from one number to another on one of the site's springs.
    // What it returns stops it, and says how far it got.
    glide(kind, from, to, set, done) {
      const s = new Spring(OWN[kind] ?? kind, from);
      const end = c.frame((dt) => { s.step(dt, to); set(s.x); if (s.still) { end(); done?.(); } });
      set(from);
      return () => { end(); return s.x; };
    },
    // c.travel((t) => ...): 0 when the stage has just come up from below, 1 when it is about
    // to leave at the top. This is what an element that answers to scrolling listens to.
    travel(fn) {
      let was = -1;
      const go = () => {
        const r = stage.getBoundingClientRect(), v = innerHeight;
        if (r.bottom < -80 || r.top > v + 80) return;
        const mid = r.top + r.height / 2, from = Math.min(0.8 * v, v - r.height / 2), to = Math.max(0.24 * v, r.height / 2);
        const t = from - to > 80 ? Math.min(1, Math.max(0, (from - mid) / (from - to))) : Math.min(1, Math.max(0, (v - r.top) / (v + r.height)));
        if (Math.abs(t - was) > 0.0005) { was = t; fn(t); }
      };
      travellers.add(go);
      over(() => travellers.delete(go));
      go();
    },
    // c.pass('.page', (y, t) => ...): a page on the stage that moves as the visitor scrolls past
    // it. y is how many pixels it has gone, t how far down it is, 0 to 1. Returns { to(y) },
    // for an element that moves the page itself, such as "back to top". limit is how far it may
    // go: a number, or a function that works it out for the width it has.
    pass(selector, fn, limit = Infinity) {
      const page = c.$(selector);
      let far = 0, t = 0, shift = 0, y = 0, stop = null;
      const put = (at) => { y = Math.min(far, Math.max(0, at)); page.style.transform = `translate3d(0,${-y.toFixed(1)}px,0)`; fn?.(y, far ? y / far : 0); };
      c.size(() => { far = Math.min(typeof limit === 'function' ? limit() : limit, Math.max(0, page.offsetHeight - host.offsetHeight)); put(t * far + shift); });
      c.travel((x) => { t = x; if (!stop) put(t * far + shift); });
      return {
        get y() { return y; },
        to(goal, done) { stop?.(); stop = c.glide('travel', y, goal, put, () => { stop = null; shift = goal - t * far; done?.(); }); },
      };
    },
    // c.size((width) => ...): now, and whenever the stage gets wider or narrower
    size(fn) {
      let was = 0;
      const look = new ResizeObserver(() => { const w = host.offsetWidth; if (w && w !== was) { was = w; fn(w, w < 750); } });
      look.observe(host);
      over(() => look.disconnect());
    },
    // c.drag(el, { start, move, end }): x and y are how far it has been dragged
    drag(el, { start, move, end, axis = 'x' }) {
      el.style.touchAction = axis === 'x' ? 'pan-y' : 'none';
      el.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        const from = { x: e.clientX, y: e.clientY, t: e.timeStamp }, k = host.getBoundingClientRect().width / host.offsetWidth || 1;
        let going = false, x = 0, y = 0, vx = 0, px = from.x, pt = from.t;
        if (start?.(e) === false) return;
        const track = (m) => {
          if (m.pointerId !== e.pointerId) return;
          x = (m.clientX - from.x) / k; y = (m.clientY - from.y) / k;
          if (!going && Math.hypot(x, y) > 4) { going = true; el.setPointerCapture(e.pointerId); }
          const dt = Math.max(1, m.timeStamp - pt); vx = 0.6 * vx + 0.4 * ((m.clientX - px) / k / dt); px = m.clientX; pt = m.timeStamp;
          if (going) move?.({ x, y, vx, event: m });
        };
        const done = (m) => {
          if (m.pointerId !== e.pointerId) return;
          removeEventListener('pointermove', track); removeEventListener('pointerup', done); removeEventListener('pointercancel', done);
          if (going) el.addEventListener('click', (k2) => { k2.preventDefault(); k2.stopPropagation(); }, { capture: true, once: true, signal: AbortSignal.timeout(60) });
          end?.({ x, y, vx, moved: going, event: m });
        };
        // on the window, because a quick hand is off a small knob before the first move arrives
        addEventListener('pointermove', track, { signal }); addEventListener('pointerup', done, { signal }); addEventListener('pointercancel', done, { signal });
      }, { signal });
    },
    // A line at the foot of the stage, for what a button would do in the real store.
    note(text) {
      const p = (act.note ??= Object.assign(document.createElement('p'), { className: 'lb-note' }));
      if (!p.isConnected) { p.setAttribute('role', 'status'); (stage.closest('.lb-piece') ?? stage).append(p); }
      p.textContent = text;
      p.classList.remove('is-on'); void p.offsetWidth; p.classList.add('is-on');
      clearTimeout(act.noted);
      act.noted = setTimeout(() => p.classList.remove('is-on'), 1900);
    },
    // Shows its main move once, by itself, when it is properly in view and nobody has touched
    // it. See turns.js for what the function is given.
    demo(play) { if (!c.calm) takeTurns(stage, act.key, play, signal, c); },
    // Keeps it standing while it is far from the screen, for something half filled in.
    hold(on = true) { act.held = on; },
  };
  over(() => clearTimeout(act.noted));
  return c;
}

// What every stage does without being asked: links and forms lead nowhere, and say where they
// would have gone, and so do the menu and the cart in a header that only stands there. A link
// named after the store is its logo, and goes home.
const goes = (el, store) => {
  if (el.matches('[data-menu]')) return 'Opens the menu';
  const t = (el.getAttribute('aria-label') || el.querySelector('b, strong, h4, h5')?.textContent || [...el.childNodes].map((n) => n.textContent).filter((w) => !/^\s*\d+\s*$/.test(w)).join(' ')).replace(/[→↗↑×+]/g, ' ').replace(/\s+/g, ' ').trim();
  if (el.matches('[data-cart]')) return `Opens the ${t.replace(/^your /i, '').toLowerCase()}`;
  return t === store ? 'Opens the home page' : t && t.length < 36 ? `Opens “${t}”` : 'Opens that page';
};
// "Cart" with a 2 on it is read out as "Cart 2". A label alone would hide the number, and everything
// else that is written on the button, from whoever can't see it.
function names(root) {
  let n = 0;
  const id = (el) => (el.id ||= `says-${n++}`), plain = (t) => t.replace(/\s+/g, ' ').trim().toLowerCase();
  for (const el of root.querySelectorAll('button[aria-label], a[aria-label]')) {
    const label = plain(el.getAttribute('aria-label')), says = (k) => plain(k.textContent);
    const on = [...el.children].filter((k) => !k.matches('svg, img, br, [aria-hidden="true"]') && !(says(k) && label.includes(says(k))));
    if (on.length) el.setAttribute('aria-labelledby', [...(on.some((k) => says(k).includes(label)) ? [] : [el]), ...on].map(id).join(' '));
  }
}
function basics(c, store) {
  names(c.root);
  c.root.addEventListener('click', (e) => {
    const el = e.target.closest?.('a[href], [data-note], [data-menu], [data-cart]');
    if (!el) return;
    if (el.matches('a[href]')) e.preventDefault();
    if (el.dataset.note) c.note(el.dataset.note);
    else if (!e.answered) c.note(goes(el, store));
  }, { signal: c.signal });
  c.root.addEventListener('submit', (e) => e.preventDefault(), { signal: c.signal });
}
