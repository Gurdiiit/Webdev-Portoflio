// Three pictures into the studio's world. The arch belongs to the one that is pointed at: it
// leaves the last picture as it grows round the next.
import { css, enter, html, pic } from '../../kit.js';
import store from './_store.js';

const TILES = [['woodizm-room', '50% 62%', 'A place to gather', 'Statement tables'], ['woodizm-chess', '50% 50%', 'An object of play', 'Chessboards'], ['woodizm-set', '50% 50%', 'A thoughtful gesture', 'The art of gifting']];
export default {
  store,
  css: css`
.w { position: absolute; inset: 40px 46px 34px; display: flex; flex-direction: column; } .w > h4 { margin: 12px 0 24px; font-size: 50px; } .w > h4 em { font-size: 1.02em; }
.world { flex: 1; min-height: 0; display: grid; grid-template-columns: 1.35fr 1fr 1fr; gap: 24px; } .go { display: flex; flex-direction: column; min-width: 0; min-height: 0; } .fr { position: relative; flex: 1; min-height: 0; overflow: hidden; background: var(--dark); border-radius: 4px; transition: border-radius .9s var(--e); } .fr img { position: absolute; inset: -4% 0; width: 100%; height: 108%; object-fit: cover; transition: transform 1.3s var(--e); } .go.is-it .fr { border-radius: 50% 50% 4px 4px / 42% 42% 1% 1%; } .go.is-it img { transform: scale(1.07); }
.fr::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 7px; background: linear-gradient(90deg, #1d7fa8, var(--blue) 45%, #2b9cc4); transform: scaleX(0); transform-origin: 0 50%; transition: transform .8s var(--e); } .go.is-it .fr::after { transform: none; }
.go small { margin-top: 15px; color: var(--muted); } .go strong { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-top: 5px; font: 500 27px/1.1 var(--serif); letter-spacing: -.035em; } .go i { font: 400 24px/1 'DM Sans', sans-serif; transition: transform .5s var(--e); } .go.is-it i { transform: translate(3px, -3px); }
@container stage (max-width: 749px) { .w { inset: 24px 16px 20px; } .w > h4 { margin: 9px 0 16px; font-size: 36px; } .world { grid-template-columns: 1fr 1fr; grid-template-rows: 1.15fr 1fr; gap: 20px 14px; } .go:first-child { grid-column: 1 / -1; } .go small { margin-top: 11px; font-size: 9px; letter-spacing: .1em; } .go strong { font-size: 18px; white-space: nowrap; } .go i { font-size: 17px; } .go:first-child strong { font-size: 22px; } }
@container stage (max-width: 345px) { .go:not(:first-child) strong { font-size: 16px; } .go:not(:first-child) i { font-size: 15px; } }`,
  html: html`<section class="w"><p class="caps">Large gestures. Small delights.</p><h4 class="serif">A world beyond <em>the ordinary.</em></h4><div class="world">${TILES.map(([p, at, kind, name], i) => `<a class="go${i === 1 ? ' is-it' : ''}" href="#"><span class="fr"><img src="${pic(p)}" alt="" style="object-position: ${at}"></span><small class="caps">0${i + 1} / ${kind}</small> <strong>${name}<i aria-hidden="true">↗</i></strong></a>`).join('')}</div></section>`,
  start(c) {
    const all = c.$$('.go'), take = (el) => all.forEach((x) => x.classList.toggle('is-it', x === el));
    all.forEach((el) => { c.on(el, 'pointerenter', () => take(el)); c.on(el, 'focus', () => take(el)); });
    if (!c.calm) enter(all, { y: 26, step: 90 });
    c.demo(async (d) => { for (const k of [0, 2, 1]) { await d.over(all[k], 200); take(all[k]); await d.wait(1300); } });
  },
};
