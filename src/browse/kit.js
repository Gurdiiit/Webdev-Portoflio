// Small tools the three designs share: building markup, knowing when something is on screen,
// one film at a time, the keys, and the lime button.
import { Spring, drawing, after, clamp, lerp, FEEL } from './springs.js';
import { talkTo } from './content.js';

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

// ---------- the one lime button ----------
// Its words follow what is on screen. Solutions dropped into it are counted, and it carries
// them to the contact page. It is his own sticky cart, doing what a sticky cart does.
export function talkButton(host) {
  const el = make(`<a class="talk" data-talk href="${talkTo()}"><span class="talk__in"><span class="talk__words"><span class="talk__a">Let’s talk</span><i class="talk__b"></i></span><b class="talk__n" aria-hidden="true"></b></span></a>`);
  host.append(el);
  const inn = $('.talk__in', el), words = $('.talk__words', el), a = $('.talk__a', el), b = $('.talk__b', el), n = $('.talk__n', el);
  const list = []; let about = null, topic = '';
  const d = drawing(() => {
    const sq = squash.x + press.x;
    el.style.transform = `scale(${(1 + sq * 0.05).toFixed(4)},${(1 - sq * 0.1).toFixed(4)})`;
    el.style.width = `${width.x.toFixed(1)}px`;
    b.style.opacity = clamp(show.x).toFixed(3);
    b.style.transform = `translate3d(${((1 - show.x) * 8).toFixed(2)}px,0,0)`;
    n.style.transform = `scale(${Math.max(0, pop.x).toFixed(3)})`;
  });
  const squash = d.spring(0, FEEL.release), press = d.spring(0, FEEL.press), width = d.spring(0, FEEL.pop), show = d.spring(0, FEEL.settle), pop = d.spring(0, FEEL.pop);
  width.rest = 0.05;
  const measure = () => { const w = a.offsetWidth + (topic ? b.offsetWidth : 0) + (list.length ? n.offsetWidth + 10 : 0); return Math.ceil(w) + 2 * parseFloat(getComputedStyle(inn).paddingLeft); };
  const link = () => { el.href = list.length ? talkTo({ need: list }) : talkTo(about || {}); el.setAttribute('aria-label', `Let’s talk${topic}${list.length ? `, ${list.length} on your list` : ''}`); };
  let first = true;
  const fit = () => { const w = measure(); if (first) { width.set(w); first = false; } else width.go(w); link(); };
  el.addEventListener('pointerdown', () => press.go(1, FEEL.press));
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(e, () => press.go(0, FEEL.release));
  document.fonts.ready.then(fit); fit();
  return {
    el, list,
    /** what the button is about right now: { need, kind, from }, and the word after "Let’s talk" */
    say(word, what) {
      about = what || null; const t = word ? ` ${word}` : '';
      if (t === topic) return link();
      if (topic) { show.go(0, FEEL.press); after(0.1, () => { topic = t; b.textContent = t; fit(); show.set(0).go(t ? 1 : 0, FEEL.settle); }); } else { topic = t; b.textContent = t; fit(); show.go(t ? 1 : 0); }
    },
    has: (id) => list.includes(id),
    /** drop something in: it squashes as the thing lands */
    take(id) { if (!list.includes(id)) list.push(id); n.textContent = list.length; squash.kick(16); pop.set(0.4).go(1); fit(); },
    give(id) { const i = list.indexOf(id); if (i >= 0) list.splice(i, 1); n.textContent = list.length || ''; pop.go(list.length ? 1 : 0); fit(); },
    bump(v = 12) { squash.kick(v); },
  };
}

/** Send a small copy of something along an arc into the lime button, or into to() where that stands in for it. */
export function toss(from, talk, id, { colour, to } = {}) {
  const a = from.getBoundingClientRect(), dot = make('<i class="toss" aria-hidden="true"></i>');
  if (colour) dot.style.background = colour;
  document.body.append(dot);
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, lift = Math.min(180, 60 + Math.abs(x0 - innerWidth) * 0.12);
  const s = new Spring(0, { response: 0.62, damp: 1 }, (t, v) => {
    const b = (to ? to() : talk.el).getBoundingClientRect(), x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const x = lerp(x0, x1, t), y = lerp(y0, y1, t) - Math.sin(Math.PI * clamp(t)) * lift, st = clamp(v * 0.16, 0, 0.5);
    dot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(1 + st).toFixed(3)},${(1 - st * 0.6).toFixed(3)})`;
    if (t > 0.965 && dot.isConnected) { dot.remove(); talk.take(id); }
  });
  s.go(1);
}

// ---------- the visitor's own name ----------
// Shared with the About page and the form for this visit only.
export const brand = {
  get() { try { return sessionStorage.getItem('brand') || ''; } catch { return ''; } },
  set(v) { try { v ? sessionStorage.setItem('brand', v) : sessionStorage.removeItem('brand'); } catch { /* private window */ } },
};
