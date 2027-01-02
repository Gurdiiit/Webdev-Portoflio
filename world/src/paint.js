// What is stencilled on the hull and on the gate, as pictures of how white the paint is.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Vector4 } from 'three/webgpu';
import { Fn, abs, clamp, float, log2, max, mix, step, texture, uniformArray, vec2, vec4 } from 'three/tsl';
import { R } from './world.js';

export const loadPaint = async () => { try { const f = new FontFace('Stencil', 'url(./fonts/stencil.woff2)', { weight: '100 900' }); document.fonts.add(await f.load()); } catch (e) { /* another font, then */ } };
function picture(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; draw(g);
  const t = new CanvasTexture(cv); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; return t;
}
const arrow = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y - s / 2); g.lineTo(x + s * 0.42, y); g.lineTo(x + s * 0.16, y); g.lineTo(x + s * 0.16, y + s / 2); g.lineTo(x - s * 0.16, y + s / 2); g.lineTo(x - s * 0.16, y); g.lineTo(x - s * 0.42, y); g.closePath(); g.fill(); };

// text, longitude and latitude in radians, height of a letter in metres, true = sits inside one plate
const LINES = [
  ['THIS SIDE UP^', 1.386, 0.047, 0.46, true],
  ['^POUR HERE', 0.93, 1.2989, 1.9, false],
  ['DAYS SINCE LAST SUNRISE: 0', 1.592, -0.151, 1.25, false],
  ['MADE IN INDIA, AT NIGHT', 2.12, -0.0906, 2.62, false],
  ['DO NOT STARE', 0.98, -0.0906, 2.5, false],
  ['IF YOU CAN READ THIS, YOU ARE UNDER WATER', 0.62, -0.60, 2.5, false],
  ['NET WT 1.989 × 10   KG', 0.60, 0.035, 1.5, false],
];
const ROW = 96, W0 = 2048;
export function hullWords(rows, rowCount, DLAT) {
  const boxes = [];
  const t = picture(W0, ROW * 8, (g) => LINES.forEach(([text, lon, lat, high, plate], i) => {
    const size = 74; g.font = `800 ${size}px Stencil, Impact, sans-serif`; g.textBaseline = 'middle'; const plain = text.replace('^', ''), gap = text.includes('^') ? size * 0.95 : 0;
    const w = g.measureText(plain).width + gap, x = 12, y = ROW * (i + 0.5); g.letterSpacing = '0px';
    g.fillText(plain, x + (text[0] === '^' ? gap : 0), y + 3); if (gap) arrow(g, text[0] === '^' ? x + size * 0.34 : x + w - size * 0.34, y, size * 0.74);
    if (text.includes('10   KG')) { const q = g.measureText('NET WT 1.989 × 10').width; g.font = `800 ${size * 0.52}px Stencil, Impact, sans-serif`; g.fillText('30', x + q + 3, y - size * 0.26); }
    if (plate) { const j = Math.round((lat + Math.PI / 2) / DLAT - 0.5), la = (j + 0.5) * DLAT - Math.PI / 2, n = rowCount(la), k = Math.round((lon / (2 * Math.PI)) * n - 0.5 + 0.5 * (j % 2)); lat = la; lon = ((k + 0.5 - 0.5 * (j % 2)) / n) * Math.PI * 2; }
    // a capital is 0.74 of the font size high: metres for one texel
    const m = high / (size * 0.74), ww = (w + 24) * m, hh = ROW * m;
    boxes.push([new Vector4(lon, lat, ww / (R * Math.cos(lat)), hh / R), new Vector4((w + 24) / W0, i, m, 0)]);
  }));
  const A = uniformArray(boxes.map((b) => b[0])), B = uniformArray(boxes.map((b) => b[1])), n = boxes.length;
  // at = longitude and latitude, far = metres one pixel covers
  return Fn(([at, far]) => {
    const st = vec2(0.999, 0.9999).toVar(), m = float(0.01).toVar(), on = float(0).toVar();
    for (let i = 0; i < n; i++) {
      const a = A.element(i), b = B.element(i), s = a.x.sub(at.x).div(a.z).add(0.5), v = at.y.sub(a.y).div(a.w).add(0.5);
      const in1 = step(0, s).mul(step(s, 1)).mul(step(0, v)).mul(step(v, 1));
      st.assign(mix(st, vec2(s.mul(b.x), b.y.add(1).sub(v).div(8)), in1)); m.assign(mix(m, b.z, in1)); on.addAssign(in1);
    }
    return texture(t, vec2(st.x, st.y.oneMinus())).level(log2(max(far.div(m), 1))).r.mul(on.min(1));
  });
}
// KEEP on one leaf, SHUT on the other
export const gateWord = (word) => picture(1024, 512, (g) => { g.font = '900 470px Stencil, Impact, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; const w = g.measureText(word).width; g.translate(512, 275); g.scale(960 / w, 1); g.fillText(word, 0, 0); });
