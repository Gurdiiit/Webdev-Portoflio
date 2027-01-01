// The green cloth tray: the cart with what is in it, and the heart with what is saved.
import { again, css, html, roll, rupees } from '../../kit.js';
import { ic, sw } from './_store.js';

export const tray = html`<div class="tray" role="group" aria-label="In reach">${sw}<button class="tb tb-cart" aria-label="Cart" data-cart>${sw}${ic('bag', 19)}<span class="cart-txt" data-total>₹0</span> <span class="cnt" data-count>0</span></button><button class="tb" aria-label="Saved" data-saved>${sw}${ic('heart')}<span class="cnt cnt-abs" data-hearts>0</span></button></div>`;
export const trayCss = css`
.tray { position: absolute; z-index: 20; } .cart-txt { min-width: 40px; text-align: left; font-variant-numeric: tabular-nums; } .tb .cnt { box-shadow: none; }
@container stage (max-width: 749px) { .tray { right: 10px; bottom: 18px; } .tray .tb { width: 46px; height: 46px; } .tray .tb-cart { width: 46px; } }
`;
// the tray is tugged by its thread each time something goes in
export const fills = (c) => {
  let n = 0, sum = 0, saved = 0;
  const tray = c.$('.tray'), tug = () => { again(tray, 'tug-a'); };
  return {
    add(cost) { n++; const was = sum; sum += cost; c.$$('[data-count]').forEach((el) => { el.textContent = n; again(el, 'tug-b'); }); roll(c, c.$('[data-total]'), was, sum, rupees); tug(); },
    save(on) { saved += on ? 1 : -1; const el = c.$('[data-hearts]'); el.textContent = saved; again(el, 'tug-b'); tug(); },
  };
};
