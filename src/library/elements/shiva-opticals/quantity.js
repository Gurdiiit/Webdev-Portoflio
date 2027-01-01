// Quantity on the product page, with the frame's price under the model name.
import { css, html, roll } from '../../kit.js';
import store from './_store.js';

const write = (x) => x.toLocaleString('en-IN');
export default {
  store, middle: true,
  css: css`
.row { display: flex; align-items: center; gap: 26px; }
.name { display: block; font-size: 25px; }
.price { margin-top: 5px; font-size: 16px; font-weight: 500; font-variant-numeric: tabular-nums; min-width: 128px; }
.price small { display: block; font-size: 12px; font-weight: 400; color: var(--muted); }
.n { display: flex; align-items: center; height: 54px; border: 1px solid var(--ctl); border-radius: 14px; background: var(--surface); }
.n button { width: 46px; height: 52px; text-align: center; font-size: 20px; border-radius: 13px; transition: background-color .2s, transform .35s var(--e); }
.n button:is(:hover, .is-over) { background: color-mix(in srgb, var(--ink) 8%, transparent); }
.n button:is(:active, .is-down) { transform: scale(.88); }
.n output { width: 26px; text-align: center; font-size: 16px; font-weight: 500; }`,
  html: html`<div class="row">
<div><b class="serif name">Prada 02V</b><p class="price">₹<span data-sum>20,330</span><small>Frame only</small></p></div>
<div class="n"><button aria-label="One less" data-by="-1">−</button><output>1</output><button aria-label="One more" data-by="1">+</button></div>
</div>`,
  start(c) {
    let n = 1;
    c.press('[data-by]', (b) => {
      const to = Math.min(6, Math.max(1, n + +b.dataset.by));
      if (to === n) return;
      roll(c, c.$('[data-sum]'), n * 20330, to * 20330, write);
      c.$('output').textContent = n = to;
    });
    c.demo(async (d) => { await d.tap('[data-by="1"]'); await d.wait(700); await d.tap('[data-by="-1"]'); });
  },
};
