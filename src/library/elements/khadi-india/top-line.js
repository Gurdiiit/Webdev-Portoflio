// A strip of turmeric cloth that keeps moving, and holds still under the pointer so it can be read.
import { css, html } from '../../kit.js';
import store, { x } from './_store.js';
import { header, headerCss } from './_header.js';

const SAY = ['Handmade in Kashipur, Uttarakhand', 'Herbal care', 'Taxes included'];
const run = SAY.map((s) => `<span>${s}</span>${x}`).join('');
export default {
  store,
  css: headerCss + css`.hdr { top: 38px; } .marq { z-index: 11; } .kmarq { animation-duration: 26s; } .marq:is(.is-down, .is-over) .kmarq { animation-play-state: paused; } @container stage (max-width: 749px) { .hdr { --hh: 96px; } }`,
  html: html`<div class="marq fab-haldi st-h" data-over><div class="kmarq">${run.repeat(4)}</div></div>${header()}`,
  start(c) { c.press('[data-cart]', () => c.note('Opens the cart')); c.press('[data-menu], [data-nav]', () => c.note('Opens the menu')); },
};
