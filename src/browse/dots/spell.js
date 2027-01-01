// What a wall of discs can show when it is not showing the page: blank steel, a name or a
// number in lit discs, and a piece of a site seen from behind, with the part that does the
// work lit up. Each is drawn on a small canvas; the wall takes one colour per disc from it.
import { isPhone } from '../kit.js';
import { PAGES } from '../names.js';

/** how large a disc is where a whole wall is read: names, numbers, backs */
export const CELL = () => (isPhone() ? 6 : 10);
/** How a client's name is broken on a wide wall and on a phone's, and how much of the wall it may fill. */
const NAMES = {
  'khadi-india': [['Khadi', 'India']], 'daybreak-dashboard': [['Daybreak', 'Dashboard'], ['Day', 'break', 'Dash', 'board']], 'shiva-opticals': [['Shiva', 'Opticals']],
  tanjore: [['Tanjore'], ['Tan', 'jore']], 'chothu-ram-sant-ram': [['Chothu Ram', 'Sant Ram'], ['Chothu', 'Ram', 'Sant', 'Ram']], 'woodizm-studio': [['Woodizm', 'Studio']],
};
export const nameOf = (id) => (isPhone() && NAMES[id][1]) || NAMES[id][0];
/** and the name of any other page */
export const titleOf = (page) => (isPhone() && PAGES[page][1]) || PAGES[page][0];
export const HIGH = () => (isPhone() ? 0.84 : 0.78);

const DAWN = ['#ffb685', '#ff8ca8', '#bd8cff', '#739aff'];
export const STEEL = '#262a35';
const pad = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d', { willReadFrequently: true })]; };
const light = (g, w, h) => { const q = g.createLinearGradient(0, h * 0.14, w, h * 0.86); DAWN.forEach((c, i) => q.addColorStop(i / (DAWN.length - 1), c)); return q; };

/** every disc the same: all steel, or all dawn */
export function plain(sheet, W, H, lit = false) { const [c, g] = pad(lit ? W / 6 : 1, lit ? H / 6 : 1); g.fillStyle = lit ? light(g, c.width, c.height) : STEEL; g.fillRect(0, 0, c.width, c.height); return sheet.from(c, c.width, c.height); }

/**
 * Words in lit discs, as large as the wall allows. rows: one line each.
 * left: how much of the width they may have. lean: 0 left, 0.5 in the middle. edge: where they
 * start, as a share of the width. foot: pixels to keep free underneath. on: [x, y, W, H], where
 * that wall stands on a larger one, which is what comes back.
 */
export function written(rows, W, H, { left = 0.94, lean = 0.5, high = 0.8, foot = 0, edge = (1 - left) / 2, on = null } = {}) {
  const [c, g] = on ? pad(on[2], on[3]) : pad(W, H), font = (px) => { g.font = `700 ${px}px Geist`; try { g.letterSpacing = `${(-0.035 * px).toFixed(1)}px`; } catch { /* an older browser */ } };
  g.fillStyle = STEEL; g.fillRect(0, 0, c.width, c.height); if (on) g.translate(on[0], on[1]); g.fillStyle = light(g, W, H);
  font(100); const long = Math.max(...rows.map((r) => g.measureText(r).width)), cap = 0.71, gap = 0.3;
  const px = Math.min((W * left) / long * 100, ((H - foot) * high) / (rows.length * cap + (rows.length - 1) * gap)); font(px);
  const all = px * (rows.length * cap + (rows.length - 1) * gap); let y = (H - foot - all) / 2 + px * cap;
  for (const r of rows) { const w = g.measureText(r).width; g.fillText(r, W * edge + (W * left - w) * lean, y); y += px * (cap + gap); }
  return c;
}
export function spell(sheet, rows, W, H, how) { const c = written(rows, W, H, how); return sheet.from(c, c.width, c.height); }

/**
 * A piece of a site seen from behind: its picture turned left to right, in steel, and the part
 * that does the work in dawn. part: boxes [x, y, w, h] and circles [x, y, radius], as shares of
 * the front. all: everything lit.
 */
export function behindOf(sheet, im, box, part, W, H, all = false) {
  const w = Math.round(W / 4), h = Math.round(H / 4), [c, g] = pad(w, h);
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
  if (im) { g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(im, ...box, 0, 0, w, h); g.restore(); }
  const px = g.getImageData(0, 0, w, h), d = px.data, L = new Float32Array(w * h), seen = new Uint32Array(64);
  for (let i = 0; i < L.length; i++) { const v = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255; L[i] = v; seen[Math.min(63, v * 64 | 0)]++; }
  // dark sites and white ones both use the whole range from black to light
  let lo = 0, hi = 63, n = 0; while (lo < 40 && (n += seen[lo]) < L.length * 0.04) lo++; n = 0; while (hi > lo + 12 && (n += seen[hi]) < L.length * 0.03) hi--; lo /= 64; hi = (hi + 1) / 64;
  // what is lit, and dawn from one end of it to the other
  const [, m] = pad(w, h), e = [w, h, 0, 0]; m.fillStyle = '#fff';
  for (const p of all ? [[0, 0, 1, 1]] : part || []) {
    const b = p.length === 3 ? [(1 - p[0] - p[2]) * w, p[1] * h - p[2] * w, p[2] * 2 * w, p[2] * 2 * w] : [(1 - p[0] - p[2]) * w, p[1] * h, p[2] * w, p[3] * h];
    m.beginPath(); if (p.length === 3) m.arc(b[0] + b[2] / 2, b[1] + b[3] / 2, b[2] / 2, 0, 7); else m.rect(...b); m.fill();
    e[0] = Math.min(e[0], Math.max(0, b[0])); e[1] = Math.min(e[1], Math.max(0, b[1])); e[2] = Math.max(e[2], Math.min(w, b[0] + b[2])); e[3] = Math.max(e[3], Math.min(h, b[1] + b[3]));
  }
  const on = m.getImageData(0, 0, w, h).data, [, q] = pad(w, h), f = q.createLinearGradient(e[0], e[1] + (e[3] - e[1]) * 0.14, e[2], e[3] - (e[3] - e[1]) * 0.14); DAWN.forEach((c, i) => f.addColorStop(i / (DAWN.length - 1), c));
  q.fillStyle = f; q.fillRect(0, 0, w, h); const lit = q.getImageData(0, 0, w, h).data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, v = Math.min(1, Math.max(0, (L[i] - lo) / (hi - lo))), k = i * 4;
    if (on[k + 3] > 110) { const a = 0.38 + 0.72 * v; d[k] = lit[k] * a; d[k + 1] = lit[k + 1] * a; d[k + 2] = lit[k + 2] * a; } else { const a = 26 + 74 * v ** 1.1; d[k] = a * 0.93; d[k + 1] = a; d[k + 2] = a * 1.24; }
  }
  g.putImageData(px, 0, 0);
  return sheet.from(c, w, h);
}
