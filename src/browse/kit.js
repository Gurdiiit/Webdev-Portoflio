// Small tools the three designs share: building markup, knowing when something is on screen,
// one film at a time, and the keys.
import '../styled.js'; // first: everything below is measured
import { Spring, after, FEEL } from './springs.js';

export const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
export const isPhone = () => innerWidth < 900;

export function make(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/** Tell fn(entry) each time el crosses the given share of the screen. */
export function watch(el, fn, { from = 0.5, margin = '0px' } = {}) {
  const io = new IntersectionObserver((es) => es.forEach(fn), { threshold: from, rootMargin: margin });
  io.observe(el);
  return () => io.disconnect();
}

const FIRST = { shutters: ['560 40px "DL Wide"', '400 17px "DL Text"'], dots: ['560 40px Geist', '800 13px Doto'], elastic: ['500 17px Onest'] };
let first = null;
/**
 * fn runs once the letters of the first screen are here, or after 1.2 seconds without them: the
 * page's whole set of fonts can take far longer on a slow line. late measures again when they
 * come after all.
 */
export function letters(fn, late = null) {
  first ||= Promise.all((FIRST[document.documentElement.dataset.look] || []).map((f) => document.fonts.load(f).catch(() => null)));
  let begun = false; const go = () => { if (!begun) { begun = true; fn(); } };
  first.then(() => { if (begun) late?.(); else go(); }); setTimeout(go, 1200);
}

/** A width that is safe to lay out by: phones change height all the time, so only width counts. */
export function onWidth(fn) {
  let w = innerWidth, id = 0;
  const go = () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(id); id = setTimeout(fn, 120); };
  addEventListener('resize', go);
  return () => removeEventListener('resize', go);
}

// ---------- films ----------
// The films play from memory because the host does not answer requests for part of a file.
// One plays at a time; the rest hold their last picture.
let playing = null;
const store = new Map();
export function filmIn(host, w) {
  const v = make('<video muted playsinline loop preload="none" tabindex="-1" aria-hidden="true"></video>');
  v.muted = true; v.poster = w.poster; host.append(v);
  host.style.background = `url(${w.poster}) 50% 0 / cover`; // what shows until the first picture of the film is ready
  if (w.trim) { v.style.height = `${(100 / (1 - w.trim)).toFixed(2)}%`; v.style.top = 'auto'; v.style.bottom = '0'; }
  const o = {
    el: v,
    async play() {
      if (!w.film) return;
      if (playing && playing !== o) playing.pause();
      playing = o;
      if (!v.src) {
        if (!store.has(w.key)) store.set(w.key, fetch(w.film).then((r) => r.blob()).then((b) => URL.createObjectURL(b)));
        try { v.src = await store.get(w.key); } catch { store.delete(w.key); return; }
      }
      if (playing === o) v.play().catch(() => {});
    },
    pause() { v.pause(); if (playing === o) playing = null; },
    drop() { o.pause(); if (v.src) { v.removeAttribute('src'); v.load(); } },
  };
  return o;
}

// ---------- keys ----------
/** Squash under the finger, stretch as it lets go. Works on anything that can be pressed. */
export function springy(el, { deep = 0.07, wide = 0.035, sink = 0 } = {}) {
  const s = new Spring(0, FEEL.press, (x) => {
    el.style.transform = x === 0 ? '' : `translate3d(0,${(x * sink).toFixed(2)}px,0) scale(${(1 + x * wide).toFixed(4)},${(1 - x * deep).toFixed(4)})`;
  });
  let down = false;
  const on = () => { down = true; s.go(1, FEEL.press); };
  const off = () => { if (down) { down = false; s.go(0, FEEL.release); } };
  el.addEventListener('pointerdown', on);
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(e, off);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { on(); after(0.09, off); } });
  return s;
}

/** What is open on a page goes into its address, so the back button, a reload and a link to it find it again. No new step in the history. */
let marking = 0;
export function remember(id) {
  clearTimeout(marking);
  marking = setTimeout(() => { if (location.hash.slice(1) !== id) history.replaceState(history.state, '', id ? `#${id}` : location.pathname + location.search); }, 250);
}

// ---------- the visitor's own name ----------
// Shared with the About page and the form for this visit only.
export const brand = {
  get() { try { return sessionStorage.getItem('brand') || ''; } catch { return ''; } },
  set(v) { try { v ? sessionStorage.setItem('brand', v) : sessionStorage.removeItem('brand'); } catch { /* private window */ } },
};
