// The first line of the morning says what matters and what still needs somebody. One press deals
// with it, and the sentence, the sun and the figure change together. The sun stands for the goal:
// the dashed line is all of it. The other trades speak the words of the project's own page.
import { again, css, html } from '../../kit.js';
import words from '../../../sites/daybreak.words.js';
import store, { ic, sun } from './_store.js';

const LIST = [
  { trade: 'Sales', lines: ['Kitchen carried the week.', 'Stores has not reported yet.'], goal: 'This week’s goal', part: 68, of: 'there', press: 'Add the missing file', done: 'Every channel is in.', better: 86 },
  ...words.mornings,
];
export default {
  store,
  css: css`
.day { position: absolute; inset: 0; overflow: hidden; color: #fff; --part: .68; }
.warm { position: absolute; inset: 0; background: radial-gradient(74% 110% at 94% 82%, #ffb867 0, #ff9854b3 30%, #f06e8c5c 62%, transparent); opacity: clamp(0, calc(var(--part) * 1.5 - .72), 1); }
.goal, .part { position: absolute; right: 20px; width: 118px; text-align: center; } .goal { top: 56px; border-top: 1.5px dashed #ffffff9e; } .goal span { position: absolute; left: -24px; right: -24px; bottom: 8px; font-size: 14px; line-height: 1; white-space: nowrap; }
.sun { right: 79px; top: 0; transform: translateY(calc(82px + (1 - var(--part)) * 132px)); } .sun > i { scale: .78; } .part { top: 0; transform: translateY(calc(124px + (1 - var(--part)) * 132px)); font-size: 14px; line-height: 1.2; } .part b { display: block; font-size: 23px; font-weight: 640; letter-spacing: -.03em; line-height: 1.1; font-variant-numeric: tabular-nums; }
.hello { position: absolute; left: 24px; top: 24px; font-size: 15px; line-height: 1.35; color: #ffffffe6; } .hello b { display: block; font-weight: 500; }
.foot { position: absolute; left: 24px; right: 24px; bottom: 24px; }
.say { display: grid; justify-items: start; min-height: 2.1em; align-content: end; font: 650 clamp(33px, 10.4cqw, 44px)/1.04 var(--head); letter-spacing: -.022em; } .say p { grid-column: 1; grid-row: calc(var(--n) + 1); text-wrap: balance; transform-origin: 0 100%; }
/* what needs you is underlined in amber; once it is dealt with, in lime */
.say .need span { background: linear-gradient(var(--under, #ffb042), var(--under, #ffb042)) 0 88% / 100% .2em no-repeat; -webkit-box-decoration-break: clone; box-decoration-break: clone; } .is-done .say { --under: #c8f23c; } .is-done .need span { color: #fff; }
.go { margin-top: 20px; min-width: 128px; } .go > span { transition: opacity .12s, translate .4s var(--pop); } .go > i { position: absolute; inset: 0; display: grid; place-items: center; opacity: 0; translate: 0 50%; transition: opacity .12s, translate .4s var(--pop); } .go.is-in { background: var(--lime); color: #1a2700; } .go.is-in > span { opacity: 0; translate: 0 -50%; } .go.is-in > i { opacity: 1; translate: 0 0; }
.for { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-top: 24px; } .for > p { width: 100%; font-size: 14px; color: #ffffffd9; } .pick { gap: 7px; } .pick button { padding: 0 13px; font-size: 14.5px; }
@container stage (min-width: 750px) {
  .hello { left: 44px; top: 36px; font-size: 17px; } .hello b { display: inline; } .foot { left: 44px; right: 44px; bottom: 32px; } .say { max-width: calc(100% - 230px); font-size: clamp(40px, 6.1cqw, 78px); } .go { margin-top: 26px; height: 54px; font-size: 18px; } .for { margin-top: 32px; } .for > p { width: auto; font-size: 15px; } .pick button { padding: 0 17px; font-size: 15px; }
  .goal, .part { right: 72px; width: 160px; } .goal { top: 74px; } .goal span { bottom: 10px; font-size: 15.5px; } .sun { right: 152px; transform: translateY(calc(102px + (1 - var(--part)) * 250px)); } .sun > i { scale: 1.06; } .part { transform: translateY(calc(158px + (1 - var(--part)) * 250px)); font-size: 15.5px; } .part b { font-size: 30px; }
}`,
  html: html`<div class="day sky"><i class="warm"></i><p class="goal"><span></span></p>${sun}<p class="part"><b></b><span></span></p>
<p class="hello">Good morning. <b>Friday, 8:00</b></p>
<div class="foot"><div class="say" aria-live="polite"></div><button class="go"><span></span><i>${ic.tick(24)}</i></button>
<div class="for"><p id="for">Yours could open with</p><div class="pick" role="radiogroup" aria-labelledby="for">${LIST.map(({ trade }, i) => `<button role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" data-i="${i}">${trade}</button>`).join('')}</div></div></div></div>`,
  start(c) {
    const day = c.$('.day'), say = c.$('.say'), act = c.$('.go'), pct = c.$('.part b'), all = c.$$('.pick button');
    let on = 0, part = LIST[0].part, stop = null, done = false, later = [];
    const put = (x) => { part = x; day.style.setProperty('--part', (x / 100).toFixed(4)); pct.textContent = `${Math.round(x)}%`; };
    const rise = (to) => { stop?.(); stop = c.glide('land', part, to, put, () => { stop = null; }); again(c.$('.sun i'), 'is-landing'); };
    // the lines there are leave upwards, and the new ones come up from under them
    const speak = (lines, from = 0, first) => {
      for (const p of c.$$('.say p:not(.is-old)')) if (+p.style.getPropertyValue('--n') >= from) { p.className = 'is-old'; p.setAttribute('aria-hidden', true); p.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-.4em) scaleY(.7)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).onfinish = () => p.remove(); }
      lines.forEach((text, n) => {
        if (n < from) return;
        const p = document.createElement('p'); p.style.setProperty('--n', n); p.className = n ? 'need' : ''; p.innerHTML = `<span>${text}</span>`; say.append(p);
        if (!first) p.animate([{ opacity: 0, transform: 'translateY(.7em) scaleY(.5)' }, { opacity: 1, offset: .25 }, { transform: 'translateY(-.05em) scaleY(1.08)', offset: .48 }, { transform: 'translateY(.02em) scaleY(.975)', offset: .72 }, { transform: 'none' }], { duration: 600, delay: 60 + n * 70, fill: 'backwards' });
      });
    };
    const show = (n, first) => {
      const m = LIST[n]; on = n; done = false; later.splice(0).forEach((f) => f());
      all.forEach((b, i) => { b.setAttribute('aria-checked', i === n); b.tabIndex = i === n ? 0 : -1; });
      day.classList.remove('is-done'); act.classList.remove('is-in', 'is-quiet'); act.firstElementChild.textContent = m.press;
      c.$('.goal span').textContent = m.goal; c.$('.part span').textContent = m.of;
      speak(m.lines, 0, first); if (first) put(m.part); else rise(m.part);
    };
    const deal = () => {
      const m = LIST[on]; done = true; day.classList.add('is-done'); act.classList.add('is-in');
      later = [c.after(170, () => { speak([m.lines[0], m.done], 1); rise(m.better); }), c.after(1700, () => { act.firstElementChild.textContent = 'Start again'; act.classList.remove('is-in'); act.classList.add('is-quiet'); })];
    };
    c.press('.go', () => { if (!done) deal(); else if (act.classList.contains('is-quiet')) show(on); });
    c.press('.pick button', (b) => show(+b.dataset.i));
    c.on(c.$('.pick'), 'keydown', (e) => { const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); show((on + by + all.length) % all.length); all[on].focus(); } });
    show(0, true);
    c.demo(async (d) => { await d.wait(300); await d.tap('.go'); await d.wait(2300); await d.tap(all[2]); await d.wait(1500); await d.tap('.go'); });
  },
};
