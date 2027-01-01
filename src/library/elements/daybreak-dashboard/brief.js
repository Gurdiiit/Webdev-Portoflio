// The Monday meeting in three chapters that play by themselves. A press on a bar at the top goes
// to that chapter, and the clock only runs while it can be seen. Sizes are counted in --u, one
// unit of the demo's window, so it is the same picture on a phone and on a wall.
import { again, clamp, css, html } from '../../kit.js';
import store, { ic, sun } from './_store.js';

const GREW = [['Kitchen', 1.2], ['Baby care', .7], ['Wellness', .4], ['Home', .3], ['Fragrance', .3]], LASTS = 3.4; // seconds a chapter stays
const LINE = [[0, 82], [44, 70], [88, 76], [132, 52], [176, 60], [220, 38], [264, 46], [308, 26], [352, 34], [396, 14], [440, 20], [500, 4]], path = LINE.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
const NAMES = ['Sales this week', 'Kitchen carried it', 'Seven rupees of ads'];
export default {
  store,
  css: css`
.show { --u: min(.28cqw, .2cqh); --l: 24px; position: absolute; inset: 0; overflow: hidden; color: #fff; }
.bars { position: absolute; z-index: 3; left: 16px; right: 16px; top: 2px; display: flex; gap: 6px; } .bars button { position: relative; flex: 1; height: 44px; } .bars i { position: absolute; left: 0; right: 0; top: 18px; height: 4px; border-radius: 2px; overflow: hidden; background: #ffffff42; transition: height .2s, top .2s; } .bars b { position: absolute; inset: 0; border-radius: 2px; background: #fff; transform-origin: 0 50%; transform: scaleX(var(--t, 0)); } .bars button:is(:hover, .is-over) i { top: 16px; height: 8px; border-radius: 4px; } .bars button:focus-visible { outline-offset: -4px; border-radius: 10px; }
section { position: absolute; inset: 0; opacity: 0; visibility: hidden; transition: opacity .12s, visibility 0s .12s; } section.is-on { opacity: 1; visibility: visible; transition: opacity .1s; }
.up { transform-origin: 0 100%; } .is-on .up { animation: br-up .62s calc(var(--n) * .065s + .04s) backwards; } @keyframes br-up { 0% { opacity: 0; transform: translateY(34px) scale(.95, 1.12); } 30% { opacity: 1; } 55% { transform: translateY(-3px) scale(1.005, .98); } 100% { transform: none; } } .is-still .up { animation: none; }
.of { position: absolute; left: var(--l); top: 62px; font-size: calc(var(--u) * 21); line-height: 1; } .sum { position: absolute; left: calc(var(--l) - 4px); top: calc(62px + var(--u) * 30); font-size: calc(var(--u) * 116); } .sum small { color: inherit; font-size: .42em; }
.than { position: absolute; left: var(--l); top: calc(62px + var(--u) * 158); font-size: calc(var(--u) * 25); font-weight: 500; letter-spacing: -.02em; line-height: 1.2; white-space: nowrap; } .than em { position: relative; isolation: isolate; font-style: normal; font-weight: 640; } .than em i { position: absolute; z-index: -1; left: -3px; right: -3px; bottom: 0; height: .28em; border-radius: 3px; background: #8a5cff00; } .than em i::after { content: ''; position: absolute; inset: 0; border-radius: 3px; background: #b9e62e; transform-origin: 0 50%; } .is-on .than em i::after { animation: br-wide .5s .5s var(--pop) backwards; } .is-still .than em i::after { animation: none; } @keyframes br-wide { from { transform: scaleX(0); } }
.line { position: absolute; left: var(--l); right: 52px; bottom: 96px; height: calc(100cqh - 62px - var(--u) * 200 - 96px); } .line svg { width: 100%; height: 100%; overflow: visible; } .line path { vector-effect: non-scaling-stroke; } .line .l { fill: none; stroke: #fff; stroke-width: 3.6; stroke-linecap: round; stroke-linejoin: round; clip-path: inset(-20px calc(100% - var(--w, 100%)) -20px -10px); }
.line .sun { left: var(--x, 100%); top: var(--y, 4%); } .line .sun > i { scale: .86; }
.dd .what { position: absolute; left: var(--l); right: 20px; top: 66px; font: 650 calc(var(--u) * 47)/1.02 var(--head); letter-spacing: -.022em; } .what span { display: block; }
.grew { position: absolute; left: var(--l); right: var(--l); top: calc(66px + var(--u) * 78); display: grid; gap: calc(var(--u) * 15); } .grew li { display: grid; grid-template: auto auto / 1fr auto; gap: 7px 12px; align-items: center; font-size: calc(var(--u) * 17.5); font-weight: 520; line-height: 1.1; white-space: nowrap; } .grew i { grid-area: 2 / 1 / 3 / 3; width: calc(var(--v) * 100%); height: calc(var(--u) * 17); border-radius: 99px; background: #ffffff80; transform-origin: 0 50%; } .grew li:first-child i { background: var(--lime); } .is-on .grew i { animation: br-grow .62s calc(var(--n) * .06s + .14s) cubic-bezier(.3, 1.4, .5, 1) backwards; } .is-still .grew i { animation: none; } @keyframes br-grow { from { transform: scaleX(0); } } .grew b { font-weight: 620; }
.ads { position: absolute; left: var(--l); bottom: 98px; width: min(calc(100cqh - 66px - var(--u) * 164 - 98px), 100cqw - 48px); display: grid; grid-template-columns: repeat(10, 1fr); gap: 5px; } .ads i { aspect-ratio: 1; border-radius: 22%; background: #ffffff3d; } .ads .is-ad { background: var(--down); } .is-on .ads i { animation: br-pop .5s calc(var(--d) * .024s + .05s) var(--pop) backwards; } .is-on .ads .is-ad { animation: br-pop .6s calc(var(--n) * .05s + .55s) var(--jelly) backwards; } .is-still .ads i { animation: none !important; } @keyframes br-pop { from { opacity: 0; transform: scale(.2); } }
.glow { z-index: 0; left: 90%; top: 88%; transition: left .9s var(--soft), top .9s var(--soft), opacity .25s; } .glow > i { scale: 1.5; } .at-0 .glow { opacity: 0; } .at-2 .glow { left: 100%; top: 99%; }
.go { position: absolute; z-index: 3; left: var(--l); bottom: 24px; min-width: 172px; } .go svg { flex: none; }
@container stage (max-width: 749px) { .sum { font-size: calc(var(--u) * 109); } }
@container stage (min-width: 750px) {
  .show { --u: min(.145cqw, .25cqh); --l: 48px; } .bars { left: 34px; right: 34px; top: 6px; gap: 10px; } .of { top: 74px; } .sum { top: calc(74px + var(--u) * 30); } .than { top: calc(74px + var(--u) * 168); } .line { right: 9cqw; left: 38cqw; bottom: 118px; height: auto; top: 150px; } .line .sun > i { scale: 1.2; }
  .dd .what { top: 80px; font-size: calc(var(--u) * 56); } .grew { top: calc(80px + var(--u) * 86); right: 24cqw; gap: calc(var(--u) * 13); } .grew li { display: flex; gap: 14px; height: calc(var(--u) * 24); font-size: calc(var(--u) * 19); } .grew span { width: 5.1em; } .grew i { order: 1; width: calc(var(--v) * (100% - 10.6em)); height: 84%; } .grew b { order: 2; }
  .dd .what--ads { top: 50%; margin-top: calc(var(--u) * -100); } .ads { left: auto; right: 12cqw; bottom: auto; top: 84px; width: calc(100cqh - 156px); gap: 8px; } .glow { left: 82%; top: 78%; } .at-2 .glow { left: 100%; top: 99%; } .go { bottom: 34px; }
}`,
  html: html`<div class="show sky at-0 is-still"><div class="bars" role="group" aria-label="Chapters">${NAMES.map((n, i) => `<button data-to="${i}" aria-label="${n}"><i><b></b></i></button>`).join('')}</div>
<span class="sun glow" aria-hidden="true"><i></i></span>
<section class="is-on"><p class="of up" style="--n:0">Sales this week</p><p class="big sum up" style="--n:1">₹24.6<small> L</small></p><p class="than up" style="--n:3"><em><i></i>Up 12%</em> on last week</p><div class="line" aria-hidden="true"><svg viewBox="0 0 500 90" preserveAspectRatio="none"><path class="l" d="${path}"/></svg>${sun}</div></section>
<section><h3 class="what up" style="--n:0">Kitchen carried it.</h3><ul class="grew">${GREW.map(([n, v], i) => `<li style="--n:${i}"><span class="up">${n}</span><i style="--v:${(v / 1.2).toFixed(3)}"></i><b class="up">+₹${v.toFixed(1)} L</b></li>`).join('')}</ul></section>
<section><h3 class="what what--ads"><span class="up" style="--n:0">₹7 of ads</span><span class="up" style="--n:1">behind every</span><span class="up" style="--n:2">₹100 sold.</span></h3><div class="ads" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i class="${i < 7 ? 'is-ad' : ''}" style="--d:${(i % 10) + Math.floor(i / 10)};--n:${i}"></i>`).join('')}</div></section>
<button class="go"></button></div>`,
  start(c) {
    const show = c.$('.show'), all = c.$$('section'), bars = c.$$('.bars button'), fill = c.$$('.bars b'), go = c.$('.go'), line = c.$('.line .l'), dot = c.$('.line .sun');
    let at = 0, t = 0, on = false, over = false;
    // the sun is the head of the line, and goes along it as it is drawn
    const draw = (k) => { const x = k * 500, i = Math.max(1, LINE.findIndex(([px]) => px >= x)), [ax, ay] = LINE[i - 1], [bx, by] = LINE[i], y = ay + ((x - ax) / (bx - ax)) * (by - ay); line.style.setProperty('--w', `${(k * 100).toFixed(2)}%`); dot.style.setProperty('--x', `${(k * 100).toFixed(2)}%`); dot.style.setProperty('--y', `${((y / 90) * 100).toFixed(2)}%`); };
    const write = (word, sign) => { go.innerHTML = `${sign}${word}`; };
    const say = () => (on ? write('Pause', ic.pause()) : over ? write('Play it again', ic.again()) : write(t || at ? 'Carry on' : 'Play the brief', ic.play(15)));
    const fills = () => fill.forEach((b, i) => b.style.setProperty('--t', i < at ? 1 : i > at ? 0 : clamp(t / LASTS)));
    const turn = (n) => { at = n; t = 0; over = false; show.classList.remove('is-still', 'at-0', 'at-1', 'at-2'); show.classList.add(`at-${n}`); all.forEach((s, i) => { s.classList.toggle('is-on', i === n); }); bars.forEach((b, i) => b.setAttribute('aria-current', i === n ? 'step' : 'false')); if (n === 0) again(c.$('.line .sun i'), 'is-landing'); fills(); };
    c.frame((dt) => {
      if (at === 0 && !show.classList.contains('is-still')) draw(on || t ? 1 - (1 - clamp((t - .1) / 1.1)) ** 3 : 1);
      if (!on) return; t += dt; fills();
      if (t >= LASTS) { if (at < 2) turn(at + 1); else { on = false; over = true; t = LASTS; say(); } }
    });
    c.press('.go', () => { if (on) on = false; else { if (over || (!at && !t)) turn(0); on = true; } say(); });
    c.press('[data-to]', (b) => { turn(+b.dataset.to); on = true; say(); });
    draw(1); fills(); say();
    c.demo(async (d) => { await d.tap('.go'); await d.wait(LASTS * 3000 + 500); });
  },
};
