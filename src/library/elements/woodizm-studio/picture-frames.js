// A rounded arch, with a polaroid and a paper note that can be picked up and moved about.
import { css, html, loose, pic } from '../../kit.js';
import store from './_store.js';
import { hero, homeCss } from './_home.js';

export default {
  store, middle: true,
  css: homeCss + css`
.art { position: relative !important; inset: auto; width: 262px !important; height: 340px !important; margin: 0 !important; } .note { right: -24px !important; top: 16px !important; width: 112px !important; height: 112px !important; padding: 13px 6px !important; } .note p { font-size: 9px; } .note em { margin: 5px 0; font-size: 27px; } .pola { left: -26px !important; bottom: -10px !important; width: 118px !important; } .pola img { height: 92px !important; } .pola figcaption { font-size: 7.5px !important; } .note, .pola { cursor: grab; } .arch img { transition: transform 1.2s var(--e); } .arch:hover img { transform: scale(1.04); }`,
  html: hero.replace(/^[\s\S]*?(?=<div class="art">)/, '').replace(/<\/section>$/, ''),
  start(c) { loose(c, c.$('.note'), { reach: 120, turn: 0.12 }); loose(c, c.$('.pola'), { reach: 120, turn: 0.12 }); },
};
