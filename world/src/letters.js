// The stretching capitals of the One drop site, drawn for Daybreak Labs: a letter is one to three
// strokes in a box, so it can be pulled to any width while the strokes keep their weight.
const R = 1, J = 2;
const LETTERS = {
  A: [1.08, [[0, 1], [0, 0, R], [1, 0, R], [1, 1]], [[0, .6], [1, .6]]],
  B: [1, [[0, 0], [0, 1]], [[0, 0], [.9, 0, R], [.9, .48, R], [0, .48]], [[0, .48], [1, .48, R], [1, 1, R], [0, 1]]],
  D: [1.04, [[0, 0], [1, 0, R], [1, 1, R], [0, 1], [0, 0, J]]],
  E: [.86, [[1, 0], [0, 0], [0, 1], [1, 1]], [[0, .5], [.88, .5]]],
  K: [1, [[0, 0], [0, 1]], [[1.2, -.24], [.14, .52], [1.2, 1.28]]],
  R: [1, [[0, 1], [0, 0], [1, 0, R], [1, .52, R], [0, .52]], [[.44, .52], [1, .52, R], [1, 1]]],
  Y: [1.02, [[0, 0], [0, .52, R], [1, .52, R], [1, 0]], [[.5, .52], [.5, 1]]],
};
export function setWord(word, x, w, gap = 0.14) {
  let sum = 0; for (let i = 0; i < word.length; i++) sum += LETTERS[word[i]][0] + (i ? gap : 0);
  const k = w / sum, out = []; let at = x;
  for (const c of word) { const cw = LETTERS[c][0] * k; out.push({ c, x: at, w: cw }); at += cw + gap * k; }
  return out;
}
export function drawLetter(ctx, c, x, y, w, h, sv, sh) {
  const g = LETTERS[c], q = sh / sv, X = (u) => x + sv / 2 + u * (w - sv), Y = (v) => (y + sh / 2 + v * (h - sh)) / q;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 1, y, w + 2, h); ctx.clip();
  ctx.scale(1, q); ctx.lineWidth = sv; ctx.lineJoin = 'miter'; ctx.miterLimit = 6; ctx.lineCap = 'butt'; ctx.beginPath();
  for (let i = 1; i < g.length; i++) {
    const p = g[i], n = p.length;
    for (let j = 0; j < n; j++) {
      const a = p[j];
      if (a[2] === J) { ctx.closePath(); continue; }
      let px = X(a[0]), py = Y(a[1]);
      const loose = j === 0 || j === n - 1, m = loose ? p[j ? j - 1 : 1] : null;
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
