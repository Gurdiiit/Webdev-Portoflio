// Few words, one gold button, and a photograph with room to move behind its frame.
import { css, enter, html } from '../../kit.js';
import store from './_store.js';
import { header, headerCss, strip } from './_header.js';
import { hero, homeCss, mood } from './_home.js';

export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 176px; } .hero { height: 470px; } .copy { top: 10px; }
.shot img { inset: -15% -5%; width: 110%; height: 130%; transform: translate3d(calc(var(--mx, 0) * -16px), calc(var(--my, 0) * -12px + var(--dy, 0) * 1px), 0); }
@container stage (max-width: 749px) { .page { padding-top: 130px; } .hero { height: auto; } }`,
  html: html`<div class="page">${hero}${mood}</div>${strip}${header()}`,
  start(c) {
    const shot = c.$('.shot img');
    let mx = 0, my = 0, tx = 0, ty = 0;
    c.on(c.$('.hero'), 'pointermove', (e) => { const r = c.host.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; });
    c.frame((dt) => { const k = 1 - Math.exp(-dt * 5); if (Math.abs(tx - mx) + Math.abs(ty - my) < 0.002) return; mx += (tx - mx) * k; my += (ty - my) * k; shot.style.setProperty('--mx', mx.toFixed(3)); shot.style.setProperty('--my', my.toFixed(3)); });
    c.travel((t) => shot.style.setProperty('--dy', ((t - 0.5) * 34).toFixed(1)));
    const play = () => { enter([c.$('.copy h4'), c.$('.copy > p'), c.$('.copy .gold'), c.$('.find'), c.$('.near')]); c.$('.shot').animate([{ clipPath: 'inset(0 0 100% 0 round 26px)' }, { clipPath: 'inset(0 0 0% 0 round 26px)' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }); shot.animate([{ scale: '1.16' }, { scale: '1' }], { duration: 1300, easing: 'cubic-bezier(.16,1,.3,1)' }); };
    c.press('.shot', play);
    c.press('[data-shop], .find', () => c.note('Goes to the sunglasses'));
    c.demo(async (d) => { play(); await d.wait(1300); await d.over('[data-shop]', 700); });
  },
};
