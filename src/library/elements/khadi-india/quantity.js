// The picker beside the green cloth button. The price on the button rolls to the new total.
import { again, css, html, roll } from '../../kit.js';
import store, { sw } from './_store.js';

export default {
  store, middle: true,
  css: css`
.buy { display: flex; gap: 10px; }
.qty, .buy .btn { height: 54px; }
.qty button { height: 54px; font-size: 20px; }
.qty output { font-size: 16px; }
.btn { width: 186px; padding: 0; gap: 6px; font-variant-numeric: tabular-nums; }`,
  html: html`<div class="buy">
<div class="qty"><button aria-label="One less" data-by="-1">−</button><output>1</output><button aria-label="One more" data-by="1">+</button></div>
<button class="btn btn-green" data-note="Adds them to the cart">${sw}<span>Add to cart · ₹<span data-sum>185</span></span></button>
</div>`,
  start(c) {
    let n = 1;
    const out = c.$('output'), sum = c.$('[data-sum]');
    c.press('[data-by]', (b) => {
      const to = Math.min(12, Math.max(1, n + +b.dataset.by));
      if (to === n) return;
      roll(c, sum, n * 185, to * 185, (x) => x.toLocaleString('en-IN'));
      out.textContent = n = to; again(out, 'tug-a');
    });
    c.demo(async (d) => { for (let i = 0; i < 2; i++) { await d.tap('[data-by="1"]'); await d.wait(360); } });
  },
};
