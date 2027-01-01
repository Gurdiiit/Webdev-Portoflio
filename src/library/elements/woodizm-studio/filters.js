// One kind at a time, in the order the customer wants. The collection hangs on one wall, and the
// fewer pieces are asked for, the larger they stand there.
import { css, html } from '../../kit.js';
import { PIECES, pieces, piecesCss, wall } from './_pieces.js';
import store, { ic } from './_store.js';

const KINDS = ['All', 'Tables', 'Trays', 'Coasters', 'Chessboards', 'Clocks', 'Art'];
const many = (k) => (k === 'All' ? PIECES.length : PIECES.filter((p) => p[1] === k).length);
export default {
  store,
  css: piecesCss + css`
.all { display: grid; grid-template: auto auto minmax(0, 1fr) / minmax(0, 1fr); padding: 30px 44px 30px; } h4 { font-size: 52px; } h4 em { display: inline-block; } .bar { display: flex; align-items: center; gap: 6px 30px; margin: 20px 0 22px; border-block: 1px solid var(--line); } .kinds { position: relative; display: flex; flex: 1; min-width: 0; gap: 4px; } .kinds button { position: relative; min-height: 58px; padding: 0 13px; font-size: 14.5px; font-weight: 500; white-space: nowrap; color: var(--muted); transition: color .2s; } .kinds button:first-child { padding-left: 0; } .kinds button:is(:hover, .is-over), .kinds [aria-pressed='true'] { color: var(--ink); } .kinds b { margin-left: 5px; font-size: 11px; font-weight: 500; vertical-align: 4px; } .run { position: absolute; left: 0; bottom: -2px; width: 100px; height: 5px; border-radius: 5px; background: linear-gradient(90deg, #0d8fc4, var(--blue) 60%, #0d8fc4); transform-origin: 0 50%; }
.sort { display: flex; align-items: center; gap: 12px; font-size: 13px; color: var(--muted); } .sort select { height: 44px; padding: 0 36px 0 14px; border: 1px solid var(--line); border-radius: 4px; background: #f5efdf; font: 500 14px/1 'DM Sans', system-ui, sans-serif; color: var(--ink); -webkit-appearance: none; appearance: none; } .sel { position: relative; display: block; } .sel svg { position: absolute; right: 11px; top: 14px; pointer-events: none; }
@container stage (min-width: 750px) and (max-width: 1000px) { .all { padding: 26px 30px; } .bar { gap: 6px 16px; } .kinds { gap: 0; } .kinds button { padding: 0 9px; font-size: 14px; } .sort > span:first-child { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
@container stage (max-width: 749px) { .all { padding: 20px 16px 18px; } h4 { font-size: 35px; } .bar { flex-wrap: wrap; margin: 12px 0 14px; } .kinds { flex: 0 0 auto; width: calc(100% + 32px); margin: 0 -16px; padding: 0 16px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; } .kinds::-webkit-scrollbar { display: none; } .kinds button { min-height: 48px; } .run { bottom: 0; height: 4px; } .sort { width: 100%; padding: 4px 0 10px; } .sel { flex: 1; } .sort select { width: 100%; } }`,
  html: () => html`<h4 class="serif">Find your <em>kind of character.</em></h4><div class="bar"><div class="kinds" role="group" aria-label="Kind">${KINDS.map((k, i) => `<button aria-pressed="${!i}">${k}<b>${many(k)}</b></button>`).join('')}<i class="run" aria-hidden="true"></i></div><label class="sort"><span>Arrange</span><span class="sel"><select><option value="">The studio’s order</option><option value="up">Price: low to high</option><option value="down">Price: high to low</option></select>${ic.down(16)}</span></label></div>${pieces()}<p class="sr" role="status"></p>`,
  start(c) {
    const kinds = c.$$('.kinds button'), run = c.$('.run'), rail = c.$('.kinds'), sort = c.$('select'), says = c.$('[role=status]'), w = wall(c);
    let at = 0, from = null, stop = null;
    const line = (jump) => {
      const b = kinds[at], to = [b.offsetLeft + (at ? 13 : 0), b.offsetWidth - (at ? 26 : 13)], put = ([x, l]) => { from = [x, l]; run.style.transform = `translateX(${x.toFixed(1)}px) scaleX(${(l / 100).toFixed(4)})`; };
      stop?.(); if (jump || c.calm || !from) { put(to); return; }
      const f = from; stop = c.glide('land', 0, 1, (k) => put([f[0] + (to[0] - f[0]) * k, f[1] + (to[1] - f[1]) * k]));
    };
    const show = (jump) => {
      const k = KINDS[at], list = PIECES.map((p, i) => i).filter((i) => !at || PIECES[i][1] === k);
      if (sort.value) list.sort((a, b) => (PIECES[a][2] - PIECES[b][2]) * (sort.value === 'up' ? 1 : -1));
      w.lay(list, jump === true, !!sort.value); if (jump !== true) says.textContent = `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
    };
    const pick = (b) => { at = kinds.indexOf(b); kinds.forEach((x) => x.setAttribute('aria-pressed', x === b)); line(); rail.scrollTo({ left: b.offsetLeft - rail.clientWidth / 2 + b.offsetWidth / 2, behavior: c.calm ? 'auto' : 'smooth' }); show(); };
    c.press('.kinds button', pick); c.on(sort, 'change', show);
    c.size(() => line(true)); document.fonts?.ready.then(() => line(true)); show(true);
    c.demo(async (d) => { await d.wait(600); for (const i of [5, 4, 3]) { await d.tap(kinds[i]); await d.wait(1500); } await d.tap(kinds[1]); await d.wait(1200); sort.value = 'up'; show(); await d.wait(1600); sort.value = ''; await d.tap(kinds[0]); });
  },
};
