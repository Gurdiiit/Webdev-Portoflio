// An elastic typeface, drawn for this page. A letter is one to three strokes in a box, so the
// box can be pulled to any width and height while the strokes keep their weight and the
// corners stay round. Nothing is ever stretched like a picture.
//
// Points are [x, y] from 0 to 1. R rounds a corner, J closes the outline.
const R = 1, J = 2;
const LETTERS = {
  A: [1.08, [[0, 1], [0, 0, R], [1, 0, R], [1, 1]], [[0, .6], [1, .6]]],
  B: [1, [[0, 0], [0, 1]], [[0, 0], [.9, 0, R], [.9, .48, R], [0, .48]], [[0, .48], [1, .48, R], [1, 1, R], [0, 1]]],
  C: [1, [[1, .32], [1, 0, R], [0, 0, R], [0, 1, R], [1, 1, R], [1, .68]]],
  D: [1.04, [[0, 0], [1, 0, R], [1, 1, R], [0, 1], [0, 0, J]]],
  E: [.86, [[1, 0], [0, 0], [0, 1], [1, 1]], [[0, .5], [.88, .5]]],
  F: [.84, [[1, 0], [0, 0], [0, 1]], [[0, .52], [.86, .52]]],
  G: [1.06, [[1, .28], [1, 0, R], [0, 0, R], [0, 1, R], [1, 1, R], [1, .54], [.56, .54]]],
  H: [1.04, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]],
  I: [.3, [[.5, 0], [.5, 1]]],
  J: [.86, [[1, 0], [1, 1, R], [0, 1, R], [0, .64]]],
  K: [1, [[0, 0], [0, 1]], [[1.2, -.24], [.14, .52], [1.2, 1.28]]],
  L: [.8, [[0, 0], [0, 1], [1, 1]]],
  M: [1.34, [[0, 1], [0, 0, R], [1, 0, R], [1, 1]], [[.5, 0], [.5, 1]]],
  N: [1.04, [[0, 1], [0, 0, R], [1, 0, R], [1, 1]]],
  O: [1.06, [[.5, 0], [1, 0, R], [1, 1, R], [0, 1, R], [0, 0, R], [.5, 0, J]]],
  P: [.96, [[0, 1], [0, 0], [1, 0, R], [1, .56, R], [0, .56]]],
  Q: [1.06, [[.5, 0], [1, 0, R], [1, 1, R], [0, 1, R], [0, 0, R], [.5, 0, J]], [[.62, .6], [1.14, 1.2]]],
  R: [1, [[0, 1], [0, 0], [1, 0, R], [1, .52, R], [0, .52]], [[.44, .52], [1, .52, R], [1, 1]]],
  S: [.98, [[1, .27], [1, 0, R], [0, 0, R], [0, .5, R], [1, .5, R], [1, 1, R], [0, 1, R], [0, .73]]],
  T: [.96, [[0, 0], [1, 0]], [[.5, 0], [.5, 1]]],
  U: [1.04, [[0, 0], [0, 1, R], [1, 1, R], [1, 0]]],
  V: [1.04, [[-.1, -.2], [.5, 1], [1.1, -.2]]],
  W: [1.36, [[0, 0], [0, 1, R], [1, 1, R], [1, 0]], [[.5, 0], [.5, 1]]],
  X: [1.02, [[-.1, -.12], [1.1, 1.12]], [[1.1, -.12], [-.1, 1.12]]],
  Y: [1.02, [[0, 0], [0, .52, R], [1, .52, R], [1, 0]], [[.5, .52], [.5, 1]]],
  Z: [.94, [[0, 0], [1, 0], [0, 1], [1, 1]]],
  0: [1, [[.5, 0], [1, 0, R], [1, 1, R], [0, 1, R], [0, 0, R], [.5, 0, J]]],
  1: [.5, [[0, 0], [1, 0], [1, 1]]],
  2: [.94, [[0, .26], [0, 0, R], [1, 0, R], [1, .5, R], [0, .5, R], [0, 1], [1, 1]]],
  3: [.94, [[0, 0], [.94, 0, R], [.94, .48, R], [.3, .48]], [[.3, .48], [1, .48, R], [1, 1, R], [0, 1]]],
  4: [1, [[0, 0], [0, .62], [1, .62]], [[.8, 0], [.8, 1]]],
  5: [.94, [[1, 0], [0, 0], [0, .46], [1, .46, R], [1, 1, R], [0, 1]]],
  6: [.98, [[1, 0], [0, 0, R], [0, 1, R], [1, 1, R], [1, .46, R], [0, .46]]],
  7: [.9, [[0, 0], [1, 0], [.3, 1.2]]],
  8: [1, [[.5, 0], [1, 0, R], [1, 1, R], [0, 1, R], [0, 0, R], [.5, 0, J]], [[0, .48], [1, .48]]],
  9: [.98, [[1, .54], [0, .54, R], [0, 0, R], [1, 0, R], [1, 1, R], [0, 1]]],
  '&': [1.1, [[1, .55], [1, 1, R], [0, 1, R], [0, .46, R], [.8, .46, R], [.8, 0, R], [.1, 0, R], [.1, .3]]],
  '-': [.6, [[0, .5], [1, .5]]], "'": [.24, [[.5, 0], [.5, .3]]], '.': [.26, [[.5, .86], [.5, 1]]], ' ': [.42],
  '?': [.94, [[0, .27], [0, 0, R], [1, 0, R], [1, .46, R], [.5, .46], [.5, .7]], [[.5, .86], [.5, 1]]],
};
const LONE = "I.'"; // one stroke fills the whole letter, so it may be as heavy as its neighbours'
const glyph = (c) => LETTERS[c] || LETTERS['-'];
/** Only what the typeface can write, in capitals. Accents fall back to their plain letter. */
export const spell = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9&\-'.? ]/g, '');

/** Widths and places of the letters of a word across w, keeping the word's own rhythm. */
export function setWord(word, x, w, gap = 0.12) {
  let sum = 0; for (let i = 0; i < word.length; i++) sum += glyph(word[i])[0] + (i ? gap : 0);
  const k = w / (sum || 1), out = []; let at = x;
  for (const c of word) { const cw = glyph(c)[0] * k; out.push({ c, x: at, w: cw }); at += cw + gap * k; }
  return out;
}
/** Upright and level stroke weights for letters of width w and height h. */
export const weight = (w, h, { heavy = 0.31, most = 60, level = 0.9 } = {}) => {
  const v = Math.min(w * heavy, most);
  return [v, Math.min(v * level, h * 0.205)];
};

/** Draw one letter in the box x, y, w, h. sv and sh are the upright and level stroke weights. */
export function drawLetter(ctx, c, x, y, w, h, sv, sh) {
  const g = glyph(c); if (g.length < 2 || h < 1 || w < 1) return;
  sh = Math.max(0.6, Math.min(sh, h * 0.24)); sv = Math.max(0.6, Math.min(sv, w * (LONE.includes(c) ? 0.94 : 0.42)));
  // drawn in a space squeezed so that one line width gives both weights
  const q = sh / sv, X = (u) => x + sv / 2 + u * (w - sv), Y = (v) => (y + sh / 2 + v * (h - sh)) / q;
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 1, y, w + 2, h); ctx.clip();
  ctx.scale(1, q); ctx.lineWidth = sv; ctx.lineJoin = 'miter'; ctx.miterLimit = 6; ctx.lineCap = 'butt';
  ctx.beginPath();
  for (let i = 1; i < g.length; i++) {
    const p = g[i], n = p.length;
    for (let j = 0; j < n; j++) {
      const a = p[j];
      if (a[2] === J) { ctx.closePath(); continue; }
      let px = X(a[0]), py = Y(a[1]);
      const loose = j === 0 || j === n - 1, m = loose ? p[j ? j - 1 : 1] : null;
      // a straight stroke that ends on the edge of the box reaches the edge
      if (loose && p[n - 1][2] !== J) {
        if (m[0] === a[0] && (a[1] === 0 || a[1] === 1)) py += (a[1] ? 0.5 : -0.5) * sv;
        else if (m[1] === a[1] && (a[0] === 0 || a[0] === 1)) px += (a[0] ? 0.5 : -0.5) * sv;
      }
      if (!j) { ctx.moveTo(px, py); continue; }
      if (a[2] === R && j < n - 1) {
        const b = p[j + 1], o = p[j - 1];
        const l1 = Math.abs(px - X(o[0])) + Math.abs(py - Y(o[1])), l2 = Math.abs(X(b[0]) - px) + Math.abs(Y(b[1]) - py);
        ctx.arcTo(px, py, X(b[0]), Y(b[1]), Math.min(o[2] === R ? l1 / 2 : l1, b[2] === R ? l2 / 2 : l2, sv * 2.1));
      } else ctx.lineTo(px, py);
    }
  }
  ctx.stroke(); ctx.restore();
}
