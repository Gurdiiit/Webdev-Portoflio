// Every product line on one map: bigger sells more, orange is falling. The tiles are worked out
// for whatever room there is, so when a line opens and tells why, the map makes room for it and
// all ten move to a new place that still adds up.
import { css, html, mix } from '../../kit.js';
import store, { LINES, chip, ic, lakh, week } from './_store.js';

// The largest first, in rows that stay as close to squares as they can (the "squarified" map of
// Bruls, Huizing and van Wijk). Gives [x, y, width, height] for each.
const tiles = (list, W, H) => {
  const k = (W * H) / list.reduce((a, b) => a + b, 0), out = []; let x = 0, y = 0, w = W, h = H, i = 0;
  while (i < list.length) {
    const side = Math.min(w, h); let row = [], sum = 0, best = Infinity;
    while (i < list.length) {
      const a = list[i] * k, s = sum + a, worst = Math.max(...[...row, a].map((v) => Math.max((side * side * v) / (s * s), (s * s) / (side * side * v))));
      if (worst > best) break; best = worst; row.push(a); sum = s; i++;
    }
    const thick = sum / side; let at = 0;
    for (const a of row) { const long = a / thick; out.push(w >= h ? [x, y + at, thick, long] : [x + at, y, long, thick]); at += long; }
    if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
  }
  return out;
};
const tone = (n) => (n >= 18 ? 'up2' : n > 3 ? 'up1' : n >= -3 ? 'flat' : n > -18 ? 'down1' : 'down2');
const pct = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}%`, GAP = 6;
export default {
  store,
  css: css`
.head { position: absolute; left: 20px; right: 20px; top: 18px; } .head p { margin-top: 5px; color: var(--ink-2); }
.map { position: absolute; left: 14px; right: 14px; top: 86px; bottom: 14px; }
.tile { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; overflow: hidden; padding: 11px 12px; border-radius: 11px; text-align: left; line-height: 1; color: #f3f5fa; box-shadow: inset 0 1px 0 #ffffff1a; transition: opacity .2s, filter .2s; }
.tile b { font-size: 17px; font-weight: 550; letter-spacing: -.01em; white-space: nowrap; } .tile span { font-size: 24px; font-weight: 640; letter-spacing: -.03em; transition: scale .4s var(--pop); transform-origin: 0 100%; }
.tile.is-l { padding: 14px 16px; } .tile.is-l b { font-size: 21px; } .tile.is-l span { font-size: 38px; } .tile.is-s { padding: 8px 9px; } .tile.is-s b { font-size: 13.5px; } .tile.is-s span { font-size: 16px; } .tile.is-xs { padding: 6px 8px; } .tile.is-xs b { font-size: 12.5px; letter-spacing: -.02em; } .tile.is-xs span { font-size: 13.5px; }
.tile.is-tight b { font-size: 14.5px; letter-spacing: -.02em; } .tile.is-l.is-tight b { font-size: 17px; } .tile.is-s.is-tight b { font-size: 12px; } .no-name { justify-content: center; align-items: center; } .no-name b, .no-number span { display: none; }
.up2 { background: #3059de; } .up1 { background: #243f8c; } .flat { background: #2a3044; } .down1 { background: #b4561f; } .down2 { background: #8a4320; }
.tile:is(:hover, .is-over) { filter: brightness(1.16); } .tile:is(:hover, .is-over) span { scale: 1.06; } .tile:is(:active, .is-down) { filter: brightness(.92); } .tile:focus-visible { outline-offset: -4px; }
.is-open .tile { opacity: .45; } .is-open .tile.is-on { opacity: 1; box-shadow: 0 0 0 2px #fff; z-index: 1; } .eye { position: absolute; right: 9px; top: 9px; scale: 0; transition: scale .5s var(--jelly); } .is-seen .eye { scale: 1; }
.why { --bar: .72px; position: absolute; left: 10px; right: 10px; bottom: 10px; height: 288px; padding: 18px 20px; border-radius: 20px; background: #161b2d; box-shadow: inset 0 0 0 1px #3e4458, 0 -18px 50px #0000008c; visibility: hidden; }
.why header { display: flex; align-items: center; gap: 11px; } .why .chip { height: 28px; font-size: 15px; } .why .x { flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin: -8px -10px -8px auto; border-radius: 14px; color: var(--ink-2); } .why .x:is(:hover, .is-over) { background: #ffffff14; color: #fff; }
.why .what { min-height: 2.5em; margin-top: 9px; font-size: 17px; line-height: 1.25; letter-spacing: -.01em; text-wrap: balance; } .why .sold { margin-top: 3px; font-size: 14px; color: var(--ink-3); } .why .week { height: 84px; margin-top: 4px; } .why .week i { scale: 1 0; } .is-open .why .week i { scale: 1; transition: scale .7s calc(var(--i) * .04s + .1s) var(--pop); }
.watch { position: relative; width: 100%; height: 48px; margin-top: 12px; overflow: hidden; border-radius: 15px; background: var(--blue); color: #070d25; font-size: 17px; font-weight: 620; transition: scale .6s var(--jelly), background-color .2s; } .watch:is(:hover, .is-over) { scale: 1.02; } .watch:is(:active, .is-down) { scale: 1.05 .82; transition-duration: .08s; } .watch span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 9px; transition: translate .5s var(--soft); } .watch span + span { translate: 0 100%; } .watch[aria-pressed='true'] { background: var(--lime); color: #1a2700; } .watch[aria-pressed='true'] span { translate: 0 -100%; } .watch[aria-pressed='true'] span + span { translate: 0 0; }
@container stage (min-width: 750px) { .head { left: 28px; right: 28px; top: 24px; display: flex; align-items: baseline; gap: 16px; } .head p { margin: 0; } .map { left: 20px; right: 20px; top: 74px; bottom: 20px; } .tile.is-l span { font-size: 46px; } .tile.is-l b { font-size: 23px; } .why { --bar: 1.3px; left: auto; right: 20px; top: 74px; bottom: 20px; width: 316px; height: auto; padding: 22px 24px 24px; } .why h3 { font-size: 36px; } .why .what { margin-top: 18px; font-size: 19px; } .why .week { position: absolute; left: 24px; right: 24px; bottom: 92px; height: 134px; } .watch { position: absolute; left: 24px; bottom: 24px; width: calc(100% - 48px); } }`,
  html: html`<div class="head"><h3>The whole picture</h3><p>Size is sales. Colour is change.</p></div>
<div class="map">${LINES.map((l, i) => `<button class="tile ${tone(l.change)}" data-i="${i}" aria-expanded="false" aria-label="${l.name}, ${pct(l.change)}. See why"><b>${l.name}</b><span>${pct(l.change)}</span><i class="eye">${ic.eye(17)}</i></button>`).join('')}</div>
<aside class="why" aria-live="polite" inert><header><h3></h3><span data-chip></span><button class="x" data-shut aria-label="Close">${ic.close(17)}</button></header><p class="what"></p><p class="sold"></p><div data-week></div><button class="watch" aria-pressed="false"><span>${ic.eye()}Watch this</span><span>${ic.tick()}Watching</span></button></aside>`,
  start(c) {
    const box = c.root.querySelector('.all'), map = c.$('.map'), why = c.$('.why'), all = c.$$('.tile'), seen = new Set(), sold = LINES.map((l) => l.sold);
    let at = null, from = null, now = null, on = -1, out = 0, go = null, slide = null;
    const draw = () => all.forEach((el, i) => { const [x, y, w, h] = at[i]; el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; el.style.width = `${Math.max(0, w - GAP).toFixed(1)}px`; el.style.height = `${Math.max(0, h - GAP).toFixed(1)}px`; });
    // the room that is left, and where every tile belongs in it
    const plan = (quick) => {
      const wide = !c.narrow, W = map.clientWidth + GAP - (on >= 0 && wide ? 328 : 0), H = map.clientHeight + GAP - (on >= 0 && !wide ? 294 : 0);
      now = tiles(sold, W, H); all.forEach((el, i) => { const s = Math.min(now[i][2], now[i][3] * 1.25); el.classList.toggle('is-l', s > 128); el.classList.toggle('is-s', s < 84 && s >= 52); el.classList.toggle('is-xs', s < 52); el.classList.remove('is-tight', 'no-name', 'no-number'); });
      // a name too long for its tile gets smaller letters, then the figure stands alone, and in the smallest tile not even that
      const long = () => all.map((el) => [el.children[0].offsetWidth, el.children[1].offsetWidth, parseFloat(getComputedStyle(el).paddingLeft)]), room = (i, pad) => now[i][2] - GAP - 2 * pad + 1;
      long().forEach(([name, , pad], i) => all[i].classList.toggle('is-tight', name > room(i, pad)));
      long().forEach(([name, number, pad], i) => { all[i].classList.toggle('no-name', name > room(i, pad) || now[i][3] - GAP < 38); all[i].classList.toggle('no-number', number > now[i][2] - GAP - 4); });
      go?.(); if (quick || !at) { at = now; draw(); return; }
      from = at; go = c.glide('land', 0, 1, (t) => { at = now.map((r, i) => r.map((v, k) => mix(from[i][k], v, t))); draw(); }, () => { go = null; });
    };
    const put = (t) => { out = t; why.style.visibility = t > .01 ? 'visible' : 'hidden'; why.style.transform = c.narrow ? `translateY(${((1 - t) * 112).toFixed(2)}%)` : `translateX(${((1 - t) * 112).toFixed(2)}%)`; };
    const show = (i) => {
      const l = LINES[i], was = on; on = i; all.forEach((el, n) => { el.classList.toggle('is-on', n === i); el.setAttribute('aria-expanded', n === i); });
      c.$('.why h3').textContent = l.name; c.$('[data-chip]').innerHTML = chip(l.change); c.$('.what').textContent = l.why; c.$('.sold').textContent = `₹${lakh(l.sold)} L this week`; c.$('[data-week]').innerHTML = week(l.days); c.$('.watch').setAttribute('aria-pressed', seen.has(i));
      why.inert = false; if (was < 0) { void why.offsetWidth; plan(); slide?.(); slide = c.glide('land', out, 1, put); }
      // the bars grow once they have been put in
      box.classList.remove('is-open'); void why.offsetWidth; box.classList.add('is-open');
    };
    const shut = () => { if (on < 0) return; const last = all[on], back = why.contains(c.root.activeElement); on = -1; all.forEach((el) => { el.classList.remove('is-on'); el.setAttribute('aria-expanded', false); }); box.classList.remove('is-open'); why.inert = true; plan(); slide?.(); slide = c.glide('tap', out, 0, put); if (back) last.focus({ preventScroll: true }); };
    c.press('.tile', (el) => (+el.dataset.i === on ? shut() : show(+el.dataset.i))); c.press('[data-shut]', shut);
    c.press('.watch', (b) => { const is = !seen.delete(on); if (is) seen.add(on); b.setAttribute('aria-pressed', is); all[on].classList.toggle('is-seen', is); });
    c.on(c.root, 'keydown', (e) => { if (e.key === 'Escape') shut(); });
    c.size(() => { plan(true); put(on < 0 ? 0 : 1); });
    c.demo(async (d) => { await d.over(all[2], 350); await d.tap(all[2]); await d.wait(1900); await d.tap('.watch'); await d.wait(1200); await d.tap('[data-shut]'); });
  },
};
