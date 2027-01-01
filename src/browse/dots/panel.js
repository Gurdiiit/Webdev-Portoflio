// One piece of a site on a panel with two sides. In front it works as the customer has it; the
// back is the same piece seen from behind, with the part that does the work lit up and a line
// on how. Both are real layers of the page: the discs in between turn one over to the other.
import { drawing, after } from '../springs.js';
import { make, esc, $, isPhone, touch, watch } from '../kit.js';
import { stand } from '../project/stand.js';
import { SIDES } from '../project/words.js';
import { wall, PAGE } from './wall.js';
import { plate } from './plate.js';
import { write } from './settle.js';
import { CELL, plain, behindOf } from './spell.js';
import { BACKS } from './backs.js';

const WIDE = 0.62; // seconds for a turn to cross a panel from corner to corner
const NEED = { 'product-card': 556, garland: 510 }; // how high a piece has to be to be understood, where the usual 408 is not enough
// A phone's own layout stands in a narrow panel, as large as the panel has room for.
const half = (key) => (W, H) => (isPhone() ? 1 : Math.max(W / 740, Math.min(1.9, H / (NEED[key] || 408))));
const third = (W, H) => (isPhone() ? 1 : Math.min(W / 402, H / 500));

/** The words go where they cover least of what is lit: at the foot, at the head, or between two parts of it. */
function place(tag, part, W, H) {
  const e = isPhone() ? 14 : 30, w = tag.offsetWidth, h = tag.offsetHeight;
  const lit = part.map((p) => (p.length === 3 ? [(1 - p[0] - p[2]) * W, p[1] * H - p[2] * W, p[2] * 2 * W, p[2] * 2 * W] : [(1 - p[0] - p[2]) * W, p[1] * H, p[2] * W, p[3] * H])).sort((a, b) => a[1] - b[1]);
  const ys = [H - h - e, e], xs = isPhone() ? [e] : [e, W - w - e];
  lit.forEach((b, i) => { const from = b[1] + b[3], to = lit[i + 1]?.[1] ?? H; if (to - from > h + 8) ys.push((from + to - h) / 2); });
  const over = (x, y) => lit.reduce((sum, b) => sum + Math.max(0, Math.min(x + w, b[0] + b[2]) - Math.max(x, b[0])) * Math.max(0, Math.min(y + h, b[1] + b[3]) - Math.max(y, b[1])), 0);
  let best = null; for (const y of ys) for (const x of xs) { const o = over(x, y); if (!best || o < best[0] - 1) best = [o, x, y]; }
  tag.style.cssText = `left:${best[1].toFixed(0)}px;top:${best[2].toFixed(0)}px;right:auto;bottom:auto;`;
}

// Three sheets of glass are enough for everything that turns at the same time.
const pool = [];
function glass(host) {
  let g = pool.find((x) => !x.busy && !x.W.gone);
  if (!g && pool.length < 3) { const W = wall(host, { cell: CELL(), glass: true, spread: WIDE }); if (!W) return null; g = { W, busy: false, steel: plain(W.sheet(1)) }; pool.push(g); }
  if (!g) return null;
  g.busy = true; g.W.on(host); return g;
}
export const emptyPool = () => { for (const g of pool.splice(0)) g.W.drop(); };

/**
 * host: where the panel stands. w: the project. r: the piece (words.js). at: 'w', 'p' or 't' for a
 * panel that has the whole row, half of it or a third. Its heading keeps a place for the lime button
 * (talk: its address), which hops from one piece to the next instead of lying on top of them.
 */
export function panel(host, w, r, { at = 'w', onTurn = () => {}, talk = '' } = {}) {
  const words = r.gain || r.line;
  const el = make(`<article class="pn pn--${at}" id="${r.id || r.key}"><header class="pn__say"><h3>${esc(r.name)}</h3><p>${esc(words)}</p><button class="plate pn__key" type="button" aria-pressed="false"><span><i class="disc"></i><b>${SIDES.back}</b></span></button><a class="pn__talk" data-talk-dock data-says href="${esc(talk)}">Let’s talk</a></header>
    <div class="pn__box" data-talk-clear="whole"><div class="pn__side pn__front"></div><div class="pn__side pn__back" inert><div class="pn__wall"></div><p class="tag">${esc(r.how || words)}</p></div></div></article>`);
  host.append(el);
  const box = $('.pn__box', el), front = $('.pn__front', el), back = $('.pn__back', el), key = $('.pn__key', el), label = $('b', key), lit = plate(key).flip, off = [];
  const zoom = at === 'w' ? (r.wide || r.key === 'mega-menu' || !r.zoom ? 1 : r.zoom) : at === 'p' ? half(r.key) : third;
  const live = stand(front, w, { ...r, zoom });
  let side = '', B = null, near = false, g = null, turn = 0;
  const layer = { front, back };

  // the wall on the back, put up when it is about to be seen
  async function raise() {
    if (B) return; const host2 = $('.pn__wall', back); B = wall(host2, { cell: CELL() }); if (!B) return;
    const me = B, { im, box: cut, part } = await BACKS(w.id, r.id || r.key, isPhone()); if (me !== B) return;
    const W = box.clientWidth, H = box.clientHeight, A = behindOf(B.sheet(1), im, cut, part, W, H); B.lay(A); B.under(behindOf(B.sheet(1), im, cut, null, W, H, true));
    place($('.tag', back), part || [], W, H);
  }
  const lower = () => { if (B) { B.drop(); B = null; } };
  const show = (s) => { for (const k of ['front', 'back']) { const on = k === s; layer[k].style.visibility = on ? 'visible' : 'hidden'; layer[k].style.clipPath = ''; layer[k].inert = !on; } };

  const o = {
    el, get side() { return side; },
    /** the side it opens on, once it is reached */
    first: 'front',
    /** turn it over from a place in the window. Without one it is simply on that side from now on. */
    async go(to, x, y) {
      if (to === side) return; const was = side, mine = ++turn; side = to;
      key.setAttribute('aria-pressed', to === 'back'); lit.go(to === 'back' ? 1 : 0); write(label, to === 'back' ? SIDES.see : SIDES.back); onTurn(o);
      if (to === 'back') { const p = raise(); await Promise.race([p, new Promise((ok) => after(0.3, ok))]); if (mine !== turn) return; }
      const S = box.getBoundingClientRect(), seen = S.bottom > -40 && S.top < innerHeight + 40; g ||= x !== undefined && seen ? glass(box) : null;
      if (!g) { show(to); if (to === 'front') lower(); return; }
      const ax = x - S.left, ay = y - S.top, now = layer[to], old = was && layer[was];
      now.style.zIndex = 2; if (old) { old.style.zIndex = 1; old.inert = true; } now.style.visibility = 'visible'; now.inert = false;
      g.W.turn(old ? PAGE : g.steel, PAGE, ax, ay, to === 'back' ? 1 : -1, () => { g.W.show(false); g.busy = false; g = null; show(to); if (to === 'front') lower(); }, WIDE, old ? (r2) => { now.style.clipPath = r2 < 0 ? '' : `circle(${r2.toFixed(1)}px at ${ax.toFixed(1)}px ${ay.toFixed(1)}px)`; } : null, g.held ?? -0.13);
      if (g) g.held = undefined;
    },
    destroy() { off.forEach((f) => f()); turn++; if (g) { g.W.stop(); g.W.show(false); g.busy = false; g = null; } lower(); live.destroy(); el.remove(); },
  };
  const other = () => (side === 'back' ? 'front' : 'back');
  key.addEventListener('click', (e) => { const b = key.getBoundingClientRect(); o.go(other(), e.clientX || b.left + b.width / 2, e.clientY || b.top + b.height / 2); });

  // ---------- it stands shut until it is reached, and turns over from below ----------
  let met = false;
  const meet = () => { if (met) return; met = true; live.ready(1.4).then(() => { const S = box.getBoundingClientRect(); if (!side) o.go(o.first, S.left + S.width / 2, S.bottom + S.height * 0.16); }); };
  off.push(watch(box, (e) => { if (e.isIntersecting) meet(); }, { from: 0.32 }));
  const close = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (side !== 'back') return; if (near) { raise(); } else lower(); }, { rootMargin: '60% 0px' }); close.observe(box); off.push(() => close.disconnect());

  // ---------- a pointer on the key lifts the corner; a pointer on the back turns discs over ----------
  if (!touch) {
    const d = drawing(() => {
      if (!B) return; B.ptr.k = Math.max(0, p.x); B.draw();
    }), p = d.spring(0, { response: 0.4, damp: 1 });
    back.addEventListener('pointermove', (e) => { if (!B || (g && g.W.turning)) return; const s = box.getBoundingClientRect(); B.ptr.x = e.clientX - s.left; B.ptr.y = e.clientY - s.top; if (p.to !== 1) p.go(1); else d.ask(); });
    back.addEventListener('pointerleave', () => p.go(0));
  }
  return o;
}
