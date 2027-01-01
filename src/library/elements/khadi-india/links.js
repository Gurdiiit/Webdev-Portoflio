// Where the customer is, set in type like a label, and a cloth tab that leads to the rest.
import { css, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';

export default {
  store, middle: true,
  css: css`
.w { display: grid; justify-items: start; gap: 20px; width: min(300px, 100cqw - 32px); } .crumb { flex-wrap: nowrap; white-space: nowrap; font-size: 12px; } .crumb a { position: relative; padding: 6px 0; } .crumb a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 2px; height: 1.5px; background: repeating-linear-gradient(90deg, #a3122a 0 4.4px, transparent 4.4px 8.6px); clip-path: inset(0 100% 0 0); transition: clip-path .4s cubic-bezier(.3, .1, .2, 1); } .crumb a:is(:hover, .is-over)::after { clip-path: inset(0); } .crumb > span { padding: 6px 0; } .crumb > b { padding: 6px 0; color: #10231a; font-weight: 600; } .va .va-n { display: inline !important; } .va:is(.is-over) { --so: 1; } .va:is(:active, .is-down) { transform: scale(.96); }`,
  html: html`<div class="w"><nav class="crumb" aria-label="You are here"><a href="#" data-note="Back to the first page">Home</a><span>/</span><a href="#" data-note="Back to the best sellers">Best sellers</a><span>/</span><b>Shampoo</b></nav><a class="va" href="#" data-note="Opens all 8 best sellers">${sw}View all<span class="va-n">8</span><span class="va-go">${ic('arrow', 17)}</span></a></div>`,
  start(c) { c.demo(async (d) => { const [a, b] = c.$$('.crumb a'); await d.over(a, 550); await d.over(b, 650); await d.over('.va', 700); }); },
};
