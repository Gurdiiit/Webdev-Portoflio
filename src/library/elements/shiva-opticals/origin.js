// The shop has a street, and the store says so on the first screen.
import { css, html } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store, middle: true,
  css: css`
.w { display: grid; gap: 14px; width: min(340px, 100cqw - 32px); } .near { display: flex; align-items: center; gap: 15px; padding: 18px 22px 18px 18px; border-radius: 22px; text-align: left; } .near > i { display: grid; place-items: center; flex: none; width: 46px; height: 46px; border-radius: 15px; background: #ffffff14; color: var(--gold); } .near .i { transition: transform .5s var(--e); } .near:is(:hover, .is-over) .i { transform: translateY(-4px); } .near b { display: block; font-size: 15px; font-weight: 600; line-height: 1.35; } .near span { color: var(--muted); font-size: 13px; }
.line { display: flex; justify-content: space-between; padding: 11px 16px; border-radius: 13px; background: #1b4a49; font-size: 12.5px; font-weight: 500; }`,
  html: html`<div class="w"><button class="near glass" data-note="Opens the map"><i>${ic.pin(22)}</i><span><b style="color:var(--ink)">A familiar place. A personal approach.</b>Visit us in Malviya Nagar, New Delhi.</span></button><p class="line"><span>Eyewear, with a personal touch</span><a href="#" data-note="Opens the page about the shop">Visit the boutique →</a></p></div>`,
  start(c) { c.demo(async (d) => { await d.over('.near', 1100); }); },
};
