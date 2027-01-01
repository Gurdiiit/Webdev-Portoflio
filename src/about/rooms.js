// The rooms of "Every floor". Each has a picture that is 480 wide, and a short job that the
// hand does in it. A job leaves everything where it ends, so it can also be jumped to its end.
import { spring, squash, mix } from './spring.js';

const urls = import.meta.glob('../sites/img/{khadi-shampoo,shiva-prada-02v,shiva-burberry-2431,tanjore-dosa,crsr-steel,crsr-deskar,woodizm-coasters,woodizm-table}.webp', { eager: true, query: '?url', import: 'default' });
const pic = (name, size = '') => `<img src="${urls[`../sites/img/${name}.webp`]}" alt="" loading="lazy" decoding="async" ${size}>`;
const stitched = (w, h, r, inset = 6) => `<svg class="stitched" viewBox="0 0 ${w} ${h}"><rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${Math.max(0, r - inset)}"/></svg>`;

// The few ways a thing arrives.
const seen = (x) => (x > 0 ? 1 : 0);
export const pop = (el, delay = 0, from = 0.5) => spring(el, (x) => ({ opacity: seen(x), transform: `scale(${mix(from, 1, x)})` }), 'pop', delay);
export const slide = (el, dx, dy, delay = 0, kind = 'land') => spring(el, (x) => ({ opacity: seen(x), transform: `translate(${mix(dx, 0, x)}px, ${mix(dy, 0, x)}px)` }), kind, delay);
// Falls on to a surface: it cannot sink in, so the overshoot turns into squash.
export const fall = (el, height = 90, tilt = 0, delay = 0) => spring(el, (x) => {
  const s = Math.max(0, x - 1) * 0.36;
  return { opacity: seen(x), transform: `translateY(${Math.min(0, mix(-height, 0, x))}px) rotate(${x < 1 ? mix(tilt, 0, x) : 0}deg) scale(${1 + s}, ${1 - s})` };
}, 'land', delay);
export const swing = (el, degrees = 16, delay = 0) => spring(el, (x) => ({ transform: `rotate(${mix(degrees, 0, x)}deg)` }), 'swing', delay);

const line = (d, size = 22, color = '#fff', w = 1.9) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const ICON = {
  wa: line('M20 11.5a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.5Z M8 7c-3 3 4 10 7 7l-2-2-1 1-3-3 1-1Z'),
  tick: line('M5 12.5l4.5 4.5L19 7.5', 12, '#0f1424', 3.4),
};
const RIVAL = '<u></u><s></s><em></em><em></em><small></small><b>SALE</b>';
const at = (x, y) => `style="left:${x}px;top:${y}px"`;
const MATERIALS = [
  ['cloth', 'Add to bag', 'Cloth, for a herbal store'], ['leaf', 'Book a table', 'Banana leaf, for a restaurant'],
  ['glass', 'Find your frame', 'Glass, for an eyewear store'], ['steel', 'Ask for a quote', 'Steel, for a tool supplier'],
  ['walnut', 'Shop the set', 'Walnut, for a home store'],
];
const FILES = ['mega-menu', 'search', 'quick-add', 'compare', 'coupons', 'cart-drawer'];
const SHELF = [['khadi-shampoo', 1], ['shiva-prada-02v', 1], ['tanjore-dosa'], ['woodizm-coasters'], ['shiva-burberry-2431', 1], ['crsr-steel'], ['woodizm-table'], ['crsr-deskar']];

export const ROOMS = {
  // Five rivals that all look the same, and the place they leave open in the middle.
  gap: {
    html: `${[[28, 20], [174, 20], [320, 20], [28, 176], [320, 176]].map(([x, y]) => `<div class="rival" ${at(x, y)}>${RIVAL}</div>`).join('')}
      <div class="slot" ${at(174, 176)}><i class="slot__glow in0"></i><svg viewBox="0 0 132 142"><rect x="1" y="1" width="130" height="140" rx="10"/></svg><small>Reserved for</small><strong data-brand="your business"></strong></div>`,
    async show({ $, $$, hand, go, sweep, wait }) {
      const r = $$('.rival'), tags = $$('.rival b'), slot = $('.slot');
      await sweep([3, 0, 1, 2, 4].map((i) => [r[i], 0.62, 0.42]), 1.25, (i) => swing(tags[[3, 0, 1, 2, 4][i]], i % 2 ? -22 : 22));
      await go(slot, 0.8, 0.8);
      hand.click();
      spring($('.slot__glow'), (x) => ({ opacity: Math.min(1, Math.max(0, x)), transform: `scale(${mix(0.4, 1, x)})` }), 'land');
      squash(slot, 0.09);
      await wait(0.5);
    },
  },

  // A flat grey button takes on a material when it is pressed. Visitors can press it too.
  feel: {
    html: `<button class="f-btn" type="button" data-m="flat" aria-label="Try the next material"><span class="m-flat">Button</span>
      ${MATERIALS.map(([m, words]) => `<span class="m-${m} ${m === 'cloth' ? 'cloth-neem' : ''}">${m === 'cloth' ? stitched(290, 96, 26, 8) : ''}<em>${words}</em></span>`).join('')}</button>
      <p class="f-name" aria-live="polite">Flat, like everyone’s</p>
      <div class="f-row">${MATERIALS.map(([m, , name]) => `<button type="button" class="c-${m} ${m === 'cloth' ? 'cloth-neem' : ''} in0" data-to="${m}" aria-label="${name}" aria-pressed="false"></button>`).join('')}</div>`,
    ready({ $, $$ }) {
      const b = $('.f-btn'), name = $('.f-name');
      this.to = (m) => {
        const row = MATERIALS.find((r) => r[0] === m);
        squash(b, 0.1);
        const change = () => { b.dataset.m = m; name.textContent = row[2]; };
        // it changes at the deepest point of the press, where the eye expects it
        setTimeout(change, 60);
        $$('.f-row button').forEach((c) => c.setAttribute('aria-pressed', c.dataset.to === m));
      };
      b.addEventListener('click', () => { const i = MATERIALS.findIndex((r) => r[0] === b.dataset.m); this.to(MATERIALS[(i + 1) % MATERIALS.length][0]); });
      $$('.f-row button').forEach((c) => c.addEventListener('click', () => { squash(c, 0.1); this.to(c.dataset.to); }));
    },
    async show({ $, $$, hand, go, wait, fast }) {
      const b = $('.f-btn'), chips = $$('.f-row button');
      await go(b, 0.82, 0.72);
      hand.click(); this.to('cloth');
      await wait(0.6);
      chips.forEach((c, i) => pop(c, i * 0.05));
      await wait(0.45);
      if (fast()) return;
      for (const i of [1, 4]) {
        await go(chips[i], 0.6, 0.6);
        hand.click(); squash(chips[i], 0.1); this.to(chips[i].dataset.to);
        await wait(0.7);
      }
      await go(b, 1.02, 1.16);
    },
  },

  // Eight products, one by one.
  fill: {
    html: `<i class="p-board" style="top:160px"></i><i class="p-board" style="top:312px"></i>
      ${SHELF.map(([name, cut], i) => `<div class="p-card in0 ${cut ? 'is-cut' : ''}" ${at(26 + (i % 4) * 110, i < 4 ? 38 : 190)}><div>${pic(name)}</div><u></u><s>₹</s><i></i></div>`).join('')}`,
    async show({ $$, hand, go, sweep, wait }) {
      const cards = $$('.p-card'), over = (i) => [cards[i], 0.6, 0.12];
      const land = (i) => fall(cards[i], 84, i % 2 ? 7 : -7);
      await sweep([0, 1, 2, 3].map(over), 0.95, land);
      await sweep([7, 6, 5, 4].map(over), 0.95, (i) => land(7 - i));
      go(cards[7], 0.86, 1.02);
      await wait(0.45);
    },
  },

  // Six files saved, six things in the store.
  code: {
    html: `<div class="c-files"><p>theme</p>${FILES.map((f) => `<div class="c-file"><i></i>${f}</div>`).join('')}</div>
      <div class="c-page"><div class="c-in c-bar in0"><span data-brand="Your store"></span><u></u><u></u><u></u></div>
        <div class="c-in c-mega in0"><u></u><u></u><u></u><s></s></div>
        <div class="c-in c-find in0">${line('M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z M15.5 15.5 20 20', 13, '#6a7285', 2.4)}<em>Search</em></div>
        ${[['khadi-shampoo', 1], ['shiva-prada-02v', 1]].map(([n], i) => `<div class="c-in c-card in0" style="left:${12 + i * 102}px">${pic(n)}<b>+</b></div>`).join('')}
        <div class="c-in c-comp in0"><em>Compare</em><i>2</i></div>
        <div class="c-in c-coup in0">Coupon added</div>
        <div class="c-in c-draw in0"><em>Your bag</em><span>${pic('khadi-shampoo')}</span><u></u><u></u><b>Checkout</b></div></div>`,
    async show({ $, $$, hand, go, wait }) {
      const files = $$('.c-file');
      const saved = (i) => { files[i].classList.add('is-in'); squash(files[i], 0.05); };
      const steps = [
        () => { slide($('.c-bar'), 0, -30); slide($('.c-mega'), 0, -26, 0.09); },
        () => { slide($('.c-mega'), 0, 0, 0, 'tap'); spring($('.c-mega'), (x) => ({ opacity: x > 0 ? 0 : 1, transform: `translateY(${mix(0, -14, x)}px)` }), 'tap'); pop($('.c-find'), 0.06); },
        () => $$('.c-card').forEach((c, i) => fall(c, 40, i ? 4 : -4, i * 0.07)),
        () => pop($('.c-comp')),
        () => pop($('.c-coup')),
        () => slide($('.c-draw'), 120, 0, 0, 'travel'),
      ];
      for (let i = 0; i < steps.length; i++) {
        await go(files[i], 0.82, 0.72, i ? 'land' : 'travel');
        hand.click(); saved(i); steps[i]();
        await wait(i === 0 ? 0.42 : 0.2);
      }
      await wait(0.35);
      await go($('.c-draw b'), 0.8, 0.8);
      hand.click(); squash($('.c-draw b'), 0.09);
      await wait(0.3);
    },
  },

  // Weight off, and the page jumps up and opens.
  speed: {
    html: `<i class="w-floor"></i><svg class="w-coil" viewBox="0 0 40 70" preserveAspectRatio="none"><path d="M20 0v6L6 12l28 8L6 28l28 8L6 44l28 8-14 6v12" fill="none" stroke="#5b6072" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
      <div class="w-hang"><svg class="w-lines" viewBox="0 0 480 40" width="480" height="40" fill="none" stroke="#4a4e5c" stroke-width="2.4" stroke-linecap="round"><path d="M196 0 94 38"/><path d="M240 0v38"/><path d="M284 0l102 38"/></svg>
        <div class="w-page"><div class="w-load"><i></i></div><div class="w-full in0"><b data-brand="Your store"></b><span>${pic('khadi-shampoo')}</span><em>Buy now</em></div></div></div>
      ${['Huge images', 'Unused apps', 'Extra scripts'].map((t, i) => `<div class="w-iron" style="left:${26 + i * 146}px"><b>${t}</b></div>`).join('')}`,
    async show({ $, $$, hand, go, wait }) {
      const hang = $('.w-hang'), coil = $('.w-coil'), irons = $$('.w-iron'), lines = $$('.w-lines path');
      const REST = 34, drop = [40, 27, 13, 0], tilt = [-3, 2, 4], up = [];
      const lift = (a, b) => {
        for (const el of [hang, ...irons.filter((_, i) => !up[i])]) spring(el, (x) => ({ transform: `translateY(${mix(a, b, x)}px)` }), 'swing');
        spring(coil, (x) => ({ transform: `scaleY(${(REST + mix(a, b, x)) / REST})` }), 'swing');
      };
      for (let i = 0; i < 3; i++) {
        await go(irons[i], 0.5, -0.22, i ? 'land' : 'travel');
        hand.click();
        up[i] = true;
        spring(lines[i], (x) => ({ opacity: x > 0 ? 0 : 1 }), 'tap');
        spring(irons[i], (x) => ({ transform: `translateY(${mix(drop[i], 88, x)}px) rotate(${x * tilt[i]}deg)` }), 'fall').then(() => squash(irons[i], 0.07, 'pop'));
        lift(drop[i], drop[i + 1]);
        await wait(0.36);
      }
      await wait(0.16);
      // light enough: everything is there at once
      spring($('.w-load'), (x) => ({ opacity: x > 0 ? 0 : 1 }), 'tap');
      spring($('.w-full'), (x) => ({ opacity: seen(x) }), 'tap');
      spring($('.w-page'), (x) => ({ transform: `scale(${mix(1, 1.52, x)})` }), 'land');
      await wait(0.4);
      await go($('.w-full em'), 0.84, 0.7);
      hand.click(); squash($('.w-full em'), 0.1);
      await wait(0.4);
    },
  },

  // Three things that stay in reach, and a buy bar that takes over when the main button is gone.
  cart: {
    html: `<div class="d-phone"><div class="d-screen"><div class="d-page"><div class="d-pic">${pic('khadi-shampoo')}</div><i class="d-row"></i><i class="d-row"></i><b class="d-main cloth-neem">Buy now</b><div class="d-pic">${pic('shiva-prada-02v')}</div><i class="d-row"></i><i class="d-row"></i><div class="d-pic">${pic('woodizm-coasters')}</div></div>
        <div class="d-head"><span data-brand="Your store"></span></div>
        <svg class="d-find in0" viewBox="0 0 21 21" fill="none" stroke="#fbf3df" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="9" r="5.6"/><path d="M13.4 13.4 18 18"/></svg>
        <i class="d-coupon in0">Coupon</i>
        <i class="d-wa in0">${ICON.wa}</i>
        <div class="d-cart in0"><span>1 item</span><b class="cloth-neem">Buy now</b></div></div></div>
      <span class="d-tag" ${at(20, 44)} data-item=".d-find">Search</span><span class="d-tag" ${at(20, 164)} data-item=".d-coupon">Coupons</span>
      <span class="d-tag" ${at(346, 108)} data-item=".d-wa">WhatsApp</span><span class="d-tag" ${at(346, 262)} data-item=".d-cart">Buy bar</span>`,
    async show({ $, $$, hand, go, wait }) {
      const tags = $$('.d-tag'), how = [(e) => pop(e, 0, 0.2), (e) => slide(e, -40, 0), (e) => pop(e, 0, 0.2)];
      const on = (i) => { squash(tags[i], 0.1); tags[i].classList.add('is-in'); };
      for (const i of [0, 1, 2]) {
        await go(tags[i], 0.72, 0.7);
        hand.click(); on(i);
        how[i]($(tags[i].dataset.item));
        await wait(0.22);
      }
      // a thumb pushes the page up: the main button leaves, and the bar takes its place
      await go($('.d-main'), 0.62, 0.5);
      hand.click();
      go($('.d-main'), 0.62, -3.1);
      slide($('.d-coupon'), 0, 0); spring($('.d-coupon'), (x) => ({ opacity: x < 0.9 ? 1 : 0, transform: `translateY(${mix(0, -160, x)}px)` }), 'travel');
      spring($('.d-page'), (x) => ({ transform: `translateY(${mix(0, -246, x)}px)` }), 'travel');
      await wait(0.3);
      slide($('.d-cart'), 0, 70); on(3);
      await wait(0.55);
      await go($('.d-cart b'), 0.7, 0.72);
      hand.click(); squash($('.d-cart'), 0.07);
      await wait(0.35);
    },
  },

  // A search, and the visitor's own name on top.
  found: {
    html: `<div class="q-bar"><svg width="22" height="22" viewBox="0 0 21 21" fill="none" stroke="#5b6577" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="9" r="5.6"/><path d="M13.4 13.4 18 18"/></svg><span class="q-type in0">what you sell</span><i class="q-caret"></i></div>
      ${[0, 1, 2].map((i) => `<div class="q-hit in0" style="top:${200 + i * 84}px"><u></u><s></s></div>`).join('')}
      <div class="q-hit q-you in0" style="top:96px"><i class="cloth-neem" data-first></i><strong data-brand="Your store"></strong><span>A title and a description for every page.</span></div>`,
    async show({ $, $$, hand, go, wait, type }) {
      const hits = $$('.q-hit:not(.q-you)'), you = $('.q-you');
      await go($('.q-bar'), 0.62, 0.6);
      hand.click();
      $('.q-type').style.opacity = 1;
      await type($('.q-type'), 0.045);
      hits.forEach((h, i) => spring(h, (x) => ({ opacity: seen(x), transform: `translateY(${mix(-104 + 24, -104, x)}px)` }), 'land', i * 0.06));
      await wait(0.5);
      await go(you, 0.86, 1.5);
      hand.click();
      go(you, 0.86, 0.72);
      // theirs comes up from below; the rest step down to make room
      spring(you, (x) => ({ opacity: seen(x), transform: `translateY(${mix(230, 0, x)}px)` }), 'travel');
      hits.forEach((h, i) => spring(h, (x) => ({ opacity: 1, transform: `translateY(${mix(-104, 0, x)}px)` }), 'land', 0.05 + (2 - i) * 0.05));
      await wait(0.75);
      hand.click(); squash(you, 0.05);
      await wait(0.35);
    },
  },

  // The step where people give up, found and fixed.
  watch: {
    html: `<p class="n-title">Where people leave</p>
      ${[['Search', 300], ['Product', 262], ['Cart', 224], ['Account', 84], ['Paid', 68]].map(([t, w], i) => `<div class="n-row" style="top:${66 + i * 50}px"><span>${t}</span><u class="${t === 'Paid' ? 'is-paid' : ''}" style="width:${w}px"></u></div>`).join('')}
      <div class="n-block"><b>Create an account first</b></div>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<i class="n-gone in0" style="left:${124 + (i % 3) * 7}px;top:${222 + (i * 5) % 15}px"></i>`).join('')}`,
    async show({ $, $$, hand, go, sweep, wait }) {
      const rows = $$('.n-row'), bars = $$('.n-row u'), block = $('.n-block');
      await sweep([0, 1, 2, 3].map((i) => [bars[i], 0.94, 0.7]), 1, (i) => squash(bars[i], 0.06));
      // people run along the bar, meet the sign, and drop out
      $$('.n-gone').forEach((d, i) => spring(d, (x) => {
        const run = Math.min(1, x / 0.42), drop = Math.max(0, (x - 0.42) / 0.58), far = 70 - (i % 3) * 7;
        return { opacity: x > 0 && x < 1 ? 1 : 0, transform: `translate(${run * far - drop * (10 + i * 5)}px, ${drop * drop * 130 - Math.sin(Math.min(1, drop * 2.2) * Math.PI) * 12}px)` };
      }, 'path', i * 0.085));
      await wait(0.85);
      await go(block, 0.9, 0.7);
      hand.click(); squash(block, 0.08);
      await wait(0.14);
      // that step goes, and the bars below it grow
      spring(block, (x) => ({ opacity: x > 0 ? 0 : 1, transform: `translateX(${mix(0, 70, x)}px) scale(${mix(1, 0.7, x)})` }), 'pop');
      rows[3].firstChild.textContent = 'Address';
      spring(bars[3], (x) => ({ width: '206px', transformOrigin: '0 50%', transform: `scaleX(${mix(84 / 206, 1, x)})` }), 'land', 0.06);
      spring(bars[4], (x) => ({ width: '190px', transformOrigin: '0 50%', transform: `scaleX(${mix(68 / 190, 1, x)})` }), 'land', 0.16);
      await wait(0.3);
      await go(bars[4], 1.04, 0.9);
      await wait(0.3);
    },
  },

  // Opening day. The one big moment of the page: the shutter goes up and it is morning.
  open: {
    height: 440,
    html: `<i class="s-way"></i><i class="s-light in0"></i><i class="s-guest in0"></i>
      ${[[-52, 120], [412, 150]].map(([x, w]) => `<div class="s-next" style="left:${x}px;width:${w}px"><u></u><s></s><b>SALE</b></div>`).join('')}
      <div class="s-shop"><div class="s-in"><i class="s-lamp"></i><i class="s-rail" style="top:112px"></i><i class="s-rail" style="top:206px"></i>
          <span class="s-item" style="left:16px;top:28px;width:62px;height:84px">${pic('khadi-shampoo')}</span><span class="s-item" style="left:88px;top:52px;width:82px;height:60px">${pic('shiva-prada-02v')}</span>
          <span class="s-item" style="left:14px;top:136px;width:84px;height:70px">${pic('woodizm-coasters')}</span><span class="s-item" style="left:106px;top:136px;width:66px;height:70px">${pic('shiva-burberry-2431')}</span>
          <i class="s-counter"></i>
          <div class="s-door"><i></i><div class="s-flip"><div class="s-turn"><b>Closed</b><b class="cloth-haldi">Open</b></div></div></div>
          <div class="s-shutter"><i></i></div></div>
        <div class="s-awning"><i></i></div>
        <div class="s-sign cloth-neem">${stitched(296, 56, 12, 6)}<span data-brand="Your store"></span></div></div>`,
    async show({ $, hand, you, go, wait, day, key }) {
      await go($('.s-shutter'), 0.5, 0.9);
      hand.click(); squash($('.s-shutter i'), 0.02, 'tap');
      await wait(0.2);
      // the hand carries the shutter up, light comes from under it, and then it is day
      go($('.s-sign'), 0.66, 0.9);
      spring($('.s-shutter'), (x) => ({ transform: `translateY(${mix(0, -96, x)}%)` }), 'travel');
      spring($('.s-light'), (x) => ({ opacity: seen(x) }), 'travel', 0.12);
      await wait(0.22);
      day();
      await wait(0.5);
      spring($('.s-awning'), (x) => ({ opacity: 1, transform: `scaleY(${mix(0.06, 1, x)})` }), 'swing');
      await wait(0.4);
      await go($('.s-flip'), 0.7, 0.8);
      hand.click();
      spring($('.s-turn'), (x) => ({ transform: `rotateY(${mix(0, 180, x)}deg)` }), 'turn');
      swing($('.s-flip'), 14);
      await wait(0.7);
      await key(you);
      go($('.s-shop'), 0.05, 0.7);
      await wait(0.3);
      // the one lime light of the night comes along the street and walks in
      const guest = $('.s-guest');
      spring(guest, (x) => ({ opacity: 1, transform: `translateX(${mix(-300, 0, x)}px)` }), 'walk');
      await wait(0.95);
      spring(guest, (x) => ({ opacity: x < 1 ? 1 : 0, transform: `translate(${mix(0, 6, x)}px, ${mix(0, -58, x)}px) scale(${mix(1, 0.5, x)})` }), 'land');
      swing($('.s-flip'), -9, 0.1);
    },
  },

  // One switch, and the back office runs by itself.
  tools: {
    html: `<div class="t-screen"><div class="t-head"><b>Today</b><span class="t-auto">Automation<em class="t-switch"><u></u></em></span></div>
        <div class="t-tile" style="left:12px;top:50px"><h4>Orders<b class="t-count">0</b></h4><div class="t-bars">${[34, 52, 40, 66, 48, 58, 6].map((h) => `<u style="height:${h}px"></u>`).join('')}</div></div>
        <div class="t-tile" style="left:228px;top:50px"><h4>Stock</h4>${[['khadi-shampoo', 78], ['shiva-prada-02v', 54], ['woodizm-coasters', 30]].map(([n, w]) => `<p class="t-stock"><span>${pic(n)}</span><u><s style="width:${w}%"></s></u></p>`).join('')}</div>
        <div class="t-tile" style="left:12px;top:180px"><h4>Tasks</h4>${['Pack the order', 'Send the invoice', 'Book the courier'].map((t) => `<p class="t-task"><i><u class="in0">${ICON.tick}</u></i>${t}</p>`).join('')}</div>
        <div class="t-tile" style="left:228px;top:180px"><h4>Follow-ups</h4>${['Order received.', 'Packed today.', 'How was it?'].map((t, i) => `<p class="t-chat in0" style="top:${33 + i * 27}px">${t}</p>`).join('')}</div></div>
      ${[0, 1, 2].map(() => '<div class="t-slip in0"><b>New order</b><u></u><u></u></div>').join('')}`,
    async show({ $, $$, hand, go, wait }) {
      const slips = $$('.t-slip'), ticks = $$('.t-task u'), chats = $$('.t-chat'), stock = $$('.t-stock s'), bar = $('.t-bars u:last-child');
      await go($('.t-switch'), 0.75, 0.7);
      hand.click();
      $('.t-switch').classList.add('is-on');
      spring($('.t-switch u'), (x) => ({ transform: `translateX(${mix(0, 16, x)}px)` }), 'tap');
      await wait(0.25);
      // the hand lets go; from here on nobody touches anything
      go($('.t-screen'), 0.95, 1.05);
      for (const i of [0, 1, 2]) {
        spring(slips[i], (x) => ({ opacity: x < 0.4 ? 1 : 0, transform: `translateY(${mix(-120, 62, Math.min(1, x))}px) scale(${mix(1, 0.7, Math.min(1, x))})` }), 'land');
        await wait(0.26);
        $('.t-count').textContent = i + 1;
        squash($('.t-tile'), 0.035);
        spring(bar, (x) => ({ transform: `scaleY(${mix(1 + i * 3.2, 1 + (i + 1) * 3.2, x)})` }), 'land');
        spring(stock[i], (x) => ({ transform: `scaleX(${mix(1, 0.8, x)})` }), 'land', 0.1);
        pop(ticks[i], 0.12, 0.2);
        slide(chats[i], 26, 0, 0.24);
        await wait(0.42);
      }
      await wait(0.2);
    },
  },

  // An empty plot next door, before dawn, with the visitor's name on it.
  plot: {
    html: `<i class="y-glow"></i><i class="y-house y-house--l" style="height:250px"></i><i class="y-house" style="left:378px;width:1260px;height:206px"></i><i class="y-ground"></i>
      <svg class="y-string in0" viewBox="0 0 480 340"><path d="M138 276H342L372 312H108Z"/></svg>
      ${[[138, 276], [342, 276], [108, 312], [372, 312]].map(([x, y]) => `<i class="y-stake in0" style="left:${x - 4}px;top:${y - 30}px"></i>`).join('')}
      <div class="y-post in0"><div class="y-sign"><small>Reserved for</small><strong data-brand="your business"></strong></div></div>`,
    async show({ $, $$, hand, go, wait, last }) {
      const post = $('.y-post');
      $$('.y-stake').forEach((s, i) => fall(s, 70, 0, i * 0.09));
      spring($('.y-string'), (x) => ({ opacity: seen(x) }), 'tap', 0.5);
      go($('.y-stake'), 0.5, -0.5);
      await wait(0.62);
      spring(post, (x) => ({ opacity: seen(x), transform: `translateY(${Math.min(-26, mix(-190, -26, x))}px) rotate(${mix(-9, -3, Math.min(1, x))}deg)` }), 'land');
      await wait(0.2);
      // knocked in with two taps, and the sky answers
      for (const [from, to, a, b] of [[-26, -13, -3, 1.5], [-13, 0, 1.5, 0]]) {
        await go(post, 0.8, -0.05, 'land');
        hand.click();
        spring(post, (x) => ({ opacity: 1, transform: `translateY(${mix(from, to, x)}px) rotate(${mix(a, b, x)}deg)` }), 'tap');
        squash($('.y-sign'), 0.12);
        await wait(0.16);
        if (to) { go(post, 0.8, -0.48, 'land'); await wait(0.2); }
      }
      spring($('.y-glow'), (x) => ({ opacity: mix(0.25, 1, Math.min(1, x)), transform: `translateY(${mix(70, 0, x)}px)` }), 'travel');
      await wait(0.5);
      await last($('.y-string'));
    },
  },
};
