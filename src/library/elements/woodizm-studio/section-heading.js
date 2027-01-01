// A small line in capitals, then a big one where a single word changes its handwriting.
import { css, enter, html } from '../../kit.js';
import store, { star } from './_store.js';

export default {
  store,
  css: css`
.w { position: absolute; left: 22px; right: 18px; top: 50%; translate: 0 -50%; } .top { display: flex; align-items: center; justify-content: space-between; padding-bottom: 11px; border-bottom: 1px solid var(--ink); } .top p { display: flex; align-items: center; gap: 10px; } .top .star { transition: transform .9s var(--e); } .top a { font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; } h4 { margin-top: 15px; font-size: 44px; cursor: pointer; } h4 > span { display: block; } h4 em { letter-spacing: -.04em; }`,
  html: html`<section class="w"><div class="top"><p class="caps">${star(16)}The collection</p><a href="#" data-note="Opens the whole collection">See it all</a></div><h4 class="serif"><span>Find your kind</span><span>of <em>character.</em></span></h4></section>`,
  start(c) {
    const s = c.$('.star');
    let turn = 0;
    const run = () => { enter([...c.$$('.top > *'), ...c.$$('h4 > span')], { step: 90, y: 20, ms: 760 }); s.style.transform = `rotate(${turn += 180}deg)`; };
    c.press('h4', run);
    if (!c.calm) c.after(250, run);
    c.demo(async (d) => { await d.wait(1700); await d.tap('h4'); });
  },
};
