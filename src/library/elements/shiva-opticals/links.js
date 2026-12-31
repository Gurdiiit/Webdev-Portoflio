// The way back to every frame of the same maker, and a plain link beside the gold button.
import { css, html } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store, middle: true,
  css: css`
.w { display: grid; justify-items: start; gap: 22px; } nav { display: flex; align-items: center; gap: 9px; color: var(--muted); font-size: 13.5px; } nav a { padding: 5px 0; transition: color .2s; } nav a:is(:hover, .is-over) { color: var(--gold); } nav b { color: var(--ink); font-weight: 600; } nav i { color: var(--ctl); font-style: normal; }
.all-of { display: flex; align-items: center; gap: 11px; font-size: 16px; font-weight: 600; } .all-of span { padding-bottom: 3px; background: linear-gradient(var(--gold), var(--gold)) 0 100% / 100% 1.5px no-repeat; transition: background-size .45s var(--e); } .all-of:is(:hover, .is-over) span { background-size: 0 1.5px; } .all-of .i { transition: transform .45s var(--e); } .all-of:is(:hover, .is-over) .i { transform: translateX(6px); }`,
  html: html`<div class="w"><nav aria-label="You are here"><a href="#" data-note="Back to the first page">Home</a><i>/</i><a href="#" data-note="Back to all frames">Shop eyewear</a><i>/</i><b>Prada</b></nav><a class="all-of" href="#" data-note="Opens every Prada frame"><span>See every Prada frame</span>${ic.arrow(19)}</a></div>`,
  start(c) { c.demo(async (d) => { const [a, b] = c.$$('nav a'); await d.over(a, 450); await d.over(b, 550); await d.over('.all-of', 1000); }); },
};
