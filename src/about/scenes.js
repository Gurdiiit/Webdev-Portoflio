// What the drop becomes, step by step. Sizes are in hundredths of the picture's width; a box is
// [middle x, middle y, width, height, corner]. A scene is a list of beats: at a second, either a
// new set of boxes for the drop to pour into, or something the trays and cards do by themselves.
import { halt } from '../spring.js';
import { spring, squash, mix, now } from './spring.js';
import { brand } from './common.js';

const urls = import.meta.glob('../sites/img/{khadi-shampoo,shiva-prada-02v,tanjore-dosa,crsr-steel,woodizm-coasters}.webp', { eager: true, query: '?url', import: 'default' });
const pic = (name) => `<img src="${urls[`../sites/img/${name}.webp`]}" alt="" loading="lazy" decoding="async">`;
const icon = (d, w = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = {
  find: icon('M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z M15.4 15.4 20 20'), tick: icon('M5 12.5l4.5 4.5L19 7.5', 3), chat: icon('M20 11.5a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.5Z'),
  bag: icon('M6 8h12l1 12H5L6 8Z M9 8a3 3 0 0 1 6 0'),
};
const u = (n) => `calc(var(--u) * ${n})`;
const place = (x, y, w, h) => `left:${u(x)};top:${u(y)};width:${u(w)};height:${u(h)}`;
const seen = (x) => (x > 0 ? 1 : 0);
// back to how it begins, also when it was still moving
const set = (el, style) => { for (const k in style) { halt(el, k); el.style[k] = style[k]; } };
// one set of boxes. `step`: seconds between one box and the next. `soft`: how far they pull at each other
const P = (at, o = {}) => ({ at, step: 0, kind: 'drop', soft: 4, ...o });
const slide = (el, x0, y0, x1, y1, kind = 'land', delay = 0, more = () => ({})) => spring(el, (x) => ({ transform: `translate(${u(mix(x0, x1, x))}, ${u(mix(y0, y1, x))})`, ...more(x) }), kind, delay);
const pop = (el, delay = 0, from = 0.5) => spring(el, (x) => ({ opacity: seen(x), transform: `scale(${mix(from, 1, x)})` }), 'pop', delay);

// ------------------------------------------------------------------ rivals
const RIVALS = [['50% off', 21, 20, 27], ['Buy 2, get 1', 50.5, 20, 35], ['100% pure', 2, 37, 31], ['Flat 30%', 35, 37, 27], ['No. 1 brand', 64, 37, 34]];
// ------------------------------------------------------------------ looks, taken from the thing on sale
const hex = (list) => list.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
export const LOOKS = [
  { photo: 'khadi-shampoo', name: 'Khadi India', say: 'Add to bag', light: hex(['#ffe9a8', '#ffb52e', '#e98a12', '#5f8f4a']), dots: ['#f59a13', '#8b4a1c', '#4f7d3c'], r: [9, 8, 5], font: "500 1em/1.04 'Fraunces', serif", fit: 'contain' },
  { photo: 'shiva-prada-02v', name: 'Shiva Opticals', say: 'Find your frame', light: hex(['#ffd79b', '#ff9f45', '#a4583a', '#3aa7e0']), dots: ['#4a2a1f', '#f4a73f', '#36a9e6'], r: [23, 8, 5], font: "600 1em/1.04 'Figtree', sans-serif", fit: 'contain' },
  { photo: 'tanjore-dosa', name: 'Tanjore', say: 'Book a table', light: hex(['#f8e3b0', '#eba044', '#d2551f', '#2f6b3a']), dots: ['#d8571f', '#eec27a', '#2f6b3a'], r: [3, 3, 2], font: "700 1.12em/1 'Fraunces', serif", fit: 'cover' },
  { photo: 'crsr-steel', name: 'Chothu Ram Sant Ram', say: 'Ask for a quote', light: hex(['#eef4fb', '#b4c4d8', '#7d92ad', '#4c6384']), dots: ['#dfe7f0', '#8a9db6', '#33425a'], r: [1.4, 1.4, 1.2], font: "560 0.8em/1.14 'Geist Mono', monospace", fit: 'cover' },
  { photo: 'woodizm-coasters', name: 'Woodizm Studio', say: 'Shop the set', light: hex(['#f3c79a', '#c97a45', '#3b9fc4', '#1c5f94']), dots: ['#8a4a2a', '#37a3cf', '#e6d3c0'], r: [5, 5, 3], font: "640 1em/1.04 'Onest', sans-serif", fit: 'cover' },
];
const kit = (n) => { const [a, b, c] = LOOKS[n].r; return P({ 0: [10 + n * 20, 9, 19, 19, 9.5], 1: [23, 46.5, 46, 47, a], 2: [75, 62.5, 50, 15, b], 3: [56, 46, 9.6, 9.6, c], 4: [68.4, 46, 9.6, 9.6, c], 5: [80.8, 46, 9.6, 9.6, c] }, { step: 0.05, tint: Object.fromEntries(hex(LOOKS[n].dots).map((t, i) => [i + 3, t])) }); };

const button = P({ 0: [49, 49.5, 39, 11] }), bar = P({ 0: [49, 63.6, 42, 13] }), helpers = P({ 0: [49, 63.6, 42, 13], 1: [11, 16, 22, 13], 2: [89, 28, 22, 13], 3: [88, 47, 24, 13] }, { step: 0.09 });
const press = P({ ...helpers.at, 0: [49, 64.4, 44, 10.6] }, { kind: 'squeeze' }), paid = P({ ...helpers.at });
const field = P({ 0: [50, 8, 100, 15] }), result = P({ 0: [50, 8, 100, 15], 1: [6, 28, 12, 12], 2: [41, 28, 54, 12], 3: [34, 45.5, 68, 17, 8], 4: [34, 63.5, 68, 13], 5: [86, 46, 28, 48, 7] }, { step: 0.1, soft: 3.6 });
const long = P({ 0: [50, 8.5, 100, 15] }), short = P({ 0: [4.2, 8.5, 8.4, 15, 4.2] }, { kind: 'squeeze' });
const lanes = P({ 0: [50, 49.5, 100, 45, 8], 1: [91.5, 70, 14, 14] }, { step: 0.7 });
const board = P({ 0: short.at[0], ...Object.fromEntries([5.4, 8.6, 7, 11.4, 15.4].map((h, i) => [i + 1, [20 + i * 5.7, 42.2 - h / 2, 4, h, 1.9]])), 6: [70, 31.4, 29, 3.6], 7: [66, 36.4, 21, 3.6], 8: [61.5, 41.4, 12, 3.6], 9: [76.5, 59.6, 25, 6.6], 10: [86, 67.4, 24, 6.6] }, { step: 0.05, soft: 1.4 });
const row = (i, w) => [50, 7.1 + i * 14.4, w, 13.4, 6.4];
const leaky = P({ 0: row(0, 100), 1: row(1, 84), 2: row(2, 70), 3: row(3, 58), 4: row(4, 15) }, { step: 0.13, soft: 5.4 });
const fixed = P({ 0: row(0, 100), 1: row(1, 84), 2: row(2, 70), 3: row(3, 62), 4: row(4, 54) }, { step: 0.05, soft: 5.4 });

export const SCENES = {
  // The drop opens behind the portrait like the sun, and the portrait gives a little.
  me: {
    mouth: [50, 40],
    beats: [
      [0, P({ 0: [50, 53.5, 84, 84, 42] }, { kind: 'swell' })],
      [0.1, ({ $ }) => spring($('.me span'), (x) => ({ transform: `translateY(${mix(7, 0, x)}%) scale(${mix(1.03, 1, x)}, ${mix(0.93, 1, x)})` }), 'rise')],
    ],
  },

  // Nine kinds of work: the boxes are the links themselves.
  list: { links: '.jump a', step: 0.05 },

  gap: {
    mouth: [50, 9], late: true,
    html: RIVALS.map(([t, x, y, w]) => `<b class="rival" style="left:${u(x)};top:${u(y)};width:${u(w)}">${t}</b>`).join(''),
    begin: ({ $$ }) => $$('.rival').forEach((r) => set(r, { transform: '' })),
    labels: [[0, 'The maker’s story', 'on--big']],
    beats: [
      // in between the two on top
      [0, P({ 0: [49, 25, 12, 25, 6] }, { kind: 'squeeze' })],
      [0.02, ({ $$ }) => { const [a, b] = $$('.rival'); slide(a, 0, 0, -8, 0); slide(b, 0, 0, 8, 0); }],
      // and out to both sides in the middle
      [0.26, P({ 0: [50, 36, 88, 22, 11] })],
      [0.3, ({ $$ }) => $$('.rival').forEach((r, i) => (i < 2 ? slide(r, i ? 8 : -8, 0, i ? 2 : -2, -17) : slide(r, 0, 0, 0, 17, 'land', (i - 2) * 0.03)))],
    ],
  },

  feel: {
    mouth: [10, 4],
    html: `${LOOKS.map((l, i) => `<button class="pick" type="button" data-look="${i}" aria-label="${l.name}" aria-pressed="${!i}" style="left:${u(2.5 + i * 20)};top:${u(1.5)}">${pic(l.photo)}</button>`).join('')}<p class="look" aria-live="polite"></p>`,
    labels: [[1, '', 'photo', 2.2], [2, '', 'say-it']],
    now: 0,
    poses: LOOKS.map((_, i) => kit(i)),
    end() { return this.poses[this.now]; },
    dress(s, n) {
      const l = LOOKS[n], [box, word] = [s.$('.photo'), s.$('.say-it')], name = s.$('.look');
      this.now = n;
      box.innerHTML = pic(l.photo); box.firstChild.style.objectFit = l.fit; box.style.borderRadius = u(Math.max(0.8, l.r[0] - 2.2));
      word.textContent = l.say; name.textContent = l.name; for (const e of [word, name]) e.style.font = l.font;
      word.style.fontSize = u(4.6 * (n === 3 ? 0.82 : 1)); name.style.fontSize = u(8 * (n === 3 ? 0.7 : 1));
      s.$$('.pick').forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    },
    ready(s) { this.dress(s, 0); s.$$('.pick').forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); squash(b, 0.12); s.again(() => { this.now = i; }); })); },
    begin({ $ }) { set($('.look'), { opacity: 0, transform: '' }); },
    light() { return LOOKS[this.now].light; },
    beats: [
      [0, (s) => { const n = s.scene.now; s.scene.dress(s, n); return P({ 0: [10 + n * 20, 9, 19, 19, 9.5] }); }],
      [0.1, (s) => s.scene.end()],
      [0.3, ({ $ }) => spring($('.look'), (x) => ({ opacity: seen(x), transform: `translateY(${mix(0.5, 0, x)}em)` }), 'land')],
    ],
  },

  code: {
    mouth: [50, 20],
    html: ['January', 'February', 'March', 'April'].map((m) => `<p class="bill"><b>Cart app</b><i>${m}</i></p>`).join(''),
    // the bills come in while the drop is still on its way
    begin({ $$ }) { $$('.bill').forEach((b, i) => { b.style.top = u(55 - i * 10.5); set(b, { opacity: 0, transform: '' }); if (now.fast) return; spring(b, (x) => ({ opacity: seen(x), transform: `translateY(${u(Math.min(0, mix(-34, 0, x)))}) rotate(${mix(i % 2 ? 9 : -9, [-2, 2.4, -1.4, 1.8][i], x)}deg)` }), 'land', 0.12 + i * 0.17); }); },
    labels: [[0, '<span>Your store</span><i><span>New</span><span>Men</span><span>Gifts</span></i>', 'on--bar'], [1, `${ICON.find}Search`, 'on--left'], [2, 'Coupon'], [3, pic('khadi-shampoo'), 'photo goods', 1.8], [4, pic('shiva-prada-02v'), 'photo goods', 1.8], [5, 'Compare'], [6, '<b>Cart</b><u></u><u></u><em>Checkout</em>', 'cart']],
    beats: [
      [0, P({ 0: [50, 18, 30, 10] }, { kind: 'squeeze' })],
      [0.02, ({ $$ }) => $$('.bill').forEach((b, i) => { const a = [-2, 2.4, -1.4, 1.8][i]; spring(b, (x) => ({ transform: `translate(${u(x * (i % 2 ? 26 : -26))}, ${u(mix(0, 60, x * x))}) rotate(${a + x * (i % 2 ? 30 : -30)}deg)`, opacity: 1 - x * x }), 'fall', (3 - i) * 0.035); })],
      [0.16, P({ 0: [50, 7, 100, 14, 7], 1: [29.3, 24.4, 58.6, 14, 7], 2: [81, 24.4, 38, 14, 7], 3: [13.8, 46.5, 27.6, 23.4, 6], 4: [44.8, 46.5, 27.6, 23.4, 6], 5: [29.3, 66.8, 58.6, 10.4, 5.2], 6: [81, 53.4, 38, 37.2, 7] }, { step: 0.075, soft: 3 })],
    ],
  },

  fill: {
    mouth: [50, 4],
    labels: Array.from({ length: 12 }, (_, i) => [i, '', `good" style="--c:${i % 4};--r:${Math.floor(i / 4)}`, 1.7]),
    beats: [[0, P(Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, [11.2 + (i % 4) * 25.87, 11 + Math.floor(i / 4) * 25, 22.4, 22, 6]])), { step: 0.055, soft: 4, order: [1, 2, 0, 3, 5, 6, 4, 7, 9, 10, 8, 11] })]],
  },

  speed: {
    mouth: [8, 40],
    html: `<span class="lane" style="top:0">An ordinary page</span><div class="slow"><i></i></div><span class="lane" style="top:${u(20.5)}">Yours</span>`,
    trays: P({ 0: [50, 49.5, 100, 45, 8] }),
    begin: ({ $ }) => { $('.slow i').getAnimations().forEach((a) => a.cancel()); },
    labels: [[0, `<b data-brand="Your store"></b><u style="top:40%;width:38%"></u><u style="top:49%;width:29%"></u><em>Buy now</em><span>${pic('khadi-shampoo')}</span>`, 'shop'], [1, ICON.chat, 'round']],
    beats: [
      [0, ({ $ }) => { $('.slow i').animate([{ transform: 'translateX(-93%)' }, { transform: 'translateX(-71%)', offset: 0.3 }, { transform: 'translateX(-69%)', offset: 0.55 }, { transform: 'translateX(-38%)' }], { duration: now.fast ? 1 : 9000, fill: 'forwards' }); }],
      [0, P({ 0: [6, 34, 12, 13] }, { kind: 'squeeze' })],
      [0.2, P({ 0: [50, 34, 100, 11.5] }, { kind: 'dash' })],
      [0.42, lanes],
    ],
  },

  buy: {
    mouth: [49, 40],
    html: `<div class="phone"><div><span style="top:${u(3)};height:${u(33)}">${pic('khadi-shampoo')}</span><u style="top:${u(38.4)};width:${u(30)}"></u><b style="top:${u(44)}"></b><u style="top:${u(59)};width:${u(40)}"></u><u style="top:${u(64)};width:${u(36)}"></u><u style="top:${u(69)};width:${u(39)}"></u><span style="top:${u(74)};height:${u(38)}">${pic('shiva-prada-02v')}</span></div></div>`,
    begin: ({ $ }) => set($('.phone > div'), { transform: '' }),
    trays: P({ 0: [50, 63.6, 45, 13], 1: [11, 16, 22, 13], 2: [89, 28, 22, 13], 3: [88, 47, 24, 13] }), bare: [0],
    labels: [[0, 'Add to cart', '', 0, button], [0, '<i></i><span>Add to cart</span>', 'on--thumb', 0, [bar, helpers]],
      ...['Search', 'Coupon', 'WhatsApp'].map((t, i) => [i + 1, t, '', 0, [helpers, press, paid]]), [0, `${ICON.tick}Paid`]],
    beats: [
      [0, button],
      // the page goes up and takes the button with it
      [0.75, ({ $ }) => spring($('.phone > div'), (x) => ({ transform: `translateY(${u(mix(0, -57.5, x))})` }), 'travel')],
      [0.75, P({ 0: [49, 15, 39, 11] }, { kind: 'travel' })],
      // it lets go before it is out of sight, and falls
      [1.0, P({ 0: [49, 14, 13, 13] }, { kind: 'squeeze' })],
      [1.16, P({ 0: [49, 64, 11, 17] }, { kind: 'plunge' })],
      [1.42, bar],
      [1.9, helpers],
      [2.75, press],
      [2.88, paid],
    ],
  },

  found: {
    mouth: [50, 4],
    labels: [[0, `${ICON.find}<span class="type">what you sell</span>`, 'on--left', 0, [field, result]], [1, '<b data-first></b>'], [2, '<span data-address></span>', 'on--left on--url'], [3, '<span>What you sell, by <span data-brand="your store"></span></span>', 'on--left on--title'], [4, '<span>Price, photo and why to buy.</span>', 'on--left on--small'], [5, pic('khadi-shampoo'), 'photo', 1.8]],
    begin: ({ $ }) => { const t = $('.type'); t.getAnimations().forEach((a) => a.cancel()); t.style.clipPath = ''; },
    beats: [
      [0, field],
      [0.42, ({ $ }) => { const t = $('.type'); if (now.fast) t.style.clipPath = 'none'; else t.animate([{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0% -20% 0)' }], { duration: 620, easing: 'steps(13)', fill: 'forwards' }); }],
      [1.2, result],
    ],
  },

  watch: {
    mouth: [50, 4],
    trays: fixed,
    html: `<i class="ring" style="${place(19, 43.6, 62, 13.4)}"></i>`,
    begin: ({ $ }) => set($('.ring'), { opacity: 0, transform: '' }),
    labels: [...['Visit', 'Product', 'Cart'].map((t, i) => [i, t, '', 0, [leaky, fixed]]), [3, 'Long form', '', 0, leaky], [3, 'Short form'], [4, 'Paid']],
    beats: [
      [0, leaky],
      ...[0, 1, 2, 3, 4].map((i) => [0.95 + i * 0.17, (s) => s.leak([78.5, 50.6], [84 + (i % 3) * 5, 88], 5.2 - (i % 2))]),
      [1.95, ({ $ }) => spring($('.ring'), (x) => ({ opacity: seen(x), transform: `scale(${mix(1.25, 1, x)}, ${mix(1.7, 1, x)})` }), 'pop')],
      [2.5, ({ $ }) => spring($('.ring'), (x) => ({ opacity: x < 0.5 ? 1 : 0, transform: `scale(${mix(1, 1.12, x)}, ${mix(1, 1.3, x)})` }), 'tap')],
      [2.5, fixed],
    ],
  },

  // The one big moment: light along the ground, and then it is day.
  open: {
    whole: true, mouth: [50, 88], trays: P({ 0: [50, 50, 100, 100, 36] }),
    begin(s) { s.sun = null; s.$('.day').classList.remove('is-day'); s.$('.read').classList.remove('is-in'); s.$$('.key').forEach((k) => set(k, { opacity: 0, transform: '' })); },
    beats: [
      [0, P({ 0: [50, 97, 46, 8, 24] }, { kind: 'squeeze' })],
      [0.14, P({ 0: [50, 98.5, 98, 5, 24] })],
      [0.5, P({ 0: [50, 50, 100, 100, 36] }, { kind: 'sunrise' })],
      [0.5, (s) => {
        if (now.fast) { s.sun = null; s.$('.day').classList.add('is-day'); return; }
        const top = (e) => e.getBoundingClientRect().top + scrollY, read = s.$('.read');
        s.letters.open(); s.letters.waiting = true; s.sun = { words: top(s.words), read, half: top(read) + read.offsetHeight * 0.5 };
      }],
      [0.62, (s) => { if (!now.fast) s.lift(); }],
      [1.3, ({ $$ }) => $$('.key').forEach((k, i) => pop(k, i * 0.09, 0.3))],
    ],
    // words change colour where the light is, not a moment earlier
    every(s, light) {
      if (!s.sun) return;
      const edge = light.y - light.h / 2, { words, read, half } = s.sun;
      read.classList.toggle('is-in', edge < half);
      if (s.letters.dawn(edge - words, 'var(--on)')) { s.sun = null; s.letters.waiting = false; s.$('.day').classList.add('is-day'); }
    },
  },

  tools: {
    mouth: [50, 2],
    trays: P({ 0: [50, 8.5, 100, 15] }),
    html: `<div class="cells">${['Order', 'Name', 'Item', 'Stock', 'Status', '104', 'Asha', 'Clock', '3', 'Packed?', '105', 'Ravi', 'Table', '1', '', '106', 'Meena', 'Frame', '', 'Call back', '107', 'Dev', 'Frame', '4', 'Sent??', '', '', '', '', '', '', '', '', '', ''].map((t) => `<i>${t}</i>`).join('')}</div><b class="hours">hours</b>
      ${[['Orders', 0, 19.4, ''], ['Stock', 51, 19.4, ''], ['Tasks', 0, 46.5, ['Pack the order', 'Send the invoice'].map((t, i) => `<p style="top:${u(12 + i * 6.6)}"><i>${ICON.tick}</i>${t}</p>`).join('')], ['Follow-ups', 51, 46.5, '']].map(([t, x, y, more]) => `<div class="tile" style="left:${u(x)};top:${u(y)}"><b>${t}</b>${more}</div>`).join('')}`,
    begin({ $, $$ }) { set($('.cells'), { transform: '', opacity: 1 }); set($('.hours'), { opacity: 0, transform: '' }); $$('.tile').forEach((t) => set(t, { opacity: 0, transform: '' })); $$('.tile p i').forEach((t) => set(t, { transform: 'scale(0)' })); },
    labels: [[0, '60 hours for the weekly reports', 'on--mid', 0, long], [0, '5', 'on--five', 0, [short, board]], [9, 'Packed today', 'on--tiny'], [10, 'How was it?', 'on--tiny']],
    beats: [
      [0, P({ 0: [50, 5, 22, 10] }, { kind: 'squeeze' })],
      [0.02, ({ $ }) => spring($('.cells'), (x) => ({ transform: `scaleY(${Math.max(0, mix(1, 0.06, x))})`, opacity: x < 0.98 ? 1 : 0 }), 'shut')],
      [0.14, long],
      [1.35, short],
      [1.55, ({ $ }) => spring($('.hours'), (x) => ({ opacity: seen(x), transform: `translateX(${mix(1.1, 0, x)}em)` }), 'land')],
      [1.75, ({ $$ }) => $$('.tile').forEach((t, i) => spring(t, (x) => ({ opacity: seen(x), transform: `translateY(${mix(-22, 0, x)}%) scale(${mix(0.8, 1, x)})` }), 'land', i * 0.08))],
      [2.05, board],
      [2.5, ({ $$ }) => $$('.tile p i').forEach((t, i) => spring(t, (x) => ({ transform: `scale(${x})` }), 'pop', i * 0.16))],
    ],
  },

  kit: { rows: true },
  name: { field: '.field' },
};

export const address = () => { const n = brand().toLowerCase().replace(/[^a-z0-9]+/g, ''); return `${(n || 'yourstore').slice(0, 14)}.com/what-you-sell`; };
