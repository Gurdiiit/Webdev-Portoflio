// A spool on a green tab. Thread runs off it as the page goes down, and a press winds it back.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss, pull, wind } from './_header.js';
import { details, herbs, productCss, top } from './_product.js';

export default {
  store,
  css: headerCss + productCss + css`.page { padding: 66px 0 80px; }`,
  html: html`<div class="page">${top}${herbs}${details}</div>${header({ after: pull })}`,
  start(c) {
    c.$('.all').classList.add('compact');
    const page = c.pass('.page', (y, t) => wind(c, t), c.narrow ? 640 : 700);
    c.press('.pull, .logo', () => page.to(0));
    for (const [what, says] of [['[data-by]', 'Changes how many'], ['[data-buy]', 'Adds it to the cart'], ['[data-heart]', 'Saves it for later'], ['.acc button', 'Opens the answer']]) c.press(what, () => c.note(says)); c.press('[data-menu], .nl[data-nav]', () => c.note('Opens the menu')); c.press('[data-cart]', () => c.note('Opens the basket'));
  },
};
