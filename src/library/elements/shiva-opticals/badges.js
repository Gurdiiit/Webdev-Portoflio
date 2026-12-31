// Quiet labels that sit on the photograph and leave the frame alone.
import { css, html, pic } from '../../kit.js';
import store from './_store.js';
import { FRAMES } from './_home.js';

export default {
  store, middle: true,
  css: css`
.w { position: relative; width: 292px; height: 212px; border-radius: 26px; background: #fff; overflow: hidden; color: #173d3d; } .w img { position: absolute; inset: 0; width: 100%; height: 100%; padding: 26px 16px 8px; object-fit: contain; transition: transform .7s var(--e), opacity .4s; } .is-sold img { opacity: .42; }
small, em { position: absolute; font-size: 12.5px; font-style: normal; } small { left: 18px; top: 16px; color: #3a5551; } em { right: 14px; top: 12px; padding: 5px 12px; border: 1px solid #c6cfca; border-radius: 10px; background: #fff; font-weight: 500; transition: transform .5s var(--e), opacity .3s; } .w:not(.is-sold) em { transform: translateY(-8px) scale(.9); opacity: 0; }
.sw2 { position: absolute; left: 14px; right: 14px; bottom: 14px; display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; font-weight: 500; } .flip { position: relative; width: 48px; height: 28px; border-radius: 28px; background: #d8e0db; transition: background-color .3s; } .flip::after { content: ''; position: absolute; left: 3px; top: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 2px 5px #0003; transition: transform .4s var(--e); } .flip[aria-pressed='true'] { background: #225e69; } .flip[aria-pressed='true']::after { transform: translateX(20px); }`,
  html: html`<div class="w is-sold"><img src="${pic(FRAMES[0].pic)}" alt=""><small>Optical</small><em>Sold out</em><div class="sw2"><span>Burberry 2431</span><button class="flip" aria-pressed="true" aria-label="Sold out"></button></div></div>`,
  start(c) {
    const w = c.$('.w'), b = c.$('.flip');
    c.press('.flip', () => b.setAttribute('aria-pressed', w.classList.toggle('is-sold')));
    c.demo(async (d) => { await d.tap(b); await d.wait(900); await d.tap(b); });
  },
};
