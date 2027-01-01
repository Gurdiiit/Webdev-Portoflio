// A small store. Each switch is something we build into one: turn it on and it arrives.
import { brand } from '../kit.js';
import { lamp, whatsapp, bag, noPhoto } from './icons.js';

const PRICE = 1899, OFF = 0.9, FREE = 2000;
const rs = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const KEYS = [['bar', 'Sticky cart'], ['ship', 'Free shipping line'], ['coupon', 'Coupon'], ['chat', 'WhatsApp']];

export default {
  id: 'store', label: 'A small store. Switch its features on and off.',
  html: `<div class="st-shop sm-card">
      <div class="st-page">
        <div class="st-head"><b class="st-brand">Untitled store</b><span class="st-cart">${bag}<em></em></span></div>
        <div class="st-shot"><i class="st-raw">${noPhoto}</i>${lamp}<b class="st-tag">TEST10</b></div>
        <div class="st-name">Untitled product</div>
        <div class="st-price"><b>₹0</b><s></s></div>
        <button class="st-add sm-key" type="button" tabindex="-1">Button</button>
        <i class="sm-line"></i><i class="sm-line"></i><i class="sm-line is-short"></i>
      </div>
      <div class="st-ship"><span></span><i><u></u></i></div>
      <button class="st-wa" type="button" aria-label="WhatsApp">${whatsapp}</button>
      <p class="st-hi">Hi, is the lamp in stock?</p>
      <div class="st-bar">${lamp}<b></b><button class="sm-key" type="button">Add</button></div>
    </div>
    <div class="st-sw">${KEYS.map(([k, n]) => `<button class="sm-switch" type="button" role="switch" aria-checked="false" data-k="${k}"><b>${n}</b><i><u></u></i></button>`).join('')}</div>`,
  ready(c) {
    const m = c.m = { on: {}, cart: 0 };
    const page = c.p('.st-page'), price = () => PRICE * (m.on.coupon ? OFF : 1);
    c.p('.st-ship', { y: -34 }); c.p('.st-bar', { y: 60 }); c.p('.st-wa', { s: 0 }); c.p('.st-hi', { s: 0 }); c.p('.st-tag', { s: 0, r: -20 }); c.p('.lamp', { s: 0 });
    c.$('.st-tag').parentNode.querySelector('.lamp').style.transformOrigin = '50% 90%';
    const money = (now) => {
      c.say('.st-price b', m.live ? rs(price()) : '₹0', now); c.say('.st-price s', m.on.coupon ? rs(PRICE) : '', true); c.say('.st-bar b', rs(price()), now);
      const sum = m.cart * price(), left = FREE - sum, p = Math.min(1, (sum || PRICE * 0.947) / FREE);
      c.say('.st-ship span', left > 0 ? `${rs(m.cart ? left : FREE - price())} more for free shipping` : 'Shipping is free', now);
      c.p('.st-ship u').to({ sx: m.cart && left <= 0 ? 1 : p * 0.96 }, 'settle');
    };
    const scroll = () => page.to({ y: m.on.bar ? -Math.max(56, c.$('.st-add').offsetTop + 44 - (c.h - 12 - 48 - 30)) : m.on.ship ? 27 : 0 }, 'settle');
    c.set = (k, v, now) => {
      m.on[k] = v; const b = c.$(`[data-k="${k}"]`); b.setAttribute('aria-checked', v); c.p(b.querySelector('u'))[now ? 'set' : 'to']({ x: v ? 16 : 0 }, 'pop');
      if (k === 'ship') c.p('.st-ship').to({ y: v ? 0 : -34 }, 'pop');
      if (k === 'coupon') c.p('.st-tag').to({ s: v ? 1 : 0, r: v ? -8 : -20 }, 'pop');
      if (k === 'chat') { c.p('.st-wa').to({ s: v ? 1 : 0 }, 'pop'); if (!v) c.p('.st-hi').to({ s: 0 }, 'settle'); }
      if (k === 'bar') { c.p('.st-bar').to({ y: v ? 0 : 60 }, v ? { response: 0.42, damp: 0.52 } : 'settle'); c.p('.st-wa').to({ y: v ? -44 : 0 }, 'pop'); c.p('.st-hi').to({ y: v ? -44 : 0 }, 'pop'); }
      scroll(); money(now);
    };
    c.add = () => { if (!m.live) return; m.cart++; const e = c.$('.st-cart em'); c.say(e, m.cart); c.p('.st-cart').hit(1.4); c.p('.st-bar .lamp').hit(1.2); money(); };
    for (const b of c.$$('.sm-switch')) b.addEventListener('click', () => m.live && c.set(b.dataset.k, !m.on[b.dataset.k]));
    for (const b of c.$$('.st-add, .st-bar button')) b.addEventListener('click', c.add);
    c.$('.st-wa').addEventListener('click', () => { const p = c.p('.st-hi'); p.to({ s: p.s.sx.to > 0.5 ? 0 : 1 }, 'pop'); });
  },
  fix(c, now) {
    c.m.live = true;
    c.morph('.st-brand', () => { c.$('.st-brand').textContent = brand.get() || 'Lamps by Mira'; }, { now });
    c.p('.st-raw').to({ s: 0, o: 0 }, { response: 0.2, damp: 1 });
    if (now) c.p('.st-shot .lamp').set({ s: 1 }); else c.later(0.14, () => c.p('.st-shot .lamp').set({ sx: 0.7, sy: 0.02 }).to({ s: 1 }, { response: 0.46, damp: 0.46 }));
    c.morph('.st-name', () => { c.$('.st-name').textContent = 'Morning lamp'; }, { wait: 0.12, now });
    c.morph('.st-price', () => { c.$('.st-price b').textContent = rs(PRICE); }, { wait: 0.18, now });
    c.morph('.st-add', () => { c.$('.st-add').textContent = 'Add to cart'; c.$('.st-add').classList.add('is-go'); }, { wait: 0.24, now });
    if (now) { c.set('ship', true, true); c.set('coupon', true, true); }
  },
  async play(c) {
    for (const k of ['ship', 'coupon', 'bar', 'chat']) if (!c.m.on[k]) { await c.tap(`[data-k="${k}"] i`, { t: 0.4 }); await c.wait(k === 'bar' ? 0.7 : 0.45); }
    await c.tap('.st-bar button', { t: 0.4 }); await c.wait(0.5); await c.tap('.st-bar button', { t: 0.2 }); await c.wait(0.8);
  },
};
