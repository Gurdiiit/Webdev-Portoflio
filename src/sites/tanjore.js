// Tanjore, in miniature: the terracotta header that compacts, the banana-leaf button,
// the searchable menu with its chips, and the stone guest dock.
import { img } from './kit.js';

const arrow = '<i class="tj-arrow"><svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></i>';
const veins = `<svg class="tj-veins" viewBox="0 0 300 80" preserveAspectRatio="none" fill="none" stroke-linecap="round">
  <path class="tj-rib" d="M7 13C88 27 206 51 292 66" pathLength="1" stroke="#b6ca79" stroke-opacity=".68" stroke-width="1.7"/>
  <path d="M33 18 36 3m15 19L58 3m14 23L81 5m12 25 12-24m10 29 14-27m7 31 17-29m7 33 19-28m3 32 21-24m1 28 22-20m0 25 20-15M37 19 18 29m40-6L32 42m46-15L52 52m48-21L75 60m47-24-22 30m45-25-19 30m41-26-15 30m36-26-10 28m32-23-5 23m27-19v20m22-15 3 13" stroke="#b6ca79" stroke-opacity=".34" stroke-width=".8"/>
  <path d="M15 12C91 9 209 20 267 51" stroke="#f1f4bc" stroke-opacity=".12" stroke-width="1.2"/></svg>`;
const leaf = (cls, label, act) => `<button class="tj-leaf ${cls}" type="button"${act ? ` data-act="${act}"` : ''}><span class="tj-leaf__m">${veins}</span><span>${label}</span>${arrow}</button>`;
const icon = (d) => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d.map((p) => `<path d="${p}"/>`).join('')}</svg>`;
const MENU = {
  Breakfast: ['Idli', 'Pongal', 'Upma', 'Vada'],
  Dosa: ['Plain dosa', 'Masala dosa', 'Paper plain dosa', 'Ghee roast dosa', 'Ghee podi dosa'],
};
const CHIPS = ['Breakfast', 'Dosa', 'Uttapam', 'Rice & thali', 'Sweet bites', 'Coffee'];

export default {
  id: 'tanjore',
  html: `
<div class="tj">
  <div class="pg">
    <section class="tj-hero">
      <div class="tj-copy">
        <h1>A taste of the South.<em>A table at Tanjore.</em></h1>
        <p>Crisp dosas, familiar favourites and filter coffee, with a little time to linger in GK1.</p>
        <div class="tj-row">${leaf('tj-leaf--cta', 'Explore the menu', 'menu')}<button class="tj-terra" type="button"><span>Visit Tanjore</span>${arrow}</button></div>
        <small>100% vegetarian · GK1 M Block · Filter coffee</small>
      </div>
      <figure class="tj-photo"><img src="${img('tanjore-dosa')}" alt=""></figure>
      <figure class="tj-inset"><img src="${img('tanjore-dining')}" alt=""><figcaption>Your South Delhi table.</figcaption></figure>
    </section>
    <section class="tj-menu">
      <h2>Find your <em>favourites.</em></h2>
      <label class="tj-search"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.500 4.500"/></svg><span data-q></span><i></i><em>Search dosa, idli, coffee...</em></label>
      <ul class="tj-chips">${CHIPS.map((c, i) => `<li><button type="button" data-chip="${c}"${MENU[c] ? '' : ' disabled'}${i === 0 ? ' class="is-on"' : ''}>${c}</button></li>`).join('')}</ul>
      <div class="tj-list"><h3 data-cat>Breakfast</h3><ul data-rows></ul></div>
      <img class="tj-kolam" src="${img('tanjore-kolam')}" alt="">
    </section>
  </div>
  <header class="tj-head">
    <button class="tj-brand" type="button" data-act="top" aria-label="Back to the top"><img class="tj-k" src="${img('tanjore-kolam')}" alt=""><img class="tj-w" src="${img('tanjore-wordmark')}" alt="Tanjore"></button>
    <nav><span>Menu</span><span>Visit</span><span>Catering</span></nav>
    ${leaf('tj-leaf--sm', 'Your enquiries')}
    <span class="tj-explore">Explore Tanjore <svg viewBox="0 0 24 24" width="8" height="8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></span>
  </header>
  <div class="tj-dock">
    <button type="button" aria-label="WhatsApp">${icon(['M20 11.5a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.5Z', 'M8 7c-3 3 4 10 7 7l-2-2-1 1-3-3 1-1Z'])}</button>
    <button type="button" aria-label="Ask Tanjore">${icon(['M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 18 0Z', 'M7 10h9M7 14h6'])}</button>
    <button type="button" class="tj-top" data-act="top" aria-label="Back to the top">${icon(['M12 19V5m-6 6 6-6 6 6'])}</button>
  </div>
</div>`.replace(/4\.500/g, '4.5'),

  setup(c) {
    let cat = 'Breakfast', query = '';
    const rows = c.$('[data-rows]');
    const paint = () => {
      const q = query.trim().toLowerCase();
      const list = q ? Object.values(MENU).flat().filter((n) => n.toLowerCase().includes(q)) : MENU[cat];
      c.$('[data-cat]').textContent = q ? `"${query}"` : cat;
      rows.innerHTML = list.map((n, i) => `<li style="--i:${i}"><span>${n}</span><i></i></li>`).join('') || '<li><span>Nothing by that name yet.</span></li>';
      c.$('[data-q]').textContent = query;
      c.set('has-query', query.length > 0);
      c.$$('[data-chip]').forEach((b) => b.classList.toggle('is-on', !q && b.dataset.chip === cat));
    };
    const api = {
      scroll(on) { c.set('is-open', on); c.stage.style.setProperty('--sy', on ? 322 : 0); },
      chip(name) { if (!MENU[name]) return; cat = name; query = ''; paint(); },
      type(text) { query = text; paint(); },
    };
    c.stage.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-chip]');
      if (chip) return api.chip(chip.dataset.chip);
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'menu') api.scroll(true);
      if (act === 'top') api.scroll(false);
    });
    paint();
    return api;
  },

  async loop(c, a) {
    await c.hover('.tj-leaf--cta', 1.3, 0.9);
    await c.tap('.tj-leaf--cta', () => a.scroll(true), 0.15);
    await c.wait(1.6);
    await c.tap('[data-chip="Dosa"]', () => a.chip('Dosa'), 0.7);
    await c.wait(1.5);
    await c.go('.tj-search', 0.6, 0.3);
    c.set('is-typing', true);
    for (const text of ['g', 'gh', 'ghe', 'ghee']) { a.type(text); await c.wait(0.17); }
    await c.wait(1.6);
    c.set('is-typing', false);
    await c.tap('.tj-top', () => { a.scroll(false); a.chip('Breakfast'); }, 0.9);
    await c.wait(1.2);
    await c.hover('.tj-terra', 0.9, 0.8);
    await c.away(0.7);
    await c.wait(0.8);
  },
};
