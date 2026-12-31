// Chips cut from the same cloth. The one that is on turns green and gets a gold stitch; the
// packs that belong to it step forward.
import { css, html, pic } from '../../kit.js';
import store, { sw } from './_store.js';

const PACKS = [['khadi-shampoo', 'hair'], ['khadi-heena', 'hair'], ['khadi-cream', 'skin']];
export default {
  store,
  css: css`
.wrap { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 26px 0 0; }
.chips { display: flex; gap: 8px; }
.packs { display: flex; justify-content: center; align-items: flex-end; height: 208px; }
.packs img { width: 118px; height: 200px; margin: 0 -7px; -webkit-mask: linear-gradient(90deg, transparent, #000 13% 87%, transparent); mask: linear-gradient(90deg, transparent, #000 13% 87%, transparent); object-fit: cover; object-position: 50% 100%; mix-blend-mode: multiply; transform-origin: 50% 100%; transform: translateY(calc((1 - var(--k, 1)) * 34px)) scale(calc(.8 + .2 * var(--k, 1))); opacity: calc(.16 + .84 * var(--k, 1)); }`,
  html: html`<div class="wrap">
<div class="chips" role="group" aria-label="Range">${['All', 'Hair', 'Skin'].map((n, i) => `<button class="chip" aria-pressed="${!i}">${sw}${n}</button>`).join('')}</div>
<div class="packs">${PACKS.map(([p]) => `<img src="${pic(p)}" alt="">`).join('')}</div></div>`,
  start(c) {
    const chips = c.$$('.chip'), packs = c.$$('.packs img'), at = packs.map(() => ({ x: 1, stop: () => 1 }));
    c.press('.chip', (b) => {
      chips.forEach((x) => x.setAttribute('aria-pressed', x === b));
      const want = b.textContent.toLowerCase();
      packs.forEach((p, i) => {
        const to = want === 'all' || PACKS[i][1] === want ? 1 : 0, from = at[i].stop();
        at[i].stop = c.glide('land', from, to, (x) => p.style.setProperty('--k', Math.max(0, x).toFixed(3)));
      });
    });
    c.demo(async (d) => { await d.tap(chips[1]); await d.wait(800); await d.tap(chips[2]); await d.wait(800); await d.tap(chips[0]); });
  },
};
