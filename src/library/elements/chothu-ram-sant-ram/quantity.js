// Tools are bought by the box, so the number can be typed as well as stepped.
import { css, html } from '../../kit.js';
import store from './_store.js';

export default {
  store, middle: true,
  css: css`
.row { display: flex; align-items: center; gap: 24px; }
.sku { font-size: 15px; font-weight: 650; }
.price { margin-top: 3px; color: var(--soft); font-size: 13px; }
.n { display: flex; align-items: center; height: 52px; border-radius: 14px; }
.n button { width: 44px; height: 50px; text-align: center; font-size: 20px; color: var(--soft); transition: color .2s, transform .35s var(--e); }
.n button:is(:hover, .is-over) { color: var(--ink); }
.n button:is(:active, .is-down) { transform: scale(.86); color: var(--red); }
.n input { width: 46px; height: 36px; border: 1px solid var(--rim); border-radius: 9px; background: #0f1416; text-align: center; font-size: 16px; font-weight: 650; outline: none; -moz-appearance: textfield; appearance: textfield; }
.n input::-webkit-inner-spin-button { display: none; }
.n input:focus { border-color: var(--red); }`,
  html: html`<div class="row"><div><p class="sku">SPMG 060204</p><p class="price">₹90.00 indicative</p></div>
<div class="n glass"><button aria-label="One less" data-by="-1">−</button><input type="number" inputmode="numeric" min="1" max="999" value="1" aria-label="Quantity"><button aria-label="One more" data-by="1">+</button></div></div>`,
  start(c) {
    const box = c.$('input');
    c.press('[data-by]', (b) => { box.value = Math.min(999, Math.max(1, (parseInt(box.value, 10) || 1) + +b.dataset.by)); });
    c.on(box, 'blur', () => { box.value = Math.min(999, Math.max(1, parseInt(box.value, 10) || 1)); });
    c.demo(async (d) => { await d.tap('[data-by="1"]'); await d.wait(300); await d.type(box, '24', 200); });
  },
};
