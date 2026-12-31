// The kolam on the store's menus, as a drawing of its own: first the dots, then one line that
// goes round all of them without lifting the hand, then its twin.
import { css, html } from '../../kit.js';
import store from './_store.js';

const LINES = [
  'M163.5 208L210.5 163.5L231.7 142.7A30 30 0 1 0 189.3 142.7L210.5 163.5L256 206.5L278.8 229.2A30 30 0 0 0 321.2 229.2L343 206.5L388.5 163.5L409.7 142.7A30 30 0 1 0 367.3 142.7L388.5 163.5L435.5 208L456.3 186.8A30 30 0 1 1 456.3 229.2L435.5 208L394 249.5L361 284L394 318.5L435.5 360L456.3 338.8A30 30 0 1 1 456.3 381.2L435.5 360L388.5 404.5L367.3 425.3A30 30 0 1 0 409.7 425.3L388.5 404.5L343 361.5L321.2 338.8A30 30 0 0 0 278.8 338.8L256 361.5L210.5 404.5L189.3 425.3A30 30 0 1 0 231.7 425.3L210.5 404.5L163.5 360L142.7 381.2A30 30 0 1 1 142.7 338.8L163.5 360L205 318.5L238 284L205 249.5L163.5 208L142.7 229.2A30 30 0 1 1 142.7 186.8Z',
  'M300 78.5L321.2 100.3A30 30 0 0 1 321.2 142.7L300 163.5L256 206.5L205 249.5L172 284L205 318.5L256 361.5L300 404.5L321.2 425.3A30 30 0 0 1 321.2 467.7L300 489.5L278.8 511.3A30 30 0 1 0 321.2 511.3L300 489.5L278.8 467.7A30 30 0 0 1 278.8 425.3L300 404.5L343 361.5L394 318.5L427 284L394 249.5L343 206.5L300 163.5L278.8 142.7A30 30 0 0 1 278.8 100.3L300 78.5L321.2 56.7A30 30 0 1 0 278.8 56.7Z',
];
const EYES = ['M5 284C21 260 49 260 65 284C49 308 21 308 5 284Z', 'M90 284C106 260 134 260 150 284C134 308 106 308 90 284Z', 'M448 284C464 260 492 260 508 284C492 308 464 308 448 284Z', 'M532 284C548 260 576 260 592 284C576 308 548 308 532 284Z', 'M328 284A28 18 0 1 1 272 284A28 18 0 1 1 328 284Z'];
const DOTS = [[300,35.5], [210.5,121.5], [300,121.5], [388.5,121.5], [121.5,208], [210.5,208], [300,208], [388.5,208], [477.5,208], [477.5,360], [388.5,360], [300,360], [210.5,360], [121.5,360], [388.5,446.5], [300,446.5], [210.5,446.5], [300,532.5]];
export default {
  store, middle: true,
  css: css`
.w { --w: min(330px, 100cqw - 30px); display: block; width: var(--w); height: calc((var(--w) - 40px) * .9342 + 40px); padding: 20px; border-radius: 40px 26px; box-shadow: 0 18px 40px #2528253d, inset 0 0 0 1px #edc1a66b; cursor: pointer; transition: transform .5s var(--e); } .w:is(:hover, .is-over) { transform: translateY(-2px); } .w:is(:active, .is-down) { transform: scale(.98); } svg { width: 100%; height: auto; overflow: visible; }
path { fill: none; stroke: #fafbf9; stroke-width: 5.5; stroke-linejoin: round; stroke-linecap: round; } circle { fill: #edc1a6; transform-box: fill-box; transform-origin: 50% 50%; }
.go circle { animation: dot .4s cubic-bezier(.3, 1.7, .5, 1) backwards; animation-delay: calc(var(--i) * 34ms); } @keyframes dot { from { transform: scale(0); } } .go path { stroke-dasharray: 1 2; animation: line var(--t) linear backwards; animation-delay: var(--d); } @keyframes line { 0% { stroke-dasharray: 0 2; opacity: 0; } 1% { opacity: 1; } to { stroke-dasharray: 1 2; opacity: 1; } }`,
  html: html`<button class="w terra" aria-label="Draw it again"><svg viewBox="-4 0 608 568" aria-hidden="true"><g>${LINES.map((d, i) => `<path d="${d}" pathLength="1" style="--t:${i ? 1.5 : 2.3}s;--d:${i ? 3 : 0.7}s"/>`).join('')}${EYES.map((d, i) => `<path d="${d}" pathLength="1" style="--t:.35s;--d:${4.4 + i * 0.1}s"/>`).join('')}</g>${DOTS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="8.5" style="--i:${i}"/>`).join('')}</svg></button>`,
  start(c) {
    const w = c.$('.w');
    const run = () => { w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); };
    c.press('.w', run);
    if (!c.calm) run();
    c.demo(async (d) => { await d.wait(5200); await d.tap(w); await d.wait(5000); });
  },
};
