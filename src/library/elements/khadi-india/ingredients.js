// Press a herb and it is drawn, line by line, then sewn to the sheet with red thread.
import { css, html } from '../../kit.js';
import store, { sw } from './_store.js';
import { LATIN, herb } from './_herbs.js';

const PART = { reetha: ['Fruit', 'रीठा'], amla: ['Fruit', 'आंवला'], neem: ['Leaf', 'नीम'], bhringraj: ['Leaf', 'भृंगराज'], tulsi: ['Leaf', 'तुलसी'], haldi: ['Root', 'हल्दी'], aloe: ['Leaf', 'एलोवेरा'], kesar: ['Flower', 'केसर'] };
const ALL = Object.keys(PART);
export default {
  store,
  css: css`
.w { position: absolute; inset: 0; display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); grid-template-rows: minmax(0, 1fr); gap: 34px; padding: 28px 34px; } .plate { position: relative; display: grid; grid-template-rows: minmax(0, 1fr) auto; justify-items: center; padding: 26px 24px 22px; border-radius: 28px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; --si: 9px; --sr: 16px; --sc: #a3122a59; }
.bot { position: absolute; grid-area: 1 / 1 / 2 / 2; inset: 0; width: 100%; height: 100%; } .who, .h span { grid-row: 2; } .ink { fill: none; stroke: #10231a; stroke-width: 1.15; stroke-linecap: round; stroke-linejoin: round; } .sew { fill: none; stroke: #a3122a; stroke-width: 2.6; stroke-linecap: round; } .plate .ink path { animation: draws .55s cubic-bezier(.3, .1, .2, 1) backwards; animation-delay: calc(var(--i) * 1ms); } .plate .sew { animation: sews .25s .95s backwards; } @keyframes draws { from { stroke-dasharray: 0 2; stroke-dashoffset: 0; } to { stroke-dasharray: 1 2; stroke-dashoffset: 0; } } @keyframes sews { from { opacity: 0; } }
.who { text-align: center; animation: up .5s cubic-bezier(.16, 1, .3, 1) .1s backwards; } @keyframes up { from { opacity: 0; transform: translateY(10px); } } .who h4 { font-size: 31px; line-height: 1.1; } .who h4 span { color: #a3122a; font-family: 'Tiro Devanagari Hindi', serif; font-size: 27px; } .who p { font: italic 400 17px/1.3 var(--hf); color: #4f483f; } .part { position: absolute; left: 24px; top: 22px; } .num { position: absolute; right: 24px; top: 22px; color: #a3122a; }
.list { display: flex; flex-direction: column; min-height: 0; } .list h5 { font: 500 34px/1.1 var(--hf); } .list > p { margin: 6px 0 20px; color: #4f483f; } .grid { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 10px; flex: 1; min-height: 0; } .h { position: relative; isolation: isolate; --si: 5px; --sr: 10px; --so: 0; --sc: #a3122ab3; display: grid; grid-template-rows: minmax(0, 1fr) auto; justify-items: center; gap: 6px; padding: 12px 6px 12px; border-radius: 18px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; font-size: 14px; font-weight: 600; transition: transform .3s cubic-bezier(.3, 1.4, .5, 1); } .h .bot { max-height: 96px; } .h .ink { stroke-width: 1.7; } .h .sew { stroke-width: 3.4; } .h:is(:hover, .is-over) { transform: translateY(-3px); } .h:is(:active, .is-down) { transform: scale(.95); } .h[aria-pressed='true'] { --so: 1; }
@container stage (max-width: 749px) { .w { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; gap: 12px; padding: 14px; } .list { display: contents; } .list h5, .list > p { display: none; } .plate { border-radius: 22px; padding: 18px; } .who h4 { font-size: 27px; } .grid { flex: none; gap: 7px; grid-template-rows: repeat(2, 84px); } .h { padding: 7px 2px 8px; border-radius: 14px; font-size: 11.5px; gap: 3px; } }`,
  html: html`<div class="w"><div class="plate st"></div><div class="list"><h5>Key herbs</h5><p>What goes into the bottle.</p><div class="grid" role="group" aria-label="Herbs">${ALL.map((h) => `<button class="h" aria-pressed="false" data-herb="${h}">${sw}${herb(h)}<span>${LATIN[h][0]}</span></button>`).join('')}</div></div></div>`,
  start(c) {
    const plate = c.$('.plate');
    const show = (h) => {
      const box = document.createElement('div');
      box.innerHTML = herb(h);
      const svg = box.firstElementChild, ink = svg.querySelector('.ink'), lines = ink.getAttribute('d').split(/(?=M)/);
      ink.outerHTML = `<g class="ink">${lines.map((d, i) => `<path d="${d}" pathLength="1" style="--i:${Math.round((i / lines.length) * 620)}"/>`).join('')}</g>`;
      plate.innerHTML = `${sw}<span class="lab part">${PART[h][0]}</span><span class="lab num">No. 0${ALL.indexOf(h) + 1}</span>${svg.outerHTML}<div class="who"><h4 class="hf">${LATIN[h][0]} <span lang="hi">${PART[h][1]}</span></h4><p>${LATIN[h][1]}</p></div>`;
      c.$$('[data-herb]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.herb === h));
    };
    c.press('[data-herb]', (b) => show(b.dataset.herb));
    show('reetha');
    c.demo(async (d) => { for (const h of ['neem', 'haldi', 'kesar']) { await d.tap(`[data-herb="${h}"]`); await d.wait(1500); } });
  },
};
