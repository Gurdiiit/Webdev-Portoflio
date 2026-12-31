// A pointed window in turmeric cloth. The frame stays, and a press puts the next bottle in it.
import { css, html, pic } from '../../kit.js';
import store from './_store.js';
import { PACKS, homeCss } from './_home.js';

export default {
  store, middle: true,
  css: homeCss + css`
.win { width: 252px; cursor: pointer; } .arch { height: 306px; } .arch-in { position: relative; height: 295px; overflow: hidden; } .arch-in img { position: absolute; left: 50%; bottom: 0; translate: -50% 0; transition: transform .6s cubic-bezier(.3, 1.2, .5, 1), opacity .3s; transform: translateY(100%); opacity: 0; } .arch-in .on { transform: none; opacity: 1; } .arch-in .gone { transform: translateY(24px) scale(.9); }
.win:is(:hover, .is-over) .on { transform: scale(1.04); } .win:is(:active, .is-down) .arch-in { transform: scale(.985); } .arch-in { transition: transform .3s; transform-origin: 50% 100%; }`,
  html: html`<button class="win" aria-label="Next picture"><div class="arch"><div class="arch-in">${PACKS.map((p, i) => `<img src="${pic(p.pic)}" alt=""${i ? '' : ' class="on"'}>`).join('')}</div></div><i class="sill"></i></button>`,
  start(c) {
    const all = c.$$('.arch-in img');
    let i = 0;
    c.press('.win', () => { all.forEach((el) => el.classList.remove('gone')); all[i].className = 'gone'; i = (i + 1) % all.length; all[i].className = 'on'; });
    c.demo(async (d) => { await d.tap('.win'); await d.wait(1500); await d.tap('.win'); await d.wait(1500); await d.tap('.win'); });
  },
};
