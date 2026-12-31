// One pair of glasses that redraws itself in each of the six shapes, and the icons of the store.
import { css, html } from '../../kit.js';
import store, { SHAPES, ic, shape } from './_store.js';

const ALL = Object.keys(SHAPES), ICONS = ['search', 'person', 'bag', 'compare', 'sun', 'moon', 'pin', 'arrow'];
export default {
  store,
  css: css`
.w { position: absolute; inset: 18px; display: grid; grid-template-rows: minmax(0, 1fr) auto; gap: 12px; } .big { position: relative; border: 1px solid var(--line); border-radius: 26px; background: var(--surface); } .big .shape { position: absolute; left: 50%; top: 46%; width: 78%; height: auto; translate: -50% -50%; stroke-width: 1.5; } .big .lens { fill: #d7ead91f; } .big .shape > * { stroke-dasharray: 1 2; animation: outline .8s calc(var(--k, 0) * 90ms) cubic-bezier(.4, 0, .2, 1) backwards; } @keyframes outline { from { stroke-dasharray: 0 2; fill: transparent; } } .big b { position: absolute; left: 0; right: 0; bottom: 18px; text-align: center; font-size: 27px; } .big:is(:active, .is-down) { transform: scale(.985); }
.dots { position: absolute; left: 0; right: 0; top: 18px; display: flex; justify-content: center; gap: 7px; } .dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--ctl); opacity: .5; transition: transform .4s var(--e), background-color .3s; } .dots .on { background: var(--gold); opacity: 1; transform: scale(1.35); }
.icons { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; } .icons button { display: grid; place-items: center; height: 44px; border: 1px solid var(--line); border-radius: 13px; transition: background-color .2s, color .2s; } .icons button:is(:hover, .is-over) { background: var(--fill); color: var(--on-gold); } .icons .i { width: 20px; height: 20px; } .icons .go .i { animation: pop .5s cubic-bezier(.3, 1.6, .5, 1); } @keyframes pop { from { transform: scale(.4) rotate(-20deg); } }
@container stage (max-width: 420px) { .icons { grid-template-columns: repeat(4, 1fr); } }`,
  html: html`<div class="w"><button class="big" aria-label="Next shape"><span class="dots">${ALL.map(() => '<i></i>').join('')}</span><span data-shape></span><b class="serif"></b></button><div class="icons" role="group" aria-label="Icons">${ICONS.map((n) => `<button aria-label="${n[0].toUpperCase()}${n.slice(1)}">${ic[n](20)}</button>`).join('')}</div></div>`,
  start(c) {
    const box = c.$('[data-shape]'), name = c.$('.big b'), dots = c.$$('.dots i');
    let i = -1;
    const next = () => { i = (i + 1) % ALL.length; let k = 0; box.innerHTML = shape(ALL[i], 260).replaceAll(/<(circle|ellipse|rect|path)/g, (_, t) => `<${t} pathLength="1" style="--k:${k++}"`); name.textContent = SHAPES[ALL[i]][0]; dots.forEach((d, n) => d.classList.toggle('on', n === i)); };
    c.press('.big', next);
    c.press('.icons button', (b) => { b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); });
    next();
    c.demo(async (d) => { for (let n = 0; n < 5; n++) { await d.wait(1300); await d.tap('.big'); } });
  },
};
