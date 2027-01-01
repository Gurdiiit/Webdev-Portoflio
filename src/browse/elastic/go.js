// From one page to another in this look: what was pressed swells to a drop, and the name of what
// comes next is pulled long and then high with it, until both fill the screen. The next page
// begins with that same name, and lets it find its place: the client's name in the head of a
// project, the word of the same project among the others, or flat on the floor.
import './elastic.css';
import { after } from '../springs.js';
import { make, isPhone } from '../kit.js';
import { leave, limeNow, handed } from '../carry.js';
import { project } from '../content.js';
import { nameplate } from './name.js';
import { spell } from './type.js';

const GROUND = [24, 27, 36], KEY = [42, 46, 58], PAPER = [238, 240, 248], DARK = [20, 22, 29];
const LONG = { response: 0.3, damp: 0.74 }, HIGH = { response: 0.4, damp: 0.66 }, STILL = { response: 0.16, damp: 1 };

/** the word a page is announced with */
const word = (page, id) => (page === 'project' ? id : { most: isPhone() ? 26 : 56, ...(page === 'work' ? { wide: [id ? spell(project(id).word) : 'WORK'] } : { wide: ['SOLUTIONS'], tall: ['SOLU', 'TIONS'] }) });
const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 4).map(Number);

/** A word in a drop, over the page. key: the thing on this page it grows out of; without one it has the whole screen. */
export function drop(what, key = null) {
  const el = make('<div class="cover"></div>'); document.body.append(el);
  const W = el.clientWidth, H = el.clientHeight, edge = isPhone() ? 12 : 24, css = key && getComputedStyle(key), c = css ? rgb(css.backgroundColor) : [], solid = c.length === 3, bright = solid && c[0] + c[1] + c[2] > 400;
  const big = nameplate(el, what, null, { edge, from: solid ? c : KEY, to: GROUND, ink: bright ? DARK : PAPER });
  const full = { x: edge, y: edge, w: W - 2 * edge, h: H - 2 * edge };
  // the letters begin as a line in the middle of what was pressed
  const line = () => { const b = key.getBoundingClientRect(), h = Math.max(2, b.height - 2 * edge), w = Math.max(20, b.width - 2 * edge); return { x: b.left + (b.width - w) / 2, y: b.top + (b.height - h) / 2, w, h }; };
  const to = (r, how, tall) => big.box(r.y, r.h, how, r.x, r.w, tall);
  big.size(W, H, H);
  if (key) { to(line()); big.tone.set(0); big.round.set(edge + 2); } else to(full);
  return {
    el, big, full, to, edge,
    /** over the whole screen, and still by the time the next page takes over: 0.46 s */
    swell() { to(full, LONG, HIGH); big.tone.go(1); after(0.12, () => big.round.go(0, { response: 0.26, damp: 1 })); after(0.3, () => to(full, STILL)); },
    /** back into what was pressed */
    shrink() { to(line(), { response: 0.34, damp: 1 }); big.tone.go(0); big.round.go(edge + 2); after(0.3, () => big.veil.go(0, { response: 0.12, damp: 1 })); after(0.44, () => el.remove()); },
    remove: () => el.remove(),
  };
}

/** Go there: it is what ours() found for the link that was pressed. id: the project the Work page opens on. */
export function go(it, key, { id = it.id, talk } = {}) {
  let c = null;
  leave(it.href, (on) => { c = drop(word(it.page, id), key); c.swell(); after(0.46, () => on({ page: it.page, id, lime: limeNow(talk) })); }, () => c.shrink());
}

/** the drop the page before this one left over the screen, or null */
export const landing = handed?.page ? drop(word(handed.page, handed.id)) : null;
/** Its word finds its place on this page: at is where that is, and done takes over from it. */
export function settle(c, at, done) {
  c.to(at, { response: 0.5, damp: 0.68 }); c.big.round.go(28, { response: 0.3, damp: 1 });
  after(0.08, () => c.big.veil.go(0)); after(0.44, () => c.to(at, STILL)); after(0.6, () => { done(); c.remove(); });
}
/** It loses its hold: flat on the floor, and gone. What was behind it is there from the top down. */
export function fall(c) {
  const flat = { x: c.full.x, w: c.full.w, y: c.full.y + c.full.h + c.edge * 2, h: 1 };
  c.big.round.set(0).go(28, { response: 0.3, damp: 1 }); c.to(flat, { response: 0.56, damp: 1 });
  after(0.62, c.remove);
}
