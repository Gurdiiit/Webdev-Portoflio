// A sprig of curry leaves grows out of the stone tray, up the side of the page, one leaf after the
// other, as far as the page has been read. Going back up, it folds away again.
import { clamp, css, html, mix } from '../../kit.js';
import store from './_store.js';
import { header, headerCss } from './_header.js';
import { food, hero, homeCss } from './_home.js';
import { dock, dockCss } from './_dock.js';

const N = 11, LEAF = 'M0 0C3.5-8.5 15-11.5 29-6.5 21 3.5 8 7.5 0 0Z';
const leaf = `<g class="lf"><path d="${LEAF}" fill="url(#cl)"/><path d="M1-.4C9-3.6 18-5.6 27-6.2" stroke="#cfe09a" stroke-opacity=".75" stroke-width=".9" fill="none"/></g>`;
export default {
  store,
  css: headerCss + homeCss + dockCss + css`
.page { padding-top: 116px; } .sprig { position: absolute; z-index: 19; inset: 0; width: 100%; height: 100%; pointer-events: none; filter: drop-shadow(0 3px 3px #1d291855); } .stem { fill: none; stroke: #6f8a3f; stroke-width: 2.6; stroke-linecap: round; stroke-dasharray: 1 2; }
.dock [data-top] .i { transition: transform .5s var(--e); } .dock.is-up [data-top] .i { transform: translateY(-5px); }
@container stage (max-width: 749px) { .page { padding-top: 92px; } }`,
  html: html`<div class="page">${hero}${food}</div>${header()}<svg class="sprig" aria-hidden="true"><defs><linearGradient id="cl" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#27401f"/><stop offset=".55" stop-color="#4d7434"/><stop offset="1" stop-color="#8aa64f"/></linearGradient></defs><path class="stem" pathLength="1"/>${leaf.repeat(N + 1)}</svg>${dock}`,
  start(c) {
    const stem = c.$('.stem'), leaves = c.$$('.lf'), slab = c.$('.slab'), box = c.$('.dock');
    let x0 = 0, side0 = 0, foot = 0, high = 0, big = 1, open = 46, t = 0;
    // where the stem is at s (0 in the tray, 1 at the top), and which way it goes there. On a phone it
    // keeps to the edge with its leaves close to it, so that it doesn't stand on the text.
    const at = (s) => { const k = clamp(s * 2.6); return [mix(x0, side0, k * k * (3 - 2 * k)) + Math.sin(s * 6.1) * 7 * big * big * (0.35 + s * 0.65), foot - s * high]; };
    const way = (s) => { const [a, b] = at(s - 0.01), [x, y] = at(s + 0.01); return (Math.atan2(y - b, x - a) * 180) / Math.PI; };
    const grow = () => {
      stem.style.strokeDashoffset = (1 - t).toFixed(4); stem.style.opacity = t > 0.01 ? 1 : 0;
      leaves.forEach((g, i) => {
        const tip = i === N, s = tip ? t : 0.1 + (i * 0.86) / N, k = tip ? clamp(t * 14) * 0.8 : clamp((t - s) / 0.1), [x, y] = at(s), side = i % 2 ? 1 : -1, full = big * (tip ? 0.75 : 1.06 - s * 0.34);
        // a leaf opens away from the stem while it grows
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(way(s) + (tip ? 14 : side * (14 + open * k))).toFixed(1)}) scale(${(k * full).toFixed(3)} ${(k * full * side).toFixed(3)})`);
      });
    };
    c.size((w, narrow) => {
      const edge = narrow ? 12 : 22; x0 = w - edge - 32; side0 = narrow ? w - 13 : x0; big = narrow ? 0.72 : 1; open = narrow ? 20 : 46; foot = c.host.offsetHeight - (narrow ? 62 : 70); high = foot - (narrow ? 96 : 120);
      stem.setAttribute('d', `M${Array.from({ length: 41 }, (_, i) => at(i / 40).map((n) => n.toFixed(1)).join(' ')).join('L')}`); grow();
    });
    const page = c.pass('.page', (y, now) => { t = now; slab.style.setProperty('--p', Math.min(1, y / 90).toFixed(3)); grow(); }, 640);
    c.press('[data-top]', () => { box.classList.add('is-up'); page.to(0, () => box.classList.remove('is-up')); });
    c.press('.mark', () => page.to(0)); c.press('[data-wa]', () => c.note('Opens WhatsApp')); c.press('[data-chat]', () => c.note('Opens the chat')); c.press('[data-shop]', () => page.to(560));
  },
};
