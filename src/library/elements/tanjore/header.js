// The slab gives up its height in step with the page, pixel by pixel, not all at once.
import { css } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { food, hero, homeCss } from './_home.js';

export default {
  store,
  css: headerCss + homeCss + css`.page { padding-top: 116px; } @container stage (max-width: 749px) { .page { padding-top: 96px; } }`,
  html: `<div class="page">${hero}${food}</div>${header()}`,
  start(c) {
    const slab = c.$('.slab');
    const page = c.pass('.page', (y) => slab.style.setProperty('--p', Math.min(1, y / 110).toFixed(3)));
    c.press('.mark', () => page.to(0));
    c.press('[data-shop]', () => page.to(560));
    c.press('[data-menu]', () => c.note('Opens the menu'));
  },
};
