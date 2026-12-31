// The shelf: frames in a row with two round buttons, and a line that shows where the row ends.
import { clamp, css, html } from '../../kit.js';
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
    const row = c.$('.row'), view = c.$('.view'), line = c.$('.line'), [back, on] = c.$$('[data-by]');
    let x = 0, far = 0, stop = null, from = 0;
    const put = (to) => { x = to; row.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`; line.style.setProperty('--t', clamp(far ? x / far : 0).toFixed(4)); back.setAttribute('aria-disabled', x < 4); on.setAttribute('aria-disabled', x > far - 4); };
    const step = () => row.firstElementChild.offsetWidth + 14;
    const go = (to) => { stop?.(); stop = c.glide('travel', x, clamp(to, 0, far), put, () => { stop = null; }); };
    c.size(() => { const s = getComputedStyle(view); far = Math.max(0, row.offsetWidth - view.offsetWidth + parseFloat(s.paddingLeft) * 2); put(clamp(x, 0, far)); });
    c.drag(row, { start() { stop?.(); from = x; }, move(m) { const to = from - m.x; put(to < 0 ? to * 0.35 : to > far ? far + (to - far) * 0.35 : to); }, end(m) { if (m.moved) go(Math.round((x - m.vx * 260) / step()) * step()); } });
    c.press('[data-by]', (b) => go((Math.round(x / step()) + +b.dataset.by * (c.narrow ? 1 : 2)) * step()));
    adds(c); compares(c);
    c.demo(async (d) => { await d.tap(on); await d.wait(1200); go(0); });
  },
};
