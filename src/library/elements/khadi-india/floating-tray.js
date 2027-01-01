// The tray follows down the page. Add or save something and it is tugged, and counts.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { PACKS, best, homeCss } from './_home.js';
import { adds, card, cardCss, hearts } from './_card.js';
import { fills, tray, trayCss } from './_tray.js';

export default {
  store,
  css: headerCss + homeCss + cardCss + trayCss + css`
.page { padding: 90px 0 60px; } .shelf { display: flex; justify-content: center; gap: 18px; padding: 0 28px; } .shelf .pc { width: 270px; } .best { max-width: 1100px; margin: 0 auto; }
@container stage (max-width: 749px) { .page { padding-top: 80px; } .shelf { flex-wrap: wrap; gap: 10px; padding: 0 12px; } .shelf .pc { width: calc(50% - 5px); } }
@container stage (max-width: 349px) { .shelf .pc .seal { display: none; } }`,
  html: html`<div class="page"><div class="shelf">${PACKS.map(card).join('')}</div>${best}</div>${header()}${tray}`,
  start(c) {
    c.$('.all').classList.add('compact');
    if (c.narrow) c.$('.tray').classList.add('tray-v');
    c.pass('.page', null, c.narrow ? 380 : 420);
    const t = fills(c);
    adds(c, (i) => t.add(PACKS[i].price)); hearts(c, t.save);
    c.press('[data-cart]', () => c.note('Opens the basket')); c.press('[data-saved]', () => c.note('Opens the saved list')); c.press('[data-menu], .nl[data-nav]', () => c.note('Opens the menu'));
    c.demo(async (d) => { await d.tap('[data-add="0"]'); await d.wait(420); await d.tap('[data-heart]'); await d.wait(420); await d.tap('[data-add="1"]'); });
  },
};
