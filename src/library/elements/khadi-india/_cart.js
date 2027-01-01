// The basket: a line for each product, the code, the sum and the red button.
import { css, html, pic, rupees } from '../../kit.js';
import { ic, sw } from './_store.js';
import { PACKS } from './_home.js';

export const find = (id) => PACKS.find((p) => p.id === id);
export const line = (id, n) => { const p = find(id); return html`<div class="line"><i class="ph" style="background-image:url(${pic(p.pic)})"></i><div class="line-t"><strong>${p.name}</strong><span class="mono">${p.size} · ${p.for === 'Hair' ? 'Shampoo' : 'Cream'}</span><div class="qty qty-s"><button aria-label="One less" data-by="-1">−</button><output data-n>${n}</output><button aria-label="One more" data-by="1">+</button></div></div><div class="line-r"><strong data-cost>${rupees(p.price * n)}</strong><button class="rm" data-out>Remove</button></div></div>`; };
export const cart = (extra = '') => html`<div class="scrim"></div><aside class="cart"><div class="cart-p" role="dialog" aria-label="Your basket"><header class="cart-h"><h2>Your basket</h2><span class="lab"><span data-count>0</span> <span data-items>items</span></span><button class="shut" aria-label="Close the basket" data-shut>${ic('close', 22)}</button></header>
<div class="cart-b">${extra}<div class="lines"></div><p class="none">Nothing in here yet.<button class="btn btn-ivory btn-sm" data-shut>${sw}Back to the shampoos</button></p></div>
<footer class="cart-f"><div class="sum"><span>Subtotal (MRP)</span><span data-total>₹0</span><span class="tot">To pay</span><strong class="tot" data-total>₹0</strong></div><button class="btn btn-red" data-note="Opens the checkout">${sw}<b>Checkout · <span data-total>₹0</span></b>${ic('arrow', 18)}</button><p class="lab">Taxes included</p></footer></div></aside>`;
export const cartCss = css`
.scrim { opacity: 0; } .cart { pointer-events: none; } .cart-p { animation: none; will-change: transform; } .cart-h .lab { margin-left: auto; color: #fbf3df; } .shut { display: grid; place-items: center; width: 40px; height: 40px; margin: -8px -6px -8px 4px; color: #fbf3df; }
.cart-b { position: relative; overflow: hidden; gap: 0; } .lines { display: block; } .fold-in > .line { margin-bottom: 12px; } .fold-in { margin: 0 -2px; padding: 1px 2px 0; } .line-r strong, .sum { font-variant-numeric: tabular-nums; } .line-t .qty { align-self: flex-start; margin-top: 6px; } .line-t strong { font-weight: 500; }
.none { position: absolute; left: 0; right: 0; top: 34%; display: grid; justify-items: center; gap: 16px; color: #4f483f; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .3s; } .is-none .none { opacity: 1; visibility: visible; pointer-events: auto; transition-delay: .15s; }
.cart-f .btn { width: 100%; height: 52px; } .cart-f p { text-align: center; font-size: 10px; } .is-none .cart-f { opacity: .45; pointer-events: none; } .btn b { font-weight: 700; font-variant-numeric: tabular-nums; }
@container stage (max-width: 749px) { .cart-b { padding: 14px 14px 6px; } .line { grid-template-columns: 60px minmax(0, 1fr) auto; gap: 10px; } .line .ph { width: 60px; } .line-t strong { font-size: 14.5px; } }
`;
