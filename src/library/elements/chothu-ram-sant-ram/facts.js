// What a machinist checks before anything else: the material, the size, the pack, the grade.
import { css, enter, html } from '../../kit.js';
import store from './_store.js';
import { TOOL, facts, factsCss } from './_tool.js';

export default {
  store, middle: true,
  css: factsCss + css`
.w { width: min(420px, 100cqw - 32px); } h4 { margin: 0 0 14px; font-size: 23px; font-weight: 600; letter-spacing: -.03em; line-height: 1.12; } .facts { padding: 18px 20px; gap: 16px 20px; border-radius: 16px; } .facts dt { font-size: 12.5px; } .facts dd { font-size: 18px; } .cost { display: flex; align-items: baseline; gap: 10px; margin-top: 14px; } .cost b { font-size: 24px; } .cost small { color: var(--soft); font-size: 12.5px; }`,
  html: html`<div class="w"><h4>${TOOL.name}</h4>${facts}<p class="cost"><b>₹${TOOL.price}.00</b><small>Indicative price. Final rates come from the team.</small></p></div>`,
  start(c) { enter(c.$$('h4, .facts > div, .cost'), { step: 60, y: 10 }); },
};
