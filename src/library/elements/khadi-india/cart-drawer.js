// Add a bottle and the basket slides in with it on top. The page behind stays where it was.
import { again, basket, css, drawer, html, roll, rupees } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { PACKS } from './_home.js';
import { adds, card, cardCss, hearts } from './_card.js';
import { cart, cartCss, find, line } from './_cart.js';

export default {
  store,
  css: headerCss + cardCss + cartCss + css`
.hdr { box-shadow: 0 1px 0 #10231a1c; } .shelf { position: absolute; left: 0; right: 0; top: 96px; display: flex; gap: 18px; padding: 0 78px; } .shelf .pc { width: 262px; }
@container stage (min-width: 750px) and (max-width: 940px) { .shelf { gap: 12px; padding: 0 20px; } .shelf .pc { width: calc((100% - 24px) / 3); min-width: 0; } .shelf .pc .btn-haldi { min-width: 0; padding: 0 12px; } .pc-price > span { display: none; } }
@container stage (max-width: 749px) { .shelf { top: 82px; gap: 10px; padding: 0 14px; } .shelf .pc { width: calc(50% - 5px); } }`,
  html: html`${header()}<div class="shelf">${PACKS.map(card).join('')}</div>${cart()}`,
  start(c) {
    const box = drawer(c, '.cart-p', '.scrim'), counts = c.$$('[data-count]'), totals = c.$$('[data-total]'), panel = c.$('.cart-p');
    c.$('.all').classList.add('compact');
    const inside = basket(c, '.lines', {
      draw: line, price: (id) => find(id).price, pop: 'tug-a',
      onChange(n, total, was) {
        counts.forEach((el) => { if (el.textContent !== `${n}`) { el.textContent = n; again(el, 'tug-a'); } });
        totals.forEach((el) => roll(c, el, was, total, rupees));
        c.$('[data-items]').textContent = n === 1 ? 'item' : 'items';
        panel.classList.toggle('is-none', !n);
      },
    });
    inside.add('heena', 1, true);
    adds(c, (i) => { box.open(); c.after(180, () => inside.add(PACKS[i].id)); });
    hearts(c);
    c.press('[data-cart]', box.open);
    c.press('[data-menu], .nl[data-nav]', () => c.note('Opens the menu'));
    if (c.calm) box.open();
    c.demo(async (d) => { await d.tap('[data-add="0"]'); await d.wait(1100); await d.tap('[data-line="reetha"] [data-by="1"]'); });
  },
};
