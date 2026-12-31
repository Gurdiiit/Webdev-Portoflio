// The menu's own chips. A press brings that list up, one dish after another.
import { css, html } from '../../kit.js';
import store from './_store.js';

const LISTS = {
  Dosa: ['Plain dosa', 'Masala dosa', 'Paper plain dosa', 'Ghee roast dosa', 'Ghee podi dosa'],
  Breakfast: ['Idli', 'Pongal', 'Upma', 'Vada'],
};
const rows = (id) => LISTS[id].map((n, i) => `<li style="--i:${i}">${n}</li>`).join('');
export default {
  store,
  css: css`
.wrap { position: absolute; inset: 0; padding: 24px 26px 0; }
.chips { display: flex; gap: 8px; }
.c { height: 36px; padding: 0 16px; border: 1px solid var(--red); border-radius: 12px; color: var(--red); font-size: 13px; font-weight: 500; transition: background-color .25s, color .25s, transform .4s var(--e); }
.c:is(:active, .is-down) { transform: scale(.94); transition-duration: .08s; }
.c[aria-pressed='true'] { background: var(--red); color: var(--pale); }
h4 { margin: 20px 0 6px; font-size: 29px; }
li { padding: 7.5px 0; border-top: 1px solid var(--line); font-size: 14.5px; font-weight: 500; }
.go-in li { animation: tj-row .42s calc(var(--i) * 38ms) var(--e) both; }
@keyframes tj-row { from { opacity: 0; transform: translateX(-10px); } }`,
  html: html`<div class="wrap"><div class="chips" role="group" aria-label="Menu">${Object.keys(LISTS).map((n, i) => `<button class="c" aria-pressed="${!i}">${n}</button>`).join('')}</div>
<h4 class="serif">Dosa</h4><ul>${rows('Dosa')}</ul></div>`,
  start(c) {
    const chips = c.$$('.c'), list = c.$('ul');
    c.press('.c', (b) => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      chips.forEach((x) => x.setAttribute('aria-pressed', x === b));
      c.$('h4').textContent = b.textContent;
      list.className = ''; list.innerHTML = rows(b.textContent); list.className = 'go-in';
    });
    c.demo(async (d) => { await d.tap(chips[1]); await d.wait(1300); await d.tap(chips[0]); });
  },
};
