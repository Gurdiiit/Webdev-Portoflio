// Shared runtime for the mini sites: a fixed 640 x 400 stage that scales to its
// window (so type and vectors stay sharp at any size), and a small sequencer
// that plays each site's demo with a pointer of its own while the window is in view.
import gsap from 'gsap';

export const STAGE = { w: 640, h: 400 };
const urls = import.meta.glob('./img/*.webp', { eager: true, query: '?url', import: 'default' });
export const img = (name) => urls[`./img/${name}.webp`];

// A stitched frame as Khadi draws them: a dashed rounded rectangle inset from the edge.
export const stitch = (w, h, r, cls = '', inset = 4) =>
  `<svg class="sw ${cls}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${Math.max(0, r - inset)}"/></svg>`;

const STOP = Symbol('stop');
const minis = new Set();
let ticking = false;
function tickAll(time, deltaMs) {
  const dt = Math.min(deltaMs / 1000, 0.1);
  const now = performance.now();
  for (const m of minis) m.step(dt, now);
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createMini(host, site, { interactive = false } = {}) {
  host.classList.add('mini', `m-${site.id}`);
  host.classList.toggle('is-interactive', interactive);
  host.innerHTML = `<div class="mini__stage">${site.html}<i class="mini__cursor" aria-hidden="true"></i></div>`;
  const stage = host.firstElementChild;
  const cursor = stage.lastElementChild;
  const waiters = [];
  const ctx = {
    id: site.id, host, stage, interactive,
    $: (s) => stage.querySelector(s),
    $$: (s) => [...stage.querySelectorAll(s)],
    t: 0, k: 1, alive: true, inView: false, hold: 0,
    cur: { x: 320, y: 460, fx: 320, fy: 460, tx: 320, ty: 460, t0: 0, dur: 0 },
  };

  const fit = () => {
    const w = host.clientWidth;
    if (!w) return;
    ctx.k = w / STAGE.w;
    stage.style.setProperty('--k', ctx.k.toFixed(5));
  };
  const ro = new ResizeObserver(fit);
  ro.observe(host);
  fit();
  const io = new IntersectionObserver(([en]) => { ctx.inView = en.isIntersecting; }, { threshold: 0.3 });
  io.observe(host);

  ctx.wait = (s) => new Promise((res, rej) => { waiters.push({ at: ctx.t + s, res, rej }); });
  // where an element's middle is, in stage pixels
  ctx.at = (target, ox = 0.5, oy = 0.5) => {
    const el = typeof target === 'string' ? ctx.$(target) : target;
    const a = stage.getBoundingClientRect(), b = el.getBoundingClientRect();
    const k = a.width / STAGE.w || 1;
    return { x: (b.left - a.left + b.width * ox) / k, y: (b.top - a.top + b.height * oy) / k, el };
  };
  ctx.go = async (target, dur = 0.75, ox = 0.5, oy = 0.6) => {
    const p = ctx.at(target, ox, oy), c = ctx.cur;
    Object.assign(c, { fx: c.x, fy: c.y, tx: p.x, ty: p.y, t0: ctx.t, dur });
    await ctx.wait(dur);
    return p.el;
  };
  ctx.tap = async (target, fn, dur) => {
    const el = await ctx.go(target, dur);
    el.classList.add('is-hover');
    await ctx.wait(0.22);
    cursor.classList.add('is-down'); el.classList.add('is-press');
    await ctx.wait(0.14);
    cursor.classList.remove('is-down'); el.classList.remove('is-press');
    if (fn) fn();
    await ctx.wait(0.12);
    el.classList.remove('is-hover');
  };
  ctx.hover = async (target, s = 0.9, dur) => {
    const el = await ctx.go(target, dur);
    el.classList.add('is-hover');
    await ctx.wait(s);
    el.classList.remove('is-hover');
  };
  ctx.away = (dur = 0.6) => {
    const c = ctx.cur;
    Object.assign(c, { fx: c.x, fy: c.y, tx: STAGE.w * 0.5, ty: STAGE.h + 50, t0: ctx.t, dur });
    return ctx.wait(dur);
  };
  ctx.set = (name, on) => stage.classList.toggle(name, on);

  const api = site.setup ? site.setup(ctx) : {};
  ctx.api = api;

  const mini = {
    ctx,
    step(dt, now) {
      const held = now < ctx.hold;
      host.classList.toggle('is-held', held);
      if (!ctx.inView || held) return;
      ctx.t += dt;
      const c = ctx.cur;
      if (c.dur > 0) {
        const e = easeInOut(Math.min(1, (ctx.t - c.t0) / c.dur));
        c.x = c.fx + (c.tx - c.fx) * e;
        // the pointer travels in a shallow arc, the way a hand moves it
        c.y = c.fy + (c.ty - c.fy) * e - Math.sin(e * Math.PI) * Math.min(26, Math.hypot(c.tx - c.fx, c.ty - c.fy) * 0.12);
        cursor.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`;
      }
      for (let i = waiters.length - 1; i >= 0; i--) if (waiters[i].at <= ctx.t) waiters.splice(i, 1)[0].res();
    },
    destroy() {
      ctx.alive = false;
      minis.delete(mini);
      ro.disconnect(); io.disconnect();
      for (const w of waiters.splice(0)) w.rej(STOP);
      if (api.destroy) api.destroy();
      host.innerHTML = '';
    },
  };
  minis.add(mini);
  if (!ticking) { ticking = true; gsap.ticker.add(tickAll); }

  if (interactive) {
    // a visitor's own press takes over: the demo waits, then carries on
    const takeOver = () => { ctx.hold = performance.now() + 7000; };
    stage.addEventListener('pointerdown', takeOver);
    stage.addEventListener('keydown', takeOver);
  }

  (async () => {
    try {
      await ctx.wait(0.5);
      while (ctx.alive) await site.loop(ctx, api);
    } catch (e) {
      if (e !== STOP) console.error(e);
    }
  })();

  return mini;
}
