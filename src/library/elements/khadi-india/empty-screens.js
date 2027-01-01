// What a customer sees when there is nothing to show: what happened, and the way back into the
// shop. Each has a herb of its own, drawn and sewn to the sheet. The words are the theme's.
import { css, enter, html } from '../../kit.js';
import { drawn, drawnCss } from './_herbs.js';
import store, { sw } from './_store.js';

const NONE = [
  ['Lost page', 'neem', '404', 'This page could not be found', 'The page may have moved. Start again from the shop.', 'Continue shopping'],
  ['Basket', 'reetha', 'Cart', 'Your basket is empty', 'Start with a best seller, or shop by concern.', 'Shop Best Sellers'],
  ['Saved', 'rose', 'Saved for later', 'Nothing saved yet', 'Tap the heart on any product to keep it here.', 'Continue shopping'],
  ['Search', 'amla', 'Search', 'Nothing found for “gulab”', 'Try a herb or a product name.', 'Continue shopping'],
];
export default {
  store,
  css: drawnCss + css`
.ept { position: absolute; inset: 14px; display: grid; grid-template-rows: auto 1fr; gap: 12px; } .ept .chs { display: flex; justify-content: center; gap: 6px; } .ept .chip { padding: 0 15px; height: 44px; }
.sht { position: relative; display: grid; place-content: center; justify-items: center; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 24px 26px; border-radius: 26px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; text-align: center; } .drw { height: 168px; transform-origin: 50% 100%; transition: transform .6s cubic-bezier(.3, 1.6, .5, 1), opacity .16s; } .drw .bot { height: 100%; } .sht:hover .drw, .sht.is-over .drw { transform: rotate(-3deg); } .drw.gone { opacity: 0; transform: translateY(8px) scale(.94); transition-duration: .16s; } .drw .ink { stroke-width: 1.3; }
.sht .lab { min-height: 14px; margin-top: 4px; color: #a3122a; } .sht h4 { font-size: 31px; line-height: 1.14; text-wrap: balance; } .sht p { max-width: 34ch; margin: 0 0 10px; font-size: 16px; line-height: 1.5; color: #2b2a25; }
@container stage (min-width: 750px) { .sht h4 { font-size: 40px; } .drw { height: 190px; } }
@container stage (max-width: 399px) { .ept .chip { padding: 0 12px; font-size: 13.5px; } .sht { padding: 16px 18px; } .drw { height: 146px; } .sht h4 { font-size: 29px; } .sht p { text-wrap: balance; } }
@container stage (max-width: 345px) { .ept .chs { gap: 5px; } .ept .chip { padding: 0 9px; font-size: 13px; } }`,
  html: html`<div class="ept"><div class="chs" role="group" aria-label="What is not there">${NONE.map(([n], i) => `<button class="chip" aria-pressed="${!i}">${sw}${n}</button>`).join('')}</div>
<div class="sht"><div class="drw" aria-hidden="true"></div><div class="say" role="status" style="display: contents"><span class="lab"></span><h4 class="hf"></h4><p></p></div><button class="btn btn-green" data-note="Opens the shop">${sw}<span></span></button></div></div>`,
  start(c) {
    const chips = c.$$('.chip'), box = c.$('.drw'), words = [c.$('.sht .lab'), c.$('.sht h4'), c.$('.sht p'), c.$('.btn span')];
    let off = null;
    const show = (i, first) => {
      const [, h, ...say] = NONE[i];
      chips.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
      words.forEach((el, k) => { el.textContent = say[k]; });
      const draw = () => { box.innerHTML = drawn(h); box.classList.remove('gone'); if (!c.calm) box.classList.add('go'); };
      box.classList.remove('go'); off?.();
      if (first || c.calm) { draw(); return; }
      box.classList.add('gone'); off = c.after(170, draw);
      enter([...words.slice(0, 3), c.$('.sht .btn')], { step: 55, y: 10, wait: 60 });
    };
    c.press('.chip', (b) => show(chips.indexOf(b)));
    show(0, true);
    c.demo(async (d) => { await d.wait(1700); for (const i of [1, 2, 3, 0]) { await d.tap(chips[i]); await d.wait(1700); } });
  },
};
