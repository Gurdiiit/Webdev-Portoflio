// Dinner first: the plate opens out to its shape, and the room is laid on its corner.
import { css, enter, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { food, hero, homeCss } from './_home.js';

export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 116px; } .plate img { height: 112%; transform: translate3d(0, calc(var(--dy, 0) * 1px), 0); } .table { transform: translate3d(0, calc(var(--ty, 0) * 1px), 0); }
@container stage (max-width: 749px) { .page { padding-top: 96px; } }`,
  html: html`<div class="page">${hero}${food}</div>${header()}`,
  start(c) {
    const plate = c.$('.plate'), room = c.$('.table'), e = 'cubic-bezier(.16,1,.3,1)';
    c.travel((t) => { plate.style.setProperty('--dy', ((t - 0.5) * -34).toFixed(1)); room.style.setProperty('--ty', ((0.5 - t) * 26).toFixed(1)); });
    const play = () => {
      const end = getComputedStyle(plate).borderRadius;
      plate.animate([{ borderRadius: '50%', scale: '.86', opacity: 0 }, { opacity: 1, offset: 0.3 }, { borderRadius: end, scale: '1', opacity: 1 }], { duration: 900, easing: e });
      room.animate([{ opacity: 0, translate: '34px 46px', rotate: '9deg' }, { opacity: 1, offset: 0.5 }, { opacity: 1, translate: '0 0', rotate: '0deg' }], { duration: 760, delay: 280, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' });
      enter(c.$$('.copy h4, .copy > p, .row, .copy small'));
    };
    c.press('.plate, .table', play);
    c.press('[data-shop]', () => c.note('Goes to the menu'));
    c.demo(async (d) => { play(); await d.wait(1300); await d.over('[data-shop]', 700); });
  },
};
