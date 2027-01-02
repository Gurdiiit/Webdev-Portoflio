// The moment that stands still: a wave has broken on the end of the breakwater, the rope has jumped out of the water,
// and everything hangs. In every drop there is the sun, upside down.
import { BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, Vector3 } from 'three/webgpu';
import { Fn, atan, attribute, cameraPosition, clamp, cos, cross, float, fract, length, max, mix, normalize, pow, sin, smoothstep, step, uniform, varying, vec2, vec3, vec4 } from 'three/tsl';
import { W } from './world.js';
import { dropColor } from './shaders/drop.glsl';
import { crown, crownColor } from './shaders/splash.glsl';
import { throughAir } from './shaders/air.glsl';

const SEEDS = [0.11, 0.84, 0.95, 0.62, 0.37];      // the nearest sheet first
export function createDrops(N = 5200) {
  const group = new Group(), at = uniform(0), mid = uniform(new Vector3()), way = uniform(new Vector3(1, 0, 0)), T = max(W.time.sub(at), 0);
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  // ---- the sheets
  const nx = 420, ny = 72, pos = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pos.push(i / nx, j / ny, 0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
  const sg = new InstancedBufferGeometry(); sg.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); sg.setIndex(idx);
  sg.setAttribute('seed', new InstancedBufferAttribute(new Float32Array(SEEDS), 1)); sg.instanceCount = SEEDS.length;
  const sm = new MeshBasicNodeMaterial({ side: 2, transparent: true }), U = attribute('position', 'vec3'), Z = attribute('seed', 'float');
  const sp = crown(U.x, U.y, Z, T); sm.positionNode = sp;
  const vSP = varying(sp), vAu = varying(crown(U.x.add(0.004), U.y, Z, T).sub(sp)), vAv = varying(crown(U.x, U.y.add(0.012), Z, T).sub(sp)), vUV = varying(U.xy), vZ = varying(Z);
  sm.colorNode = Fn(() => {
    const c = crownColor(vSP, normalize(cross(vAu, vAv)), vAu, vAv, vUV, vZ, T, cameraPosition).toVar();
    c.a.lessThan(0.03).discard();
    return vec4(throughAir(c.rgb, cameraPosition, vSP), c.a);
  })();
  const sheets = new Mesh(sg, sm); sheets.frustumCulled = false; sheets.renderOrder = 9; group.add(sheets);

  // ---- the drops. r: place, size; v: speed, kind (below 1 free in the air, 2 and more thrown off the sheets)
  const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const r = new Float32Array(N * 4), v = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    if (i < 200) {
      // close to the lens: on an arc behind him, where the camera stands
      const hero = i < 84; let a, d, h; do { a = -26 + 82 * rnd(); d = hero ? 2.7 + 1.6 * rnd() : 0.9 + 2.6 * rnd(); h = hero ? 1.5 * (rnd() - 0.36) : 2.4 * (rnd() - 0.4); } while (Math.abs(a - 14) < 9 && h < 0.75 && h > -0.9); a *= Math.PI / 180;
      r.set([-Math.cos(a) * d, Math.sin(a) * d, h, hero ? 0.009 + 0.033 * rnd() ** 2.4 : 0.006 + 0.016 * rnd() ** 2], i * 4);
      v.set([(rnd() - 0.5) * 1.2, (rnd() - 0.5) * 1.2, rnd() * 1.2 - 0.3, rnd()], i * 4);
    } else if (i < 800) {
      const u = 0.2 + 26 * rnd() ** 1.8, w = 0.35 + u * 0.10, a = rnd() * 6.283, q = Math.sqrt(rnd()) * w;         // along the rope
      r.set([u, Math.cos(a) * q, Math.sin(a) * q + u * 0.02, 0.003 + 0.016 * rnd() ** 4], i * 4); v.set([(rnd() - 0.5) * 2, (rnd() - 0.5) * 2, rnd() * 2, rnd()], i * 4);
    } else {
      r.set([rnd(), rnd() < 0.35 ? 0.35 + 0.65 * rnd() : 1 + 0.55 * rnd() ** 2, SEEDS[Math.floor(rnd() * SEEDS.length)], 0.0036 + 0.034 * rnd() ** 5], i * 4);   // off the sheets
      v.set([(rnd() - 0.5) * 2.6, (rnd() - 0.3) * 2.2, (rnd() - 0.5) * 2.6, 2 + rnd()], i * 4);
    }
  }
  g.setAttribute('r', new InstancedBufferAttribute(r, 4)); g.setAttribute('v', new InstancedBufferAttribute(v, 4)); g.instanceCount = N;
  const m = new MeshBasicNodeMaterial({ transparent: true }), P = attribute('position', 'vec3'), K = attribute('r', 'vec4'), V = attribute('v', 'vec4');
  const across = vec3(way.z.negate(), 0, way.x), drop = vec3(0, T.mul(T).mul(-4.9), 0), t0 = T.sub(0.55);     // the free ones stand where they were put half a second after the blow
  const free = mid.add(way.mul(K.x)).add(across.mul(K.y)).add(vec3(0, K.z, 0)).add(way.mul(V.x).add(across.mul(V.y)).add(vec3(0, V.z, 0)).mul(t0)).add(vec3(0, t0.mul(t0).mul(-4.9), 0));
  const thrown = crown(K.x, K.y, K.z, T).add(vec3(V.x, V.y, V.z).mul(T).mul(0.45)), isThrown = step(1.5, V.w);
  const c = mix(free, thrown, isThrown), eye = c.sub(cameraPosition), d = length(eye), view = eye.div(d), right = normalize(cross(view, vec3(0, 1, 0))), up = cross(right, view);
  const real = K.w, size = max(real, d.mul(W.pixel).mul(0.75)), show = step(0.3, d).mul(step(0, c.y)).mul(smoothstep(0.03, 0.16, T));
  m.positionNode = c.add(right.mul(P.x).add(up.mul(P.y)).mul(size).mul(show));
  const vP = varying(c), vQ = varying(P.xy), vR = varying(right), vU = varying(up), vT = varying(real.div(size)), vS = varying(size), vH = varying(fract(V.w.mul(7.31)));
  m.colorNode = Fn(() => {
    // big blobs are never round: they wobble
    const ang = atan(vQ.y, vQ.x), soft = smoothstep(0.005, 0.018, vS), h = vH.mul(6.283);
    const edge = float(0.93).sub(soft.mul(0.07)).add(cos(ang.mul(2).add(h).add(sin(W.time.mul(23).add(h)).mul(0.6))).mul(0.10).mul(soft)).add(cos(ang.mul(3).add(h.mul(2.7)).add(W.time.mul(19))).mul(0.045).mul(soft));
    const q = vQ.div(edge), s = length(q); s.greaterThan(1).discard();
    const to = normalize(vP.sub(cameraPosition)), px = length(vP.sub(cameraPosition)).mul(W.pixel).div(vS);
    const col = dropColor(vP, q, normalize(vR), normalize(vU), to, clamp(px.mul(0.9), 0.008, 0.45));
    return vec4(col, smoothstep(float(1).sub(px.mul(1.6).add(0.015)), 1, s).oneMinus().mul(clamp(pow(vT, 1.6), 0, 1)));
  })();
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 10; group.add(mesh);
  return { group, at, mid, way, sheets, mesh };
}
