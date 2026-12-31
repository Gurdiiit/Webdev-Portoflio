// Where it is made, on a cloth card with a pin.
import { css, html } from '../../kit.js';
import store, { sw } from './_store.js';
import { charkha } from './_home.js';

export default {
  store, middle: true,
  css: css`
.w { width: min(330px, 100cqw - 32px); padding: 24px 24px 22px; border-radius: 26px; color: #fbf3df; } .w h4 { margin-top: 14px; font-size: 28px; line-height: 1.1; } .w p { margin-top: 8px; font-size: 14.5px; line-height: 1.5; color: #fbf3dfd9; } .charkha { width: 84px; height: 64px; stroke: #f0c156; } .charkha ellipse { stroke: #f0c156; } .wheel { transform-origin: 28px 30px; transform-box: view-box; } .w:is(:hover, .is-over) .wheel, .go .wheel { animation: spin 2.6s linear infinite; } @keyframes spin { to { transform: rotate(360deg); } }`,
  html: html`<button class="w fab-green st st-gold" style="--r:26px;--si:7px;text-align:left" aria-label="Turn the wheel" aria-pressed="false">${sw}${charkha.replace('stroke="#10231a"', 'stroke="#f0c156"')}<h4 class="hf">Made in Kashipur</h4><p>Handmade in Uttarakhand, in the foothills of the Himalayas.</p></button>`,
  start(c) {
    const w = c.$('.w');
    c.press('.w', () => w.setAttribute('aria-pressed', w.classList.toggle('go')));
    c.demo(async (d) => { await d.over(w, 2600); });
  },
};
