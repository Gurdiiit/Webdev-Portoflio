// The questions people ask before they order glasses, closed until somebody wants them.
import { css, fold, html } from '../../kit.js';
import store, { ic } from './_store.js';

const DIMS = [['Lens', '51 mm'], ['Bridge', '22 mm'], ['Temple', '140 mm'], ['Shape', 'Round'], ['Gender', 'Unisex'], ['Origin', 'Italy']];
const ASK = [
  ['How prescription ordering works', '<p>Start with the frame. Lenses are configured separately, with clear choices and an itemized review. The standard purchase is for the frame only.</p>'],
  ['Details &amp; dimensions', `<dl>${DIMS.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>`],
  ['Request home testing', '<p>Ask for it here, on the page of the frame, before you order.</p><button class="ask" data-note="Opens the request form">Send a request</button>'],
];
export default {
  store,
  css: css`
.w { position: absolute; inset: 18px; display: flex; flex-direction: column; justify-content: center; } .card { padding: 22px 24px 8px; border: 1px solid var(--line); border-radius: 26px; background: var(--surface); } .card h4 { margin-bottom: 10px; font-size: 31px; }
.row { display: flex; align-items: center; justify-content: space-between; gap: 14px; width: 100%; height: 56px; border-top: 1px solid var(--line); font-size: 15px; font-weight: 600; text-align: left; } .row svg { flex: none; transition: transform .45s var(--e); } .row[aria-expanded='true'] svg { transform: rotate(180deg); }
.fold { overflow: hidden; } .fold > div { padding: 0 20px 18px 0; color: var(--muted); font-size: 14px; } dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding-top: 2px; } dt { font-size: 12px; } dd { color: var(--ink); font-size: 16px; font-weight: 500; } .ask { margin-top: 12px; padding: 9px 15px; border: 1px solid var(--ctl); border-radius: 12px; color: var(--ink); font-size: 13px; font-weight: 500; }
@container stage (max-width: 749px) { .w { inset: 12px; } .card { padding: 18px 18px 6px; border-radius: 22px; } .card h4 { font-size: 27px; } .row { font-size: 14.5px; } }`,
  html: html`<div class="w"><section class="card"><h4 class="serif">Made for your vision</h4>${ASK.map(([q, a], i) => `<button class="row" aria-expanded="false" data-ask="${i}"><span>${q}</span>${ic.down(18)}</button><div class="fold" inert><div>${a}</div></div>`).join('')}</section></div>`,
  start(c) {
    const asks = c.$$('[data-ask]'), folds = c.$$('.fold').map((f) => fold(c, f));
    const set = (i) => asks.forEach((b, k) => { const was = b.getAttribute('aria-expanded') === 'true', on = k === i && !was; if (on !== was) { b.setAttribute('aria-expanded', on); folds[k](on); } });
    c.press('[data-ask]', (b) => set(+b.dataset.ask));
    if (c.calm) set(1);
    c.demo(async (d) => { await d.tap(asks[1]); await d.wait(1500); await d.tap(asks[0]); await d.wait(1500); await d.tap(asks[1]); });
  },
};
