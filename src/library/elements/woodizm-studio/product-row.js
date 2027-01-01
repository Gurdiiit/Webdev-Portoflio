// Pieces photographed where they live. The picture leans in, and the round arrow turns to you.
import { clamp, css, html, pic } from '../../kit.js';
import store from './_store.js';
import { TILES } from './_home.js';

const ROW = [...TILES, { pic: 'woodizm-coasters', kind: 'Coasters', name: 'Resin Wood Coaster (Blue Pearl), set of 4' }, { pic: 'woodizm-table', kind: 'Tables', name: 'Resin coffee table' }];
const tile = (t, i) => html`<article class="tile"><div class="pic"><img src="${pic(t.pic)}" alt=""><span class="flag caps">${t.out ? 'Unavailable' : 'The collection'}</span><button class="go" aria-label="Open ${t.name}" data-note="Opens the piece">↗</button></div><p class="caps"><span>${t.kind}</span><span>0${i + 1} / Woodizm</span></p><h4 class="serif">${t.name}</h4></article>`;
export default {
  store,
  css: css`
.wrap { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; } .head { padding: 0 30px 20px; } .head .serif { margin-top: 8px; font-size: 44px; }
.row { display: flex; gap: 18px; width: max-content; padding: 0 30px; will-change: transform; cursor: grab; } .tile { width: 288px; } .pic { position: relative; height: 288px; overflow: hidden; border-radius: 4px; background: var(--dark); } .pic img { width: 100%; height: 100%; object-fit: cover; transition: transform .9s var(--e); pointer-events: none; } .tile:is(:hover, .is-over) img { transform: scale(1.05); }
.flag { position: absolute; left: 10px; top: 10px; padding: 7px 10px; background: var(--cream); font-size: 8.5px; } .go { position: absolute; right: 12px; bottom: 12px; width: 46px; height: 46px; border-radius: 50%; background: var(--cream); font-size: 19px; line-height: 1; transition: transform .5s var(--e), background-color .3s; } .tile:is(:hover, .is-over) .go { transform: rotate(45deg); background: var(--blue); } .go:is(:active, .is-down) { transform: scale(.88) rotate(45deg); }
.tile p { display: flex; justify-content: space-between; margin: 12px 0 5px; color: var(--muted); font-size: 9.5px; } .tile h4 { font-size: 19px; letter-spacing: -.02em; line-height: 1.2; }
@container stage (max-width: 749px) { .head { padding: 0 16px 16px; } .head .serif { font-size: 33px; } .row { gap: 12px; padding: 0 16px; } .tile { width: 232px; } .pic { height: 232px; } }`,
  html: html`<div class="wrap"><header class="head"><p class="caps">The collection</p><h4 class="serif">Find your <em>kind of character.</em></h4></header><div class="row">${ROW.map(tile).join('')}</div></div>`,
  start(c) {
    const row = c.$('.row');
    let x = 0, far = 0, stop = null, from = 0;
    const put = (to) => { x = to; row.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`; };
    const step = () => row.firstElementChild.offsetWidth + parseFloat(getComputedStyle(row).columnGap);
    const go = (to) => { stop?.(); stop = c.glide('travel', x, clamp(to, 0, far), put, () => { stop = null; }); };
    c.size(() => { far = Math.max(0, row.offsetWidth - c.width); put(clamp(x, 0, far)); });
    c.drag(row, { start() { stop?.(); from = x; }, move(m) { const to = from - m.x; put(to < 0 ? to * 0.35 : to > far ? far + (to - far) * 0.35 : to); }, end(m) { if (m.moved) go(Math.round((x - m.vx * 260) / step()) * step()); } });
    c.demo(async (d) => { await d.over(c.$('.tile'), 800); go(step()); await d.wait(1000); go(0); });
  },
};
