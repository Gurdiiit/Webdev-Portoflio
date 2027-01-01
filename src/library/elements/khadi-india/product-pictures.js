// The bottle, what goes into it, and the label big enough to read. A swipe apart, and the
// needle underneath sews along as they move.
import { css, html, pic, slides } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { LATIN, herb } from './_herbs.js';
import { P } from './_product.js';

const HERBS = ['reetha', 'amla', 'tulsi', 'neem'];
const needle = '<svg class="needle" viewBox="0 0 26 16" aria-hidden="true"><path d="M1 8h20" stroke="#8d9296" stroke-width="2.4" stroke-linecap="round"/><path d="m20 5.6 5.5 2.4L20 10.4z" fill="#8d9296"/><ellipse cx="4" cy="8" rx="2.6" ry="1" fill="#fbf8f2"/></svg>';
export default {
  store,
  css: css`
.g { position: absolute; inset: 22px 22px 20px; display: grid; grid-template-columns: 78px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; gap: 14px; }
.thumbs { display: grid; align-content: start; gap: 11px; } .thumb { width: 78px; height: 78px; overflow: hidden; display: grid; place-items: center; background-color: #fffdf8; } .thumb img { height: 66px; mix-blend-mode: multiply; } .thumb .bot { height: 56px; } .thumb[aria-current='true'] { --so: 1; } .thumb small { font: 600 7px/1.35 var(--bf); letter-spacing: .02em; color: #4f483f; width: 54px; text-align: left; }
.view { position: relative; border-radius: 26px; overflow: hidden; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1f; } .track { display: flex; gap: 0; height: 100%; padding: 0; overflow: visible; cursor: grab; } .track > * { flex: 0 0 100%; height: 100%; } .track img { pointer-events: none; }
.a { display: grid; place-items: center; } .a img { height: 95%; mix-blend-mode: multiply; } .view .tag { left: 16px; top: 16px; }
.b { display: grid; grid-template: repeat(2, minmax(0, 1fr)) / 1fr 1fr; gap: 1px; background: #10231a1c; } .b > div { display: grid; grid-template-rows: minmax(0, 1fr) auto auto; justify-items: center; padding: 14px 8px 16px; background: #fbf8f2 var(--tx-khadi-ivory) 0 0 / 240px; text-align: center; } .b .bot { height: 100%; min-height: 0; } .b b { font-size: 16px; } .b i { font: italic 400 13.5px/1.2 var(--hf); color: #4f483f; }
.ink { fill: none; stroke: #10231a; stroke-width: 1.5; } .sew { fill: none; stroke: #a3122a; stroke-width: 3; }
.c { display: grid; place-items: center; padding: 24px; background: #e9a21b var(--tx-haldi) 0 0 / 260px; } .label { padding: 20px 24px; background: #f8efbf; box-shadow: inset 0 0 0 1.5px #10231a, inset 0 0 0 5px #f8efbf, inset 0 0 0 6px #10231a80; text-align: center; font: 600 12.5px/1.5 var(--bf); max-width: 330px; } .label h4 { font: 500 23px/1.1 var(--hf); } .label p + p, .label h4 + p { margin-top: 9px; } .label small { display: block; margin-top: 10px; font-size: 13px; font-weight: 700; }
.run { grid-column: 2; position: relative; height: 16px; } .run::before { content: ''; position: absolute; left: 0; right: 0; top: 7px; height: 1.5px; background: repeating-linear-gradient(90deg, #10231a40 0 5px, transparent 5px 9.5px); } .run i { position: absolute; left: 0; top: 6.5px; height: 2.5px; width: 100%; transform-origin: 0 50%; background: repeating-linear-gradient(90deg, #a3122a 0 5px, transparent 5px 9.5px); clip-path: inset(0 calc(100% - var(--w, 0%)) 0 0); transition: clip-path .5s cubic-bezier(.3, 1.2, .5, 1); } .needle { position: absolute; left: var(--w, 0%); top: 0; width: 26px; height: 16px; margin-left: -4px; transition: left .5s cubic-bezier(.3, 1.2, .5, 1); }
@container stage (max-width: 749px) { .g { inset: 14px 14px 14px; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto auto; gap: 12px; } .thumbs { order: 1; display: flex; } .thumb { width: 62px; height: 62px; } .thumb img { height: 52px; } .thumb .bot { height: 44px; } .thumb small { font-size: 5.5px; width: 42px; } .run { grid-column: 1; order: 2; } }`,
  html: html`<div class="g"><div class="thumbs" role="group" aria-label="Pictures"><button class="thumb" aria-label="The bottle">${sw}<img src="${pic(P.pic)}" alt=""></button><button class="thumb" aria-label="What goes in">${sw}${herb('reetha')}</button><button class="thumb" aria-label="The label">${sw}<small>Reetha, madhu, tulsi, jatamansi, neem patra, amla, shikakai</small></button></div>
<div class="view"><div class="track"><div class="a"><img src="${pic(P.pic)}" alt="The bottle"></div><div class="b">${HERBS.map((h) => `<div>${herb(h)}<b>${LATIN[h][0]}</b><i>${LATIN[h][1]}</i></div>`).join('')}</div><div class="c"><div class="label"><h4>Herbal Shampoo</h4><p>Reetha &amp; Honey</p><p>Directions: gently massage the shampoo in hair, repeat if required.</p><p>Ingredients: reetha, madhu, tulsi, jatamansi, neem patra, amla, shikakai, methi, sugandhwala, preservatives, distilled water.</p><small>210 ml</small></div></div></div><span class="tag">${sw}Best seller</span></div>
<div class="run"><i></i>${needle}</div></div>`,
  start(c) {
    const thumbs = c.$$('.thumb'), run = c.$('.run');
    const g = slides(c, '.track', (i) => { thumbs.forEach((t, k) => t.setAttribute('aria-current', k === i)); run.style.setProperty('--w', `${[8, 50, 94][i]}%`); });
    c.press('.thumb', (b) => g.go(thumbs.indexOf(b)));
    c.demo(async (d) => { await d.tap(thumbs[1]); await d.wait(1300); await d.tap(thumbs[2]); await d.wait(1500); await d.tap(thumbs[0]); });
  },
};
