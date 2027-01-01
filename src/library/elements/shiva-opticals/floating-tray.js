// Everything a customer keeps reaching for, in one pane of glass at the thumb.
import { again, css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { SHELF } from './_home.js';
import { adds, card, cardCss, compares } from './_card.js';
import { dock, dockCss } from './_dock.js';

export default {
  store,
  css: headerCss + cardCss + dockCss + css`
.all { transition: background-color .5s, color .5s; } .island { top: 14px; } .page { padding: 112px 18px 110px; } .wall { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; } .card { height: 436px; transition: background-color .5s; } .page h4.big { margin: 0 0 16px 8px; font-size: 42px; }
@container stage (min-width: 750px) and (max-width: 900px) { dl div + div { padding-left: 7px; } dt { font-size: 11px; } dd i { display: none; } }
@container stage (max-width: 749px) { .island { top: 8px; } .page { padding: 98px 10px 100px; } .page h4.big { font-size: 32px; } .wall { grid-template-columns: 1fr 1fr; gap: 8px; } .card { height: 410px; } .pic { height: 126px; } .pic img { padding: 34px 6px 0; } .cmp { height: 32px; padding: 0 9px; font-size: 0; gap: 0; } .info { padding: 11px 10px 10px; font-size: 12px; } dl div + div { padding-left: 6px; } dt { font-size: 10.5px; } dd { font-size: 12.5px; } dd i { display: none; } .cost b { font-size: 15px; } .add { font-size: 13px; gap: 5px; } }`,
  html: html`<div class="page"><h4 class="serif big">Find a frame that feels like you.</h4><div class="wall">${SHELF.map(card).join('')}</div></div>${header()}${dock}`,
  start(c) {
    const all = c.$('.all'), bump = (s, by) => c.$$(s).forEach((el) => { el.textContent = Math.max(0, +el.textContent + by); again(el, 'pops'); });
    all.classList.add('is-compact');
    const page = c.pass('.page', (y, t) => all.style.setProperty('--t', t.toFixed(3)), c.narrow ? 520 : 420);
    adds(c, () => bump('[data-count]', 1)); compares(c, (on) => bump('[data-compared]', on ? 1 : -1));
    c.press('[data-turn]', () => all.classList.toggle('is-day')); c.press('[data-top]', () => page.to(0));
    c.press('[data-compare-all]', () => c.note('Opens the compare view')); c.press('[data-cart]', () => c.note('Opens the tray')); c.press('[data-menu], [data-nav]', () => c.note('Opens the menu'));
    c.demo(async (d) => { await d.tap('[data-compare="1"]'); await d.wait(420); await d.tap('[data-add="1"]'); await d.wait(900); await d.tap('[data-turn]'); await d.wait(1500); await d.tap('[data-turn]'); });
  },
};
