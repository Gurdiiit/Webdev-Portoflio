// A numbered cloth tag, a tailor's ruler, and the way to all of them.
import { css, enter, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';

export default {
  store,
  css: css`
.sh { position: absolute; left: 20px; right: 20px; top: 50%; translate: 0 -50%; } .sh-t h2 { font-size: 46px !important; } @container stage (min-width: 400px) { .va .va-n { display: inline !important; } } .rule { grid-column: 1 / -1; display: block !important; width: 100%; margin: 14px 0 0 !important; transform-origin: 0 50%; } @container stage (min-width: 750px) { .va { grid-area: 1 / 4; } .rule { grid-area: 1 / 3; margin: 0 0 12px !important; } } .rule.run { animation: rule .9s cubic-bezier(.2, .9, .3, 1); } @keyframes rule { from { clip-path: inset(-6px 100% -6px 0); } to { clip-path: inset(-6px -6px -6px 0); } } .sh-no { cursor: pointer; transition: transform .45s cubic-bezier(.3, 1.6, .5, 1); transform-origin: 50% 8px; } .sh-no.swing { animation: swing .9s ease-out; } @keyframes swing { 20% { transform: rotate(14deg); } 45% { transform: rotate(-9deg); } 70% { transform: rotate(4deg); } }`,
  html: html`<header class="sh"><button class="sh-no" aria-label="Show it again">${sw}<i>No.</i><b>01</b></button><div class="sh-t"><span class="lab">Best sellers</span><h2 class="hf">Best results</h2></div><a class="va" href="#" data-note="Opens all 8">${sw}View all<span class="va-n">8</span><span class="va-go">${ic('arrow', 17)}</span></a><div class="sh-rule rule"></div></header>`,
  start(c) {
    const tag = c.$('.sh-no'), rule = c.$('.rule');
    const run = () => { enter([c.$('.lab'), c.$('h2'), c.$('.va')], { step: 90, y: 18 }); for (const [el, k] of [[tag, 'swing'], [rule, 'run']]) { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); } };
    c.press('.sh-no', run);
    if (!c.calm) c.after(250, run);
    c.demo(async (d) => { await d.wait(1600); await d.tap(tag); });
  },
};
