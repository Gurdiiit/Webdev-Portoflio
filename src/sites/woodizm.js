// Woodizm Studio, in miniature: the wood-and-resin button, the sticky note and polaroid,
// the grain ribbon and the sample bag of the interactive proposal.
import { img } from './kit.js';

const star = '<svg viewBox="0 0 24 24" width="9" height="9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600 5.600 18.400"/></svg>';
const wood = (cls, label, act) => `<button class="wz-wood ${cls}" type="button" data-act="${act}"><span>${label}</span><i>↗</i></button>`;
const ribbon = Array.from({ length: 4 }, () => `<span>The beauty is in the grain</span>${star}<span>The joy is in the colour</span>${star}<span>Woodizm Studio</span>${star}`).join('');
const NAME = 'Resin Wood Coaster ( Blue Pearl ) set of 4';

export default {
  id: 'woodizm',
  html: `
<div class="wz">
  <div class="pg">
    <section class="wz-hero">
      <div class="wz-copy">
        <small>${star} Diwali / The coaster edit</small>
        <h1>Small pieces.<br>A world of <em>character.</em></h1>
        <p>A little wood. A little colour. A thoughtful way to begin. Explore Blue Pearl coasters, the first step into the Woodizm world.</p>
        ${wood('wz-wood--cta', 'Explore coasters', 'shop')}
        <div class="wz-foot"><span>Furniture. Objects. Art.</span><b>Meet Woodizm ↗</b></div>
      </div>
      <figure class="wz-arch"><img src="${img('woodizm-coasters')}" alt=""></figure>
      <div class="wz-note"><b>Nature has the best</b><em>ideas.</em><svg viewBox="0 0 40 8" width="26" height="6" fill="none" stroke="#34616a" stroke-width="1.400" stroke-linecap="round"><path pathLength="1" d="M2 5c4-4 6 3 10 0s6-3 9 0 6 2 9-1 5-1 8 1"/></svg></div>
      <figure class="wz-pola"><img src="${img('woodizm-table')}" alt=""><figcaption>Step into the Woodizm world.</figcaption></figure>
      <p class="wz-cap"><span>01 / Blue Pearl coasters</span><span>Four little pieces. A bold first impression. ↗</span></p>
    </section>
    <div class="wz-ribbon"><div>${ribbon}</div></div>
    <section class="wz-product">
      <figure class="wz-shot"><img src="${img('woodizm-coasters')}" alt=""><i>↗</i></figure>
      <div class="wz-detail">
        <small>01 / The collection</small>
        <h2>${NAME}</h2>
        <p class="wz-price">Rs 3,800</p>
        <div class="wz-buy">
          <div class="wz-qty"><button type="button" data-act="less" aria-label="One fewer">−</button><b data-qty>1</b><button type="button" class="wz-more" data-act="more" aria-label="One more">+</button></div>
          ${wood('wz-wood--add', 'Add to sample bag', 'add')}
        </div>
        <p class="wz-fine">Sample bag · not connected to Shopify · no order can be placed</p>
      </div>
    </section>
  </div>
  <header class="wz-top">
    <div class="wz-review"><b>Woodizm <i>/ Design study</i></b><span class="wz-tabs"><i class="is-on">A River Atelier</i><i>B Colour Cabinet</i></span><span>Material lab ↗</span></div>
    <div class="wz-line"><span>Wood · Resin · A little imagination</span><span>Objects &amp; furniture by Woodizm Studio</span></div>
    <div class="wz-head">
      <button class="wz-logo" type="button" data-act="top" aria-label="Back to the top"><img src="${img('woodizm-logo')}" alt="Woodizm"></button>
      <nav><span>Explore the collection</span><span>For gifting</span><span>Inside Woodizm</span><span>A piece for you</span></nav>
      <button class="wz-bagbtn" type="button" data-act="bag">Bag <b data-count>0</b></button>
    </div>
  </header>
  <i class="wz-scrim" data-act="close"></i>
  <aside class="wz-bag">
    <h3>Your bag</h3>
    <p class="wz-fine">Sample bag · not connected to Shopify · no order can be placed</p>
    <div class="wz-item"><img src="${img('woodizm-coasters')}" alt=""><p><b>${NAME}</b><span data-line>1 × Rs 3,800</span></p></div>
    <p class="wz-empty">Your sample bag is empty.</p>
    <p class="wz-sub"><span>Sample subtotal</span><b data-sub>Rs 0</b></p>
    <span class="wz-off">Checkout unavailable in proposal</span>
    <button class="wz-cont" type="button" data-act="close">Continue exploring ↗</button>
  </aside>
  <p class="wz-toast">${NAME} added to sample bag</p>
</div>`.replace(/(\d)\.(\d)00\b/g, '$1.$2'),

  setup(c) {
    let qty = 1, inBag = 0, timer = 0;
    const money = (n) => `Rs ${n.toLocaleString('en-IN')}`;
    const paint = () => {
      c.$('[data-qty]').textContent = qty;
      c.$('[data-count]').textContent = inBag;
      c.$('[data-line]').textContent = `${inBag} × Rs 3,800`;
      c.$('[data-sub]').textContent = money(inBag * 3800);
      c.set('has-items', inBag > 0);
    };
    const api = {
      scroll(on) { c.set('is-open', on); c.stage.style.setProperty('--sy', on ? 352 : 0); },
      qty(d) { qty = Math.max(1, Math.min(9, qty + d)); paint(); },
      add() {
        inBag += qty; paint();
        const b = c.$('[data-count]'); b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop');
        c.set('is-toast', true);
        clearTimeout(timer);
        timer = setTimeout(() => { c.set('is-toast', false); api.bag(true); }, 1100);
      },
      bag(on) { c.set('is-bag', on); },
      reset() { clearTimeout(timer); qty = 1; inBag = 0; paint(); c.set('is-toast', false); api.bag(false); },
      destroy() { clearTimeout(timer); },
    };
    c.stage.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'shop') api.scroll(true);
      if (act === 'top') api.scroll(false);
      if (act === 'add') api.add();
      if (act === 'bag') api.bag(true);
      if (act === 'close') api.bag(false);
      if (act === 'more') api.qty(1);
      if (act === 'less') api.qty(-1);
    });
    paint();
    return api;
  },

  async loop(c, a) {
    await c.hover('.wz-note', 0.9, 0.9);
    await c.hover('.wz-wood--cta', 1.2, 0.8);
    await c.tap('.wz-wood--cta', () => a.scroll(true), 0.1);
    await c.wait(1.5);
    await c.tap('.wz-more', () => a.qty(1), 0.7);
    await c.wait(0.5);
    await c.hover('.wz-wood--add', 0.7, 0.5);
    await c.tap('.wz-wood--add', a.add, 0.1);
    await c.wait(3.2);
    await c.tap('.wz-cont', () => a.bag(false), 0.7);
    await c.wait(0.8);
    await c.tap('.wz-logo', () => a.scroll(false), 0.8);
    await c.hover('.wz-pola', 1, 0.9);
    await c.away(0.7);
    await c.wait(0.6);
    a.reset();
  },
};
