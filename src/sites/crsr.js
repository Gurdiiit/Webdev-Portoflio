// Chothu Ram Sant Ram, in miniature: the steel-glass bar, the exact-model product page,
// and the enquiry tray that collects tools into one request.
import gsap from 'gsap';
import { img } from './kit.js';

const logo = `<svg viewBox="0 0 64 64" width="26" height="26" fill="none" stroke-linecap="square" stroke-linejoin="miter"><rect width="64" height="64" rx="9" fill="#1d292f"/><path d="M32 5v54M5 32h54" stroke="#70818a"/><path d="M24 12H13l-3 3v11l3 3h11M38 29V12h11l3 3v4l-3 3H38m8 0 7 7M24 38H13l-3 3v3l3 3h8l3 3v3l-3 3H10M38 56V39h11l3 3v4l-3 3H38m8 0 7 7" stroke="#f8fafb" stroke-width="3.2"/><path d="M54 5h5v11" stroke="#b42318" stroke-width="5"/></svg>`;
const ic = (d, w = 14) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const TRAY = 'M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12h8M8 16h5';
const COMPARE = 'M8 4H4v16h4M16 4h4v16h-4M8 9h8m-3-3 3 3-3 3M16 15H8m3-3-3 3 3 3';

export default {
  id: 'crsr',
  html: `
<div class="cr">
  <div class="pg">
    <section class="cr-hero">
      <div class="cr-panel">
        <img src="${img('crsr-steel')}" alt="">
        <small>Ludhiana / Precision tool traders</small>
        <h1>The right tool.<em>The right detail.</em></h1>
        <p>Explore industrial cutting and drilling tools by product family, brand and listed specification. Send the exact requirement to our team.</p>
        <div class="cr-row"><button class="cr-red" type="button" data-act="shop">Explore the catalogue <i>↗</i></button><span class="cr-ghost">Browse brands <i>↗</i></span></div>
      </div>
      <div class="cr-since"><b>Since 1947.</b><span>Chothu Ram Sant Ram · A Ludhiana family business, looking ahead.</span><em>Our story ↗</em></div>
    </section>
    <section class="cr-product">
      <figure class="cr-shot"><img src="${img('crsr-deskar')}" alt=""></figure>
      <div class="cr-detail">
        <small>SPMG 060204 TG LF6018</small>
        <h2>DESKAR SPMG 060204 TG LF6018</h2>
        <p class="cr-price"><b>Rs 90.00</b><span>Indicative price. Confirm quantity, pack and final rates with our team.</span></p>
        <dl class="cr-specs"><div><dt>Material</dt><dd>Carbide</dd></div><div><dt>Size</dt><dd>060204</dd></div><div><dt>Unit / pack</dt><dd>1 insert</dd></div><div><dt>Grade</dt><dd>LF6018</dd></div></dl>
        <div class="cr-row">
          <button class="cr-add" type="button" data-act="add"><span data-add>Add to enquiry tray</span> <i>＋</i></button>
          <span class="cr-chip">${ic(COMPARE, 11)} Compare</span>
        </div>
      </div>
    </section>
  </div>
  <header class="cr-nav cr-glass">
    <button class="cr-brand" type="button" data-act="top" aria-label="Back to the top">${logo}<span><b>Chothu Ram<br>Sant Ram</b><em>Precision tool traders</em></span></button>
    <nav><span>Catalogue</span><span>Brands</span><span>Our story</span><span>Services</span></nav>
    <span class="cr-search">Search tools / SKU ${ic('M11 4.5a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13Zm5 11.500 4.500 4.500', 10)}</span>
    <span class="cr-red cr-red--sm">Send an enquiry <i>↗</i></span>
  </header>
  <div class="cr-dock cr-glass">
    <button type="button" class="cr-traybtn" data-act="tray" aria-label="Open the enquiry tray">${ic(TRAY)}<b data-count>0</b></button>
    <button type="button" aria-label="Compare">${ic(COMPARE)}</button>
    <button type="button" class="cr-wa" aria-label="WhatsApp">${ic('M20 11.500a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.500ZM8 7c-3 3 4 10 7 7l-2-2-1 1-3-3 1-1Z')}</button>
  </div>
  <i class="cr-scrim" data-act="close"></i>
  <aside class="cr-drawer">
    <button class="cr-x" type="button" data-act="close" aria-label="Close the tray">×</button>
    <small>Direct enquiry</small>
    <h3>Selected tools.</h3>
    <div class="cr-item">
      <img src="${img('crsr-deskar')}" alt="">
      <p><b>DESKAR SPMG 060204 TG LF6018</b><span>SKU SPMG-060204</span></p>
      <div class="cr-qty"><button type="button" data-act="less" aria-label="One fewer">−</button><b data-qty>1</b><button type="button" class="cr-more" data-act="more" aria-label="One more">+</button></div>
    </div>
    <p class="cr-empty">No tools selected yet.</p>
    <div class="cr-fields"><span>Your name</span><span>Phone</span><span class="is-wide">Requirement or fit details</span></div>
    <span class="cr-red cr-red--block">Send product enquiry <i>↗</i></span>
    <p class="cr-note">Our team follows up by phone. No online checkout or payment.</p>
  </aside>
  <i class="cr-fly"></i>
</div>`.replace(/(\d)\.(\d)00\b/g, '$1.$2'),

  setup(c) {
    let has = false, qty = 1;
    const paint = () => {
      c.set('has-items', has);
      c.$('[data-count]').textContent = has ? qty : 0;
      c.$('[data-qty]').textContent = qty;
      c.$('[data-add]').textContent = has ? 'In your enquiry tray' : 'Add to enquiry tray';
    };
    const pop = () => { const b = c.$('[data-count]'); b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); };
    const api = {
      scroll(on) { c.set('is-open', on); c.stage.style.setProperty('--sy', on ? 352 : 0); },
      add() {
        if (has) return api.drawer(true);
        const from = c.at('.cr-add'), to = c.at('.cr-traybtn'), fly = c.$('.cr-fly');
        gsap.killTweensOf(fly);
        gsap.fromTo(fly, { x: from.x, y: from.y, scale: 1, opacity: 1 }, { x: to.x, y: to.y, scale: 0.4, duration: 0.6, ease: 'power3.inOut', onComplete: () => { gsap.set(fly, { opacity: 0 }); has = true; paint(); pop(); } });
      },
      drawer(on) { c.set('is-tray', on); },
      qty(d) { qty = Math.max(1, Math.min(99, qty + d)); paint(); pop(); },
      reset() { has = false; qty = 1; paint(); api.drawer(false); },
    };
    c.stage.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'shop') api.scroll(true);
      if (act === 'top') api.scroll(false);
      if (act === 'add') api.add();
      if (act === 'tray') api.drawer(true);
      if (act === 'close') api.drawer(false);
      if (act === 'more') api.qty(1);
      if (act === 'less') api.qty(-1);
    });
    paint();
    return api;
  },

  async loop(c, a) {
    await c.hover('.cr-red', 0.9, 0.9);
    await c.tap('.cr-red', () => a.scroll(true), 0.15);
    await c.wait(1.5);
    await c.tap('.cr-add', a.add, 0.7);
    await c.wait(1.3);
    await c.tap('.cr-traybtn', () => a.drawer(true), 0.7);
    await c.wait(1.1);
    await c.tap('.cr-more', () => a.qty(1), 0.6);
    await c.tap('.cr-more', () => a.qty(1), 0.1);
    await c.wait(1.6);
    await c.tap('.cr-x', () => a.drawer(false), 0.5);
    await c.wait(0.7);
    await c.tap('.cr-brand', () => a.scroll(false), 0.8);
    await c.away(0.7);
    await c.wait(0.9);
    a.reset();
  },
};
