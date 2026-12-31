// One search result, before and after. The visitor types what they sell and sees how their
// own result could read. It sits between two others on purpose: no place is claimed.
import { brand } from '../kit.js';
import { glass, lamp } from './icons.js';

const KEYS = [['photo', 'Photo'], ['price', 'Price'], ['stock', 'Stock'], ['links', 'Links']];
const first = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default {
  id: 'seo', label: 'Type what you sell and see how your search result could read.',
  html: `<label class="se-box sm-card">${glass}<input type="text" value="brass table lamps" maxlength="26" spellcheck="false" autocomplete="off" aria-label="What do you sell?"></label>
    <div class="se-ghost"><i></i></div>
    <div class="se-hit sm-card"><div class="se-text"><small class="se-url"></small><b class="se-title"></b><p class="se-more"></p><p class="se-facts"><em class="se-price">₹1,899</em><em class="se-stock">In stock</em></p></div><span class="se-photo">${lamp}</span>
      <p class="se-links"><span>Brass</span><span>Ceramic</span><span>Under ₹2,000</span></p></div>
    <div class="se-rest" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="se-keys" role="group" aria-label="What Google can show">${KEYS.map(([k, n]) => `<button class="sm-chip" type="button" aria-pressed="false" data-k="${k}"><b>${n}</b></button>`).join('')}</div>`,
  ready(c) {
    const m = c.m = { on: {} }, f = c.$('.se-box input');
    for (const q of ['.se-photo', '.se-price', '.se-stock']) c.p(q, { s: 0 }); c.p('.se-links', { sy: 0, o: 0 }); c.p('.se-keys', { y: 50, o: 0 });
    c.write = () => {
      const t = f.value.trim() || 'brass table lamps', shop = brand.get() || 'Lamps by Mira', slug = shop.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourshop';
      if (!c.fixed) { c.$('.se-url').textContent = `${slug}.in/page?id=417`; c.$('.se-title').textContent = 'Home | Untitled'; c.$('.se-more').textContent = 'Welcome to our website. We are a leading provider of quality…'; return; }
      c.$('.se-url').textContent = `${slug}.in › ${t.split(' ').slice(-1)[0].toLowerCase()} › ${t.split(' ')[0].toLowerCase()}`; c.$('.se-title').textContent = `${first(t)} | ${shop}`; c.$('.se-more').innerHTML = `<strong></strong> made to order, delivered to your door.`; c.$('.se-more strong').textContent = first(t);
    };
    c.write();
    f.addEventListener('input', () => { c.write(); c.p('.se-title').hit(0.18); }); f.addEventListener('keydown', (e) => { if (e.key === 'Enter') f.blur(); });
    c.set = (k, v, now) => {
      m.on[k] = v; c.$(`[data-k="${k}"]`).setAttribute('aria-pressed', v);
      const q = { photo: '.se-photo', price: '.se-price', stock: '.se-stock', links: '.se-links' }[k], p = c.p(q), to = k === 'links' ? { sy: v ? 1 : 0, o: v ? 1 : 0 } : { s: v ? 1 : 0 };
      if (now) p.set(to); else p.to(to, v ? 'pop' : 'settle'); if (!now) c.p('.se-hit').hit(0.12);
    };
    c.$$('.sm-chip').forEach((b) => b.addEventListener('click', () => c.fixed && c.set(b.dataset.k, !m.on[b.dataset.k])));
  },
  fix(c, now) { c.morph('.se-text', c.write, { now }); c.pop('.se-keys', true, { now }); if (now) for (const [k] of KEYS) c.set(k, true, true); },
  async play(c) {
    await c.wait(0.3); for (const [k] of KEYS) if (!c.m.on[k]) { await c.tap(`[data-k="${k}"]`, { t: 0.3 }); await c.wait(0.22); }
    await c.point('.se-box input', 0.45, 0.4); await c.type('.se-box input', 'round reading glasses', 0.05); await c.wait(1);
  },
};
