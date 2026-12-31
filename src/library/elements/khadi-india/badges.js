// A red cloth tag, and a seal in turmeric cloth that turns when it is pressed.
import { css, html, loose, pic } from '../../kit.js';
import store, { sw } from './_store.js';

export default {
  store, middle: true,
  css: css`
.w { position: relative; width: 292px; height: 212px; border-radius: 26px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; } .w img { position: absolute; left: 50%; bottom: 8px; height: 188px; translate: -50% 0; mix-blend-mode: multiply; }
.tag { left: 16px; top: 16px; height: 30px; padding: 0 13px; font-size: 11px; z-index: 2; } .seal { position: absolute; right: 14px; top: 14px; z-index: 2; width: 88px; height: 88px; font-size: 10.5px; cursor: pointer; } .seal b { transition: transform .8s cubic-bezier(.2, 1.2, .3, 1); font-weight: 800; } .seal::before { transition: transform .8s cubic-bezier(.2, 1.2, .3, 1); } .seal.on b { transform: rotate(-12deg) scale(1.04); } .seal.on::before { transform: rotate(120deg); } .seal:is(:active, .is-down) { transform: scale(.93); }`,
  html: html`<div class="w"><img src="${pic('khadi-shampoo')}" alt=""><span class="tag">${sw}Best seller</span><button class="seal"><b>SLS and paraben free</b></button></div>`,
  start(c) {
    const seal = c.$('.seal');
    c.press('.seal', () => seal.classList.toggle('on'));
    loose(c, c.$('.tag'), { reach: 46, turn: 0.2 });
    c.demo(async (d) => { await d.tap('.seal'); await d.wait(900); await d.tap('.seal'); });
  },
};
