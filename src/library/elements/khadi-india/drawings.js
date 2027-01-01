// The sheet of herbs from the store's opening. Every plant is an ink drawing sewn down with two
// red stitches. Press one and it is drawn again.
import { css, html } from '../../kit.js';
import store, { sw } from './_store.js';
import { drawn, drawnCss } from './_herbs.js';

const SHEET = ['neem', 'reetha', 'amla', 'tulsi', 'haldi', 'rose', 'kesar', 'aloe', 'hibiscus', 'jasmine', 'lavender', 'marigold'];
export default {
  store,
  css: css`
.w { position: absolute; inset: 16px; display: grid; grid-template: repeat(4, minmax(0, 1fr)) / repeat(3, minmax(0, 1fr)); gap: 4px; padding: 20px 14px; border-radius: 26px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; --si: 7px; --sr: 16px; --sc: #a3122a59; } .w button { position: relative; z-index: 2; display: grid; place-items: center; min-height: 0; transition: transform .4s cubic-bezier(.3, 1.5, .5, 1); } .w button:is(:hover, .is-over) { transform: rotate(-3deg) scale(1.06); } .w button:is(:active, .is-down) { transform: scale(.93); } .bot { height: 100%; min-height: 0; }` + drawnCss,
  html: html`<div class="w st" role="group" aria-label="Herbs">${sw}${SHEET.map((h, i) => `<button aria-label="${h[0].toUpperCase()}${h.slice(1)}" style="--w:${i * 90}ms">${drawn(h)}</button>`).join('')}</div>`,
  start(c) {
    const all = c.$$('.w button');
    const run = (b) => { b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); };
    if (!c.calm) all.forEach(run);
    c.press('.w button', (b) => { b.style.setProperty('--w', '0ms'); run(b); });
    c.demo(async (d) => { await d.wait(2600); for (const i of [4, 0, 8]) { await d.tap(all[i]); await d.wait(900); } });
  },
};
