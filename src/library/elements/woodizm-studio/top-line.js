// One quiet line in small capitals, on the same paper as the header.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';

export default {
  store,
  css: headerCss + css`.line { overflow: hidden; } .line span { display: inline-block; animation: word .7s calc(var(--i) * 110ms + .2s) var(--e) backwards; } @keyframes word { from { transform: translateY(110%); } }`,
  html: html`<div class="top">${header.replace('Wood · Resin · A little imagination', ['Wood', '·', 'Resin', '·', 'A little imagination'].map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' '))}</div>`,
  start(c) { c.press('[data-cart]', () => c.note('Opens the bag')); c.press('[data-menu]', () => c.note('Opens the menu')); },
};
