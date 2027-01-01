// Six drawn shapes. The one that is pressed draws itself on the card, and where there is a
// photograph of that shape the drawing turns into the real frame.
import { css, html, pic } from '../../kit.js';
import store, { SHAPES, ic, shape } from './_store.js';
import { FRAMES } from './_home.js';

const REAL = Object.fromEntries(FRAMES.filter((f) => !f.sold).map((f) => [f.shape, f]));
export default {
  store,
  css: css`
.w { position: absolute; inset: 20px; display: grid; grid-template-rows: auto auto minmax(0, 1fr); gap: 14px; } .w h4 { font-size: 34px; text-align: center; }
.six { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; } .shp { display: grid; justify-items: center; gap: 5px; padding: 12px 6px 9px; border: 1px solid var(--line); border-radius: 18px; background: var(--surface); font-size: 13px; font-weight: 500; transition: transform .4s var(--e), background-color .25s, color .25s, border-color .25s; } .lens { fill: #d7ead900; transition: fill .3s; } .shp:is(:hover, .is-over) { transform: translateY(-2px); border-color: var(--ctl); } .shp:is(:hover, .is-over) .lens { fill: #d7ead92e; } .shp:is(:active, .is-down) { transform: scale(.96); } .shp[aria-pressed='true'] { background: var(--fill); border-color: transparent; color: var(--on-gold); } .shp[aria-pressed='true'] .lens { fill: #ffffff59; }
.out { position: relative; border-radius: 22px; background: #fff; color: #173d3d; overflow: hidden; } .out .shape { position: absolute; left: 50%; top: 42%; width: min(250px, 62%); height: auto; translate: -50% -50%; stroke-width: 1.6; } .out .lens { fill: #d7ead966; } .out img { position: absolute; left: 0; right: 0; top: 4px; margin: auto; height: calc(100% - 52px); max-width: 78%; object-fit: contain; animation: real .6s .62s var(--e) backwards; } @keyframes real { from { opacity: 0; transform: scale(.94); } } .out .shape.has { animation: gone .35s .62s ease-out forwards; } @keyframes gone { to { opacity: 0; } } .out .shape > * { stroke-dasharray: 1 2; animation: outline .7s cubic-bezier(.4, 0, .2, 1) backwards; } @keyframes outline { from { stroke-dasharray: 0 2; } }
.see { position: absolute; left: 16px; right: 14px; bottom: 11px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 13.5px; } .see b { font-weight: 600; } .see a { display: flex; align-items: center; gap: 8px; font-weight: 600; white-space: nowrap; } .see .i { transition: transform .4s var(--e); } .see a:is(:hover, .is-over) .i { transform: translateX(3px); }
@container stage (max-width: 420px) { .w { inset: 14px; gap: 11px; } .w h4 { font-size: 28px; } .six { gap: 7px; } .shp { padding: 9px 4px 7px; } .shp .shape { width: 72px; height: 34px; } .see { font-size: 12.5px; } }`,
  html: html`<section class="w"><h4 class="serif">Find your frame of mind.</h4><div class="six" role="group" aria-label="Frame shapes">${Object.keys(SHAPES).map((s) => `<button class="shp" aria-pressed="false" data-shape="${s}">${shape(s, 84)}<span>${SHAPES[s][0]}</span></button>`).join('')}</div><div class="out" aria-live="polite"></div></section>`,
  start(c) {
    const out = c.$('.out'), all = c.$$('[data-shape]');
    const show = (s) => {
      const name = SHAPES[s][0], f = REAL[name];
      all.forEach((b) => b.setAttribute('aria-pressed', b.dataset.shape === s));
      out.innerHTML = `${shape(s, 250).replace('class="shape"', `class="shape${f ? ' has' : ''}"`).replaceAll(/<(circle|ellipse|rect|path)/g, '<$1 pathLength="1"')}${f ? `<img src="${pic(f.pic)}" alt="">` : ''}<p class="see"><span>${f ? `<b>${f.brand}</b> ${f.model.split(' ')[0]}` : ''}</span><a href="#" data-note="Opens every ${name.toLowerCase()} frame">See all ${name.toLowerCase()} frames${ic.arrow(16)}</a></p>`;
    };
    c.press('[data-shape]', (b) => show(b.dataset.shape));
    show('round');
    c.demo(async (d) => { for (const s of ['cat', 'aviator', 'rectangle', 'round']) { await d.tap(`[data-shape="${s}"]`); await d.wait(1700); } });
  },
};
