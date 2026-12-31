// The lens fills with gold as the page goes by. The way up takes longer from further down, but
// never more than three quarters of a second.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { hero, homeCss, mood } from './_home.js';
import { lens } from './_dock.js';

export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 108px; } .island { top: 14px; }
.lift { position: absolute; z-index: 20; right: 22px; bottom: 22px; display: flex; align-items: center; gap: 12px; height: 68px; padding: 0 22px 0 14px; border-radius: 24px; background: linear-gradient(125deg, #26474af7, #142f31f9); font-size: 15px; font-weight: 500; transition: transform .4s var(--e); } .lift:is(:hover, .is-over) { transform: translateY(-2px); } .lift:is(:active, .is-down) { transform: scale(.94); transition-duration: .08s; } .lift small { display: block; color: var(--muted); font-size: 12px; font-weight: 400; text-align: left; font-variant-numeric: tabular-nums; }
.lens { width: 46px; height: 46px; stroke-linecap: round; stroke-linejoin: round; } .ring { stroke: var(--ctl); stroke-width: 2; opacity: .6; } .fill { stroke: var(--gold); stroke-width: 2.8; stroke-dasharray: 1 2; stroke-dashoffset: calc(1 - var(--t, 0)); } .up { stroke: currentColor; stroke-width: 2; transition: transform .4s var(--e); } .lift:is(:hover, .is-over) .up { transform: translateY(-2px); }
@container stage (max-width: 749px) { .page { padding-top: 92px; } .island { top: 8px; } .lift { right: 12px; bottom: 12px; } }`,
  html: html`<div class="page">${hero}${mood}</div>${header()}<button class="lift glass" data-top>${lens}<span>Back to the top<small data-far>0%</small></span></button>`,
  start(c) {
    const b = c.$('.lift'), far = c.$('[data-far]');
    c.$('.all').classList.add('is-compact');
    const page = c.pass('.page', (y, t) => { b.style.setProperty('--t', t.toFixed(3)); far.textContent = `${Math.round(t * 100)}% of the page`; }, c.narrow ? 640 : 700);
    c.press('[data-top], .logo', () => page.to(0));
    c.press('[data-cart]', () => c.note('Opens the tray')); c.press('[data-menu], [data-nav]', () => c.note('Opens the menu')); c.press('[data-shop]', () => page.to(560));
  },
};
