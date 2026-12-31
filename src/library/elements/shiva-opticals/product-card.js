// Lens, bridge and temple are on the card, because that is what decides a fit.
import { again, css, html } from '../../kit.js';
import store, { ic } from './_store.js';
import { adds, card, cardCss, compares } from './_card.js';
import { FRAMES } from './_home.js';

export default {
  store,
  css: cardCss + css`
.wrap { position: absolute; inset: 0; display: grid; place-items: center; padding-top: 52px; } .card { width: min(276px, 88cqw); height: 436px; }
.head { position: absolute; right: 14px; top: 13px; display: flex; padding: 2px; border-radius: 18px; } .head span { position: relative; display: grid; place-items: center; width: 44px; height: 42px; } .badge { right: 3px; top: 2px; }`,
  html: html`<div class="wrap">${card(FRAMES[1])}</div><div class="head glass"><span>${ic.compare()}<b class="badge" data-n>0</b></span><span>${ic.bag()}<b class="badge" data-count>0</b></span></div>`,
  start(c) {
    let n = 0;
    adds(c, () => { const b = c.$('[data-count]'); b.textContent = ++n; again(b, 'pops'); });
    compares(c, (on) => { const b = c.$('[data-n]'); b.textContent = +on; again(b, 'pops'); });
    c.demo(async (d) => { await d.tap('[data-add]'); await d.wait(700); await d.tap('[data-compare]'); });
  },
};
