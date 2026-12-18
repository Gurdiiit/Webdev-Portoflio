// Shiva Opticals, in miniature: the glass island that compacts, named variants that
// keep the exact frame in view, the action dock with its lens-shaped progress ring,
// and the day and night themes.
import { img } from './kit.js';

const ic = (d, w = 14) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const arrow = ic('<path d="M4 12h16m-6-6 6 6-6 6"/>', 11);
const LENS = 'M20 3.5C28.2 3.5 35.5 6.1 35.5 13.5c0 10.2-6.4 23-15.5 23S4.5 23.7 4.5 13.5C4.5 6.1 11.8 3.5 20 3.5Z';
const VARIANTS = [
  { id: 'brown', name: 'Brown', code: '2581/O1', src: img('shiva-prada-02v') },
  { id: 'grey', name: 'Grey', code: 'Grey', src: img('shiva-prada-02v-grey') },
];

export default {
  id: 'shiva',
  html: `
<div class="sv">
  <div class="pg">
    <section class="sv-hero">
      <div class="sv-copy">
        <h1>See beyond style.</h1>
        <p>Sunglasses that redefine everyday luxury.</p>
        <button class="sv-gold" type="button" data-act="shop"><span>Explore sunglasses</span>${arrow}</button>
        <span class="sv-link">Find your frame</span>
      </div>
      <figure class="sv-photo"><img src="${img('shiva-campaign')}" alt=""><figcaption class="sv-glass"><span>Selected at Shiva Opticals</span><b>Sunglasses ${arrow}</b></figcaption></figure>
      <p class="sv-brands"><span>Burberry</span><span>Cartier</span><span>Gucci</span><span>Marc Jacobs</span><span>Masunaga</span></p>
    </section>
    <section class="sv-product">
      <div class="sv-gallery">
        <div class="sv-shot">${VARIANTS.map((v, i) => `<img data-shot="${v.id}" src="${v.src}" alt=""${i ? '' : ' class="is-on"'}>`).join('')}<span>Optical</span></div>
        <div class="sv-thumbs">${VARIANTS.map((v, i) => `<button type="button" data-variant="${v.id}"${i ? '' : ' class="is-on"'}><img src="${v.src}" alt=""></button>`).join('')}</div>
      </div>
      <div class="sv-detail">
        <h2>Prada</h2>
        <p class="sv-model">02V <i>·</i> Category: Optical</p>
        <p class="sv-price">Rs 20,330.00 <span>Frame only</span></p>
        <p class="sv-lab">Colour <b data-colour>Brown · 2581/O1</b></p>
        <div class="sv-chips">
          <button type="button" class="sv-chip is-on" data-variant="brown">Brown · 2581/O1</button>
          <button type="button" class="sv-chip sv-chip--pic" data-variant="grey"><img src="${VARIANTS[1].src}" alt="">Grey</button>
        </div>
        <button class="sv-gold sv-gold--wide" type="button" data-act="add"><span data-add>Add frame to tray</span></button>
      </div>
    </section>
  </div>
  <header class="sv-island sv-glass">
    <button class="sv-logo" type="button" data-act="top" aria-label="Back to the top"></button>
    <nav><span>Eyeglasses</span><span>Sunglasses</span><span>Contact lenses</span><span>Brands</span><span>Our story</span></nav>
    <div class="sv-acts">${ic('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', 12)}${ic('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-4 4-5.500 7-5.500s6 1.500 7 5.500"/>', 12)}<span class="sv-bagi">${ic('<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>', 12)}<b data-count>0</b></span></div>
  </header>
  <div class="sv-dock sv-glass">
    <button type="button">${ic('<path d="M9 4H4v16h5M15 4h5v16h-5M9 8h6M9 16h6M12 5v14"/>')}<span>Compare</span><b>0</b></button>
    <button type="button">${ic('<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>')}<span>Cart</span><b data-count>0</b></button>
    <button type="button" class="sv-theme" data-act="theme" aria-label="Switch theme"><span class="sv-sun">${ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.500 1.500m11 11L19 19M5 19l1.500-1.500m11-11L19 5"/>')}</span><span class="sv-moon">${ic('<path d="M20.3 14.8A8.8 8.8 0 0 1 9.2 3.7a8.800 8.800 0 1 0 11.100 11.100Z"/>')}</span></button>
    <button type="button" class="sv-topb" data-act="top"><svg class="sv-ring" viewBox="0 0 40 40" width="22" height="22" fill="none" stroke-linecap="round"><path class="sv-ring__t" d="${LENS}"/><path class="sv-ring__f" d="${LENS}" pathLength="100"/><path d="M11 10.4c2.300-2 5.300-3 8.300-3.100" stroke="currentColor" stroke-opacity=".32" stroke-width="1.200"/><path d="M20 26V14m-4.500 4.500L20 14l4.500 4.500" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/></svg><span>Top</span></button>
  </div>
</div>`.replace(/(\d)\.(\d)00\b/g, '$1.$2'),

  setup(c) {
    let count = 0, light = false, timer = 0;
    const api = {
      scroll(on) { c.set('is-open', on); c.stage.style.setProperty('--sy', on ? 338 : 0); },
      variant(id) {
        const v = VARIANTS.find((x) => x.id === id);
        c.$$('[data-shot]').forEach((el) => el.classList.toggle('is-on', el.dataset.shot === id));
        c.$$('[data-variant]').forEach((el) => el.classList.toggle('is-on', el.dataset.variant === id));
        c.$('[data-colour]').textContent = id === 'brown' ? 'Brown · 2581/O1' : v.name;
      },
      add() {
        count++;
        c.$$('[data-count]').forEach((el) => { el.textContent = count; el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop'); });
        c.set('has-items', true);
        c.$('[data-add]').textContent = 'Added to your tray';
        clearTimeout(timer);
        timer = setTimeout(() => { c.$('[data-add]').textContent = 'Add frame to tray'; }, 1500);
      },
      theme(on = !light) { light = on; c.$('.sv').classList.toggle('is-light', light); },
      reset() { count = 0; c.$$('[data-count]').forEach((el) => { el.textContent = 0; }); c.set('has-items', false); api.variant('brown'); },
      destroy() { clearTimeout(timer); },
    };
    c.stage.addEventListener('click', (e) => {
      const v = e.target.closest('[data-variant]');
      if (v) return api.variant(v.dataset.variant);
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'shop') api.scroll(true);
      if (act === 'top') api.scroll(false);
      if (act === 'add') api.add();
      if (act === 'theme') api.theme();
    });
    return api;
  },

  async loop(c, a) {
    await c.hover('.sv-gold', 1, 0.9);
    await c.tap('.sv-gold', () => a.scroll(true), 0.15);
    await c.wait(1.5);
    await c.tap('.sv-chip--pic', () => a.variant('grey'), 0.7);
    await c.wait(1.3);
    await c.tap('.sv-gold--wide', a.add, 0.6);
    await c.wait(1.3);
    await c.tap('.sv-theme', () => a.theme(true), 0.9);
    await c.wait(2.2);
    await c.tap('.sv-theme', () => a.theme(false), 0.1);
    await c.wait(1.1);
    await c.tap('.sv-topb', () => a.scroll(false), 0.5);
    await c.away(0.7);
    await c.wait(1);
    a.reset();
  },
};
