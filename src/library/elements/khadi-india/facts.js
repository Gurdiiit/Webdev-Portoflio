// Four plain answers under the price, before anybody has to scroll for them.
import { css, enter, html, rupees } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { P } from './_product.js';

export default {
  store, middle: true,
  css: css`
.w { width: min(430px, 100cqw - 36px); } .cost { display: flex; align-items: baseline; gap: 12px; margin-bottom: 14px; } .cost strong { font-size: 34px; font-weight: 800; line-height: 1; } .cost small { color: #4f483f; font-size: 13px; }
.spec { padding: 6px 20px; border-radius: 20px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; font-size: 15px; } .spec dt { padding: 11px 0; } .spec dd { padding: 10px 0; font-weight: 600; } .spec :is(dt, dd):nth-child(-n + 2) { border-top: 0; } .spec > * { transition: background-color .2s; }
.made { display: flex; align-items: center; gap: 10px; margin-top: 12px; color: #1f4d36; font-size: 14px; font-weight: 600; } .made .ic { color: #a3122a; }`,
  html: html`<div class="w"><p class="cost"><strong>${rupees(P.price)}</strong><small>MRP, inclusive of all taxes</small></p><dl class="spec"><dt>Key herbs</dt><dd>Reetha, Amla, Tulsi, Neem</dd><dt>Size</dt><dd>210 ml</dd><dt>Shelf life</dt><dd>2 years from manufacture</dd></dl><p class="made">${ic('tick', 19)}In stock</p></div>`,
  start(c) { enter(c.$$('.cost, .spec > *, .made'), { step: 45, y: 10 }); },
};
