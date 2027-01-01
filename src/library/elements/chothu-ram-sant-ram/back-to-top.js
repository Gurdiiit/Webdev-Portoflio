// At the top of a page there are three buttons. Once it moves, a fourth rolls out from behind them,
// and a red ring runs round it as far as the page has been read. Going up, it rolls back in.
import { css, goTo, html } from '../../kit.js';
import store, { ic } from './_store.js';
import { header, headerCss } from './_header.js';
import { hero, homeCss, more } from './_home.js';
import { dock, dockCss } from './_dock.js';

const top = html`<button class="top-b" aria-label="Back to top" data-top inert><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle class="far" cx="24" cy="24" r="21" pathLength="100"/></svg><i>${ic.up()}</i><span class="tip">Back to top</span></button>`;
export default {
  store,
  css: headerCss + homeCss + dockCss + css`
.page { padding-top: 100px; } .dock { transition: padding .55s var(--e); } .dock.is-long { padding-right: 54px; } .dock > button:not(.top-b) { z-index: 1; }
.dock .top-b { position: absolute; right: 5px; bottom: 5px; opacity: 0; transform: translateX(-20px) rotate(-170deg) scale(.7); visibility: hidden; transition: transform .6s var(--e), opacity .2s, visibility 0s .5s, background-color .25s; } .is-long .top-b { opacity: 1; transform: none; visibility: visible; transition: transform .6s var(--e), opacity .2s, visibility 0s, background-color .25s; } .dock .top-b:is(:active, .is-down) { transform: scale(.88); transition-duration: .08s; } .is-long .top-b .tip { left: auto; right: 0; } .is-long .wa .tip { left: 50%; right: auto; transform: translate(-50%, 6px); } .is-long .wa:is(:hover, .is-over, :focus-visible) > .tip { transform: translate(-50%, 0); }
.top-b svg:not(.i) { position: absolute; inset: 0; width: 46px; height: 46px; rotate: -90deg; fill: none; stroke: #7d9eaf59; stroke-width: 2; } .top-b .far { stroke: #f0604f; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 100; stroke-dashoffset: calc(100 - var(--t, 0)); } .top-b i { transition: transform .4s var(--e); } .top-b:is(:hover, .is-over) i { transform: translateY(-3px); }
@container stage (max-width: 749px) { .page { padding-top: 80px; } }`,
  html: html`<div class="page">${hero}${more}</div>${header()}${dock.replace('</div>', `${top}</div>`)}`,
  start(c) {
    const box = c.$('.dock'), b = c.$('.top-b');
    const page = c.pass('.page', (y, t) => { const on = y > 32; if (on !== box.classList.contains('is-long')) { box.classList.toggle('is-long', on); b.inert = !on; } b.style.setProperty('--t', (t * 100).toFixed(1)); }, 700);
    // the arrow goes away at the top, so whoever pressed it with a key goes on from the logo
    c.press('[data-top], .who', (x, e) => { page.to(0); goTo(e, c.$('.who')); }); c.press('[data-shop]', () => page.to(560));
    c.press('[data-tray]', () => c.note('Opens the enquiry')); c.press('[data-compare-all]', () => c.note('Opens the compare view')); c.press('[data-menu], [data-nav]', () => c.note('Opens the menu'));
  },
};
