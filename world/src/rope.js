// A rope through a handful of points, never thinner than a hair on the screen.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DynamicDrawUsage, Mesh, MeshBasicNodeMaterial, Vector3 } from 'three/webgpu';
import { Fn, attribute, cameraPosition, length, max, normalize, sin, varying, vec3, vec4, float, abs } from 'three/tsl';
import { W } from './world.js';
import { litBy } from './shaders/lit.glsl';
import { throughAir } from './shaders/air.glsl';

export function createRope(n = 220, sides = 7) {
  const g = new BufferGeometry(), N = n * sides;
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), info = new Float32Array(N * 2), idx = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const k = (j + 1) % sides, a = i * sides; idx.push(a + j, a + k, a + sides + k, a + j, a + sides + k, a + sides + j); }
  for (const [name, arr, size] of [['position', pos, 3], ['normal', nor, 3], ['info', info, 2]]) { const b = new BufferAttribute(arr, size); b.setUsage(DynamicDrawUsage); g.setAttribute(name, b); }
  g.setIndex(idx);
  const m = new MeshBasicNodeMaterial();
  const P = attribute('position', 'vec3'), N3 = attribute('normal', 'vec3'), I = attribute('info', 'vec2');
  const r = max(I.y, length(P.sub(cameraPosition)).mul(W.pixel).mul(0.75));
  const wp = P.add(N3.mul(r));
  m.positionNode = wp;
  const vP = varying(wp), vN = varying(N3), vS = varying(I.x);
  m.colorNode = Fn(() => {
    const v = normalize(cameraPosition.sub(vP)), t = sin(vS.mul(130).add(vN.y.mul(2.4)));
    const nn = normalize(vN.add(vec3(t.mul(0.35), 0, 0)));
    const c = litBy(vP, nn, v, vec3(0.42, 0.34, 0.22).mul(float(0.55).add(abs(t).mul(0.45))), float(0.8), float(0), float(0.9));
    return vec4(throughAir(c, cameraPosition, vP), 1);
  })();
  const mesh = new Mesh(g, m); mesh.frustumCulled = false;
  const up = new Vector3(0, 1, 0), T = new Vector3(), U = new Vector3(), V = new Vector3();
  // points: world places from the far end to the loose end. radius(u) with u from 0 to 1.
  const set = (points, radius, samples) => {
    const curve = new CatmullRomCurve3(points, false, 'centripetal');
    const list = samples ? samples.map((u) => curve.getPoint(u)) : curve.getSpacedPoints(n - 1);
    let along = 0;
    for (let i = 0; i < n; i++) {
      const p = list[Math.min(i, list.length - 1)], a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)];
      T.subVectors(b, a).normalize(); U.crossVectors(T, up); if (U.lengthSq() < 1e-4) U.set(1, 0, 0); U.normalize(); V.crossVectors(U, T);
      if (i) along += p.distanceTo(a);
      for (let j = 0; j < sides; j++) {
        const q = (j / sides) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), k = (i * sides + j) * 3;
        pos[k] = p.x; pos[k + 1] = p.y; pos[k + 2] = p.z;
        nor[k] = U.x * c + V.x * s; nor[k + 1] = U.y * c + V.y * s; nor[k + 2] = U.z * c + V.z * s;
        info[(i * sides + j) * 2] = along; info[(i * sides + j) * 2 + 1] = radius(i / (n - 1), p);
      }
    }
    for (const a of ['position', 'normal', 'info']) g.attributes[a].needsUpdate = true;
  };
  return { mesh, set };
}
