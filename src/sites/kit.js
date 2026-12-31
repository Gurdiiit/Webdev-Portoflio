// Shared runtime for the mini sites: a fixed 640 x 400 stage that scales to its
// window (so type and vectors stay sharp at any size), and a small sequencer
// that plays each site's demo with a pointer of its own while the window is in view.
// A mini site is a film of the real parts, not a control: its stage is inert, so a
// visitor's click, tap or Tab key never lands inside it.
import gsap from 'gsap';

export const STAGE = { w: 640, h: 400 };
const urls = import.meta.glob('./img/*.webp', { eager: true, query: '?url', import: 'default' });
export const img = (name) => urls[`./img/${name}.webp`];

// A stitched frame as Khadi draws them: a dashed rounded rectangle inset from the edge.
export const stitch = (w, h, r, cls = '', inset = 4) =>
  `<svg class="sw ${cls}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${Math.max(0, r - inset)}"/></svg>`;

const STOP = Symbol('stop'), SKIP = Symbol('skip');
const minis = new Set();
let ticking = false;
// In the work grid only one film plays at a time: the one nearest the middle of the
// window. The others hold still, so the eye has one thing to follow. A film on a project
// page always plays, and the grid holds still while a project page is open.
let lead = null, leadAt = 0;
function tickAll(time, deltaMs) {
  const dt = Math.min(deltaMs / 1000, 0.1);
  if (time - leadAt > 0.25) {
    leadAt = time;
    lead = null;
    const project = document.documentElement.classList.contains('is-project');
    let best = Infinity;
    const mid = window.innerHeight / 2;
    for (const m of minis) {
      if (!m.ctx.grid || !m.ctx.inView || project) continue;
      const r = m.ctx.host.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < best) { best = d; lead = m; }
    }
  }
  for (const m of minis) {
    const on = !m.ctx.grid || m === lead;
    if (m.play) m.play(on && m.ctx.inView); // a film keeps its own time
    else if (on) m.step(dt);
  }
}
// Adds a mini to the ones that take turns. Returns the way out.
export function enroll(mini) {
  minis.add(mini);
  if (!ticking) { ticking = true; gsap.ticker.add(tickAll); }
  return () => minis.delete(mini);
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// `tall` draws a site that has one in its phone shape (see the stage it names for itself).
// `from` is the scene it begins with, for a demo that is cut into scenes.
export function createMini(host, site, { tall = false, from = 0 } = {}) {
  const size = tall ? site.tall : STAGE;
  host.classList.add('mini', `m-${site.id}`);
  host.innerHTML = `<div class="mini__stage">${site.html}<i class="mini__cursor" aria-hidden="true"></i></div>`;
  const stage = host.firstElementChild;
  stage.inert = true;
  stage.style.width = `${size.w}px`; stage.style.height = `${size.h}px`;
  stage.classList.toggle('is-tall', tall);
  const cursor = stage.lastElementChild;
  if (tall) cursor.style.transform = `translate3d(${size.w / 2}px, ${size.h + 60}px, 0)`;
  const waiters = [];
  let share = 0; // how much of it can be seen, 0 to 1
  const ctx = {
    id: site.id, host, stage,
    $: (s) => stage.querySelector(s),
    $$: (s) => [...stage.querySelectorAll(s)],
    t: 0, k: 1, alive: true, grid: !!host.closest('.card'),
    // it plays while a good part of it can be seen; in the visitor's hands, while any of it can
    get inView() { return share >= (this.yours ? 0.02 : 0.3); },
    cur: { x: size.w / 2, y: size.h + 60, fx: size.w / 2, fy: size.h + 60, tx: size.w / 2, ty: size.h + 60, t0: 0, dur: 0 },
  };
  // A demo cut into scenes says which one is on, so words outside the window can follow it.
  // Once it is the visitor's, it says which of the same things they have done.
  const say = (name, detail) => host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
  ctx.from = from; ctx.scene = from; ctx.since = 0;
  ctx.tell = (scene) => { ctx.scene = scene; ctx.since = ctx.t; say('mini-scene', scene); };
  ctx.did = (scene) => say('mini-did', scene);

  const fit = () => {
    const w = host.clientWidth;
    if (!w) return;
    ctx.k = w / size.w;
    stage.style.setProperty('--k', ctx.k.toFixed(5));
  };
  const ro = new ResizeObserver(fit);
  ro.observe(host);
  fit();
  const io = new IntersectionObserver((list) => { share = list.at(-1).intersectionRatio; }, { threshold: [0, 0.02, 0.3] });
  io.observe(host);

  ctx.wait = (s) => new Promise((res, rej) => { waiters.push({ at: ctx.t + s, res, rej }); });
  // where an element's middle is, in stage pixels
  ctx.at = (target, ox = 0.5, oy = 0.5) => {
    const el = typeof target === 'string' ? ctx.$(target) : target;
    const a = stage.getBoundingClientRect(), b = el.getBoundingClientRect();
    const k = a.width / size.w || 1;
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
    Object.assign(c, { fx: c.x, fy: c.y, tx: size.w * 0.5, ty: size.h + 50, t0: ctx.t, dur });
    return ctx.wait(dur);
  };
  ctx.set = (name, on) => stage.classList.toggle(name, on);

  const api = site.setup ? site.setup(ctx) : {};
  ctx.api = api;

  const mini = {
    ctx,
    step(dt) {
      if (!ctx.inView) return;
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
      if (ctx.frame) ctx.frame(dt);
    },
    // the scene that is on, and how many seconds it has run
    get now() { return [ctx.scene, ctx.t - ctx.since]; },
    // jumps to one scene of a demo that has them
    show(scene) {
      ctx.from = scene;
      for (const w of waiters.splice(0)) w.rej(SKIP);
    },
    // hands the site to the visitor, who can then press and drag things in it, and takes it back
    hand(yours) {
      ctx.yours = yours; ctx.frame = null;
      stage.inert = !yours;
      stage.classList.toggle('is-yours', yours);
      for (const w of waiters.splice(0)) w.rej(SKIP);
    },
    destroy() {
      ctx.alive = false;
      leave();
      ro.disconnect(); io.disconnect();
      for (const w of waiters.splice(0)) w.rej(STOP);
      if (api.destroy) api.destroy();
      host.innerHTML = '';
    },
  };
  const leave = enroll(mini);

  (async () => {
    let first = true;
    while (ctx.alive) {
      try {
        if (first) { first = false; await ctx.wait(0.5); }
        await (ctx.yours ? site.yours : site.loop)(ctx, api);
      } catch (e) {
        if (e === SKIP) continue;
        if (e !== STOP) console.error(e);
        return;
      }
    }
  })();

  return mini;
}
