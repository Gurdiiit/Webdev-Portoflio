// Spectacles or sunglasses. The gold slides across, and the lenses darken where they stand.
import { css, html } from '../../kit.js';
import store, { SHAPES, shape } from './_store.js';

export default {
  store, middle: true,
  css: css`
.wrap { display: grid; justify-items: center; gap: 26px; }
.tabs { position: relative; display: flex; padding: 5px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); }
.tabs::before { content: ''; position: absolute; left: 5px; top: 5px; bottom: 5px; width: 122px; border-radius: 999px; background: var(--fill); box-shadow: inset 0 1px #ffffff38; transform: translateX(calc(var(--t, 0) * 122px)) scaleX(var(--sx, 1)); }
.tabs button { position: relative; width: 122px; height: 42px; text-align: center; font-weight: 500; font-size: 14px; color: var(--muted); transition: color .25s; }
.tabs button[aria-pressed='true'] { color: var(--on-gold); }
.row { display: flex; gap: 10px; }
.card { display: grid; justify-items: center; gap: 8px; width: min(98px, calc((100cqw - 44px) / 3)); padding: 16px 6px 11px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); font-size: 13px; font-weight: 500; }
.lens { fill: #d4bb8a; fill-opacity: 0; transition: fill-opacity .45s var(--w, 0ms); }
.is-sun .lens { fill-opacity: .72; }`,
  html: html`<div class="wrap">
<div class="tabs" role="group" aria-label="Kind of eyewear"><button aria-pressed="true">Spectacles</button><button aria-pressed="false">Sunglasses</button></div>
<div class="row">${['round', 'cat', 'aviator'].map((s, i) => `<div class="card" style="--w:${i * 70}ms">${shape(s, 72)}${SHAPES[s][0]}</div>`).join('')}</div></div>`,
  start(c) {
    const tabs = c.$('.tabs'), both = c.$$('.tabs button');
    let stop = () => 0, was = 0;
    c.press('.tabs button', (b) => {
      const to = both.indexOf(b);
      both.forEach((x) => x.setAttribute('aria-pressed', x === b));
      c.$('.row').classList.toggle('is-sun', to === 1);
      was = stop();
      let last = was;
      stop = c.glide('land', was, to, (x) => { tabs.style.setProperty('--t', x.toFixed(4)); tabs.style.setProperty('--sx', (1 + Math.min(0.22, Math.abs(x - last) * 2.2)).toFixed(3)); last = x; });
    });
    c.demo(async (d) => { await d.tap(both[1]); await d.wait(1200); });
  },
};
