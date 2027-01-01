// From one page to another in this look: a wall of discs over the whole screen turns over in a
// wave from the press, and on it, lit, is the name of what comes next. The next page begins with
// that same wall, disc for disc, and turns it over from the same place. A project's name stands
// exactly where the wall of that page has it, so the page changes around it and it never moves.
// Every page of the site leaves this way, so nothing here knows anything of the page it is on.
import { after, clamp } from '../springs.js';
import { make } from '../kit.js';
import { leave, limeNow, handed } from '../carry.js';
import { wall, PAGE } from './wall.js';
import { CELL, HIGH, STEEL, nameOf, titleOf, written } from './spell.js';

const WAVE = 0.34, SPEED = 1.6; // how long the wave takes to cross the screen, and how fast all of it is
const mod = (a, b) => ((a % b) + b) % b;

/** where the wall of a project's first screen stands */
function spotOf() { const p = make('<i class="crossing__spot"></i>'); document.body.append(p); const b = p.getBoundingClientRect(); p.remove(); return b; }

/** The wall over everything. x, y: a corner of a disc's square, so that its discs lie on those of the page's own wall. */
function over(x, y) {
  const el = make('<div class="crossing"></div>'); document.body.append(el);
  const W = el.clientWidth, H = el.clientHeight, cell = CELL(), C = wall(el, { cell, glass: true, spread: WAVE, speed: SPEED, grid: [mod(x, cell), mod(H - y, cell)] });
  if (!C) { el.remove(); return null; }
  const gone = () => { C.drop(); el.remove(); };
  return { el, C, W, H, cell, gone, far: ([a, b]) => Math.max(Math.hypot(a, b), Math.hypot(W - a, b), Math.hypot(a, H - b), Math.hypot(W - a, H - b)) / Math.hypot(W, H) };
}

// What is on the wall goes along to the next page as one colour for every disc: that page has to
// show it on its very first frame, before it has any letters to write with.
function pack(c, x, y, cell) {
  const x0 = x - Math.ceil(x / cell) * cell, y0 = y - Math.ceil(y / cell) * cell, cols = Math.ceil((c.width - x0) / cell), rows = Math.ceil((c.height - y0) / cell);
  const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = '';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k = (clamp(Math.round(y0 + (j + 0.5) * cell), 0, c.height - 1) * c.width + clamp(Math.round(x0 + (i + 0.5) * cell), 0, c.width - 1)) * 4;
    s += String.fromCharCode(px[k], px[k + 1], px[k + 2]);
  }
  return { x0, y0, cols, rows, s: btoa(s) };
}
function unpack({ x0, y0, cols, rows, s }, W, H, cell) {
  const raw = atob(s), im = new ImageData(cols, rows), a = document.createElement('canvas'), b = document.createElement('canvas');
  for (let i = 0; i < cols * rows; i++) { for (let n = 0; n < 3; n++) im.data[i * 4 + n] = raw.charCodeAt(i * 3 + n); im.data[i * 4 + 3] = 255; }
  a.width = cols; a.height = rows; a.getContext('2d').putImageData(im, 0, 0);
  b.width = W; b.height = H; const g = b.getContext('2d'); g.fillStyle = STEEL; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.drawImage(a, x0, y0, cols * cell, rows * cell);
  return b;
}

/** Go there. it: what ours() found for the link that was pressed. id: the project the Work page opens on. */
export function go(it, a, e, { id = it.id, talk } = {}) {
  const k = a.getBoundingClientRect(), from = e && e.clientX ? [e.clientX, e.clientY] : [k.left + k.width / 2, k.top + k.height / 2];
  let o = null, face = null;
  leave(it.href, (on) => {
    const box = it.page === 'project' ? spotOf() : null, x = box ? box.left : 0, y = box ? box.bottom : innerHeight;
    const send = (on2) => on2({ page: it.page, id, from, lime: limeNow(talk), cell: o?.cell, wall: o && pack(face.c, x, y, o.cell) });
    o = over(x, y); if (!o) return send(on);
    const { W, H, C } = o, rows = id ? nameOf(id) : titleOf(it.page);
    const c = box ? written(rows, box.width, box.height, { high: HIGH(), on: [box.left, box.top, W, H] }) : written(rows, W, H, { high: HIGH() });
    face = { c, sheet: C.sheet(1).from(c, c.width, c.height) };
    C.turn(PAGE, face.sheet, ...from, 1, () => {});
    after((0.13 + o.far(from) * WAVE + 0.42) / SPEED, () => send(on));
  }, () => { if (o) o.C.turn(face.sheet, PAGE, ...from, 1, o.gone); });
}

/** The wall the page before this one left over the screen, or null. open() turns it over to this page. Ask once, before the page is drawn. */
export function land() {
  if (!handed?.wall) return null;
  const { wall: w, cell, from } = handed, o = over(w.x0, w.y0); if (!o) return null;
  if (o.cell !== cell) { o.gone(); return null; } // the window went from wide to narrow in between
  const c = unpack(w, o.W, o.H, cell), face = o.C.sheet(1).from(c, c.width, c.height); o.C.lay(face);
  return { open: () => o.C.turn(face, PAGE, clamp(from[0], 0, o.W), clamp(from[1], 0, o.H), 1, o.gone) };
}
