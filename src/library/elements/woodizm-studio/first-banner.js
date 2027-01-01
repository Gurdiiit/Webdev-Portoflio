// A note and a snapshot stuck on the picture. Both can be picked up; both go back. The picture
// grows with the window, so the ribbon always ends the first screen.
import { css, enter, html, loose } from '../../kit.js';
import store, { star } from './_store.js';
import { header, headerCss } from './_header.js';
import { RIBBON, hero, homeCss } from './_home.js';

export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 128px; } .hero { height: max(500px, 100cqh - 186px); } .copy { top: max(24px, 50% - 226px); } .art { top: 14px; height: calc(100% - 70px); } .arch img { transform: translate3d(0, calc(var(--dy, 0) * 1px), 0); height: 114%; top: -7%; }
.band { display: flex; justify-content: center; gap: 44px; align-items: center; height: 58px; overflow: hidden; background: var(--ink); color: var(--paper); white-space: nowrap; } .band .star { color: var(--blue); }
@container stage (max-width: 749px) { .page { padding-top: 104px; } .hero { height: auto; } .art { height: 270px; } .band { gap: 20px; } .copy h4 { font-size: 38px; } }`,
  html: html`<div class="page">${hero}<p class="band caps">${RIBBON.map((r) => `<span>${r}</span>${star(20)}`).join('')}</p></div><div class="top">${header}</div>`,
  start(c) {
    c.$$('[data-push]').forEach((el) => loose(c, el));
    c.travel((t) => c.$('.arch img').style.setProperty('--dy', ((t - 0.5) * 30).toFixed(1)));
    const stick = () => c.$$('[data-push]').forEach((el, i) => el.animate([{ opacity: 0, scale: '1.5', translate: '0 -30px' }, { opacity: 1, offset: 0.4 }, { opacity: 1, scale: '1', translate: '0 0' }], { duration: 420, delay: 420 + i * 220, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }));
    c.press('[data-shop]', () => c.note('Goes to the coasters'));
    c.demo(async (d) => { enter(c.$$('.copy > *')); stick(); await d.wait(1500); await d.over('[data-shop]', 700); });
  },
};
