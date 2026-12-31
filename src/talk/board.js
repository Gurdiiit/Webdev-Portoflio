// The scene on the contact page: nine satin pieces that rearrange into what is being asked
// for. A store, a landing page, a website, a dashboard, a customer list, an automation, or
// a loose pile while nothing is chosen. The name typed into the form is written on it, the
// line of work puts its drawing on the products, and what matters most is pinned round the
// edge. It is a picture of the answers, so screen readers are not told about it.
//
// Everything is placed on a board 100 units wide and 62 high. Another scene can stand in
// its place: see README.md.
import { move, put, shove, clock } from './motion.js';
import { trades, icon } from './art.js';
import { months } from './place.js';
import { when } from './options.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const bar = (w, more = '') => `<i class="b${more}" style="width:${w}cqw"></i>`;
const lines = (...w) => `<span class="ls">${w.map((x, i) => bar(x, i ? ' q' : '')).join('')}</span>`;
const row = (a, ...w) => `<span class="rw">${a}${lines(...w)}</span>`;
const face = `<span class="who">${icon.person}</span>`;
const word = (t) => `<span class="w">${esc(t)}</span>`;

// Three lists side by side. A customer list, an order book, a staff list and a task tracker
// are all this, under different names.
const lists = (b, [one, two, three]) => [
  [3, 3, 94, 56, 0, 'page', '<i class="well"></i><i class="well"></i><i class="well"></i>'],
  [7, 6.5, 50, 6, 0, 'clear', b.brand],
  [6.5, 14.5, 26, 6, 0, 'clear', word(one)],
  [37, 14.5, 26, 6, 0, 'clear', word(two)],
  [67.5, 14.5, 26, 6, 0, 'clear', word(three)],
  [7.5, 21.5, 24, 10.5, 0, 'white', row(face, 10, 6.5)],
  [7.5, 33.5, 24, 10.5, 0, 'dark', row(face, 8, 10)],
  [47, 27.5, 25, 11, -6, 'blue', row(face, 11, 7)],
  [68.5, 21.5, 24, 10.5, 0, 'dark', row(`<span class="who ok">${icon.tick}</span>`, 9, 6)],
];

const plans = {
  store: (b) => [
    [3, 3, 94, 56, 0, 'page', ''],
    [7, 6.5, 55, 7, 0, 'clear', b.brand],
    [82, 6, 11, 8, 0, 'dark', `<span class="ic">${icon.bag}</span>`],
    [7, 16.5, 39, 38.5, 0, 'blue', `<span class="pic">${b.thing}</span>`],
    [50.5, 17, 42, 10, 0, 'clear', lines(34, 24)],
    [50.5, 30, 26, 8, 0, 'dark', '<span class="dots"><i></i><i></i><i></i><i></i></span>'],
    [50.5, 44.5, 42.5, 10.5, 0, 'white', word('Add to cart')],
    [79, 30, 14, 8, 0, 'dark', bar(7)],
    [40, 48.5, 9.5, 9.5, 8, 'warm', `<span class="ic">${b.thing}</span>`],
  ],
  landing: (b) => [
    [31, 1.5, 38, 59, 0, 'page', ''],
    [34, 4.5, 32, 6, 0, 'clear mid', b.brand],
    [35, 12, 30, 9, 0, 'clear mid', lines(26, 18)],
    [36.5, 22.5, 27, 20, 0, 'blue', `<span class="pic">${b.thing}</span>`],
    [36.5, 46.5, 27, 10, 0, 'white', word('Get yours')],
    [4, 8, 21, 21, -7, 'dark', `<span class="pic s">${b.thing}</span>${bar(12)}`],
    [8, 34, 19, 19, 5, 'dark', `<span class="pic s">${b.thing}</span>${bar(10)}`],
    [75, 11, 21, 14, 5, 'warm', lines(14, 10)],
    [73.5, 33, 20, 17, -5, 'dark', lines(13, 15, 9)],
  ],
  website: (b) => [
    [3, 3, 94, 56, 0, 'page', ''],
    [7, 6.5, 44, 7, 0, 'clear', b.brand],
    [77, 6, 16, 7.5, 0, 'white', word('Enquire')],
    [7, 16.5, 51, 24, 0, 'blue', `<span class="pic">${b.person ? icon.person : b.thing}</span>`],
    [62, 17, 31, 12, 0, 'clear', lines(29, 25, 17)],
    [62, 32, 20, 8, 0, 'dark', word('See work')],
    [7, 44, 27, 11.5, 0, 'dark', lines(17, 11)],
    [36.5, 44, 27, 11.5, 0, 'warm', lines(14, 19)],
    [66, 44, 27, 11.5, 0, 'dark', lines(18, 9)],
  ],
  dashboard: (b) => (b.kind.dashboard === 'tracker' ? lists(b, ['To do', 'Doing', 'Done']) : [
    [3, 3, 94, 56, 0, 'page', ''],
    [7, 6.5, 50, 7, 0, 'clear', b.brand],
    [80, 6, 13, 7.5, 0, 'dark', word('Today')],
    [7, 16, 26.5, 13, 0, 'white', `${word('Orders')}${bar(16)}`],
    [36.5, 16, 26.5, 13, 0, 'dark', `${word('Sales')}${bar(12)}`],
    [66, 16, 27, 13, 0, 'dark', `${word('Stock')}${bar(18)}`],
    [7, 32, 56, 23.5, 0, 'blue', '<span class="bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>'],
    [66, 32, 27, 10.5, 0, 'dark', row('<span class="who dot"></span>', 12, 8)],
    [66, 45, 27, 10.5, 0, 'dark', row('<span class="who dot"></span>', 9, 13)],
  ]),
  systems: (b) => lists(b, { crm: ['New', 'Talking', 'Won'], erp: ['Orders', 'Stock', 'Billed'], hrms: ['Team', 'On leave', 'Paid'] }[b.kind.systems] || ['New', 'Talking', 'Won']),
  automation: (b) => [
    [6, 30.6, 88, 0.8, 0, 'light', ''],
    [7, 5, 60, 7, 0, 'clear', b.brand],
    [5, 19, 20, 24, 0, 'white', `<span class="pic s">${icon.bag}</span>${word('Order')}`],
    [29, 21, 18, 20, 0, 'dark', `<span class="pic s">${icon.sheet}</span>${word('Stock')}`],
    [51.5, 17.5, 20, 27, 0, 'blue', `<span class="pic s">${icon.spark}</span>${word(b.kind.automation === 'ai' ? 'It decides' : 'Check')}`],
    [76, 21, 19, 20, 0, 'dark', `<span class="pic s">${icon.chat}</span>${word('Reply')}`],
    [11.5, 48.5, 7, 7, 0, 'warm', `<span class="ic">${icon.tick}</span>`],
    [34.5, 48.5, 7, 7, 0, 'warm', `<span class="ic">${icon.tick}</span>`],
    [82, 48.5, 7, 7, 0, 'warm', `<span class="ic">${icon.tick}</span>`],
  ],
  // nothing chosen, or something else: everything loose, waiting
  pile: (b) => [
    [29, 33, 50, 21, 4, 'page', ''],
    [27, 11, 47, 13, -7, 'white', b.brand],
    [8, 27, 21, 19, -14, 'dark', `<span class="pic s">${icon.sheet}</span>`],
    [63, 25, 24, 18, 11, 'blue', `<span class="pic s">${b.thing}</span>`],
    [22, 24, 26, 10, 6, 'dark', lines(15, 10)],
    [47, 28, 13, 13, -10, 'warm', `<span class="ic">${icon.spark}</span>`],
    [31, 41, 31, 10.5, -3, 'dark', word("Let's talk")],
    [70, 43, 18, 9, -9, 'dark', bar(9)],
    [15, 44, 12, 12, 12, 'white', `<span class="ic">${icon.bag}</span>`],
  ],
};

// what matters most, pinned round the edge in the order it was chosen
const pin = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const pins = {
  rivals: pin('<path d="M4 19h16M7 15v-4M12 15V5M17 15V8"/>'),
  identity: pin('<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5v15M4.5 12h15"/>'),
  colours: pin('<circle cx="8.5" cy="9.5" r="4"/><circle cx="15.5" cy="9.5" r="4"/><circle cx="12" cy="15.5" r="4"/>'),
  motion: pin('<path d="M3 12c3-8 6-8 9 0s6 8 9 0"/>'),
  stock: pin('<path d="M12 3.5l8 4.5v8l-8 4.5L4 16V8zM4 8l8 4.5L20 8M12 12.5v8"/>'),
  seo: pin('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>'),
  details: pin('<path d="M4 20l1.2-4.2A8 8 0 1 1 8 18.8z"/>'),
  typing: pin('<rect x="4" y="4" width="11" height="13" rx="2.5"/><path d="M9 20h8.5a2.5 2.5 0 0 0 2.5-2.5V8"/>'),
  live: pin('<path d="M3 12h4l3-7 4 14 3-7h4"/>'),
  mobile: pin('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>'),
  access: pin('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  connect: pin('<path d="M10 14l4-4M9 8l2-2a4 4 0 0 1 6 6l-2 2M15 16l-2 2a4 4 0 0 1-6-6l2-2"/>'),
  reports: pin('<path d="M6 3h8l4 4v14H6zM9 12h6M9 16h4"/>'),
};
const seats = [[90.5, 18, 7], [-1, 21, -8], [90.5, 41, -6], [-1, 42, 7], [20, -4, -6], [50, 55, 5], [35, -4, 6]];

export function board(root, brief) {
  root.classList.add('tk-board');
  const pieces = [], stuck = new Map();
  let u = 0, shown = '', tag = null;

  const paint = (el, s) => {
    const vx = s.x.v, vy = s.y.v, k = Math.min(0.09, Math.hypot(vx, vy) / 5200), wide = Math.abs(vx) > Math.abs(vy);
    const sx = (wide ? 1 + k : 1 / (1 + k)) * s.z.x, sy = (wide ? 1 / (1 + k) : 1 + k) * s.z.x;
    el.style.transform = `translate3d(${s.x.x.toFixed(2)}px,${s.y.x.toFixed(2)}px,0) rotate(${s.r.x.toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    el.style.width = `${Math.max(0, s.w.x).toFixed(2)}px`; el.style.height = `${Math.max(0, s.h.x).toFixed(2)}px`;
  };
  const make = (cls = '') => {
    const el = document.createElement('div');
    el.className = `tk-piece ${cls}`;
    el.innerHTML = '<div class="tk-piece__on"></div>';
    root.append(el);
    return el;
  };
  const dress = (el, tone, html, now) => {
    if (el.dataset.html === `${tone}|${html}`) return;
    const same = el.dataset.html?.split('|')[0] === tone;
    el.dataset.html = `${tone}|${html}`;
    el.dataset.tone = tone;
    const on = el.firstElementChild;
    on.innerHTML = html;
    if (!now) on.animate([{ opacity: same ? 0.3 : 0 }, { opacity: 1 }], { duration: 240 / clock.rate, delay: same ? 0 : 110 / clock.rate, fill: 'backwards', easing: 'ease-out' });
  };

  function lay(now = false) {
    const all = brief.all, need = all.need.at(-1), plan = plans[need] ? need : 'pile';
    const name = all.business.trim();
    const b = {
      ...all, person: all.kind.website === 'personal',
      brand: `<b class="brand${name ? '' : ' is-blank'}">${esc(name || 'Your name')}</b>`,
      thing: trades[all.trade] || trades.another,
    };
    const fresh = shown !== plan;
    shown = plan;
    plans[plan](b).forEach(([x, y, w, h, r, tone, html], i) => {
      const el = (pieces[i] ||= make());
      dress(el, tone, html, now);
      const to = { x: x * u, y: y * u, w: w * u, h: h * u, r, z: 1 };
      if (now || !fresh) put(el, to, paint);
      else move(el, to, 'travel', { draw: paint, delay: i * 18, push: { r: (i % 2 ? 1 : -1) * 90 } });
    });
    all.matters.forEach((id, i) => {
      let el = stuck.get(id);
      const born = !el;
      if (born) { el = make('tk-pin'); el.firstElementChild.innerHTML = pins[id] || ''; stuck.set(id, el); }
      const [x, y, r] = seats[i], to = { x: x * u, y: y * u, w: 10 * u, h: 10 * u, r, z: 1 };
      if (now) put(el, to, paint);
      else move(el, to, born ? 'pop' : 'travel', { draw: paint, ...(born && { from: { ...to, z: 0.2, r: r - 40 } }) });
    });
    for (const [id, el] of stuck) if (!all.matters.includes(id)) { stuck.delete(id); gone(el); }
    const at = when.choices.find((c) => c.id === all.when), text = at?.months ? months([at.months[0], at.months[0]]).split(' or ')[0] : '';
    if (text) {
      const born = !tag;
      if (born) tag = make('tk-tag');
      if (tag.dataset.text !== text) { tag.dataset.text = text; tag.firstElementChild.innerHTML = `${icon.calendar}<span>${esc(text)}</span>`; }
      const w = (12 + text.length * 1.75) * u, to = { x: 97 * u - w, y: -4.5 * u, w, h: 9 * u, r: 4, z: 1 };
      if (now) put(tag, to, paint);
      else move(tag, to, 'pop', { draw: paint, from: { ...to, z: born ? 0.2 : 0.9, r: born ? -20 : -6 } });
    } else if (tag) { gone(tag); tag = null; }
  }
  const gone = (el) => { el.animate([{ opacity: 1 }, { opacity: 0, scale: '0.6' }], { duration: 140, easing: 'ease-in' }).finished.then(() => el.remove(), () => el.remove()); };

  const off = brief.on((key) => { if (['need', 'kind', 'business', 'trade', 'matters', 'when', '*'].includes(key)) lay(); });
  const seen = new ResizeObserver(() => { const w = root.clientWidth / 100; if (w && Math.abs(w - u) > 0.01) { u = w; lay(true); } });
  seen.observe(root);

  // a nudge: a piece that is touched jumps, and the ones beside it shift
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.tk-piece');
    if (!el || el.dataset.tone === 'page') return;
    const box = root.getBoundingClientRect(), px = e.clientX - box.left, py = e.clientY - box.top;
    for (const p of root.querySelectorAll('.tk-piece:not([data-tone="page"])')) {
      const r = p.getBoundingClientRect(), dx = r.left + r.width / 2 - box.left - px, dy = r.top + r.height / 2 - box.top - py, d = Math.hypot(dx, dy) || 1;
      const by = p === el ? 0 : Math.max(0, 1 - d / (34 * u)) * 620;
      if (p === el) move(p, { z: 1 }, 'pop', { draw: paint, from: { z: 0.88 } });
      else if (by) shove(p, (dx / d) * by, (dy / d) * by);
    }
  });
  return { gone() { off(); seen.disconnect(); root.replaceChildren(); } };
}
