// The sun leaves the sea: water runs off the plates in curtains, and the sea under it boils white for a while.
import { BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial } from 'three/webgpu';
import { Fn, attribute, cameraPosition, cos, cross, float, length, max, mix, normalize, sin, smoothstep, sqrt, varying, vec2, vec3, vec4, atan } from 'three/tsl';
import { R, W } from './world.js';
import { fbm2, noise2 } from './shaders/common.glsl';
import { throughAir } from './shaders/air.glsl';

export function createVeil() {
  const group = new Group(); let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // ---- curtains: one ring for each height on the hull where water lets go
  const LAT = [-0.20, -0.42, -0.62, -0.82, -1.02, -1.24], na = 260, nv = 26, pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= na; i++) pos.push((i / na) * Math.PI * 2, (j / nv) ** 1.5, 0);
  for (let j = 0; j < nv; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i; idx.push(a, a + 1, a + na + 2, a, a + na + 2, a + na + 1); }
  const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx);
  g.setAttribute('lat', new InstancedBufferAttribute(new Float32Array(LAT), 1)); g.instanceCount = LAT.length;
  const P = attribute('position', 'vec3'), A = attribute('lat', 'float');
  const edge = A.add(noise2(vec2(P.x.mul(9), A.mul(40))).sub(0.5).mul(0.16)), rad = cos(edge).mul(R + 0.1), top = W.sun.y.add(sin(edge).mul(R));
  const y = top.mul(P.y.oneMinus()), fall = sqrt(max(top.sub(y), 0).mul(2 / 9.8));
  const out = rad.add(fall.mul(0.9)), wp = vec3(W.sun.x.add(cos(P.x).mul(out)), y, W.sun.z.add(sin(P.x).mul(out)));
  const m = new MeshBasicNodeMaterial({ side: 2, transparent: true, depthWrite: false }); m.positionNode = wp;
  const vP = varying(wp), vA = varying(P.x), vF = varying(fall), vT = varying(top), vL = varying(A);
  m.colorNode = Fn(() => {
    // the place on the edge, and the moment the water left it
    const u = vA.mul(R).mul(cos(vL)), left = W.time.sub(vF), s = vL.mul(70);
    const rope = noise2(vec2(u.mul(0.42).add(s), left.mul(0.5))), thin = noise2(vec2(u.mul(1.7).add(s), left.mul(1.3))), bead = noise2(vec2(u.mul(3.4), left.mul(9)));
    const much = smoothstep(0, 5, vT).mul(smoothstep(20, 120, vT).oneMinus()), need = mix(float(0.86), float(0.34), much).add(vF.mul(0.07));
    const k = rope.mul(0.55).add(thin.mul(0.45)), body = smoothstep(need, need.add(0.16), k.add(bead.sub(0.5).mul(vF.mul(0.10).add(0.05)))).toVar();
    body.lessThan(0.01).discard();
    const d = length(vP.sub(W.sun)).sub(R), lit = float(1).div(d.mul(0.035).add(1));
    const c = mix(W.ball, vec3(1), 0.4).mul(W.glow).mul(lit.mul(0.95)).mul(bead.mul(0.9).add(0.45)).add(W.amb.mul(0.35)).add(W.key.mul(0.08)).mul(vec3(0.91, 1, 0.965));
    return vec4(throughAir(c, cameraPosition, vP), body.mul(0.72).mul(smoothstep(0, 1.5, vP.y)).mul(smoothstep(0.02, 0.75, vF)));
  })();
  const veil = new Mesh(g, m); veil.frustumCulled = false; veil.renderOrder = 6; group.add(veil);

  // ---- spray standing over the place where it lay
  const n = 170, pg = new InstancedBufferGeometry(); pg.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); pg.setIndex([0, 1, 2, 0, 2, 3]);
  const r = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, q = 14 + 50 * Math.sqrt(rnd()); r.set([Math.cos(a) * q, Math.sin(a) * q, 7 + 11 * rnd(), rnd()], i * 4); }
  pg.setAttribute('r', new InstancedBufferAttribute(r, 4)); pg.instanceCount = n;
  const Q = attribute('position', 'vec3'), K = attribute('r', 'vec4'), up = W.sun.y.sub(14), grow = smoothstep(0, 120, up), dens = smoothstep(2, 26, up).mul(smoothstep(70, 250, up).oneMinus());
  const size = K.z.mul(grow.mul(1.1).add(0.55)), c = vec3(W.sun.x.add(K.x.mul(grow.mul(0.35).add(0.9))), size.mul(0.42).add(grow.mul(K.w).mul(9)), W.sun.z.add(K.y.mul(grow.mul(0.35).add(0.9))));
  const eye = normalize(c.sub(cameraPosition)), right = normalize(cross(eye, vec3(0, 1, 0)));
  const pm = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false }); const pp = c.add(right.mul(Q.x).mul(size)).add(vec3(0, Q.y.mul(size).mul(0.62), 0)); pm.positionNode = pp;
  const vQ = varying(Q.xy), vPP = varying(pp), vK = varying(K.w);
  pm.colorNode = Fn(() => {
    const d = length(vQ), f = fbm2(vQ.mul(1.5).add(vK.mul(60)).add(vec2(0, W.time.mul(-0.12)))), a = smoothstep(1, 0.1, d.add(f.sub(0.5).mul(0.9))).mul(smoothstep(0, 2.5, vPP.y));
    const h = length(vPP.sub(W.sun)).sub(R), col = mix(W.ball, vec3(1), 0.45).mul(W.glow).mul(float(0.62).div(max(h, 0).mul(0.012).add(1))).mul(f.mul(0.8).add(0.55)).add(W.amb.mul(0.55)).add(W.key.mul(0.10)).mul(vec3(0.91, 1, 0.965));
    return vec4(throughAir(col, cameraPosition, vPP), a.mul(dens).mul(0.20));
  })();
  const spray = new Mesh(pg, pm); spray.frustumCulled = false; spray.renderOrder = 5; group.add(spray);
  return { group, veil, spray };
}
