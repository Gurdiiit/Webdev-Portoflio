// All three colours are photographed from the same spot, so the new one is drawn across the old
// and the frame changes colour where it stands. The code, the price and the thumbs go with it.
import { again, css, html, pic } from '../../kit.js';
import store from './_store.js';
import { COLOURS, COST, price } from './_product.js';

const SHOTS = ['shiva-02v-turned', 'shiva-02v-havana-turned', 'shiva-02v-grey-turned'];
const NAMES = ['Brown · 2581/O1', 'Brown · 2AU1/O1', 'Grey'], WORDS = ['Light brown Havana and blue', 'Dark brown Havana', 'Grey, with red tips'];
export default {
  store,
  css: css`
.w { position: absolute; inset: 20px; display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(300px, 1fr); gap: 44px; align-items: center; }
.view { position: relative; height: 100%; border-radius: 28px; background: #fff; overflow: hidden; } .view img { position: absolute; inset: 0; width: 100%; height: 100%; padding: 10px 40px; object-fit: contain; background: #fff; } .edge { position: absolute; top: 12%; bottom: 12%; left: 0; width: 2px; border-radius: 2px; background: linear-gradient(transparent, var(--gold), transparent); opacity: 0; }
.tell { padding-right: 34px; } .tell h4 { font-size: 52px; } .tell > p { color: var(--muted); } .now { min-height: 1.5em; margin: 20px 0 10px; color: var(--ink) !important; font-size: 14px; font-weight: 500; } .cost { margin: 4px 0 0; color: var(--ink) !important; font-size: 22px; font-weight: 600; }
.chips { display: grid; gap: 9px; } .chip { display: flex; align-items: center; gap: 14px; height: 68px; padding: 0 18px 0 8px; border: 1px solid var(--ctl); border-radius: 18px; font-size: 14px; font-weight: 500; text-align: left; transition: border-color .25s, box-shadow .25s, background-color .25s, transform .35s var(--e); } .chip img { width: 84px; height: 52px; padding: 5px; border-radius: 12px; background: #fff; object-fit: contain; } .chip small { display: block; color: var(--muted); font-size: 12px; font-weight: 400; } .chip[aria-pressed='true'] { border-color: var(--gold); box-shadow: 0 0 0 1px var(--gold); background: var(--surface); } .chip:is(:hover, .is-over) { background: var(--surface); } .chip:is(:active, .is-down) { transform: scale(.97); }
.gold { width: 100%; height: 52px; margin-top: 18px; } .words { animation: words .5s var(--e); } @keyframes words { from { opacity: 0; transform: translateY(6px); } }
@container stage (max-width: 749px) { .w { inset: 12px; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; gap: 14px; } .view { border-radius: 22px; } .view img { padding: 6px 16px; } .tell { padding: 0 4px 2px; } .tell h4 { display: inline; font-size: 32px; } .tell h4 + p { display: inline; margin-left: 8px; } .cost { float: right; margin: 6px 0 0; font-size: 17px; } .now { margin: 8px 0; font-size: 13px; } .chips { grid-template-columns: repeat(3, 1fr); gap: 7px; } .chip { display: grid; justify-items: center; gap: 5px; height: 92px; padding: 7px 5px; border-radius: 16px; font-size: 10.8px; text-align: center; white-space: nowrap; } .chip img { width: 100%; height: 50px; } .chip small { display: none; } .gold { margin-top: 12px; } }`,
  html: html`<div class="w"><figure class="view"><img src="${pic(SHOTS[0])}" alt="Prada 02V, ${WORDS[0]}" data-under><img src="${pic(SHOTS[0])}" alt="" data-over hidden><i class="edge"></i></figure>
<div class="tell"><h4 class="serif">Prada</h4><p>02V</p><p class="cost">${price(COST)}</p><p class="now"><span data-word>${WORDS[0]}</span></p><div class="chips" role="group" aria-label="Colour">${COLOURS.map((k, i) => `<button class="chip" aria-pressed="${!i}" data-colour="${i}"><img src="${pic(SHOTS[i])}" alt=""><span>${NAMES[i]}<small>${WORDS[i]}</small></span></button>`).join('')}</div><button class="gold" data-note="Adds this colour to the tray">Add frame to tray</button></div></div>`,
  start(c) {
    const under = c.$('[data-under]'), over = c.$('[data-over]'), edge = c.$('.edge'), word = c.$('[data-word]');
    let at = 0, stop = null;
    const done = () => { under.src = over.src; over.hidden = true; edge.style.opacity = 0; stop = null; };
    c.press('[data-colour]', (b) => {
      const to = +b.dataset.colour;
      if (to === at) return;
      if (stop) { stop(); done(); }
      const w = c.$('.view').offsetWidth, way = to > at;
      at = to;
      c.$$('.chip').forEach((x, i) => x.setAttribute('aria-pressed', i === at));
      under.alt = `Prada 02V, ${WORDS[at]}`; word.textContent = WORDS[at]; again(word.parentElement, 'words');
      over.src = pic(SHOTS[at]);
      const go = () => {
        over.hidden = false; edge.style.opacity = 1;
        stop = c.glide('travel', 0, 1, (t) => { const p = Math.min(1, Math.max(0, t)) * 100; over.style.clipPath = way ? `inset(0 ${(100 - p).toFixed(2)}% 0 0)` : `inset(0 0 0 ${(100 - p).toFixed(2)}%)`; edge.style.transform = `translateX(${((way ? p : 100 - p) / 100 * w).toFixed(1)}px)`; }, done);
      };
      over.decode().then(go, go);
    });
    c.demo(async (d) => { for (const i of [1, 2, 0]) { await d.tap(`[data-colour="${i}"]`); await d.wait(1200); } });
  },
};
