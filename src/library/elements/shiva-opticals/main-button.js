// Champagne gold on dark glass. A thin light runs along its upper edge, and the arrow leads.
import { css, html } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store, middle: true,
  css: css`
.gold { height: 52px; padding: 0 26px; font-size: 15px; }
@container stage (max-height: 160px) { .gold { margin-top: 14px; } }`,
  html: html`<button class="gold" data-note="Opens the sunglasses">Explore sunglasses${ic.arrow()}</button>`,
  start(c) { c.demo(async (d) => { await d.over('.gold', 700); }); },
};
