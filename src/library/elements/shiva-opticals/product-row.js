// The shelf: frames in a row with two round buttons, and a line that shows where the row ends.
import { css, html, shelf } from '../../kit.js';
import store, { ic } from './_store.js';
import { adds, card, cardCss, compares } from './_card.js';
import { SHELF } from './_home.js';

export default {
  store,
  css: cardCss + css`
.wrap { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; } .head { display: flex; align-items: end; justify-content: space-between; padding: 0 28px 18px; } .head h4 { font-size: 40px; }
.by { display: flex; gap: 8px; } .by button { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; box-shadow: inset 0 0 0 1px var(--ctl); transition: background-color .25s, transform .35s var(--e), opacity .25s; } .by button:is(:hover, .is-over) { background: var(--surface); } .by button:is(:active, .is-down) { transform: scale(.9); } .by button:first-child .i { transform: scaleX(-1); } .by [aria-disabled='true'] { opacity: .35; }
.view { overflow: hidden; padding: 0 28px; } .row { display: flex; gap: 14px; width: max-content; will-change: transform; cursor: grab; } .card { width: 262px; height: 438px; }
.line { height: 2px; margin: 18px 28px 0; background: var(--line); border-radius: 2px; overflow: hidden; } .line i { display: block; width: 34%; height: 100%; border-radius: 2px; background: var(--gold); transform: translateX(calc(var(--t, 0) * 194%)); }
@container stage (max-width: 749px) { .head { padding: 0 16px 14px; } .head h4 { font-size: 29px; } .view { padding: 0 16px; } .card { width: 232px; height: 416px; } .pic { height: 156px; } .line { margin: 14px 16px 0; } .by button { width: 42px; height: 42px; } }`,
  html: html`<div class="wrap"><header class="head"><h4 class="serif">Find a frame that feels like you.</h4><div class="by"><button aria-label="Back" data-by="-1">${ic.arrow(19)}</button><button aria-label="On" data-by="1">${ic.arrow(19)}</button></div></header><div class="view"><div class="row">${SHELF.map(card).join('')}</div></div><p class="line"><i></i></p></div>`,
  start(c) {
    const line = c.$('.line'), [back, on] = c.$$('[data-by]');
    const s = shelf(c, '.row', (t, x, far) => { line.style.setProperty('--t', t.toFixed(4)); back.setAttribute('aria-disabled', x < 4); on.setAttribute('aria-disabled', x > far - 4); });
    c.press('[data-by]', (b) => s.by(+b.dataset.by * (c.narrow ? 1 : 2)));
    adds(c); compares(c);
    c.demo(async (d) => { await d.tap(on); await d.wait(1200); s.go(0); });
  },
};
