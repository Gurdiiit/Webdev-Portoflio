// Khadi India, in miniature: the parcel hero, the stitched button with its charkha,
// the bow that unties on scroll, the needle hem, the arched product window and the tray.
import gsap from 'gsap';
import { img, stitch } from './kit.js';

const LOOP = 'M-8,-3 C-44,-60 -134,-62 -137,-12 C-139,32 -58,29 -8,5 M8,-3 C46,-62 131,-56 135,-10 C138,34 56,28 8,5';
const TAILS = 'M-3,8 C-10,28 -32,36 -30,60 C-29,72 -37,82 -40,92 M3,8 C12,34 37,48 35,76 C34,88 39,96 37,104';
const thread = (d, cls) => [['#fbf3df', 11.3], ['#650d1c', 7.8], ['#a3122a', 5.5]]
  .map(([c, w]) => `<path class="${cls}" d="${d}" pathLength="1" stroke="${c}" stroke-width="${w}"/>`).join('');
const bag = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9"/></svg>';
const heart = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/></svg>';
const charkha = `<svg class="kh-charkha" viewBox="0 0 84 64" width="50" height="38" fill="none" stroke="#10231a" stroke-width="1.25" stroke-linecap="round">
  <path d="M5,60 H81 M13,60 V38 M70,60 V49"/><path d="M28,9 L71,42 M28,51 L71,46" stroke-width=".8" stroke-dasharray="2.2 1.8"/>
  <g class="kh-wheel"><circle cx="28" cy="30" r="21"/><circle cx="28" cy="30" r="17.5"/><path d="M28,9 V51 M7,30 H49 M13.2,15.2 L42.8,44.8 M42.8,15.2 L13.2,44.8"/></g>
  <circle cx="28" cy="30" r="3.4" fill="#e9b949"/><path d="M59,44 H82"/>
  ${[1.9, 3, 4.1, 5.2, 6.3].reverse().map((ry) => `<ellipse cx="70" cy="44" rx="7.5" ry="${ry}" fill="#a3122a" stroke="#6e0c1c" stroke-width=".8"/>`).join('')}
</svg>`;
const strip = Array.from({ length: 8 }, () => '<span>Handmade in Kashipur, Uttarakhand</span><b>✕</b>').join('');

export default {
  id: 'khadi',
  html: `
<div class="kh">
  <svg width="0" height="0" style="position:absolute"><defs><clipPath id="kh-arch" clipPathUnits="objectBoundingBox"><path transform="scale(0.003521 0.002793)" d="M0 358V140C0 70 63 29 142 0c79 29 142 70 142 140v218Z"/></clipPath></defs></svg>
  <div class="pg">
    <div class="kh-strip"><div class="kh-strip__row">${strip}</div></div>
    <section class="kh-hero">
      <i class="kh-band"></i>
      <i class="kh-cord kh-cord--a"></i><i class="kh-cord kh-cord--b"></i><i class="kh-cord kh-cord--v"></i>
      <svg class="kh-bow" viewBox="-150 -80 300 200" width="132" height="88" fill="none" stroke-linecap="round">
        ${thread(TAILS, 'kh-tail')}${thread(LOOP, 'kh-loop')}
        <rect class="kh-knot" x="-13" y="-10" width="26" height="20" rx="8" fill="#a3122a" stroke="#650d1c" stroke-width="1.7"/>
      </svg>
      <p class="kh-word" lang="hi">खादी</p>
      <p class="kh-label">${stitch(214, 30, 9, 'sw--red', 3)}Herbal care, handmade in Kashipur</p>
      <div class="kh-cta">${stitch(196, 60, 16, 'sw--red', 5)}
        <button class="kh-btn" type="button" data-act="shop">${stitch(122, 38, 12, 'sw--gold', 4)}<span>Shop Best Sellers</span><i>→</i></button>
        ${charkha}
      </div>
    </section>
    <section class="kh-best">
      <header class="kh-sec">
        <div class="kh-no">${stitch(40, 42, 10, 'sw--gold', 3)}<small>No.</small><b>01</b></div>
        <div class="kh-sec__t"><small>Best sellers · 8 products</small><h2>Best results</h2></div>
        <i class="kh-rule"><b></b></i>
        <span class="kh-all">View all <em>8</em><i>→</i></span>
      </header>
      <div class="kh-panel">${stitch(600, 228, 16, 'sw--gold', 5)}
        <div class="kh-door">
          <div class="kh-door__out"><div class="kh-door__in"><img src="${img('khadi-shampoo')}" alt="" width="319" height="397"></div></div>
          <span class="kh-flag"><em>Best</em>seller</span>
          <i class="kh-sill"></i>
        </div>
        <div class="kh-info">
          <small>Hair · Herbal shampoo</small>
          <h3>Reetha &amp; Honey Herbal Shampoo</h3>
          <p class="kh-price"><b>Rs 185</b><span>210 ml</span></p>
          <ul class="kh-chips"><li>Reetha</li><li>Amla</li><li>Tulsi</li></ul>
          <div class="kh-buy">
            <button class="kh-add" type="button" data-act="add">${stitch(124, 34, 11, 'sw--dark', 4)}${bag}<span>Add to cart</span></button>
            <span class="kh-wish">${heart}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
  <header class="kh-head">
    <button class="kh-logo" type="button" data-act="top" aria-label="Back to the top"><img src="${img('khadi-logo')}" alt="Khadi India" width="814" height="210"></button>
    <nav><span>Hair</span><span>Skin</span><span>Bath &amp; Body</span><span>Our Story</span><span>Best Sellers</span></nav>
    <span class="kh-cart">${bag}<b data-count>0</b></span>
  </header>
  <div class="kh-tray"><button class="kh-traybtn" type="button" data-act="clear">${bag}<span data-total>Rs 0</span><b data-count>0</b></button><span class="kh-trayheart">${heart}</span></div>
  <div class="kh-hem"><i></i><svg class="kh-needle" viewBox="-10 -5 94 10" width="47" height="5"><path d="M-8,0 C-8,-3.4 -3,-3.5 4,-3 L62,-1.2 L82,0 L62,1.2 L4,3 C-3,3.5 -8,3.4 -8,0 Z" fill="#c9cfd3" stroke="#6d777d" stroke-width=".6"/><ellipse cx="0" cy="0" rx="4.4" ry="1.2" fill="#fbf8f2"/></svg></div>
  <img class="kh-fly" src="${img('khadi-shampoo')}" alt="" width="319" height="397">
</div>`,

  setup(c) {
    let count = 0;
    const paint = () => {
      c.$$('[data-count]').forEach((el) => { el.textContent = count; el.classList.remove('is-pop'); void el.offsetWidth; if (count) el.classList.add('is-pop'); });
      c.$('[data-total]').textContent = `Rs ${count * 185}`;
      c.set('has-items', count > 0);
    };
    const api = {
      scroll(on) { c.set('is-open', on); c.stage.style.setProperty('--sy', on ? 344 : 0); },
      add() {
        const from = c.at('.kh-door__in'), to = c.at('.kh-traybtn');
        const fly = c.$('.kh-fly');
        gsap.killTweensOf(fly);
        gsap.fromTo(fly, { x: from.x - 17, y: from.y - 21, scale: 2.4, opacity: 1, rotate: 0 },
          { x: to.x - 17, y: to.y - 21, scale: 0.5, rotate: 14, duration: 0.75, ease: 'power3.inOut', onComplete: () => { gsap.set(fly, { opacity: 0 }); count++; paint(); } });
      },
      clear() { count = 0; paint(); },
    };
    c.stage.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'shop') api.scroll(true);
      if (act === 'top') api.scroll(false);
      if (act === 'add') api.add();
      if (act === 'clear') api.clear();
    });
    return api;
  },

  async loop(c, a) {
    await c.hover('.kh-btn', 1.5, 0.9);
    await c.tap('.kh-btn', () => a.scroll(true), 0.2);
    await c.wait(1.7);
    await c.hover('.kh-chips li:nth-child(2)', 0.5, 0.8);
    await c.tap('.kh-add', a.add, 0.6);
    await c.wait(1.5);
    await c.tap('.kh-add', a.add, 0.1);
    await c.wait(1.7);
    await c.tap('.kh-logo', () => a.scroll(false), 1);
    await c.away(0.7);
    await c.wait(1.4);
    a.clear();
    await c.wait(0.5);
  },
};
