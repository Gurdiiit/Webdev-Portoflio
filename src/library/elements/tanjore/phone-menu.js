// The clay card again, two columns wide, hung under a header that keeps its own button.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { hero, homeCss } from './_home.js';
import { card, cardCss, hang } from './_menu.js';

export default {
  store,
  css: headerCss + homeCss + cardCss + css`.page { padding-top: 98px; }`,
  html: html`<div class="page">${hero}</div>${header({ after: card })}`,
  start(c) { const menu = hang(c); if (c.calm) menu.open(); c.demo(async (d) => { await d.tap('[data-menu]'); await d.wait(900); await d.over(c.$('.card a'), 700); }); },
};
