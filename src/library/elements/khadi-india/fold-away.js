// The plus turns into a cross and the answer unrolls like cloth. One open at a time.
import { css, fold, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';

const ASK = [
  ['How to use', '<p>Gently massage the shampoo in hair, and repeat if required.</p>'],
  ['Ingredients', '<p>Reetha, madhu, tulsi, jatamansi, neem patra, amla, shikakai, methi, sugandhwala, preservatives, distilled water.</p>'],
  ['Size and shelf life', '<dl class="spec"><dt>Size</dt><dd>210 ml</dd><dt>Shelf life</dt><dd>2 years from manufacture</dd></dl>'],
  ['Where it is made', '<p>In-house at Kashipur, Uttarakhand, in the foothills of the Himalayas.</p>'],
];
export default {
  store,
  css: css`
.w { position: absolute; inset: 0; padding: 26px 30px; } .hd { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; } .no { display: grid; place-items: center; width: 50px; height: 52px; border-radius: 13px; color: #fbf3df; } .no b { font-size: 17px; } .hd h4 { font-size: 27px; line-height: 1.1; }
.acc button { min-height: 56px; font-size: 20px; } .acc:last-child { border-bottom: 1px solid #10231a21; } .acc svg { flex: none; color: #a3122a; } .fold { overflow: hidden; } .fold > div { padding: 0 40px 20px 0; font-size: 15px; line-height: 1.6; color: #2b2a25; } .fold .spec { font-size: 14.5px; }
@container stage (max-width: 749px) { .w { padding: 18px; } .acc button { font-size: 18.5px; } .fold > div { padding: 0 20px 18px 0; } }`,
  html: html`<div class="w"><header class="hd"><span class="no fab-green st st-gold" style="--r:13px;--si:4px">${sw}<b>02</b></span><h4 class="hf">Details</h4></header>${ASK.map(([q, a], i) => `<div class="acc"><button aria-expanded="false" data-ask="${i}">${q}${ic('plus', 21)}</button><div class="fold" inert><div>${a}</div></div></div>`).join('')}</div>`,
  start(c) {
    const asks = c.$$('[data-ask]'), folds = c.$$('.fold').map((f) => fold(c, f));
    const set = (i) => asks.forEach((b, k) => { const was = b.getAttribute('aria-expanded') === 'true', on = k === i && !was; if (on !== was) { b.setAttribute('aria-expanded', on); folds[k](on); } });
    c.press('[data-ask]', (b) => set(+b.dataset.ask));
    if (c.calm) set(0); else c.after(500, () => { if (!asks.some((b) => b.getAttribute('aria-expanded') === 'true')) set(0); });
    c.demo(async (d) => { await d.wait(500); await d.tap(asks[1]); await d.wait(1500); await d.tap(asks[0]); });
  },
};
