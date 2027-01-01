// A strip of handloom the cards lie on. The thread below is tied to a drop spindle: the
// further the row goes, the more is spun.
import { clamp, css, html } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { adds, card, cardCss, hearts } from './_card.js';
import { PACKS } from './_home.js';

const ROW = [...PACKS, ...PACKS.map((p) => ({ ...p }))];
const takli = '<span class="takli"><svg viewBox="0 0 46 30" width="46" height="30" aria-hidden="true"><path class="ink" d="M4 15H42M42 15l-3-2.5M42 15l-3 2.5"/><ellipse class="cot" cx="17" cy="15" rx="9" ry="6"/><g class="wh"><circle cx="29" cy="15" r="7.5"/><path d="M29 8.5v13M22.5 15h13"/></g></svg></span>';
export default {
  store,
  css: cardCss + css`
.wrap { position: absolute; inset: 0; display: flex; align-items: center; } .loom { width: 100%; padding: 0 26px; } .loom-band { overflow: hidden; }
.track { container-type: normal; overflow: visible; gap: 16px; width: max-content; padding: 26px 46px 24px !important; will-change: transform; cursor: grab; }
.spin-done { animation: none; width: calc(6% + 94% * var(--t, 0)); } .takli { animation: none; left: calc(6% + (94% - 38px) * var(--t, 0)); } .takli .wh { animation: none; transform: rotate(calc(var(--t, 0) * 1440deg)); }
.lb { animation: none; } .lb.l { opacity: calc(.42 + .58 * min(1, var(--t, 0) * 25)); } .lb.r { opacity: calc(.42 + .58 * min(1, (1 - var(--t, 0)) * 25)); } .loom-ctl { padding: 0 14px; }
@container stage (max-width: 749px) { .loom { padding: 0 14px; } .loom-band { margin: 0 6px; } .track { gap: 10px; padding: 24px 38px 22px !important; } .track > .pc { width: 152px !important; } }`,
  html: html`<div class="wrap"><div class="loom"><div class="loom-body"><div class="loom-band"><i class="bdr t"></i><i class="bdr b"></i><i class="hem l"></i><i class="hem r"></i><div class="track">${ROW.map(card).join('')}</div></div>
<button class="lb l" aria-label="Back" data-by="-1">${sw}<svg class="ic" width="20" height="20" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button class="lb r" aria-label="On" data-by="1">${sw}<svg class="ic" width="20" height="20" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div>
<div class="loom-ctl"><div class="spin"><i class="spin-done"></i>${takli}</div></div></div></div>`,
  start(c) {
    const track = c.$('.track'), band = c.$('.loom-band'), loom = c.$('.loom');
    let x = 0, far = 0, stop = null, from = 0;
    const put = (to) => { x = to; track.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`; loom.style.setProperty('--t', clamp(far ? x / far : 0).toFixed(4)); };
    const step = () => track.firstElementChild.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
    const go = (to) => { stop?.(); stop = c.glide('travel', x, clamp(to, 0, far), put, () => { stop = null; }); };
    c.size(() => { far = Math.max(0, track.offsetWidth - band.offsetWidth); put(clamp(x, 0, far)); });
    c.drag(track, {
      start() { stop?.(); from = x; },
      move(m) { const to = from - m.x; put(to < 0 ? to * 0.35 : to > far ? far + (to - far) * 0.35 : to); },
      end(m) { if (m.moved) go(Math.round((x - m.vx * 260) / step()) * step()); },
    });
    c.press('[data-by]', (b) => go((Math.round(x / step()) + +b.dataset.by * (c.narrow ? 1 : 2)) * step()));
    adds(c, () => {}); hearts(c);
    c.demo(async (d) => { await d.tap('.lb.r'); await d.wait(1000); await d.tap('.lb.r'); await d.wait(1100); go(0); });
  },
};
