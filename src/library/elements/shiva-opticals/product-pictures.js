// Front, turned and from the side. Swipe the frame, press a thumb or use the arrows.
import { css, html, pic, slides } from '../../kit.js';
import store, { ic } from './_store.js';
import { COLOURS } from './_product.js';

const PICS = COLOURS[0].pics, SAY = ['From the front', 'Turned', 'From the side'];
export default {
  store,
  css: css`
.g { position: absolute; inset: 18px; display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 14px; }
.view { position: relative; border-radius: 26px; background: #fff; color: #173d3d; overflow: hidden; } .track { display: flex; height: 100%; cursor: grab; } .track > * { flex: 0 0 100%; height: 100%; } .track img { width: 100%; height: 100%; padding: 16px 26px 34px; object-fit: contain; pointer-events: none; }
.say { position: absolute; left: 18px; bottom: 16px; font-size: 13px; font-weight: 500; } .say i { margin-right: 9px; color: #6d827f; font-style: normal; font-variant-numeric: tabular-nums; }
.go { position: absolute; right: 14px; bottom: 12px; display: flex; gap: 6px; } .go button { display: grid; place-items: center; width: 42px; height: 42px; border: 1px solid #b9c8c2; border-radius: 50%; transition: background-color .25s, opacity .25s, transform .35s var(--e); } .go button:first-child svg { rotate: 180deg; } .go button:is(:hover, .is-over) { background: #e9efeb; } .go button:is(:active, .is-down) { transform: scale(.9); } .go [disabled] { opacity: .35; cursor: default; }
.thumbs { display: flex; gap: 10px; } .thumb { flex: 1; max-width: 118px; height: 78px; padding: 8px; border-radius: 15px; background: #fff; transition: box-shadow .3s, transform .35s var(--e); } .thumb img { width: 100%; height: 100%; object-fit: contain; } .thumb[aria-current='true'] { box-shadow: 0 0 0 2.5px var(--bg), 0 0 0 5px var(--gold); } .thumb:is(:active, .is-down) { transform: scale(.94); }
.what { margin-left: auto; align-self: center; text-align: right; } .what b { display: block; font-size: 25px; } .what span { color: var(--muted); font-size: 13px; }
@container stage (max-width: 749px) { .g { inset: 12px; } .thumb { height: 66px; } }`,
  html: html`<div class="g"><div class="view"><div class="track">${PICS.map((p, i) => `<div><img src="${pic(p)}" alt="Prada 02V, ${SAY[i].toLowerCase()}"></div>`).join('')}</div><p class="say"><i>1 / 3</i><span></span></p><div class="go"><button aria-label="Picture before" data-go="-1">${ic.arrow(17)}</button><button aria-label="Next picture" data-go="1">${ic.arrow(17)}</button></div></div>
<div class="thumbs">${PICS.map((p, i) => `<button class="thumb" aria-label="${SAY[i]}"><img src="${pic(p)}" alt=""></button>`).join('')}<div class="what"><b class="serif">Prada</b><span>02V · Brown</span></div></div></div>`,
  start(c) {
    const thumbs = c.$$('.thumb'), [back, on] = c.$$('[data-go]');
    const g = slides(c, '.track', (i) => { thumbs.forEach((t, k) => t.setAttribute('aria-current', k === i)); c.$('.say i').textContent = `${i + 1} / 3`; c.$('.say span').textContent = SAY[i]; back.disabled = !i; on.disabled = i === 2; });
    c.press('.thumb', (b) => g.go(thumbs.indexOf(b))); c.press('[data-go]', (b) => g.go(g.i + +b.dataset.go));
    c.demo(async (d) => { await d.tap(on); await d.wait(1000); await d.tap(on); await d.wait(1200); await d.tap(thumbs[0]); });
  },
};
