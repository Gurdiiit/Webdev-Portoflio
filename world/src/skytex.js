// The pictures of the sky: clouds and the Milky Way, worked out once by tools/sky/clouds.py.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, TextureLoader } from 'three/webgpu';
import { Fn, atan, asin, clamp, float, fract, log2, max, step, smoothstep, texture, vec2, vec4 } from 'three/tsl';
import { W } from './world.js';

const blank = () => { const t = new DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; };
const CLOUD = texture(blank()), MILKY = texture(blank());
const get = (url) => new Promise((ok) => new TextureLoader().load(url, (t) => {
  t.colorSpace = NoColorSpace; t.wrapS = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; ok(t);
}, undefined, () => ok(null)));
export async function loadSky() {
  const [a, b] = await Promise.all([get('./textures/sky/clouds.webp'), get('./textures/sky/milky.webp')]);
  if (a) CLOUD.value = a; if (b) MILKY.value = b;      // without them the sky is simply clear
}

const HIGH = (29 * Math.PI) / 180;      // the picture was worked out up to 40 degrees: a little flatter is a little further away, and calmer
// rd = where to look, blur = radians that one sample covers. Red hides, green sun, blue light from the sky
export const cloudTex = /*@__PURE__*/ Fn(([rd, blur]) => {
  const e = asin(clamp(rd.y, 0, 1)).div(HIGH), v = clamp(e, 0, 1).pow(1 / 1.35);
  const u = fract(atan(rd.z, rd.x).div(Math.PI * 2).add(W.real.mul(0.000035)).add(1));
  const c = CLOUD.sample(vec2(u, v)).level(log2(max(blur.mul(5120 / (Math.PI * 2)), 1)));
  return vec4(c.r.mul(step(0.001, rd.y)).mul(smoothstep(1, 0.93, e)), c.g, c.b, 1);
});
// along = once round the band, across = radians from its middle
export const milkyTex = /*@__PURE__*/ Fn(([along, across]) => {
  const v = across.div(0.9).add(0.5);
  return MILKY.sample(vec2(fract(along.div(Math.PI * 2).add(1)), clamp(v, 0.004, 0.996))).level(float(0)).r.mul(step(0, v)).mul(step(v, 1));
});
