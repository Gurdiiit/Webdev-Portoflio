// A terracotta edge with four different corners, like something made by hand. The corners move
// round when the picture changes.
import { css, html, pic } from '../../kit.js';
import store from './_store.js';

const FOOD = ['tanjore-dosa', 'tanjore-masala-dosa', 'tanjore-dining'];
export default {
  store, middle: true,
  css: css`
.w { position: relative; width: min(312px, 100cqw - 36px); height: 316px; cursor: pointer; } .plate { position: absolute; inset: 0 0 42px; border: 7px solid var(--red); border-radius: 118px 48px 100px 48px; overflow: hidden; background: var(--red); box-shadow: 0 20px 40px -18px #25282580; transition: border-radius .9s cubic-bezier(.3, 1.25, .5, 1); } .w[data-turn='1'] .plate { border-radius: 48px 118px 48px 100px; } .w[data-turn='2'] .plate { border-radius: 100px 48px 118px 48px; }
.plate img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(1.08); transition: opacity .5s, transform 1s var(--e); } .plate .on { opacity: 1; transform: none; } .w:is(:hover, .is-over) .on { transform: scale(1.04); }
.table { position: absolute; right: -2px; bottom: 0; width: 178px; padding: 7px 7px 11px; border-radius: 25px; text-align: center; box-shadow: 0 14px 28px #25282547; transition: transform .6s var(--e); } .table img { width: 100%; height: 88px; object-fit: cover; border-radius: 19px 19px 7px 7px; } .table figcaption { margin-top: 7px; font-size: 17px; white-space: nowrap; } .w:is(:hover, .is-over) .table { transform: translate(-4px, -5px) rotate(-1.5deg); } .w:is(:active, .is-down) .plate { transform: scale(.985); }`,
  html: html`<button class="w" data-turn="0" aria-label="Next picture"><div class="plate">${FOOD.map((f, i) => `<img src="${pic(f)}" alt=""${i ? '' : ' class="on"'}>`).join('')}</div><figure class="table terra"><img src="${pic('tanjore-room')}" alt=""><figcaption class="serif">Your South Delhi table.</figcaption></figure></button>`,
  start(c) {
    const w = c.$('.w'), all = c.$$('.plate img');
    c.press('.w', () => { const i = (+w.dataset.turn + 1) % 3; w.dataset.turn = i; all.forEach((el, k) => el.classList.toggle('on', k === i)); });
    c.demo(async (d) => { for (let i = 0; i < 3; i++) { await d.tap(w); await d.wait(1700); } });
  },
};
