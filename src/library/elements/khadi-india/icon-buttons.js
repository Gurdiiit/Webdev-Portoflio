// Search, wishlist and the cart pill from the header. The heart turns to red cloth and a gold
// stitch lands on it; both badges count.
import { again, css, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';

export default {
  store, middle: true,
  css: css`
.set { display: flex; align-items: center; gap: 12px; }
.ib { width: 52px; height: 52px; border-radius: 16px; }
.btn-haldi { height: 52px; padding: 0 16px; }
.cnt-abs { box-shadow: 0 0 0 2px #fbf8f2; }`,
  html: html`<div class="set">
<button class="ib" aria-label="Search" data-note="Opens the search">${sw}${ic('search')}</button>
<button class="ib" aria-label="Save for later" aria-pressed="false" data-heart>${sw}${ic('heart')}<span class="cnt cnt-abs" data-saved>2</span></button>
<button class="btn btn-haldi btn-sm" aria-label="Cart" data-cart>${sw}${ic('bag')}<span class="cnt" data-count>0</span></button>
</div>`,
  start(c) {
    let n = 0;
    const cart = c.$('[data-count]'), saved = c.$('[data-saved]');
    c.press('[data-heart]', (b) => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); saved.textContent = on ? 3 : 2; again(saved, 'tug-a'); });
    c.press('[data-cart]', () => { cart.textContent = ++n; again(cart, 'tug-a'); });
    c.demo(async (d) => { await d.tap('[data-heart]'); await d.wait(500); await d.tap('[data-cart]'); });
  },
};
