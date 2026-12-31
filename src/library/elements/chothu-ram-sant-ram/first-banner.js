// The tool, the promise and two ways in. The light runs along the steel with the pointer, and
// with the page on a phone.
import { css, enter, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { hero, homeCss, more } from './_home.js';

export default {
  store,
  css: headerCss + homeCss + css`.page { padding-top: 104px; } .steel img { transform: scale(calc(1 + var(--z, 0) * .05)); transform-origin: 80% 50%; } @container stage (max-width: 749px) { .page { padding-top: 78px; } }`,
  html: html`<div class="page">${hero}${more}</div>${header()}`,
  start(c) {
    const steel = c.$('.steel');
    let goal = -60, x = -60;
    const lit = (t) => { goal = -60 + 120 * t; };
    c.on(c.$('.hero'), 'pointermove', (e) => { const r = steel.getBoundingClientRect(); lit(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))); });
    c.travel((t) => { steel.style.setProperty('--z', t.toFixed(3)); if (c.narrow) lit(t); });
    c.frame((dt) => { if (Math.abs(goal - x) < 0.05) return; x += (goal - x) * (1 - Math.exp(-dt * 6)); steel.style.setProperty('--sx', `${x.toFixed(2)}%`); });
    c.press('[data-shop]', () => c.note('Goes to the catalogue'));
    c.demo(async (d) => { enter(c.$$('.copy > *')); lit(1); await d.wait(1100); await d.over('[data-shop]', 600); lit(0.2); });
  },
};
