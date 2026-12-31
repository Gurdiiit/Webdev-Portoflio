// The stage a sample stands on. A sample is a small working piece of one solution: it opens
// broken, gets fixed, and then a finger shows what to do with it. The visitor's first touch
// takes over, and from there it is theirs. Drawn 360 wide and scaled to its window.
import { after, flush, FEEL } from '../springs.js';
import { make } from '../kit.js';
import { puppet, WIDE } from '../parts/kit.js';
import './samples.css';

const STOP = Symbol('stop'), LOW = 218; // a window flatter than this gets a smaller sample instead of a cut one

/**
 * piece: { html, ready(c), fix(c, now), play(c) }. skin: shutters, elastic or dots.
 * onFix(): it has just been fixed. onTake(): the visitor touched it.
 * Returns { el, c, fix, undo, demo, hold, stop }.
 */
export function stand(host, piece, { skin, label = '', onFix, onTake } = {}) {
  const el = make(`<div class="sm sm--${skin}" data-piece="${piece.id}" role="group" aria-label="${label}"><div class="sm__s"></div><i class="sm__f" aria-hidden="true"></i></div>`);
  const s = el.firstElementChild, tip = el.lastElementChild;
  host.append(el);
  let k = 1, left = 0, fixed = false, taken = false, run = 0;
  const pups = new Map(), waits = new Set(), jobs = new Set();
  const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; k = Math.min(w / WIDE, h / LOW); left = (w - WIDE * k) / 2; c.h = h / k; s.style.cssText = `--h:${c.h.toFixed(1)}px;left:${left.toFixed(1)}px;transform:scale(${k.toFixed(5)})`; if (piece.fit) piece.fit(c); };
  const get = (q) => (typeof q === 'string' ? s.querySelector(q) : q);
  const c = {
    h: 225, s, $: get, $$: (q) => [...s.querySelectorAll(q)],
    get fixed() { return fixed; }, get taken() { return taken; },
    /** the springs of an element inside the sample; asking twice gives the same ones */
    p(q, from) { const e = get(q); if (!pups.has(e)) pups.set(e, puppet(e)); if (from) { pups.get(e).set(from); } return pups.get(e); },
    /** a pause in the finger's own show: it ends when the visitor takes over */
    wait: (sec) => new Promise((ok, no) => { const o = {}; const off = after(sec, () => { waits.delete(o); ok(); }); o.end = () => { off(); no(STOP); }; waits.add(o); }),
    /** something the sample itself does a little later */
    later(sec, fn) { const off = after(sec, () => { jobs.delete(off); fn(); }); jobs.add(off); return off; },
    /** where the middle of something is, in the sample's own pixels */
    at(q, ox = 0.5, oy = 0.5) { const a = s.getBoundingClientRect(), b = get(q).getBoundingClientRect(); return { x: (b.left - a.left + b.width * ox) / k, y: (b.top - a.top + b.height * oy) / k }; },
    get k() { return k; },
    async point(q, t = 0.45, ox, oy) { const p = c.at(q, ox, oy); finger.to({ x: left + p.x * k, y: p.y * k, o: 1 }, { response: Math.max(0.3, t), damp: 0.9 }); await c.wait(t); },
    /** the finger goes there and presses, and the same thing happens as when a visitor does */
    async tap(q, { t = 0.45, ox, oy } = {}) { const e = get(q); await c.point(e, t, ox, oy); finger.to({ s: 0.74 }, 'press'); down(e); await c.wait(0.1); finger.to({ s: 1 }, 'release'); up(e); e.click(); await c.wait(0.14); },
    async type(q, text, each = 0.055) { const e = get(q); for (let i = 1; i <= text.length; i++) { e.value = text.slice(0, i); e.dispatchEvent(new Event('input', { bubbles: true })); await c.wait(each); } },
    away() { finger.to({ y: (c.h + 40) * k, o: 0 }, { response: 0.7, damp: 1 }); },
    /** change a word or a number, with a hop */
    say(q, text, now) { const e = get(q); if (e.textContent === String(text)) return; e.textContent = text; if (!now) c.p(e).set({ y: -4 }).to({ y: 0 }, 'pop').hit(0.5); },
    /** squash something flat, change it, and let it spring up again */
    morph(q, fn, { wait = 0, now } = {}) { if (now) return fn(); const p = c.p(q); c.later(wait, () => { p.to({ sy: 0.04 }, { response: 0.15, damp: 1 }); c.later(0.075, () => { fn(); p.s.sy.set(0.04); p.to({ sy: 1 }, 'pop'); }); }); },
    /** bring something in, or take it away */
    pop(q, on, { now, from = {}, feel = 'pop' } = {}) { const p = c.p(q); if (now) p.set({ x: 0, y: 0, s: 1, r: 0, o: 1, ...(on ? {} : { o: 0, ...from }) }); else if (on) p.to({ x: 0, y: 0, s: 1, r: 0, o: 1 }, feel); else p.to({ o: 0, ...from }, { response: 0.24, damp: 1 }); get(q).classList.toggle('is-off', !on); return p; },
  };
  const down = (e) => c.p(e).to({ sx: 1.03, sy: 0.9 }, 'press'), up = (e) => c.p(e).to({ sx: 1, sy: 1 }, 'release');
  const quiet = () => { run++; for (const o of [...waits]) o.end(); waits.clear(); finger.to({ o: 0 }, { response: 0.3, damp: 1 }); };
  const finger = puppet(tip, { x: 0, y: 0, o: 0 });

  // the visitor's own touch: it squashes the same way, and the show is over
  let held = null;
  el.addEventListener('pointerdown', (e) => { take(); held = e.target.closest('button'); if (held) down(held); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, () => { if (held) up(held); held = null; });
  el.addEventListener('keydown', () => take());
  function take() { if (taken) return; taken = true; quiet(); if (onTake) onTake(); }

  function build() {
    for (const off of [...jobs]) off(); jobs.clear(); pups.clear(); fixed = false; el.classList.remove('is-fixed');
    s.innerHTML = piece.html; fit(); finger.set({ x: WIDE * 0.7 * k, y: (c.h + 40) * k, o: 0 });
    if (piece.ready) piece.ready(c);
    flush();
  }
  const ro = new ResizeObserver(fit); ro.observe(el);
  fit(); build();
  const o = {
    el, c, piece,
    get fixed() { return fixed; }, get taken() { return taken; },
    /** put it right. now: without the show */
    fix(now) { if (fixed) return; fixed = true; el.classList.add('is-fixed'); piece.fix(c, now); if (now) flush(); if (onFix) onFix(); },
    /** back to how it was */
    undo() { quiet(); taken = false; build(); },
    /** the finger plays with it once, unless the visitor already has */
    async demo(wait = 0.5) { if (taken || !piece.play) return; quiet(); const mine = run; try { await c.wait(wait); if (mine !== run) return; await piece.play(c); c.away(); } catch (e) { if (e !== STOP) throw e; } },
    hold() { quiet(); },
    stop() { quiet(); for (const off of [...jobs]) off(); ro.disconnect(); el.remove(); },
  };
  return o;
}
export { WIDE, FEEL };
