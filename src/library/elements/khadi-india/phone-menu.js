// The menu comes in from the right as a length of green cloth, with raw cloth below for
// whatever the pressed line opens.
import { css, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { NAV, header, headerCss } from './_header.js';
import { best, homeCss, parcel } from './_home.js';
import { herbRow, linkCol, ranges } from './_nav.js';

const UNDER = [
  linkCol('Shop hair', ['Hair fall', 'Dandruff', 'Early greying', 'Dry and frizzy', 'All hair care']),
  herbRow('Shop skin', ['kesar', 'aloe', 'haldi', 'neem']),
  herbRow('Shop bath and body', ['neem', 'haldi', 'tulsi', 'aloe']),
  ranges,
];
export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 84px; }
.side { grid-template-columns: minmax(0, 1fr) !important; grid-template-rows: auto minmax(0, 1fr); width: 88% !important; border-radius: 24px 0 0 24px; }
.cats { padding: 16px 12px 14px; } .cats header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; } .cats .logo { width: 158px; height: 42px; } .shut { display: grid; place-items: center; width: 44px; height: 44px; color: #fbf3df; }
.side-cat { height: 47px; } .side-cat svg:not(.sw) { transition: transform .35s cubic-bezier(.2, .9, .3, 1.1); } .side-cat[aria-expanded='true'] svg:not(.sw) { transform: rotate(-90deg) translateX(-2px); }
.under { padding: 20px 22px; } .under > div { animation: under .32s both; } @keyframes under { from { opacity: 0; transform: translateY(8px); } }
.under .lab { margin-bottom: 8px; } .under .mh { display: flex; align-items: center; gap: 14px; height: 46px; padding: 0; } .under .mh .bot { height: 38px; } .under .mh span { display: flex; align-items: baseline; gap: 9px; }
.under .mega-sec { display: flex; flex-wrap: wrap; column-gap: 20px; } .under .mega-rh { width: 100%; }`,
  html: html`<div class="page">${parcel}${best}</div>${header()}<div class="scrim" hidden></div>
<aside class="side" hidden aria-label="Menu"><div class="cats fab-green"><header><i class="logo"></i><button class="shut" aria-label="Close the menu">${ic('close', 22)}</button></header>${NAV.map((n, i) => `<button class="side-cat" data-cat="${i}" aria-expanded="false">${sw}${n}${ic('down', 18)}</button>`).join('')}<a class="side-cat" href="#">${sw}Our Story</a><a class="side-cat" href="#">${sw}Best Sellers</a></div><div class="under fab-raw"></div></aside>`,
  start(c) {
    const side = c.$('.side'), scrim = c.$('.scrim'), b = c.$('[data-menu]');
    const pick = (i) => { c.$$('[data-cat]').forEach((x, k) => x.setAttribute('aria-expanded', k === i)); c.$('.under').innerHTML = `<div>${UNDER[i]}</div>`; };
    const open = () => { side.hidden = scrim.hidden = false; side.classList.remove('out'); b.setAttribute('aria-expanded', true); };
    const shut = () => { if (side.hidden) return; side.classList.add('out'); scrim.hidden = true; b.setAttribute('aria-expanded', false); c.after(230, () => { if (side.classList.contains('out')) side.hidden = true; }); };
    pick(0);
    c.press('[data-menu]', open);
    c.press('.shut, .scrim', shut);
    c.press('[data-cat]', (el) => pick(+el.dataset.cat));
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
    if (c.calm) open();
    c.demo(async (d) => { await d.tap('[data-menu]'); await d.wait(900); await d.tap('[data-cat="1"]'); await d.wait(1100); await d.tap('[data-cat="0"]'); });
  },
};
