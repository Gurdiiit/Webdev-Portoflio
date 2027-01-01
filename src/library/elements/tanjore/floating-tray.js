// A worn piece of stone that stays by the thumb while the food goes past.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { food, hero, homeCss } from './_home.js';
import { dock, dockCss } from './_dock.js';

export default {
  store,
  css: headerCss + homeCss + dockCss + css`
.page { padding-top: 116px; } .dock.is-in { animation: rise .7s var(--e) backwards; } @keyframes rise { from { transform: translateY(90px); } }
@container stage (max-width: 749px) { .page { padding-top: 92px; } }`,
  html: html`<div class="page">${hero}${food}</div>${header()}${dock}`,
  start(c) {
    const slab = c.$('.slab');
    const page = c.pass('.page', (y) => slab.style.setProperty('--p', Math.min(1, y / 90).toFixed(3)), 560);
    c.$('.dock').classList.add('is-in');
    c.press('[data-top]', () => page.to(0));
    c.press('[data-wa]', () => c.note('Opens WhatsApp')); c.press('[data-chat]', () => c.note('Opens the chat')); c.press('[data-menu]', () => c.note('Opens the menu')); c.press('[data-shop]', () => page.to(560));
    c.demo(async (d) => { for (const s of ['[data-wa]', '[data-chat]', '[data-top]']) await d.over(s, 620); });
  },
};
