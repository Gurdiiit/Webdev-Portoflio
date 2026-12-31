// The same dark glass as the header, dropped below it. The long lists fold open in place.
import { css, fold, html } from '../../kit.js';
import store, { ic } from './_store.js';
import { NAV, header, headerCss, strip } from './_header.js';
import { hero, homeCss } from './_home.js';
import { LISTS } from './_nav.js';

const row = (n) => `<button class="line" aria-expanded="false"><span>${n}</span>${ic.down(17)}</button><div class="fold" inert><div class="in3">${LISTS(n).map(([t, l]) => `<div><b class="serif">${t}</b>${l.slice(0, 5).map((x) => `<a href="#">${x.replace(/ →$/, '')}</a>`).join('')}</div>`).join('')}</div></div>`;
export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 132px; }
.menu { position: absolute; z-index: 9; left: 10px; right: 10px; top: 128px; padding: 12px 18px 18px; border-radius: 24px; background: #12292bfc; transform-origin: 30px 0; animation: menu .34s var(--e) both; } .menu.is-out { animation: menu-out .16s ease-in both; }
@keyframes menu { from { opacity: 0; transform: translateY(-14px) scale(.96); } } @keyframes menu-out { to { opacity: 0; transform: translateY(-8px); } }
.line, .menu .two a { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 50px; border-bottom: 1px solid var(--line); font-size: 16px; font-weight: 600; text-align: left; } .line svg { transition: transform .35s var(--e); } .line[aria-expanded='true'] { color: var(--gold); } .line[aria-expanded='true'] svg { transform: rotate(180deg); }
.menu .two { display: grid; grid-template-columns: 1fr 1fr; column-gap: 20px; }
.fold { overflow: hidden; } .in3 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 20px; padding: 16px 0 18px; } .in3 b { display: block; margin-bottom: 4px; font-size: 21px; } .in3 a { display: block; padding: 5.5px 0; color: var(--muted); font-size: 14.5px; } .in3 > :last-child { display: none; }`,
  html: html`<div class="page">${hero}</div>${strip}${header()}<div class="menu glass" hidden>${NAV.map(row).join('')}<div class="two"><a href="#">Contact lenses</a><a href="#">Brands</a><a href="#">Our story</a></div></div>`,
  start(c) {
    const box = c.$('.menu'), b = c.$('[data-menu]'), lines = c.$$('.line'), folds = c.$$('.fold').map((f) => fold(c, f));
    const set = (on) => { b.setAttribute('aria-expanded', on); b.innerHTML = on ? ic.close(22) : ic.menu(22); if (on) { box.hidden = false; box.classList.remove('is-out'); } else if (!box.hidden) { box.classList.add('is-out'); c.after(160, () => { if (box.classList.contains('is-out')) box.hidden = true; }); } };
    c.press('[data-menu]', () => set(box.hidden || box.classList.contains('is-out')));
    c.press('.page', () => set(false));
    c.press('.line', (el) => lines.forEach((l, i) => { const on = l === el && l.getAttribute('aria-expanded') !== 'true', was = l.getAttribute('aria-expanded') === 'true'; if (on !== was) { l.setAttribute('aria-expanded', on); folds[i](on); } }));
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') set(false); });
    if (c.calm) set(true);
    c.demo(async (d) => { await d.tap('[data-menu]'); await d.wait(700); await d.tap('.line'); });
  },
};
