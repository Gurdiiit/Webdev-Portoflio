// The best sellers hung on a thread. Each hangs from its own knot and swings by its own
// weight; push one and its neighbours feel it. The cloth, thread and cards are the theme's.
import { css, html, pic } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { PACKS } from './_home.js';
import { herb } from './_herbs.js';

// f: how far along the thread, w: width, len: length of its own thread, then the same for phones
const HUNG = [
  { f: 0.13, w: 170, len: 40, kind: 'green', herb: 'reetha' },
  { f: 0.31, w: 208, len: 34, kind: 'mal', pack: 0, fm: 0.27, wm: 146, lenm: 30 },
  { f: 0.5, w: 176, len: 24, kind: 'haldi', herb: 'amla' },
  { f: 0.69, w: 208, len: 34, kind: 'mal', pack: 1, fm: 0.74, wm: 146, lenm: 64 },
  { f: 0.87, w: 170, len: 40, kind: 'raw', herb: 'neem' },
];
const BEADS = [0.05, 0.22, 0.405, 0.595, 0.78, 0.95];
const card = (h, i) => html`<div class="hang${h.fm ? '' : ' dsk'}" data-i="${i}" style="--f:${h.f};--w:${h.w}px;--len:${h.len}px;--fm:${h.fm ?? 0.5};--wm:${h.wm ?? 100}px;--lenm:${h.lenm ?? 20}px"><div class="hang-in"><i class="hang-th"></i><i class="hang-knot"></i><div class="hang-card k-${h.kind}">${sw}<i class="cross a"></i><i class="cross b"></i>${h.herb ? herb(h.herb) : `<i class="ph" style="background-image:url(${pic(PACKS[h.pack].pic)})"></i>`}</div></div></div>`;
export default {
  store,
  css: css`
.hero { height: 100%; } .hang { animation: none; will-change: transform; } .hang-in { animation: none; } .hang-card { touch-action: pan-y; cursor: grab; } .hang:hover .hang-card { transform: none; } .hang-card .ph { mix-blend-mode: multiply; }
.words { position: absolute; left: 0; right: 0; bottom: 120px; text-align: center; font: 500 30px/1.2 var(--hf); } .bead { animation: none; } .hero-line .mk { display: none; }
@container stage (max-width: 749px) { .words { bottom: 112px; font-size: 22px; padding: 0 30px; } }
@container stage (max-width: 749px) and (max-height: 499px) { .words { bottom: 100px; font-size: 18px; padding: 0; white-space: nowrap; } .hang { --wm: 124px !important; } .hang[data-i="1"] { --lenm: 18px !important; } .hang[data-i="3"] { --lenm: 34px !important; } }
@container stage (max-height: 385px) { .words { display: none; } }
@container stage (min-width: 750px) and (max-height: 545px) { .words { display: none; } }`,
  html: html`<section class="hero"><div class="hero-cloth hero-g-ivory"></div><svg class="hero-line" viewBox="0 0 100 150" preserveAspectRatio="none" style="height:150px" aria-hidden="true"><path class="tw" d="M0,26 Q50,150 100,26"/><path class="th" d="M0,26 Q50,150 100,26"/></svg>
${BEADS.map((f, i) => `<i class="bead${i % 2 ? ' r' : ''}" style="--f:${f}"></i>`).join('')}${HUNG.map(card).join('')}<p class="words">Herbal care, handmade in Kashipur</p><div class="hero-sel"><button class="btn btn-green hero-cta" data-note="Goes to the best sellers">${sw}Shop Best Sellers${ic('arrow', 18)}</button></div></section>`,
  start(c) {
    const hung = c.$$('.hang').map((el) => ({ el, a: 0, v: 0, held: null }));
    let asleep = false;
    const wake = () => { asleep = false; };
    hung.forEach((h, i) => {
      const len = () => h.el.offsetHeight || 240;
      let x0 = 0;
      c.drag(h.el.querySelector('.hang-card'), {
        start() { x0 = h.a; wake(); },
        move(m) { h.held = Math.max(-0.62, Math.min(0.62, x0 - Math.atan2(m.x, len()))); h.fling = -m.vx * 1000 / len(); wake(); },
        end() { if (h.held !== null) { h.v = Math.max(-5, Math.min(5, h.fling || 0)); h.held = null; } },
      });
      // a pointer that brushes past gives it a push the same way
      c.on(h.el, 'pointermove', (e) => { if (e.pointerType === 'mouse' && h.held === null && !e.buttons) { h.v -= Math.max(-14, Math.min(14, e.movementX)) * 0.012; wake(); } });
      h.k = 26 - (i % 3) * 3;
    });
    c.frame((dt) => {
      if (asleep) return;
      let still = true;
      for (let n = 0; n < 2; n++) {
        const s = dt / 2;
        hung.forEach((h, i) => {
          if (h.held !== null) { h.a = h.held; h.v = 0; still = false; return; }
          const near = ((hung[i - 1]?.a ?? 0) + (hung[i + 1]?.a ?? 0)) * 0.5;
          h.v += (-Math.sin(h.a) * h.k + near * 1.8 - h.v * 1.15) * s;
          h.a += h.v * s;
          if (Math.abs(h.a) + Math.abs(h.v) > 0.002) still = false;
        });
      }
      for (const h of hung) h.el.style.transform = `rotate(${(h.a * 57.3).toFixed(2)}deg)`;
      asleep = still;
    });
    c.demo(async (d) => { hung.forEach((h, i) => { h.v = 1.5 - i * 0.35; }); wake(); await d.wait(1500); });
  },
};
