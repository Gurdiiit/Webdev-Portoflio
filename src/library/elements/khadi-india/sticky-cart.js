// While the button on the page is in view the bar stays away. The moment it goes under the
// header the bar slides up, and the count on both is the same count.
import { again, counter, css, html, pic, rupees, says } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { header, headerCss } from './_header.js';
import { P, details, herbs, productCss, qty, top } from './_product.js';

export default {
  store,
  css: headerCss + productCss + css`
.page { padding: 66px 0 190px; } .stick { grid-template-columns: 52px minmax(0, 1fr) auto auto; z-index: 12; } .stick-p strong { font-variant-numeric: tabular-nums; } .stick .btn { min-width: 212px; } .stick b.s { display: none; }
@container stage (max-width: 749px) { .stick { grid-template-columns: 44px minmax(0, 1fr) auto; } .stick .btn { min-width: 128px; padding: 0 14px; } .stick b.l { display: none; } .stick b.s { display: inline; } }`,
  html: html`<div class="page">${top}${herbs}${details}</div>${header()}
<div class="stick" inert><i class="ph" style="background-image:url(${pic(P.pic)})"></i><div class="stick-n"><strong>${P.name}</strong><span class="stick-p"><strong data-sum>${rupees(P.price)}</strong></span></div>${qty()}<button class="btn btn-green" data-buy>${sw}${ic('bag', 19)}<b class="l">Add to cart · <span data-sum>${rupees(P.price)}</span></b><b class="s">Add · <span data-sum>${rupees(P.price)}</span></b></button></div>`,
  start(c) {
    const bar = c.$('.stick'), page = c.$('.page'), row = c.$('.buy'), count = c.$('[data-count]');
    let edge = 0, held = 0;
    c.$('.all').classList.add('compact');
    const n = counter(c, { price: P.price, pop: 'tug-a' });
    const look = (y) => { const on = y > edge; if (on === bar.classList.contains('on')) return; bar.classList.toggle('on', on); bar.toggleAttribute('inert', !on); };
    c.size(() => { edge = row.getBoundingClientRect().bottom - page.getBoundingClientRect().top - 66; page.style.minHeight = `${edge / 0.42 + c.host.offsetHeight}px`; });
    const way = c.pass('.page', look, () => edge / 0.42);
    c.press('[data-buy]', (b) => {
      count.textContent = held += n.n; again(count, 'tug-a');
      says(c, b, 'Added', { at: b.closest('.stick') && c.narrow ? '.s' : 'b' });
    });
    c.press('[data-heart]', (b) => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
    c.press('[data-menu], .nl[data-nav]', () => c.note('Opens the menu')); c.press('[data-cart]', () => c.note('Opens the cart'));
    c.demo(async (d) => { if (way.y < edge) { way.to(edge * 1.12); await d.wait(1100); } });
  },
};
