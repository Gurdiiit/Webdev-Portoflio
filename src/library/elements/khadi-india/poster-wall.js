// Nine posters on three strips of cloth, drifting past each other. They stop for the pointer, and
// hurry a little when the page is scrolled.
import { css, html, icon, pic } from '../../kit.js';
import store, { sw } from './_store.js';

const POSTERS = ['Heena-Amla & Honey Shampoo', 'Orange & Aloe Vera Face Wash', 'Lavender & Jasmine Bubble Bath', 'Bhringraj & Buransh Hair Oil', 'Kesar, Aloe Vera & Honey Cream', 'Lemon, Rose & Honey Face Wash', 'Almond & Olive Massage Oil', 'Aloe & Jojoba Conditioner', 'Rose Sandal & Honey Shampoo'];
const one = (i, twice) => `<a href="#" class="tile st" aria-label="${POSTERS[i]}"${twice ? ' aria-hidden="true" tabindex="-1"' : ''} data-note="Opens ${POSTERS[i]}"><img src="${pic(`khadi-poster-${i + 1}`)}" alt="">${sw}</a>`;
const col = (k) => { const at = [0, 1, 2].map((j) => k * 3 + j); return `<div class="col">${[0, 1].map((twice) => at.map((i) => one(i, twice)).join('')).join('')}</div>`; };
const teeth = (up) => css`-webkit-mask: linear-gradient(#000 0 0) ${up} / 100% 4px no-repeat, conic-gradient(from ${up === 'top' ? '-45deg at 50% 100%' : '135deg at 50% 0'}, #000 90deg, #0000 0) 0 ${up === 'top' ? '4px' : 'calc(100% - 4px)'} / 14px 8px repeat-x; mask: linear-gradient(#000 0 0) ${up} / 100% 4px no-repeat, conic-gradient(from ${up === 'top' ? '-45deg at 50% 100%' : '135deg at 50% 0'}, #000 90deg, #0000 0) 0 ${up === 'top' ? '4px' : 'calc(100% - 4px)'} / 14px 8px repeat-x;`;
export default {
  store,
  css: css`
.hw { position: absolute; inset: 24px 40px; display: grid; grid-template-columns: 370px minmax(0, 1fr); gap: 52px; align-items: center; } .tx { display: flex; flex-direction: column; align-items: flex-start; gap: 17px; } .tx .lab { color: #a3122a; } .tx h4 { font-size: 53px; line-height: .98; } .tx h4 em { color: #a3122a; font-weight: 400; } .tx p { font-size: 16.5px; line-height: 1.6; color: #2b2a25; }
.cols { position: relative; height: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; padding: 0 16px; overflow: hidden; border-radius: 30px; } .col { display: flex; flex-direction: column; gap: 16px; will-change: transform; } .tile { position: relative; display: block; flex: none; aspect-ratio: 1; border-radius: 22px; overflow: hidden; --r: 22px; --si: 6px; --sc: #a3122a8c; background: #fff; transition: transform .5s cubic-bezier(.3, 1.4, .5, 1); } .tile img { width: 100%; height: 100%; object-fit: cover; } .tile:is(:hover, .is-over) { transform: scale(1.035) rotate(-.7deg); z-index: 2; } .tile:is(:active, .is-down) { transform: scale(.97); }
.edge { position: absolute; z-index: 3; left: 0; right: 0; height: 12px; pointer-events: none; } .edge.t { top: 0; ${teeth('top')} } .edge.b { bottom: 0; ${teeth('bottom')} }
.hold { position: absolute; z-index: 4; right: 14px; bottom: 24px; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #fffdf8; box-shadow: 0 0 0 1px #10231a2e, 0 6px 14px #10231a2e; } .hold .play { display: none; } .hold[aria-pressed='true'] .play { display: block; } .hold[aria-pressed='true'] .pause { display: none; }
@container stage (max-width: 749px) { .hw { inset: 18px 14px 14px; grid-template-columns: 1fr; grid-template-rows: auto 1fr; gap: 18px; } .tx { gap: 11px; } .tx h4 { font-size: 35px; } .tx p { font-size: 15px; line-height: 1.5; } .cols { gap: 9px; padding: 0 9px; border-radius: 22px; } .col { gap: 9px; } .tile { border-radius: 13px; --r: 13px; --si: 4px; } .hold { right: 10px; bottom: 20px; } }`,
  html: html`<section class="hw"><div class="tx"><span class="lab">Herbal Range · 9 hero products</span><h4 class="hf"><em>Nurtured</em> in the lap of the Himalayas</h4><p>Shampoos, face washes, bath, creams and oils from the foothills of Uttarakhand, each with its key herbs on the label.</p><button class="btn btn-green" data-note="Opens the Herbal Range">${sw}Shop the Herbal Range</button></div>
<div class="cols fab-raw"><i class="edge t fab-haldi"></i><i class="edge b fab-haldi"></i>${[0, 1, 2].map(col).join('')}<button class="hold" aria-pressed="false" aria-label="Hold the posters"><span class="pause">${icon('M9 6v12M15 6v12', 18, 2)}</span><span class="play">${icon('M8 5.5v13l10-6.5z', 18, 1.8)}</span></button></div></section>`,
  start(c) {
    const cols = c.$$('.col'), wall = c.$('.cols'), hold = c.$('.hold'), RATE = [1, -0.86, 1.12];
    let turn = 0, size = 1, gap = 16, speed = 0, push = 0, was = null, over = false, held = c.calm;
    const draw = () => cols.forEach((el, i) => { const y = (((turn * RATE[i] + i * 0.31) % 1) + 1) % 1; el.style.transform = `translate3d(0,${(-y * size).toFixed(1)}px,0)`; });
    c.size(() => { gap = parseFloat(getComputedStyle(cols[0]).rowGap); size = (cols[0].offsetHeight + gap) / 2; draw(); });
    c.press('.hold', () => { held = !held; hold.setAttribute('aria-pressed', held); }); hold.setAttribute('aria-pressed', held);
    c.on(wall, 'pointerover', (e) => { over = e.pointerType === 'mouse' && !e.target.closest('.hold'); }); c.on(wall, 'pointerleave', () => { over = false; });
    if (c.calm) return;
    c.travel((t) => { if (was !== null) push = Math.min(1, push + Math.abs(t - was) * 9); was = t; });
    c.frame((dt) => { const want = held || over || c.$('.tile:focus-visible') ? 0 : 1 + push * 3.4; speed += (want - speed) * Math.min(1, dt * 5); push *= Math.exp(-dt * 2.2); turn += (speed * dt) / 30; draw(); });
  },
};
