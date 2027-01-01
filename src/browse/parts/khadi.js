// Khadi India: the buy bar, the cart with its discount box, and adding from the shelf.
import shampoo from '../../sites/img/khadi-shampoo.webp';
import logo from '../../sites/img/khadi-logo.webp';
import amla from './img/khadi-amla.webp';
import kesar from './img/khadi-kesar.webp';

const bag = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l1 13H4L5 8Zm4 0V6.5a3 3 0 0 1 6 0V8"/></svg>';
const head = `<header class="kh-head kh-ivory"><img src="${logo}" alt=""><span class="kh-pill kh-haldi" data-cart>${bag}<b data-n>0</b></span></header>`;
const product = `<div class="kh-page" data-page>
  <div class="kh-shot"><img src="${shampoo}" alt=""><b>Best seller</b></div>
  <div class="kh-buy"><small>Shampoo · 210 ml</small><h4>Reetha &amp; Honey Herbal Shampoo</h4><strong>₹185</strong><span class="kh-btn kh-neem" data-main>Add to cart</span></div>
  <dl><div><dt>Key herbs</dt><dd>Reetha, Amla, Tulsi, Neem</dd></div><div><dt>Size</dt><dd>210 ml</dd></div><div><dt>Shelf life</dt><dd>2 years from manufacture</dd></div><div><dt>Made by</dt><dd>Surbhi Gramodyog Vikas Sansthan</dd></div></dl>
  <h5><i class="kh-neem">01</i>Key herbs</h5>
  <div class="kh-herbs"><p><b>Reetha</b>A natural cleanser that lifts dirt, oil and build-up.</p><p><b>Amla</b>Next on the list, and in the bottle.</p></div>
  <h5><i class="kh-neem">02</i>Details</h5><p class="kh-text"></p><p class="kh-text is-short"></p><p class="kh-text"></p>
</div>`.replace('<p><b>Amla</b>Next on the list, and in the bottle.</p>', '<p><b>Amla</b><i></i><i></i></p>');

export const bar = {
  html: `${product}${head}<div class="kh-bar kh-ivory" data-bar><img src="${shampoo}" alt=""><p>Reetha &amp; Honey Herbal…<b>₹185</b></p><span class="kh-btn kh-neem" data-add>Add · ₹185</span></div>`,
  ready(c) { c.p('[data-bar]', { y: 70 }); },
  async run(c) {
    const page = c.p('[data-page]'), bar = c.p('[data-bar]');
    await c.wait(0.4);
    page.to({ y: -96 }, { response: 1.1, damp: 1 }); await c.wait(0.46);
    bar.to({ y: 0 }, 'stretch').hit(-0.5); await c.wait(0.55);
    page.to({ y: -176 }, { response: 1.1, damp: 1 }); await c.wait(0.8);
    await c.tap('[data-add]', () => { bar.hit(0.5); c.say('[data-n]', '1'); c.p('[data-cart]').hit(1.1); });
    await c.wait(0.5); c.away();
    page.to({ y: -262 }, { response: 1.3, damp: 1 }); await c.wait(1.5);
  },
};

export const cart = {
  html: `${product}${head}<i class="kh-dim" data-dim></i><aside class="kh-cart" data-drawer>
    <header class="kh-neem"><b>Your basket</b><small data-items>1 item</small><i>×</i></header>
    <div class="kh-line"><img src="${shampoo}" alt=""><p>Reetha &amp; Honey Herbal Shampoo<small>210 ml · Shampoo</small><span class="kh-step"><i>−</i><b data-q>1</b><i data-more>+</i></span></p><strong data-sum>₹185</strong></div>
    <div class="kh-code"><span data-field><em data-code></em><u data-hint>Discount code</u></span><b class="kh-apply" data-apply>Apply</b></div>
    <footer><p>To pay<span data-off class="kh-off">TEST10 −₹37</span><strong data-pay>₹185</strong></p><span class="kh-btn kh-red" data-go>Checkout · <em data-pay2>₹185</em></span></footer></aside>`,
  ready(c) { c.p('[data-drawer]', { x: 250 }); c.p('[data-dim]', { o: 0 }); c.p('[data-off]', { o: 0, sx: 0.5, sy: 0.5 }); c.p('[data-page]', { y: 0 }); },
  async run(c) {
    const pay = (t) => { c.say('[data-pay]', t); c.$('[data-pay2]').textContent = t; };
    await c.tap('[data-cart]', () => { c.p('[data-dim]').to({ o: 1 }); c.p('[data-drawer]').to({ x: 0 }, 'stretch'); }, { t: 0.4 });
    await c.wait(0.6);
    await c.tap('[data-more]', () => { c.say('[data-q]', '2'); c.say('[data-sum]', '₹370'); c.$('[data-items]').textContent = '2 items'; pay('₹370'); }, { t: 0.45 });
    await c.wait(0.35);
    await c.tap('[data-field]', () => { c.$('[data-hint]').style.opacity = 0; c.$('[data-field]').classList.add('is-on'); }, { t: 0.4 });
    await c.type('[data-code]', 'TEST10', 0.07);
    await c.tap('[data-apply]', () => { c.p('[data-off]').to({ o: 1, sx: 1, sy: 1 }, 'pop'); }, { t: 0.35 });
    await c.wait(0.18); pay('₹333'); c.p('[data-go]').hit(0.8);
    c.away(); await c.wait(1.5);
  },
};

const goods = [[shampoo, 'Reetha &amp; Honey', 185], [amla, 'Heena, Amla', 185], [kesar, 'Kesar, Aloe Vera', 195]];
export const quick = {
  html: `<div class="kh-shelf kh-neem">${goods.map(([src, name, price], i) => `<article><div class="kh-arch kh-haldi"><span><img src="${src}" alt="" data-pic="${i}"></span></div><h6>${name}</h6><p>₹${price}<small>210 ml</small></p><b class="kh-haldi" data-add="${i}">Add to cart</b></article>`).join('')}</div>
    <div class="kh-tray kh-neem" data-tray><span class="kh-haldi">${bag}<em data-sum>₹0</em><b data-n>0</b></span><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z"/></svg></div>
    <img class="kh-fly" data-fly alt="">`,
  ready(c) { c.p('[data-fly]', { o: 0 }); },
  async run(c) {
    let sum = 0, n = 0;
    const add = async (i) => {
      await c.tap(`[data-add="${i}"]`, null, { t: 0.45 });
      const a = c.at(`[data-pic="${i}"]`), b = c.at('[data-tray]', 0.36), f = c.p('[data-fly]');
      c.$('[data-fly]').src = goods[i][0];
      f.set({ x: a.x, y: a.y, s: 1, o: 1, r: 0 }).to({ x: b.x, sx: 0.32, sy: 0.32, r: i ? -14 : 16 }, { response: 0.5, damp: 1 }).to({ y: b.y }, { response: 0.42, damp: 0.72 });
      f.kick({ y: -420 }); await c.wait(0.4);
      f.to({ o: 0 }, 'press'); sum += goods[i][2]; n++;
      c.say('[data-sum]', `₹${sum}`); c.say('[data-n]', n); c.p('[data-tray]').hit(0.7);
      await c.wait(0.45);
    };
    await add(0); await add(2);
    c.away(); await c.wait(1.1);
  },
};
