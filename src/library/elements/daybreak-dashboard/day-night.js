// Five screens made from one set, so one switch turns all of them. The one nearest the switch
// goes first. Each screen is a few boxes: [left, top, width, height in percent, what it is].
import { css, html } from '../../kit.js';
import store from './_store.js';

const RAIL = [0, 0, 9, 100, 'rail'], HEAD = [14, 9, 32, 7, 'ink'];
const SCREENS = [
  [RAIL, [13, 7, 83, 50, 'sky'], [18, 16, 40, 8, 'white'], [18, 29, 32, 8, 'white'], [78, 15, 9, 15, 'dot'], [13, 62, 25, 31, 'box'], [42, 62, 25, 31, 'box'], [71, 62, 25, 31, 'box'], [46, 76, 4, 12, 'blue'], [52, 70, 4, 18, 'blue'], [58, 79, 4, 9, 'blue'], [17, 71, 14, 7, 'ink'], [75, 70, 13, 5, 'soft'], [75, 80, 17, 5, 'soft']],
  [[0, 0, 100, 100, 'sky'], [9, 13, 26, 6, 'white'], [9, 26, 46, 19, 'white'], [9, 60, 50, 7, 'lime'], [9, 73, 33, 7, 'pale'], [9, 86, 19, 7, 'pale'], [72, 48, 14, 23, 'dot']],
  [RAIL, HEAD, [14, 23, 27, 70, 'blue'], [43, 23, 28, 37, 'deep'], [43, 63, 28, 30, 'amber'], [73, 23, 23, 30, 'deep'], [73, 56, 12, 37, 'blue'], [87, 56, 9, 17, 'soft'], [87, 76, 9, 17, 'soft']],
  [RAIL, HEAD, [14, 26, 82, 9, 'days'], [14, 40, 82, 9, 'days'], [14, 54, 82, 9, 'days'], [79.58, 54, 16.42, 9, 'gone'], [14, 68, 82, 9, 'days'], [14, 82, 82, 9, 'days']],
  [RAIL, HEAD, ...[26, 22, 17, 13, 8].flatMap((w, i) => [[14, 27 + i * 14, 22, 5, 'ink'], [44, 27 + i * 14, 11, 5, 'soft'], [63, 27 + i * 14, w, 5, i === 3 ? 'amber' : 'blue']])],
];
export default {
  store,
  css: css`
.set { position: absolute; inset: 18px; display: grid; grid-template: repeat(3, minmax(0, 1fr)) / repeat(2, minmax(0, 1fr)); gap: 10px; } .all::before { content: ''; position: absolute; inset: 0; background: #e9ecf9; opacity: 0; transition: opacity .35s .1s; } .is-light::before { opacity: 1; }
.win { position: relative; overflow: hidden; border-radius: 12px; background: var(--w-bg); box-shadow: 0 0 0 1px var(--w-edge); transform-origin: 50% 100%; --w-bg: #0c1122; --w-edge: #ffffff21; --w-rail: #0a0d19; --w-box: #1a2036; --w-ink: #e6eaf8; --w-soft: #4d5677; --w-days: #2f458f; --w-deep: #263f9c; } .is-light .win { --w-bg: #fbfbff; --w-edge: #141c4629; --w-rail: #e4e7f5; --w-box: #fff; --w-ink: #1c2340; --w-soft: #b7bfd9; --w-days: #a9baff; --w-deep: #8ba3ff; }
.win div { position: absolute; inset: 0; } .win, .win i { transition: background-color .26s calc((4 - var(--n)) * 70ms); } .win i { position: absolute; border-radius: 2px; }
.rail { background: var(--w-rail); border-radius: 0 !important; } .ink { background: var(--w-ink); } .soft { background: var(--w-soft); } .box { background: var(--w-box); border-radius: 5px !important; } .blue { background: #4468f2; } .deep { background: var(--w-deep); } .amber { background: #ff9a4a; } .lime { background: #c8f23c; } .white { background: #fff; } .pale { background: #ffffff80; }
.win .sky { border-radius: 6px; } .win:nth-child(2) .sky { border-radius: 0; } .dot { height: auto !important; aspect-ratio: 1; border-radius: 50% !important; background: #fff; box-shadow: 0 0 12px 4px #ffd6aabf; } .days { background-color: var(--w-days); -webkit-mask: repeating-linear-gradient(90deg, #000 0 5.6%, transparent 5.6% 7.27%); mask: repeating-linear-gradient(90deg, #000 0 5.6%, transparent 5.6% 7.27%); } .gone { background-color: #f9667a; -webkit-mask: repeating-linear-gradient(90deg, #000 0 27.96%, transparent 27.96% 36.3%); mask: repeating-linear-gradient(90deg, #000 0 27.96%, transparent 27.96% 36.3%); }
/* the knob is a moon, and the sun when it is light */
.switch { display: grid; place-items: center; border-radius: 12px; background: #ffffff0b; box-shadow: inset 0 0 0 1px #ffffff14; transition: scale .4s var(--pop), background-color .3s, box-shadow .3s; } .is-light .switch { background: #fff8; box-shadow: inset 0 0 0 1px #141c461f; } .switch:is(:active, .is-down) { scale: .95; transition-duration: .08s; } .switch:focus-visible { outline-color: currentColor; } .is-light .switch { color: #1c2340; }
.switch span { position: relative; display: block; width: 96px; height: 52px; border-radius: 26px; background: #2a3352; box-shadow: inset 0 0 0 1px #ffffff24; transition: background-color .3s; } .switch i { position: absolute; left: 6px; top: 6px; width: 40px; height: 40px; border-radius: 50%; overflow: hidden; background: #e9ecff; transition: translate .45s var(--pop), background-color .3s; } .switch i::after { content: ''; position: absolute; left: 13px; top: -6px; width: 37px; height: 37px; border-radius: 50%; background: #2a3352; transition: translate .4s var(--pop), background-color .3s; } .is-light .switch span { background: #ffc58c; } .is-light .switch i { translate: 44px 0; background: #fff; } .is-light .switch i::after { translate: 38px -20px; background: #ffc58c; }
@container stage (min-width: 560px) { .set { inset: 24px; grid-template: repeat(2, minmax(0, 1fr)) / repeat(3, minmax(0, 1fr)); gap: 14px; } }`,
  html: html`<div class="set">${SCREENS.map((list, n) => `<div class="win" style="--n:${n}" aria-hidden="true"><div>${list.map(([x, y, w, h, kind]) => `<i class="${kind}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></i>`).join('')}</div></div>`).join('')}<button class="switch" role="switch" aria-checked="false" aria-label="Light screens"><span><i></i></span></button></div>`,
  start(c) {
    const all = c.$('.all'), key = c.$('.switch'), wins = c.$$('.win');
    c.press('.switch', () => {
      const light = all.classList.toggle('is-light'); key.setAttribute('aria-checked', light);
      wins.forEach((w, n) => w.animate([{ transform: 'none' }, { transform: 'scale(1.05, .93)', offset: .2 }, { transform: 'translateY(-5%) scale(.98, 1.03)', offset: .48 }, { transform: 'translateY(1%) scale(1.01, .985)', offset: .74 }, { transform: 'none' }], { duration: 620, delay: (4 - n) * 70, easing: 'ease-out' }));
    });
    c.demo(async (d) => { await d.tap('.switch'); await d.wait(1900); await d.tap('.switch'); });
  },
};
