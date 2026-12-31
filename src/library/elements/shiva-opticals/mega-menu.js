// Dark glass under the island: by shape, by wearer, by brand. The rows come in one after
// another, 18 thousandths of a second apart.
import { css, html } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss, strip } from './_header.js';
import { hero, homeCss } from './_home.js';

const list = (title, rows) => `<div><h4 class="serif">${title}</h4>${rows.map((r) => `<a href="#"${/→$/.test(r) ? ' class="all-of"' : ''}>${r.replace(/ →$/, '')}${/→$/.test(r) ? ic.arrow(16) : ''}</a>`).join('')}</div>`;
export const LISTS = (what) => [
  ['By shape', [`All ${what} →`, 'Rectangle', 'Square', 'Cat Eye', 'Round', 'Wayfarer', 'Oval', 'Navigator', 'Aviator', 'More shapes →']],
  ['By wearer', ['Men', 'Women', 'Unisex', 'Explore all wearer options →']],
  ['Featured brands', ['Gucci', 'Burberry', 'Maybach', 'Prada', 'Cartier', 'Tom Ford', 'Versace', 'All brands →']],
];
export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 184px; }
.sheet { position: absolute; z-index: 9; left: 16px; right: 16px; top: 158px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; padding: 26px 30px 28px; border-radius: 24px; background: #12292bfc; animation: sheet .28s var(--e) both; }
.sheet.is-out { animation: sheet-out .16s ease-in both; }
@keyframes sheet { from { opacity: .4; transform: translateY(-10px); } } @keyframes sheet-out { to { opacity: 0; transform: translateY(-8px); } }
.sheet h4 { margin-bottom: 10px; font-size: 25px; }
.sheet a { display: flex; align-items: center; gap: 10px; width: max-content; padding: 6.5px 0; font-size: 14.5px; font-weight: 500; transition: color .2s, transform .35s var(--e); animation: row .3s calc(var(--i) * 18ms) var(--e) both; } .sheet a:is(:hover, .is-over) { color: var(--gold); transform: translateX(5px); } .sheet .all-of { font-weight: 600; }
@keyframes row { from { opacity: 0; transform: translateY(8px); } }
.island nav { gap: 0; }
@container stage (max-width: 1100px) { .island nav > * { padding: 0 11px; } .island .brand { width: 190px; } }`,
  html: html`<div class="page">${hero}</div>${strip}${header()}`,
  start(c) {
    const tabs = c.$$('[data-nav]');
    let on = -1, sheet = null, wait = null;
    const shut = () => { if (on < 0) return; on = -1; tabs.forEach((t) => t.setAttribute('aria-expanded', false)); const s = sheet; s.classList.add('is-out'); c.after(170, () => s.remove()); };
    const open = (i) => {
      wait?.(); wait = null;
      if (i === on) return;
      const had = on >= 0;
      on = i;
      tabs.forEach((t, k) => t.setAttribute('aria-expanded', k === i));
      const s = document.createElement('div');
      s.className = 'sheet glass'; s.innerHTML = LISTS(['Eyeglasses', 'Sunglasses'][i]).map((l) => list(...l)).join('');
      if (had) s.style.animation = 'none';
      s.querySelectorAll('div').forEach((d) => [...d.children].forEach((x, k) => x.style.setProperty('--i', k)));
      sheet?.remove(); sheet = s; c.$('.all').append(s);
      c.on(s, 'pointerenter', () => { wait?.(); wait = null; });
      c.on(s, 'pointerleave', (e) => { if (e.pointerType === 'mouse') wait = c.after(320, shut); });
    };
    c.on(tabs, 'pointerenter', (e, t) => { if (e.pointerType === 'mouse') open(tabs.indexOf(t)); });
    c.on(c.$('.island'), 'pointerleave', (e) => { if (e.pointerType === 'mouse') wait = c.after(320, shut); });
    c.press('[data-nav]', (t, e) => { const i = tabs.indexOf(t); if (on !== i) open(i); else if (!e.detail) shut(); });
    c.press('.page', shut);
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
    if (c.calm) open(0);
    c.demo(async (d) => { open(0); await d.wait(900); await d.over(sheet.querySelector('a:nth-of-type(4)'), 900); });
  },
};
