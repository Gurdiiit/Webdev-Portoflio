// The address first. It tells a customer there is a shop they can walk into.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss, strip } from './_header.js';

export default {
  store,
  css: headerCss + css`.strip .wide { transition: color .2s; } @container stage (max-width: 749px) { .strip { justify-content: space-between; padding: 0 16px; } .strip .wide { display: block; } }`,
  html: html`${strip.replace('<span class="wide">Visit the boutique →</span>', '<a class="wide" href="#" data-note="Opens the page about the shop">Visit the boutique →</a>')}${header()}`,
  start(c) { c.press('[data-cart]', () => c.note('Opens the tray')); c.press('[data-menu], [data-nav]', () => c.note('Opens the menu')); c.demo(async (d) => { await d.over('.strip .wide', 900); }); },
};
