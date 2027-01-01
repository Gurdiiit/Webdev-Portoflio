// The cluster at the right of the glass header: search, account and the tray, which counts.
import { again, css, html } from '../../kit.js';
import store, { ic } from './_store.js';

export default {
  store, middle: true,
  css: css`
.set { display: flex; gap: 2px; padding: 4px; border-radius: 22px; }
.b { position: relative; display: grid; place-items: center; width: 54px; height: 54px; border-radius: 18px; transition: background-color .25s, transform .45s var(--e); }
.b:is(:hover, .is-over) { background: color-mix(in srgb, var(--ink) 9%, transparent); }
.b:is(:active, .is-down) { transform: translateY(1px) scale(.93); transition-duration: .08s; }
.badge { right: 9px; top: 9px; }`,
  html: html`<div class="set glass">
<button class="b" aria-label="Search" data-note="Opens the search">${ic.search(22)}</button>
<button class="b" aria-label="Compare" data-add>${ic.compare(22)}<b class="badge">0</b></button>
<button class="b" aria-label="Your account" data-note="Opens your account">${ic.person(22)}</button>
<button class="b" aria-label="Your tray" data-add>${ic.bag(22)}<b class="badge">0</b></button>
</div>`,
  start(c) {
    c.press('[data-add]', (b) => { const n = b.querySelector('.badge'); n.textContent = (+n.textContent % 9) + 1; again(n, 'pops'); });
    c.demo(async (d) => { const [, bag] = c.$$('[data-add]'); await d.tap(bag); await d.wait(420); await d.tap(bag); });
  },
};
