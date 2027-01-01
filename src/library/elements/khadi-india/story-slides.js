// Four rituals in one window. The photo slides inside the arch, the words rise beside it, and a
// thread is sewn under the name of the ritual for as long as it stays.
import { clamp, css, html, icon, pic, slides } from '../../kit.js';
import store from './_store.js';
import { RITUALS, item, itemCss, sw, thread, threadCss } from './_ritual.js';

const STAY = 6.5, N = RITUALS.length;
const shape = (d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 640" preserveAspectRatio="none"><path d="${d}"/></svg>`)}")`;
const text = (r, i) => html`<div class="tx" data-tx><span class="lab">Ritual 0${i + 1} · ${r.id}</span><h4 class="hf">${r.title}</h4><p>${r.text}</p>${item(r.item)}<div class="bt"><button class="btn btn-green" data-note="Opens the ${r.id} range">${sw}Shop ${r.id}</button><button class="btn btn-ivory" data-note="Opens the ${r.id} ritual">${sw}See the ritual</button></div></div>`;
export default {
  store,
  css: itemCss + threadCss + css`
.rit { position: absolute; inset: 26px; display: grid; grid-template-columns: minmax(0, 1fr) 470px; gap: 40px; align-items: center; padding: 0 64px 0 66px; border-radius: 36px; --r: 36px; --si: 10px; }
.txs { display: grid; } .tx { grid-area: 1 / 1; display: flex; flex-direction: column; align-items: flex-start; gap: 17px; visibility: hidden; } .tx.is-on { visibility: visible; } .tx .lab { color: #a3122a; } .tx h4 { max-width: 11em; font-size: 55px; line-height: 1; letter-spacing: -.01em; text-wrap: balance; } .tx p { max-width: 30em; font-size: 17px; line-height: 1.55; color: #2b2a25; } .bt { display: flex; gap: 12px; }
.go { display: grid; grid-template-columns: repeat(4, 1fr) 44px; gap: 14px; align-items: end; margin-top: 26px; } .sg { min-height: 44px; display: grid; align-content: end; gap: 10px; padding-bottom: 5px; text-align: left; color: #6a6357; transition: color .2s; } .sg span { font-size: 12px; letter-spacing: .06em; text-transform: uppercase; white-space: nowrap; } .sg:is(:hover, .is-over, [aria-current='true']) { color: #10231a; } .sg i { font-style: normal; } .sg[aria-current='true'] { --pin: 1; } .hold { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; color: #10231a; } .hold:is(:hover, .is-over) { background: #10231a12; } .hold .play { display: none; } .hold[aria-pressed='true'] .play { display: block; } .hold[aria-pressed='true'] .pause { display: none; }
.aw { position: relative; height: 588px; filter: drop-shadow(0 16px 22px #2a17032b); } .out, .arch { position: absolute; } .out { inset: 0 9px 16px; } .arch { left: 27px; right: 27px; top: 26px; bottom: 30px; overflow: hidden; background: #efe4d2; cursor: grab; } .arch:active { cursor: grabbing; } .out { -webkit-mask: ${shape('M0 640V240C0 120 110 52 250 0C390 52 500 120 500 240V640Z')} 0 0 / 100% 100%; mask: ${shape('M0 640V240C0 120 110 52 250 0C390 52 500 120 500 240V640Z')} 0 0 / 100% 100%; } .arch { -webkit-mask: ${shape('M0 640V240C0 120 110 52 250 0C390 52 500 120 500 240V640Z')} 0 0 / 100% 100%; mask: ${shape('M0 640V240C0 120 110 52 250 0C390 52 500 120 500 240V640Z')} 0 0 / 100% 100%; }
.strip { display: flex; height: 100%; } .sl { flex: none; width: 100%; height: 100%; overflow: hidden; } .sl img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; transform: scale(calc(1.17 - .13 * var(--z, 1))) translate(calc((1 - var(--z, 1)) * var(--w, 2%)), calc((1 - var(--z, 1)) * 1.5%)); -webkit-user-drag: none; user-select: none; } .sl:nth-child(even) { --w: -2%; }
.sew { position: absolute; left: 27px; top: 26px; width: calc(100% - 54px); height: calc(100% - 56px); overflow: visible; pointer-events: none; } .sew path { fill: none; stroke: #fff8e8f2; stroke-width: 1.8; stroke-dasharray: 6 5; stroke-linecap: round; vector-effect: non-scaling-stroke; } .cap { position: absolute; right: 16px; bottom: 36px; padding: 6px 10px; border-radius: 9px; background: #fffdf8f0; font-size: 11.5px; } .ledge { position: absolute; left: 0; right: 0; bottom: 0; height: 24px; border-radius: 8px; } .ledge::after { content: ''; position: absolute; left: 10px; right: 10px; top: 11px; height: 1.5px; background: repeating-linear-gradient(90deg, #7a0e1e 0 5px, #0000 5px 9.5px); }
@container stage (min-width: 750px) and (max-width: 1100px) { .rit { grid-template-columns: minmax(0, 1fr) 41%; gap: 34px; padding: 0 34px 0 38px; } .tx { gap: 15px; } .tx h4 { font-size: clamp(38px, 4.5cqw, 48px); } .tx p { font-size: 15.5px; } .bt { flex-wrap: wrap; gap: 10px; } .aw { height: min(588px, 54cqw); } .go { gap: 10px; margin-top: 20px; } .sg span { font-size: 11px; letter-spacing: .02em; } .sg i.nr { display: none; } }
@container stage (max-width: 749px) {
  .rit { inset: 10px; display: flex; flex-direction: column; align-items: stretch; gap: 14px; padding: 18px 20px 14px; border-radius: 26px; --r: 26px; --si: 7px; } .aw { order: -1; flex: 1; width: min(290px, 100%); height: auto; min-height: 0; margin: 0 auto; } .arch, .sew { left: 17px; right: 17px; top: 17px; } .arch { bottom: 22px; } .sew { width: calc(100% - 34px); height: calc(100% - 39px); } .cap { right: 10px; bottom: 28px; font-size: 10.5px; } .ledge { height: 18px; } .ledge::after { top: 8px; }
  .tx { gap: 9px; } .tx h4 { font-size: 29px; } .tx p { font-size: 14px; line-height: 1.45; } .bt { gap: 8px; } .bt .btn { height: 44px; padding: 0 16px; font-size: 14px; } .go { gap: 9px; margin-top: 8px; } .sg span { font-size: 10.5px; letter-spacing: 0; } .sg i.nr { display: none; }
}`,
  html: html`<section class="rit fab-ivory st" aria-roledescription="carousel" aria-label="Rituals">${sw}<div><div class="txs">${RITUALS.map(text).join('')}</div>
<div class="go">${RITUALS.map((r, i) => `<button class="sg" data-go="${i}"><span class="mono"><i class="nr">0${i + 1} · </i>${r.id}</span>${thread}</button>`).join('')}<button class="hold" aria-pressed="false" aria-label="Hold the slide"><span class="pause">${icon('M9 6v12M15 6v12', 18, 2)}</span><span class="play">${icon('M8 5.5v13l10-6.5z', 18, 1.8)}</span></button></div></div>
<div class="aw"><div class="out fab-haldi"></div><div class="arch"><div class="strip">${RITUALS.map((r) => `<div class="sl"><img src="${pic(r.pic)}" alt=""></div>`).join('')}</div></div><svg class="sew" viewBox="0 0 500 640" preserveAspectRatio="none" aria-hidden="true"><path d="M14 626V244C14 132 118 66 250 16C382 66 486 132 486 244V626Z"/></svg><span class="cap mono" data-cap></span><div class="ledge fab-haldi"></div></div></section>`,
  start(c) {
    const tx = c.$$('[data-tx]'), seg = c.$$('.sg'), sl = c.$$('.sl'), cap = c.$('[data-cap]'), hero = c.$('.rit'), hold = c.$('.hold');
    let now = -1, t = 0, over = false, held = c.calm;
    const show = (i) => {
      now = i; t = 0; cap.textContent = RITUALS[i].cap;
      tx.forEach((x, k) => { x.classList.toggle('is-on', k === i); x.inert = k !== i; }); seg.forEach((s, k) => { s.setAttribute('aria-current', k === i); s.style.setProperty('--p', k < i ? 1 : 0); });
      if (!c.calm) [...tx[i].children].forEach((el, k) => el.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 720, delay: k * 50, easing: 'cubic-bezier(.2, .9, .3, 1.1)', fill: 'backwards' }));
    };
    const s = slides(c, '.strip', show), go = (i) => s.go((i + N) % N);
    c.press('[data-go]', (b) => { if (+b.dataset.go !== now) go(+b.dataset.go); else t = 0; });
    c.press('.hold', () => { held = !held; hold.setAttribute('aria-pressed', held); });
    c.on(hero, 'pointerenter', (e) => { over = e.pointerType === 'mouse'; }); c.on(hero, 'pointerleave', () => { over = false; });
    c.on(hero, 'keydown', (e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!by || !e.target.closest('.sg')) return; e.preventDefault(); go(now + by); if (e.isTrusted) seg[now].focus({ preventScroll: true }); });
    hold.setAttribute('aria-pressed', held);
    if (c.calm) { seg[0].style.setProperty('--p', 1); return; }
    // the clock stands while somebody reads: a mouse over it, the keyboard in it, or "hold"
    c.frame((dt) => {
      if (!(held || over || c.root.activeElement)) t += dt / STAY;
      seg[now].style.setProperty('--p', clamp(t).toFixed(4)); sl[now].style.setProperty('--z', (1 - (1 - clamp(t * 0.8)) ** 2).toFixed(4));
      if (t >= 1) go(now + 1);
    });
    c.demo(async (d) => { await d.wait(2200); await d.tap('[data-go="1"]'); await d.wait(2600); await d.tap('[data-go="2"]'); });
  },
};
