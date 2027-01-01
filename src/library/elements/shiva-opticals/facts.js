// The three numbers an optician asks for. Press one and it is measured on the frame.
import { css, html } from '../../kit.js';
import store, { SHAPES } from './_store.js';

const FACTS = [['Lens', 51, 'M20 74H66', 43], ['Bridge', 22, 'M66 74H94', 80], ['Temple', 140, 'M139 12V66', 139]];
export default {
  store, middle: true,
  css: css`
.w { width: min(400px, 100cqw - 32px); } .plate { position: relative; padding: 18px 26px 6px; } .plate svg { width: 100%; height: auto; overflow: visible; } .shape { stroke: var(--ink); stroke-width: 2.2; fill: none; stroke-linecap: round; stroke-linejoin: round; } .lens { transition: fill .35s; fill: transparent; } .w[data-on='0'] .lens:first-child { fill: #d4bb8a59; } .side { opacity: .55; }
.m { fill: none; stroke: var(--gold); stroke-width: 2.2; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .6s var(--e); } .m.on { stroke-dashoffset: 0; }
.dl { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid var(--line); border-radius: 20px; background: var(--surface); overflow: hidden; } .dl button { padding: 13px 8px 14px 18px; text-align: left; border-left: 1px solid var(--line); transition: background-color .25s; } .dl button:first-child { border-left: 0; } .dl small { display: block; color: var(--muted); font-size: 12.5px; } .dl b { font-size: 21px; font-weight: 500; } .dl i { color: var(--muted); font-size: 12.5px; font-style: normal; } .dl [aria-pressed='true'] { background: #d4bb8a24; box-shadow: inset 0 -2.5px var(--gold); }
.more { display: flex; justify-content: space-between; margin-top: 12px; color: var(--muted); font-size: 13px; }`,
  html: html`<div class="w"><div class="plate"><svg viewBox="0 0 160 84" aria-hidden="true"><g class="shape">${SHAPES.round[1]}</g>${FACTS.map(([, , d]) => `<path class="m" d="${d}" pathLength="1"/>`).join('')}</svg></div>
<div class="dl" role="group" aria-label="Measurements">${FACTS.map(([t, n], i) => `<button aria-pressed="false" data-fact="${i}"><small>${t}</small><b>${n}</b> <i>mm</i></button>`).join('')}</div><p class="more"><span>Prada 02V</span><span>Round · Unisex · Italy</span></p></div>`,
  start(c) {
    const w = c.$('.w'), marks = c.$$('.m'), all = c.$$('[data-fact]');
    const set = (i) => { w.dataset.on = i; marks.forEach((m, k) => m.classList.toggle('on', k === i)); all.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
    c.press('[data-fact]', (b) => set(+b.dataset.fact));
    c.after(300, () => set(0));
    c.demo(async (d) => { await d.wait(500); for (const i of [1, 2, 0]) { await d.tap(all[i]); await d.wait(800); } });
  },
};
