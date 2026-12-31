// The stage every small scene plays on. A scene is a real part of one project, drawn at the
// size it has on a phone (360 wide) and scaled to its window, so type and edges stay sharp at
// any size. Its height follows the window. The scene plays by itself with a finger of its own.
import { Spring, drawing, after, clamp, FEEL } from '../springs.js';
import { make } from '../kit.js';
import './parts.css';

export const WIDE = 360;
const STOP = Symbol('stop');
const NAMES = { x: 0, y: 0, sx: 1, sy: 1, r: 0, o: 1 };

/** One element with a spring for each way it can move: x, y, sx, sy, r (degrees), o. */
export function puppet(el, from = {}) {
  const s = {}; if (from.s) from = { sx: from.s, sy: from.s, ...from };
  const d = drawing(() => {
    const r = s.r.x, a = s.sx.x, b = s.sy.x;
    el.style.transform = `translate3d(${s.x.x.toFixed(2)}px,${s.y.x.toFixed(2)}px,0)${r ? ` rotate(${r.toFixed(2)}deg)` : ''}${a !== 1 || b !== 1 ? ` scale(${a.toFixed(4)},${b.toFixed(4)})` : ''}`;
    el.style.opacity = clamp(s.o.x).toFixed(3);
  });
  for (const k in NAMES) {
    s[k] = d.spring(from[k] ?? NAMES[k], FEEL.settle);
    if (k === 'x' || k === 'y') s[k].rest = 0.02;
    if (k === 'r') s[k].rest = 0.01;
  }
  d.draw();
  const each = (o, fn) => { for (const k in o) if (k === 's') { fn(s.sx, o.s); fn(s.sy, o.s); } else fn(s[k], o[k]); };
  const p = {
    el, s,
    set(o) { each(o, (q, v) => q.set(v)); return p; },
    to(o, feel) { each(o, (q, v) => q.go(v, typeof feel === 'string' ? FEEL[feel] : feel)); return p; },
    kick(o) { each(o, (q, v) => q.kick(v)); return p; },
    /** the squash of something being hit: flat for a moment, then it rings out */
    hit(v = 1) { s.sy.kick(-5.5 * v); s.sx.kick(3.6 * v); return p; },
  };
  return p;
}

/**
 * Play a scene in a window. It starts again when it is over, unless onEnd says to stop there.
 * Returns { el, stop, freeze }: freeze keeps the last picture, stop takes it away.
 */
export function play(host, scene, skin, { loop = true, ready, onEnd } = {}) {
  const el = make(`<div class="pt pt--${skin}" aria-hidden="true" inert><div class="pt__s"></div></div>`);
  const s = el.firstElementChild;
  host.append(el);
  let k = 1, dead = false;
  const cut = new Set(), pups = new Map();
  const fit = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w) return;
    // a window too low for the scene shows it whole and smaller, in the middle
    k = Math.min(w / WIDE, h / (scene.min || 170)); c.h = h / k;
    s.style.cssText = `--h:${c.h.toFixed(1)}px;left:${((w - WIDE * k) / 2).toFixed(1)}px;transform:scale(${k.toFixed(5)})`;
  };
  const c = {
    h: 225, s,
    $: (q) => s.querySelector(q), $$: (q) => [...s.querySelectorAll(q)],
    /** the springs of an element inside the scene; asking twice gives the same ones */
    p(q, from) { const e = typeof q === 'string' ? s.querySelector(q) : q; if (!pups.has(e)) pups.set(e, puppet(e, from)); else if (from) pups.get(e).set(from); return pups.get(e); },
    wait: (sec) => new Promise((ok, no) => { if (dead) return no(STOP); const o = {}; const off = after(sec, () => { cut.delete(o); ok(); }); o.end = () => { off(); no(STOP); }; cut.add(o); }),
    /** the middle of an element, in the scene's own pixels */
    at(q, ox = 0.5, oy = 0.5) { const e = typeof q === 'string' ? s.querySelector(q) : q, a = s.getBoundingClientRect(), b = e.getBoundingClientRect(); return { x: (b.left - a.left + b.width * ox) / k, y: (b.top - a.top + b.height * oy) / k }; },
    async point(q, t = 0.5, ox, oy) { const p = c.at(q, ox, oy); finger.to({ x: p.x, y: p.y, o: 1 }, { response: Math.max(0.3, t), damp: 0.9 }); await c.wait(t); },
    /** the finger goes there, presses, and lets go; the thing pressed squashes under it */
    async tap(q, fn, { t = 0.5, ox, oy, soft = false } = {}) {
      const e = typeof q === 'string' ? s.querySelector(q) : q;
      await c.point(e, t, ox, oy);
      finger.to({ s: 0.74 }, 'press');
      const p = soft ? null : c.p(e);
      if (p) p.to({ sx: 1.03, sy: 0.9 }, 'press');
      await c.wait(0.11);
      finger.to({ s: 1 }, 'release');
      if (p) p.to({ sx: 1, sy: 1 }, 'release');
      if (fn) fn();
      await c.wait(0.12);
    },
    away() { finger.to({ y: c.h + 40, o: 0 }, { response: 0.7, damp: 1 }); },
    async type(q, text, each = 0.09, on) { const e = c.$(q); for (let i = 1; i <= text.length; i++) { e.textContent = text.slice(0, i); if (on) on(i); await c.wait(each); } },
    /** a number or a word that changes: it hops as it does */
    say(q, text) { const e = typeof q === 'string' ? c.$(q) : q; e.textContent = text; c.p(e).set({ y: -4 }).to({ y: 0 }, 'pop').hit(0.5); },
  };
  let finger = null;
  const build = () => {
    pups.clear();
    s.innerHTML = `${scene.html}<i class="pt__f"></i>`;
    finger = puppet(s.lastElementChild, { x: WIDE * 0.72, y: c.h + 40, o: 0 });
    if (scene.ready) scene.ready(c);
  };
  const ro = new ResizeObserver(fit); ro.observe(el);
  fit(); s.classList.toggle('is-tall', c.h > 300); build();
  if (ready) ready(c);
  (async () => {
    try {
      for (;;) {
        await c.wait(0.35);
        await scene.run(c);
        if (!loop) return;
        await c.wait(0.9);
        if (onEnd && onEnd() === false) return;
        s.classList.add('is-out'); await c.wait(0.22);
        build(); s.classList.remove('is-out'); await c.wait(0.2);
      }
    } catch (e) { if (e !== STOP) console.error(e); }
  })();
  const freeze = () => { dead = true; for (const o of [...cut]) o.end(); cut.clear(); ro.disconnect(); };
  return { el, c, freeze, stop() { freeze(); el.remove(); } };
}
