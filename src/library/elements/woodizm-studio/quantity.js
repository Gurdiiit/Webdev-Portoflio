// One line of the bag: a coaster set, how many, and what they come to.
import { css, html, pic, roll } from '../../kit.js';
import store from './_store.js';

const write = (x) => x.toLocaleString('en-IN');
export default {
  store, middle: true,
  css: css`
.line { display: grid; grid-template-columns: 92px auto; gap: 18px; align-items: center; }
.line img { width: 92px; height: 92px; object-fit: cover; border-radius: 3px; }
.line b { display: block; font-size: 19px; }
.row { display: flex; align-items: center; gap: 18px; margin-top: 12px; }
.n { display: flex; align-items: center; height: 42px; border: 1px solid #34251f66; }
.n button { width: 40px; height: 40px; text-align: center; font-size: 18px; transition: background-color .2s; }
.n button:is(:hover, .is-over) { background: #34251f12; }
.n button:is(:active, .is-down) { background: var(--blue); }
.n output { width: 24px; text-align: center; font-weight: 600; }
.sum { font-weight: 600; font-size: 15px; font-variant-numeric: tabular-nums; min-width: 60px; }`,
  html: html`<div class="line"><img src="${pic('woodizm-coasters')}" alt="">
<div><b class="serif">Blue Pearl coasters</b><div class="row"><div class="n"><button aria-label="One less" data-by="-1">−</button><output>1</output><button aria-label="One more" data-by="1">+</button></div><span class="sum">₹<span data-sum>3,800</span></span></div></div></div>`,
  start(c) {
    let n = 1;
    c.press('[data-by]', (b) => {
      const to = Math.min(9, Math.max(1, n + +b.dataset.by));
      if (to === n) return;
      roll(c, c.$('[data-sum]'), n * 3800, to * 3800, write);
      c.$('output').textContent = n = to;
    });
    c.demo(async (d) => { for (let i = 0; i < 2; i++) { await d.tap('[data-by="1"]'); await d.wait(420); } });
  },
};
