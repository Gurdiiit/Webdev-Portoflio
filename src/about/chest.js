// The tool chest in the cellar of "Every floor". A drawer runs out from under its label, and only
// one is out at a time, as in a real chest, so it cannot tip over. Everything on the page below
// goes along with it. In the HTML these are ordinary <details>, and without this script they
// still work as those.
import { at, halt, lasts, run } from '../spring.js';

// A heavy drawer does not swing past its end. It hits the stop, comes back a little, and rests.
const KIND = 'land', SECONDS = lasts(KIND), STEPS = Math.ceil(SECONDS * 60);
const WAY = Array.from({ length: STEPS + 1 }, (_, i) => { const x = i < STEPS ? at(KIND, (i / STEPS) * SECONDS) : 1; return x > 1 ? 1 - (x - 1) * 0.55 : x; });
const HIT = (WAY.findIndex((x, i) => i && WAY[i + 1] < x) / STEPS) * SECONDS;

export function chest(root, told) {
  const units = [...root.querySelectorAll('.unit')].map((el) => {
    const $ = (s) => el.querySelector(s);
    return { el, box: $('details'), label: $('summary'), tray: $('.tray'), goods: $('.tray__in'), lip: $('.lip'), hops: [...el.querySelectorAll('.piece, .led')] };
  });
  units.forEach((u) => { u.box.removeAttribute('name'); u.box.open = false; });
  root.classList.add('is-live');
  // the pictures in the drawers are fetched when the chest comes near, so none is opened empty
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); root.querySelectorAll('img[loading]').forEach((img) => { img.loading = 'eager'; }); } }, { rootMargin: '120% 0px' });
  near.observe(root);
  let out = null, tidy = null;

  // `below` is everything that stands under the chest, on the page as well
  const below = () => { const all = []; for (let n = root; n && n !== document.body; n = n.parentElement) for (let s = n.nextElementSibling; s; s = s.nextElementSibling) all.push(s); return [root.querySelector('.plinth'), ...all].filter((n) => n.offsetHeight && !/fixed|absolute/.test(getComputedStyle(n).position)); };

  // Run drawer `u` out, or back in when it is out already. Returns how far it runs, and where on
  // the page its lip will be then.
  function pull(u) {
    const to = u === out ? null : u, rest = below();
    const place = (el) => el.getBoundingClientRect().top + scrollY;
    // where everything is this moment, also when a drawer is still on its way
    const was = units.map((o) => ({ top: place(o.el), out: o.lip.getBoundingClientRect().top - o.label.getBoundingClientRect().bottom })), low = rest.map(place);
    tidy?.();
    for (const o of units) { halt(o.el, 'transform'); halt(o.lip, 'transform'); halt(o.goods, 'transform'); }
    rest.forEach((n) => halt(n, 'transform'));
    units.forEach((o, i) => { o.box.open = o === to || was[i].out > 0.5; o.el.classList.toggle('is-out', o === to); });
    out = to;

    const slide = (el, from, end = 0) => { if (Math.abs(from - end) > 0.3) run(el, WAY.map((x) => ({ transform: `translateY(${(from + (end - from) * x).toFixed(2)}px)` })), { duration: SECONDS * 1000 }); };
    // read all of it first, then set it going: one layout for everything
    const now = units.map((o) => ({ top: place(o.el), deep: o.box.open ? o.tray.offsetHeight : 0 })), lower = rest.map(place);
    units.forEach((o, i) => {
      slide(o.el, was[i].top - now[i].top);
      const mine = o === to ? now[i].deep : 0; // how far out it will be
      slide(o.lip, was[i].out - mine);
      if (o.box.open) slide(o.goods, was[i].out - now[i].deep, mine - now[i].deep);
    });
    rest.forEach((n, i) => slide(n, low[i] - lower[i]));
    // what lies in it goes on for a moment when the drawer stops
    to?.hops.forEach((el, i) => {
      if (el.classList.contains('led')) run(el, [{ opacity: 0.18 }, { opacity: 1 }], { duration: 60, delay: HIT * 1000 + 60 + i * 95 });
      else run(el, [{ transform: 'translateY(0)', easing: 'ease-out' }, { transform: 'translateY(-7px)', easing: 'ease-in' }, { transform: 'translateY(0)' }], { duration: 230, delay: HIT * 1000 + i * 45 });
    });
    const clock = setTimeout(() => tidy?.(), SECONDS * 1000 + 30);
    tidy = () => { clearTimeout(clock); tidy = null; units.forEach((o) => { if (o !== out) o.box.open = false; }); };
    // a label that would end up under the header is brought back into view
    const i = units.indexOf(u), high = now[i].top - scrollY;
    if (high < 70) scrollBy({ top: high - 86, behavior: 'smooth' });
    return { far: to ? now[i].deep : 0, y: now[i].top + u.label.offsetHeight + (to ? now[i].deep : 0) };
  }
  // A visitor's own hand: `told` hears which one it was.
  units.forEach((u) => u.label.addEventListener('click', (e) => { e.preventDefault(); told?.(u, pull(u)); }));
  return { units, pull, get out() { return out; } };
}
