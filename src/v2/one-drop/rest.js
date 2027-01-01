// The page below the opening: the row of work with its names above it, and the way from the first
// load to the checkout, which a small drop walks.
import { play, jelly, run } from '../../spring.js';

// ---------------------------------------------------------------- work: a row that slides, and its names
export function row(row, tabs) {
  const jobs = [...row.children], keys = [...tabs.querySelectorAll('button')], on = tabs.querySelector('i'); let now = -1, was = null;
  const place = (k) => ({ x: k.offsetLeft, y: k.offsetTop, w: k.offsetWidth, h: k.offsetHeight });
  const pick = (i, how) => {
    if (i === now) return; now = i; keys.forEach((k, j) => k.classList.toggle('is-on', j === i)); const to = place(keys[i]), from = was || to; was = to; on.style.width = `${to.w}px`; on.style.height = `${to.h}px`;
    const set = (x) => `translate(${from.x + (to.x - from.x) * x}px, ${from.y + (to.y - from.y) * x}px) scale(${1 + (from.w / to.w - 1) * (1 - x)}, 1)`; if (how === false || from === to) on.style.transform = set(1); else play(on, 'land', (x) => ({ transform: set(x) }));
  };
  const edge = () => parseFloat(getComputedStyle(row).paddingLeft) || 0, at = () => { const x = row.scrollLeft, end = row.scrollWidth - row.clientWidth; if (x >= end - 4) return jobs.length - 1; let b = 0; jobs.forEach((j, i) => { if (Math.abs(j.offsetLeft - row.offsetLeft - edge() - x) < Math.abs(jobs[b].offsetLeft - row.offsetLeft - edge() - x)) b = i; }); return b; };
  let going = 0; row.addEventListener('scroll', () => { if (performance.now() > going) pick(at()); }, { passive: true });
  keys.forEach((k, i) => k.addEventListener('click', () => { going = performance.now() + 700; pick(i); row.scrollTo({ left: jobs[i].offsetLeft - row.offsetLeft - edge(), behavior: 'smooth' }); setTimeout(() => jelly(jobs[i].querySelector('.job__pic'), 2.2), 320); }));
  if (matchMedia('(hover: hover)').matches) jobs.forEach((j) => j.addEventListener('pointerenter', () => jelly(j.querySelector('.job__pic'), 1.1)));
  // with a mouse the row can be taken hold of
  let held = null; row.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button) held = { x: e.clientX, left: row.scrollLeft, far: 0 }; });
  addEventListener('pointermove', (e) => { if (!held) return; const d = e.clientX - held.x; held.far = Math.max(held.far, Math.abs(d)); if (held.far > 6) { row.classList.add('is-held'); row.scrollLeft = held.left - d; } });
  addEventListener('pointerup', () => { if (!held) return; const far = held.far; held = null; row.classList.remove('is-held'); if (far > 6) row.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true }); });
  row.addEventListener('dragstart', (e) => e.preventDefault());
  const measure = () => { was = null; const i = now < 0 ? 0 : now; now = -1; pick(i, false); }; measure(); return { measure };
}

// ---------------------------------------------------------------- the way to the checkout
// The drop hops from stop to stop. On a computer by itself, once the way is in view; on a phone
// it keeps up with the thumb.
export function path(section, stops, drop, { phone }) {
  const list = [...stops.children], dents = list.map((l) => l.querySelector('.dent')); let spots = [], at = -1, want = -1, busy = false, size = 26;
  const measure = () => { const A = section.getBoundingClientRect(); size = drop.offsetWidth; spots = dents.map((d) => { const r = d.getBoundingClientRect(); return [r.left - A.left + r.width / 2 - size / 2, r.top - A.top + r.height / 2 - size * .92]; }); if (at >= 0) drop.style.transform = `translate(${spots[at][0]}px, ${spots[at][1]}px)`; };
  const light = (i) => { list.forEach((l, j) => l.classList.toggle('is-past', j < i)); list.forEach((l, j) => l.classList.toggle('is-now', j === i)); jelly(dents[i], 2.4); };
  function hop(to) {
    busy = true; const a = at < 0 ? [spots[to][0], spots[to][1] - 190] : spots[at], b = spots[to], far = Math.abs(b[0] - a[0]), time = .27 + Math.min(.16, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2600), G = 2900, vy = (b[1] - a[1]) / time - G * time / 2, n = Math.ceil(time * 60), frames = [];
    // it stretches the way it flies, squashes where it lands, and is round again
    for (let i = 0; i <= n; i++) { const t = (i / n) * time, v = vy + G * t, s = Math.min(.28, Math.abs(v) / 5200); frames.push({ transform: `translate(${a[0] + (b[0] - a[0]) * (i / n)}px, ${a[1] + vy * t + G * t * t / 2}px) scale(${1 - s * .5}, ${1 + s})`, offset: (i / n) * .62 }); }
    for (let i = 1; i <= 14; i++) { const t = i / 14, q = -.34 * Math.exp(-t * 4.2) * Math.cos(t * 13); frames.push({ transform: `translate(${b[0]}px, ${b[1] - q * size * .5}px) scale(${1 - q * .6}, ${1 + q})`, offset: .62 + .38 * t }); }
    const all = time / .62, anim = run(drop, frames, { duration: all * 1000, easing: 'linear' }, { transform: `translate(${b[0]}px, ${b[1]}px)` }); drop.classList.add('is-on'); at = to; const wait = far > 0 || true;
    setTimeout(() => light(to), time * 1000); setTimeout(() => { busy = false; next(); }, time * 1000 + (wait ? 70 : 0)); return anim;
  }
  const next = () => { if (busy || at === want || want < 0) return; hop(at < want ? at + 1 : Math.max(want, 0)); };
  const look = () => {
    const r = section.getBoundingClientRect(), vh = innerHeight; if (r.top > vh || r.bottom < 0) return;
    if (!phone) { if (stops.getBoundingClientRect().top < vh * .72) want = list.length - 1; } else { want = -1; list.forEach((l, i) => { if (l.getBoundingClientRect().top < vh * .62) want = i; }); if (want < 0) return; }
    next();
  };
  addEventListener('scroll', look, { passive: true }); measure(); return { measure, look };
}
