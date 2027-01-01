// Three facts under the picture, then the price and two buttons. The basket above keeps count.
import { again, css, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { adds, bigCard, card, cardCss, hearts } from './_card.js';
import { PACKS } from './_home.js';

export default {
  store,
  css: cardCss + bigCard + css`
.wrap { position: absolute; inset: 0; display: grid; place-items: center; padding-top: 54px; } .pc { width: min(272px, 88cqw); }
@container stage (max-height: 489px) { .wrap .pc { --cut: clamp(0px, 490px - 100cqh, 90px); height: calc(428px - var(--cut)); } .wrap .pc-img { height: calc(228px - var(--cut)); } }
.head { position: absolute; right: 16px; top: 14px; display: flex; gap: 8px; } .head .ib { width: 44px; height: 44px; } .cnt-abs { box-shadow: 0 0 0 2px #fbf8f2; }`,
  html: html`<div class="wrap">${card(PACKS[0])}</div><div class="head"><span class="ib">${sw}${ic('heart')}<b class="cnt cnt-abs" data-saved>0</b></span><span class="btn btn-haldi btn-sm">${sw}${ic('bag', 18)}<b class="cnt" data-count>0</b></span></div>`,
  start(c) {
    let n = 0;
    const count = c.$('[data-count]'), saved = c.$('[data-saved]');
    adds(c, () => { count.textContent = ++n; again(count, 'tug-a'); });
    hearts(c, (on) => { saved.textContent = +on; again(saved, 'tug-a'); });
    c.demo(async (d) => { await d.tap('[data-add]'); await d.wait(700); await d.tap('[data-heart]'); });
  },
};
