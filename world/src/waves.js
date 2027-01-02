// The sea's shape: sixteen waves, each about three quarters as long as the one before. What never changes is worked out here, once.
import { uniformArray, Fn, Loop, Break, If, exp, sin, cos, dot, float, mix, smoothstep, vec2, vec4 } from 'three/tsl';
import { Vector4 } from 'three/webgpu';
import { W } from './world.js';
import { noise2 } from './shaders/common.glsl';

const N = 16, fract = (x) => x - Math.floor(x), hash = (p) => { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }, smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const a = [], b = []; let len = 19;
for (let i = 0; i < N; i++) {
  const an = 0.55 + 3.4 * (hash(i * 7.13 + 1.7) - 0.5) * (0.55 + i * 0.05), k = (2 * Math.PI) / len;
  a.push(new Vector4(Math.cos(an), Math.sin(an), k, Math.sqrt(9.81 * k)));
  b.push(new Vector4(0.022 + 0.062 * Math.exp(-(((i - 9.5) / 4.2) ** 2)), i * 1.9, smooth(2, 7, i), 0)); len *= 0.73;
}
for (let i = N - 1, s = 0; i >= 0; i--) { s += b[i].x ** 2 * 0.108; b[i].w = s; }      // the slope of this and all shorter waves together
const A = uniformArray(a), B = uniformArray(b);

// Height and slope of the water. w = metres that one pixel covers: shorter waves are left out of
// the shape and come back as roughness. Returns height, slope x, slope z, left-out variance.
export const waves = /*@__PURE__*/ Fn(([p, w]) => {
  const q = p.sub(W.drift).toVar();
  // wind is never even: patches of ruffled and of smooth water, and no wave runs quite straight
  const g0 = noise2(q.mul(vec2(0.011, 0.026)).add(W.time.mul(0.012))).mul(0.65).add(noise2(q.mul(vec2(0.037, 0.085)).sub(W.time.mul(0.02))).mul(0.35));
  const gust = smoothstep(0.2, 0.8, g0).mul(1.1).add(0.45).toVar();
  q.addAssign(vec2(noise2(q.mul(0.045).add(4)), noise2(q.mul(0.045).add(31))).sub(0.5).mul(5));
  const h = float(0).toVar(), g = vec2(0).toVar(), miss = float(0).toVar();
  Loop(N, ({ i }) => {
    const r = A.element(i), t = B.element(i), wide = w.mul(r.z).div(6.2831853).toVar();
    If(wide.greaterThan(0.62), () => { miss.addAssign(t.w.mul(W.chop).mul(W.chop).mul(gust).mul(gust)); Break(); });
    const s = W.chop.mul(t.x).mul(mix(float(1), gust, t.z)).toVar(), ph = dot(r.xy, q).mul(r.z).sub(W.time.mul(r.w)).add(t.y).toVar();
    const e = exp(sin(ph).sub(1)).toVar(), f = smoothstep(0.2, 0.62, wide).oneMinus().toVar(), sl = e.mul(cos(ph)).mul(s).toVar(), l = float(6.2831853).div(r.z).toVar();
    h.addAssign(f.mul(e.sub(0.42)).mul(s).div(r.z)); g.addAssign(r.xy.mul(f.mul(sl))); miss.addAssign(f.mul(f).oneMinus().mul(s).mul(s).mul(0.108));
    q.addAssign(r.xy.mul(sl.mul(l).mul(0.55)).add(vec2(r.y, r.x.negate()).mul(l.mul(0.11).mul(sin(ph.mul(0.31).add(float(i)))))));
  });
  // towards the city the bay lies in the lee and is smoother: that is where its lights stand in the water
  const lee = mix(float(1), float(0.42), smoothstep(70, -240, p.y)).toVar();
  return vec4(h.mul(lee), g.mul(lee), miss.mul(lee).mul(lee));
});
