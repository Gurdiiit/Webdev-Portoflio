// The bar itself grows down over the page. A plus opens the lists; everything else is a link.
import { css, fold, html } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss } from './_header.js';
import { FAMILIES, hero, homeCss, more } from './_home.js';

const LINES = [['Catalogue', [...FAMILIES, 'All products']], ['Brands', ['DESKAR', 'All brands']], ['Our story'], ['Services'], ['Industries'], ['My account'], ['Contact']];
const line = ([n, list]) => (list ? `<button class="line" aria-expanded="false">${n}<i>+</i></button><div class="fold" inert><div class="chips">${list.map((x) => `<a class="quiet" href="#">${x}<i>↗</i></a>`).join('')}</div></div>` : `<a class="line" href="#">${n}</a>`);
export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 78px; }
.fold { overflow: hidden; } .rows { padding: 2px 14px 12px; }
.line { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 46px; padding: 0 6px; border-top: 1px solid var(--rim); font-size: 15px; font-weight: 600; text-align: left; } .line i { color: var(--red); font-size: 24px; font-weight: 400; line-height: 1; transition: transform .4s var(--e); } .line[aria-expanded='true'] i { transform: rotate(135deg); }
.chips { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 6px 0 14px; } .chips .quiet { justify-content: space-between; height: 40px; padding: 0 12px; font-size: 12.5px; }
.m svg { transition: transform .35s var(--e); } .m[aria-expanded='true'] svg { transform: rotate(90deg); }`,
  html: html`<div class="page">${hero}${more}</div>${header({ panel: `<div class="fold all-of" inert><div class="rows">${LINES.map(line).join('')}</div></div>` })}`,
  start(c) {
    const b = c.$('[data-menu]'), whole = fold(c, c.$('.all-of')), lists = c.$$('.rows .fold').map((f) => fold(c, f)), lines = c.$$('button.line');
    const set = (on) => { if ((b.getAttribute('aria-expanded') === 'true') === on) return; b.setAttribute('aria-expanded', on); b.innerHTML = on ? ic.close(24) : ic.menu(24); whole(on); };
    c.press('[data-menu]', () => set(b.getAttribute('aria-expanded') !== 'true'));
    c.press('.page', () => set(false));
    c.press('button.line', (el) => lines.forEach((l, i) => { const was = l.getAttribute('aria-expanded') === 'true', on = l === el && !was; if (on !== was) { l.setAttribute('aria-expanded', on); lists[i](on); } }));
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') set(false); });
    if (c.calm) set(true);
    c.demo(async (d) => { await d.tap('[data-menu]'); await d.wait(700); await d.tap('button.line'); });
  },
};
