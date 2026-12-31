// Neem green cloth with a gold running stitch. The stitch pulls tight under the pointer and the
// cloth gives when it is pressed.
import { css, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';

export default {
  store, middle: true,
  css: css`
.cta { height: 60px; padding: 0 30px; font-size: 16.5px; border-radius: 19px; --si: 6px; --sr: 9px; gap: 12px; }
.cta .ic { transition: transform .3s cubic-bezier(.3,1.5,.5,1); }
.cta:is(:hover, .is-over) .ic { transform: translateX(4px); }
@container stage (max-height: 160px) { .cta { height: 54px; margin-top: 14px; } }`,
  html: html`<div class="fab-ivory" style="position:absolute;inset:0"></div><button class="btn btn-green cta" data-note="Opens the best sellers">${sw}Shop best sellers${ic('arrow')}</button>`,
  start(c) { c.demo(async (d) => { await d.over('.cta', 700); }); },
};
