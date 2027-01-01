// The sky and the city behind the street, on one canvas. It is night at the top of the page
// and gets lighter as you walk. The sun waits until the last shop is opened.
import { Spring, drawing, clamp, lerp, ramp } from '../springs.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const css = (c, a = 1) => (a === 1 ? `rgb(${c})` : `rgba(${c},${a})`);
// four heights of the sky at three moments: night, blue hour, first light
const SKY = [
  ['#07080c', '#0b0d12', '#0f121b', '#191d30'],
  ['#0a0c13', '#141828', '#272b4b', '#565689'],
  ['#12142a', '#3b3763', '#a06c86', '#ffb27d'],
].map((k) => k.map(hex));
const DARK = hex('#0b0d12');
const at = (t) => { const s = clamp(t) * 2, i = Math.min(1, Math.floor(s)); return SKY[i].map((c, j) => mix(c, SKY[i + 1][j], s - i)); };

// a city that is the same on every visit
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const layer = (n, low, high, thin) => Array.from({ length: n }, (_, i) => {
  const w = lerp(0.03, 0.085, rnd()) * (rnd() < thin ? 0.24 : 1), h = lerp(low, high, rnd() ** 1.6);
  return { x: (i + rnd() * 0.7) / n * 1.5 - 0.05, w, h, lit: Array.from({ length: 5 }, () => [rnd(), rnd(), rnd()]) };
});
const CITY = [layer(26, 0.3, 0.72, 0.34), layer(20, 0.2, 0.52, 0.3), layer(16, 0.1, 0.3, 0.22)];

export function sky({ low = 0.3 } = {}) {
  const el = document.createElement('canvas'); el.className = 'sky'; el.setAttribute('aria-hidden', 'true');
  document.body.prepend(el);
  const g = el.getContext('2d', { alpha: false });
  let W = 0, H = 0, D = 1, day = 0;
  const size = () => {
    D = Math.min(1.5, devicePixelRatio || 1);
    W = innerWidth; H = el.offsetHeight || innerHeight; el.width = Math.round(W * D); el.height = Math.round(H * D); d.ask();
  };
  const o = {
    el, /** 0 night, 1 the sun is up */ rise: (v) => up.go(v), /** the same at once, while nobody can see it */ set(v) { up.set(v); d.ask(); },
    /** how far the night is gone: 0 to 1 */ get now() { return clamp(day + up.x * 0.5 + was.x); },
    /** the page before had this sky: start with it. It had none: this one comes up */ from(v) { if (v === undefined) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); return; } was.set(v - clamp(day + up.x * 0.5)); d.draw(); was.go(0); },
  };
  const d = drawing(() => {
    const p = o.now, c = at(p), n = clamp(up.x);
    g.setTransform(D, 0, 0, D, 0, 0);
    const q = g.createLinearGradient(0, 0, 0, H);
    q.addColorStop(0, css(c[0])); q.addColorStop(0.45, css(c[1])); q.addColorStop(0.8, css(c[2])); q.addColorStop(1, css(c[3]));
    g.fillStyle = q; g.fillRect(0, 0, W, H);
    // the sun, behind everything
    if (n > 0.001) {
      const r = Math.min(W, H) * (W < 900 ? 0.13 : 0.1), x = W * (W < 900 ? 0.5 : 0.64), y = H * lerp(1.02, W < 900 ? 0.74 : 0.79, n);
      const o = g.createRadialGradient(x, y, r * 0.6, x, y, H * 0.62); o.addColorStop(0, `rgba(255,226,186,${0.9 * n})`); o.addColorStop(0.16, `rgba(255,190,140,${0.5 * n})`); o.addColorStop(1, 'rgba(255,125,92,0)');
      g.fillStyle = o; g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff3df'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    const S = Math.max(W, 700), wide = S / 1.0, tall = Math.min(H, 760);
    // the further away, the more of the sky lies in front of it
    const body3 = [mix(mix(c[3], c[2], 0.6), DARK, lerp(0.4, 0.1, p)), mix(mix(c[2], c[1], 0.35), DARK, lerp(0.62, 0.34, p)), mix(c[1], DARK, lerp(0.9, 0.62, p))];
    CITY.forEach((list, k) => {
      const body = body3[k], base = H * (1 - low * [0.32, 0.12, 0][k]) + (1 - p) * [10, 26, 44][k];
      const shift = -p * [0.03, 0.07, 0.13][k];
      g.fillStyle = css(body);
      for (const b of list) { const x = (b.x + shift) * wide, w = b.w * wide, h = b.h * tall * 0.55; if (x > W || x + w < 0) continue; g.fillRect(x, base - h, w, h + H * 0.4); }
      if (k === 0) return;
      // windows, and they go out as it gets light
      for (const b of list) for (const [u, v, z] of b.lit) {
        if (b.w < 0.02 || z < p * 1.15) continue;
        const x = (b.x + shift + b.w * (0.16 + u * 0.6)) * wide, y = base - b.h * tall * 0.55 * (0.2 + v * 0.7);
        if (x < 0 || x > W) continue; g.fillStyle = `rgba(255,${178 + z * 40 | 0},${125 + z * 50 | 0},${0.3 + z * 0.55})`; g.fillRect(Math.round(x), Math.round(y), 2, 3);
      }
    });
  });
  const up = d.spring(0, { response: 1.7, damp: 0.9 }), was = d.spring(0, { response: 1.2, damp: 1 });
  const look = () => { const end = document.documentElement.scrollHeight - innerHeight; day = ramp(scrollY, 200, Math.max(900, end)) * 0.62; d.ask(); };
  addEventListener('scroll', look, { passive: true });
  let w0 = 0; const re = () => { if (innerWidth !== w0) { w0 = innerWidth; size(); } }; addEventListener('resize', re); re(); look();
  return o;
}
