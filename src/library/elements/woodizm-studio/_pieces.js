// The studio's whole collection on one wall. Ask for fewer pieces and the ones that are left come
// closer: the wall always uses all of its room. All pieces share one small
// picture; a sharper one is fetched only for a piece that is shown large.
// Names, kinds and prices are the store's.
import { css, html, pic, rupees } from '../../kit.js';

// name, kind, price, colours a customer would type
export const PIECES = [
  ['Oreo Cookie Centre Table', 'Tables', 95000, 'brown white'], ['“Cherry on the cake” Wall Clock', 'Clocks', 5900, 'red white'], ['Warm and Woody Wall Clock', 'Clocks', 6400, 'brown white'],
  ['Arctic Breeze Wall Clock', 'Clocks', 6900, 'blue sea shells'], ['Ivory Pearl Serving Tray', 'Trays', 6500, 'white'], ['Blue Pearl Serving Tray', 'Trays', 6500, ''],
  ['Gold Coal Serving Tray', 'Trays', 6500, 'black'], ['Lava Red Serving Tray', 'Trays', 6500, ''], ['Multi Color Chess Board 17"', 'Chessboards', 16500, ''],
  ['Rose Gold Chess Board 17"', 'Chessboards', 16500, ''], ['Lava Red Chess Board 12"', 'Chessboards', 12500, ''], ['Champagne Gold Chess Board 21"', 'Chessboards', 21000, ''],
  ['Charcoal Grey Chess Board', 'Chessboards', 15000, 'black'], ['Pista Gold Chess Board', 'Chessboards', 17500, 'green teal'], ['Curved Coasters, Blue Pearl, set of 4', 'Coasters', 3800, ''],
  ['Wood Coasters, Blue Pearl, set of 4', 'Coasters', 3800, ''], ['Island View Centre Table', 'Tables', 54000, 'red white'], ['Blue Lagoon Centre Table', 'Tables', 65000, ''],
  ['Wave Effect Coffee Table', 'Tables', 24000, 'blue'], ['Blackrose Centre Table', 'Tables', 65000, ''], ['Geode Wall Art', 'Art', 15000, 'gold white'],
  ['Coral Wall Clock', 'Clocks', 5900, 'green gold'], ['Antigravity Console Table', 'Tables', 40000, 'brown'], ['Royal Teal Coffee Table', 'Tables', 34000, 'blue green'],
  ['Shadow Love Centre Table', 'Tables', 65000, 'blue'], ['Charcoal Grey Tray', 'Trays', 4500, 'black'], ['Molten Lava Cookie Centre Table', 'Tables', 56000, 'red'],
];
const W = 176, H = 211;
// how much stands under a picture, and from which width on: name and price, the price alone, nothing
const FEET = [[46, 92, 'named'], [20, 52, 'priced'], [0, 0, '']];
export const piecesCss = css`
.pcs { --sp: .62s cubic-bezier(.3, 1.22, .4, 1); position: relative; min-width: 0; min-height: 0; } .pc { position: absolute; left: 0; top: 0; text-align: left; transition: transform var(--sp), opacity .22s; } .pc b { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; transform-origin: 0 0; background: #cbbfa8 url(${pic('woodizm-pieces')}) 0 0 / 600% 500%; transition: transform var(--sp), filter .25s; } .pc img { width: 100%; height: 100%; opacity: 0; transition: opacity .3s; } .pc .is-in { opacity: 1; } .pc:is(:hover, .is-over) b { filter: brightness(1.1); } .pc:is(:hover, .is-over) { z-index: 2; }
.pc span { position: absolute; left: 0; top: 7px; display: block; font-size: 12.5px; font-weight: 500; line-height: 1.25; opacity: 0; transition: transform var(--sp), opacity .12s; } .pc span em { display: block; margin-top: 2px; font: 400 11.5px/1.3 'DM Sans', system-ui, sans-serif; letter-spacing: 0; color: var(--muted); } .pc i { text-wrap: pretty; } :is(.named, .priced) .pc span { opacity: 1; transition: transform var(--sp), opacity .3s .3s; } .priced .pc i { display: none; } .priced .pc span { top: 3px; } .pc.off { opacity: 0; pointer-events: none; transition: transform .62s, opacity .16s; } .jump :is(.pc, b, span) { transition: none !important; }`;
export const pieces = () => html`<div class="pcs">${PIECES.map(([name, , price], i) => `<button class="pc" data-note="Opens the piece" aria-label="${name.replace('"', '&quot;')}, ${rupees(price)}"><b style="background-position: ${(i % 6) * 20}% ${Math.floor(i / 6) * 25}%"></b><span><i>${name}</i><em>${rupees(price)}</em></span></button>`).join('')}</div>`;

// lay([…]) hangs these pieces in this order, as large as they can be; sorted by price, each shows it
export const wall = (c) => {
  const box = c.$('.pcs'), all = [...box.children];
  let now = PIECES.map((_, i) => i), by = false;
  const best = (n, w, h, foot) => {
    let b = { s: 0 };
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols), gap = w / cols > 110 ? 14 : 6, gy = foot ? 12 : gap;
      const s = Math.min((w - gap * (cols - 1)) / cols, (((h - gy * (rows - 1)) / rows - foot) * W) / H, 300) / W;
      const free = (w - s * W * cols) / (cols - 1 || 1);
      // a few pixels over go between the columns, so the wall ends where the line above it ends;
      // where the height sets the size, one more column may fill that line
      const flush = n > cols && free <= 24;
      if (s > b.s + 1e-6 || (flush && !b.flush && n > b.cols && s > b.s - 1e-6)) b = { s, cols, gy, flush, gap: n > cols ? Math.max(gap, flush ? free : 13) : gap };
    }
    return b;
  };
  const sharp = (i, s) => {
    if (s * devicePixelRatio < 1.15 || all[i].near) return;
    const img = (all[i].near = new Image()); img.alt = ''; img.src = pic(`woodizm-piece-${i}`);
    img.decode().then(() => { all[i].firstChild.append(img); img.offsetWidth; img.classList.add('is-in'); }).catch(() => {});
  };
  const lay = (list = now, jump, sorted = by) => {
    now = list; by = sorted; const w = box.clientWidth, h = box.clientHeight, n = Math.max(1, list.length);
    let foot, b, cls; for (const [f, from, name] of FEET) { if (name === 'priced' && n > 12 && !sorted) continue; foot = f; cls = name; b = best(n, w, h, f); if (b.s * W >= from) break; }
    const pw = Math.round(b.s * W), ph = Math.round(b.s * H);
    box.classList.toggle('jump', !!jump || c.calm); box.classList.toggle('named', cls === 'named'); box.classList.toggle('priced', cls === 'priced');
    all.forEach((el, i) => {
      const k = list.indexOf(i), on = k >= 0, [img, name] = el.children;
      el.classList.toggle('off', !on); el.inert = !on; if (!on) return;
      el.style.cssText = `width: ${pw}px; height: ${ph + foot}px; transform: translate(${((k % b.cols) * (b.s * W + b.gap)).toFixed(1)}px, ${(Math.floor(k / b.cols) * (ph + foot + b.gy)).toFixed(1)}px)`;
      img.style.transform = `scale(${(pw / W).toFixed(4)}, ${(ph / H).toFixed(4)})`; name.style.cssText = `width: ${pw}px; transform: translateY(${ph}px)`;
      sharp(i, b.s);
    });
  };
  c.size(() => lay(now, true));
  return { lay };
};
