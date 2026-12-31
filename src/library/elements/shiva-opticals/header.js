// The glass island over the moving page: tall over the opening, slim over the products.
import { css } from '../../kit.js';
import store from './_store.js';
import { header, headerCss, strip } from './_header.js';
import { hero, homeCss, mood } from './_home.js';

export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 184px; }
.is-compact .island, .is-compact .strip { transform: translateY(-36px); } .strip { transition: transform .38s var(--e); z-index: 2; }
.island { transition: height .38s var(--e), border-radius .38s var(--e), transform .38s var(--e); }
@container stage (max-width: 749px) { .page { padding-top: 142px; } }`,
  html: `<div class="page">${hero}${mood}</div>${strip}${header()}`,
  start(c) {
    const all = c.$('.all');
    // it goes slim at 64 pixels and comes back at 24, so it never flickers in between
    const page = c.pass('.page', (y) => { if (y >= 64) all.classList.add('is-compact'); else if (y <= 24) all.classList.remove('is-compact'); });
    c.press('.logo', () => page.to(0));
    c.press('[data-shop], .find', () => page.to(560));
    c.press('[data-nav], [data-menu]', () => c.note('Opens the menu'));
    c.press('[data-cart]', () => c.note('Opens the tray'));
  },
};
