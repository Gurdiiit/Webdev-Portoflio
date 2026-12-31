// The bag with its count, and the round arrow that sits on every photo in the collection.
import { again, css, html, pic } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store, middle: true,
  css: css`
.set { display: flex; align-items: center; gap: 22px; }
.s { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; transition: background-color .25s; }
.s:is(:hover, .is-over) { background: #34251f14; }
.bag { display: flex; align-items: center; gap: 9px; height: 48px; font-size: 14px; font-weight: 500; }
.bag b { display: grid; place-items: center; width: 27px; height: 27px; border: 1px solid var(--ink); border-radius: 50%; font-size: 12px; font-weight: 700; }
.shot { position: relative; width: 104px; height: 104px; border-radius: 4px; overflow: hidden; }
.shot img { width: 100%; height: 100%; object-fit: cover; transition: transform .8s var(--e); }
.shot:is(:hover, .is-over) img { transform: scale(1.07); }
.shot span { position: absolute; right: 9px; bottom: 9px; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: var(--cream); font-size: 17px; transition: transform .45s var(--e), background-color .3s; }
.shot:is(:hover, .is-over) span { background: var(--blue); transform: translate(3px, -3px); }`,
  html: html`<div class="set">
<button class="s" aria-label="Search" data-note="Opens the search">${ic.search(22)}</button>
<button class="bag" data-bag>Bag <b>0</b></button>
<button class="shot" aria-label="See the coasters" data-note="Opens the coasters"><img src="${pic('woodizm-coasters')}" alt=""><span>↗</span></button>
</div>`,
  start(c) {
    c.press('[data-bag]', (b) => { const n = b.querySelector('b'); n.textContent = (+n.textContent % 9) + 1; again(n, 'pops'); });
    c.demo(async (d) => { await d.tap('[data-bag]'); await d.wait(300); await d.over('.shot', 900); });
  },
};
