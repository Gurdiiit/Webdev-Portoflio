// The sleeping city on the north shore, its hills, and its picture for the water to mirror.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Group, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter,
  Mesh, MeshBasicNodeMaterial, PerspectiveCamera, RenderTarget, Scene, Color, PlaneGeometry, CustomBlending, OneFactor, ZeroFactor,
} from 'three/webgpu';
import { Fn, abs, attribute, cameraPosition, clamp, cross, exp, float, length, log2, max, mix, normalize, positionLocal, smoothstep, step, texture, uniform, varying, vec2, vec3, vec4, sin } from 'three/tsl';
import { W, col } from './world.js';
import { blockColor, hillColor } from './shaders/city.glsl';
import { throughAir } from './shaders/air.glsl';
import { createLandmarks, gap } from './landmarks.js';

const rnd = (i) => { const s = Math.sin(i * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };

// the shore, west to east, then away to the north-east
const SHORE = [[-11000, -500], [-8000, -820], [-5200, -1250], [-3600, -1480], [-2200, -1750], [-900, -1960], [300, -2150], [1400, -2500], [2500, -3200], [3500, -4250], [4300, -5600], [4900, -7300]];
function shore(u) {
  const f = u * (SHORE.length - 1), i = Math.min(SHORE.length - 2, Math.floor(f)), t = f - i;
  const p = (k) => SHORE[Math.max(0, Math.min(SHORE.length - 1, k))];
  const h = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  return [h(p(i - 1)[0], p(i)[0], p(i + 1)[0], p(i + 2)[0]), h(p(i - 1)[1], p(i)[1], p(i + 1)[1], p(i + 2)[1])];
}

// where the shore stands at x, and how it runs there
function shoreAt(x) { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (shore(m)[0] < x) a = m; else b = m; } const [x0, z0] = shore(a), [x1, z1] = shore(Math.min(1, a + 0.002)); return [z0, Math.atan2(z1 - z0, x1 - x0)]; }

const MIRROR = { from: [0, 3, 0], half: 62, high: 9, plane: -2300 };
const mirrorRT = new RenderTarget(2048, 172, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
const tanH = Math.tan((MIRROR.half * Math.PI) / 180), tanV = tanH * (172 / 2048);

// what the water sees of the city in the direction r from p, over the sky colour c
export const cityMirror = /*@__PURE__*/ Fn(([c, p, r, blur]) => {
  const t = float(MIRROR.plane).sub(p.z).div(r.z.min(-0.02));
  const hit = p.add(r.mul(t)).sub(vec3(...MIRROR.from)).toVar();
  const u = hit.x.div(hit.z.negate()).div(tanH).mul(0.5).add(0.5), v = hit.y.div(hit.z.negate()).div(tanV).mul(0.5).add(0.5);
  const on = step(r.z, -0.05).mul(step(0, u)).mul(step(u, 1)).mul(step(v, 0.995));
  const lod = log2(max(blur.mul(2048 / (2 * tanH)), 1));
  const s = texture(mirrorRT.texture, vec2(u, v.oneMinus())).level(lod);
  return c.mul(clamp(s.a, 0, 1).mul(on).oneMinus()).add(s.rgb.mul(on).mul(W.stars.mul(0.9).add(1)));      // lamps are far brighter than a picture of them: give the water its share back
});

export function createCity() {
  const group = new Group();
  // blocks
  const at = [], size = [], ids = [];
  let k = 0;
  const box = (x, z, w, d, h, y, a) => { at.push(x, y, z, a); size.push(w, h, d); ids.push(rnd(k++ + 0.37)); };
  for (let i = 0; i < 1500; i++) {
    const u = 0.02 + 0.96 * (i / 1500), [sx, sz] = shore(u), [tx, tz] = shore(Math.min(1, u + 0.004)), a = Math.atan2(tz - sz, tx - sx);
    const centre = Math.exp(-(((sx - 150) / 900) ** 2)) + 0.7 * Math.exp(-(((sx + 2100) / 420) ** 2)) + 0.5 * Math.exp(-(((sx - 2300) / 500) ** 2));
    for (let j = 0; j < 3; j++) {
      const back = 26 + j * 70 + rnd(k + 0.2) * 60 + (j === 2 ? rnd(k + 0.9) * 700 : 0);
      const tall = rnd(k + 0.5) < 0.05 + 0.14 * centre && j > 0;
      const h = tall ? 46 + rnd(k + 0.7) * 95 * (0.35 + centre) : 9 + rnd(k + 0.7) ** 2 * 24 + 9 * centre * rnd(k + 0.1);
      const w = tall ? 17 + rnd(k + 0.3) * 14 : 13 + rnd(k + 0.3) * 24, d = 13 + rnd(k + 0.4) * 17;
      const x = sx + Math.sin(a) * back + (rnd(k + 0.6) - 0.5) * 6, z = sz - Math.cos(a) * back, turn = -a + (rnd(k + 0.8) - 0.5) * 0.25;
      if (gap(x)) { k += 3; continue; }      // room for a landmark
      box(x, z, w, d, h, 3, turn);
      if (tall && rnd(k + 0.15) < 0.6) box(x, z, w * 0.55, d * 0.6, 7 + rnd(k) * 12, 3 + h, turn);
      else if (!tall && rnd(k + 0.15) < 0.5) box(x + (rnd(k) - 0.5) * w * 0.5, z, 3.4, 3.4, 3.2 + rnd(k + 0.5) * 2, 3 + h, turn);
    }
  }
  const b = new BoxGeometry(1, 1, 1); b.translate(0, 0.5, 0);
  const g = new InstancedBufferGeometry(); g.setIndex(b.index); g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal);
  g.setAttribute('at', new InstancedBufferAttribute(new Float32Array(at), 4));
  g.setAttribute('size', new InstancedBufferAttribute(new Float32Array(size), 3));
  g.setAttribute('id', new InstancedBufferAttribute(new Float32Array(ids), 1)); g.instanceCount = ids.length;
  const plain = uniform(0);      // 1 while drawing the picture for the water: no haze, only the city
  const A = attribute('at', 'vec4'), S = attribute('size', 'vec3'), P = attribute('position', 'vec3'), N = attribute('normal', 'vec3');
  const spin = (v) => { const c = A.w.cos(), s = A.w.sin(); return vec3(v.x.mul(c).add(v.z.mul(s)), v.y, v.z.mul(c).sub(v.x.mul(s))); };
  const bm = new MeshBasicNodeMaterial();
  const wp = spin(P.mul(S)).add(A.xyz);
  bm.positionNode = wp;
  const vP = varying(wp), vN = varying(spin(N)), vQ = varying(vec2(mix(P.x.mul(S.x), P.z.mul(S.z), abs(N.x)).add(200), P.y.mul(S.y))), vS = varying(S.xy), vI = varying(attribute('id', 'float'));
  bm.colorNode = Fn(() => {
    const w = length(vP.sub(cameraPosition)).mul(W.pixel);
    const c = blockColor(vP, normalize(vN), vQ, vS, vI, w);
    return vec4(throughAir(c, cameraPosition, vP), 1);
  })();
  const blocks = new Mesh(g, bm); blocks.frustumCulled = false; blocks.renderOrder = -4; group.add(blocks);

  // the road along the water: a low wall and a string of lamps
  const wall = [], wi = [], lamps = [], lampId = [];
  for (let i = 0; i <= 400; i++) {
    const [x, z] = shore(i / 400); wall.push(x, -2, z, x, 3.4, z); if (i < 400) { const q = i * 2; wi.push(q, q + 1, q + 3, q, q + 3, q + 2); }
  }
  let walked = 0, last = shore(0);
  for (let i = 1; i <= 9000; i++) { const p = shore(i / 9000); walked += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; if (walked > 30) { walked = 0; lamps.push(p[0], 9.5 + rnd(i) * 0.8, p[1]); lampId.push(rnd(i + 0.4)); } }
  const wg = new BufferGeometry(); wg.setAttribute('position', new BufferAttribute(new Float32Array(wall), 3)); wg.setIndex(wi);
  const wm = new MeshBasicNodeMaterial({ side: 2 });
  const vW = varying(positionLocal);
  wm.colorNode = Fn(() => vec4(throughAir(vec3(0.16, 0.15, 0.14).mul(W.amb.add(vec3(1, 0.62, 0.3).mul(W.street).mul(0.5)).add(W.key.mul(0.25))), cameraPosition, vW), 1))();
  const road = new Mesh(wg, wm); road.frustumCulled = false; road.renderOrder = -4; group.add(road);

  const lg = new InstancedBufferGeometry(), pl = new PlaneGeometry(2, 2); lg.setIndex(pl.index); lg.setAttribute('position', pl.attributes.position);
  lg.setAttribute('at', new InstancedBufferAttribute(new Float32Array(lamps), 3)); lg.setAttribute('id', new InstancedBufferAttribute(new Float32Array(lampId), 1)); lg.instanceCount = lampId.length;
  const lm = new MeshBasicNodeMaterial({ transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor, depthWrite: false });
  const LP = attribute('at', 'vec3'), LI = attribute('id', 'float'), dist = length(LP.sub(cameraPosition));
  const r = max(float(3.4), dist.mul(W.pixel).mul(2.6));
  const right = normalize(cross(LP.sub(cameraPosition), vec3(0, 1, 0)));
  lm.positionNode = LP.add(right.mul(P.x.mul(r))).add(vec3(0, 1, 0).mul(P.y.mul(r)));
  const vL = varying(P.xy), vG = varying(float(3.4).div(r)), vLI = varying(LI), vLP = varying(LP);
  lm.colorNode = Fn(() => {
    const d = length(vL), spot = exp(d.mul(d).mul(-9)).add(exp(d.mul(-3.2)).mul(0.06)).mul(smoothstep(1, 0.7, d));
    const tone = mix(vec3(1, 0.70, 0.38), vec3(0.92, 0.95, 1), step(0.86, vLI));
    return vec4(tone.mul(spot).mul(W.street).mul(vG.pow(1.1)).mul(float(26)).mul(clamp(exp(length(vLP.sub(cameraPosition)).mul(-1 / 5200)), 0, 1)), 0);
  })();
  const string = new Mesh(lg, lm); string.frustumCulled = false; string.renderOrder = 3; group.add(string);

  // the landmarks, and the quays they stand on
  const land = createLandmarks(shoreAt); group.add(land.group);
  const qm = new MeshBasicNodeMaterial(), vQP = varying(positionLocal), vQN = varying(attribute('normal', 'vec3'));
  qm.colorNode = Fn(() => vec4(throughAir(vec3(0.20, 0.19, 0.18).mul(W.amb.mul(0.8).add(W.key.mul(clamp(vQN.y, 0, 1)).mul(0.5)).add(vec3(1, 0.62, 0.3).mul(W.street).mul(0.25))), cameraPosition, vQP), 1))();
  const quay = new Mesh(land.quay, qm); quay.frustumCulled = false; quay.renderOrder = -4; group.add(quay);

  // hills
  const hp = [], hi = [], nx = 220, nz = 14;
  const hill = (x, t) => { let y = 0, f = 1 / 2600, a = 420; for (let o = 0; o < 6; o++) { y += a * (0.5 + 0.5 * Math.sin(x * f * 6.28 + o * 2.1 + t * 2)) * (0.6 + 0.4 * Math.sin(x * f * 2.3 + o)); f *= 2.13; a *= 0.47; } return y * Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.62; };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -9500 + (i / nx) * 17000, t = j / nz; hp.push(x, hill(x, t) - 30, -5200 - t * 3600 - Math.max(0, x) * 0.55); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; hi.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
  const hg = new BufferGeometry(); hg.setAttribute('position', new BufferAttribute(new Float32Array(hp), 3)); hg.setIndex(hi); hg.computeVertexNormals();
  const hm = new MeshBasicNodeMaterial({ side: 2 }); const vH = varying(positionLocal), vHN = varying(attribute('normal', 'vec3'));
  hm.colorNode = Fn(() => vec4(throughAir(hillColor(vH, normalize(vHN)), cameraPosition, vH), 1))();
  const hills = new Mesh(hg, hm); hills.frustumCulled = false; hills.renderOrder = -4; group.add(hills);

  // its picture for the water
  const cam = new PerspectiveCamera((Math.atan(tanV) * 360) / Math.PI, 2048 / 172, 10, 30000);
  cam.position.set(...MIRROR.from); cam.lookAt(0, 3, -1000); cam.updateMatrixWorld();
  const scene = new Scene(), clear = new Color(0);
  const drawMirror = (renderer) => {
    const parent = group.parent; scene.add(group);
    const px = W.pixel.value, old = new Color(); renderer.getClearColor(old); const oa = renderer.getClearAlpha();
    W.pixel.value = (2 * tanV) / 172; renderer.setClearColor(clear, 0);
    renderer.setRenderTarget(mirrorRT); renderer.render(scene, cam); renderer.setRenderTarget(null);
    renderer.setClearColor(old, oa); W.pixel.value = px; if (parent) parent.add(group);
  };
  return { group, drawMirror, marks: land.marks, mirrorRT, count: ids.length, lamps: lampId.length };
}
