// The gate breaks: water under fifty metres of pressure, first almost standing still, then all at once.
import { BufferAttribute, BufferGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, PlaneGeometry } from 'three/webgpu';
import { Fn, abs, attribute, cameraPosition, clamp, cos, cross, dFdx, dFdy, dot, exp, faceDirection, float, fract, length, max, mix, normalize, pow, sin, smoothstep, sqrt, step, uniform, varying, vec2, vec3, vec4 } from 'three/tsl';
import { W } from './world.js';
import { dropInDock, jetColor, jetPlace, jetSpeed, waterLit } from './shaders/burst.glsl';
import { fbm2, noise2, noise3 } from './shaders/common.glsl';
import { throughAir } from './shaders/air.glsl';

const SEAM = -90.9;
export function createBurst() {
  const group = new Group(), born = uniform(1e6), wall = uniform(0), open = uniform(0);    // world second of the crack; 0..1 the wall of water; the leaves
  const age0 = W.time.sub(born).toVar();

  // ---- sheets of water out of the slit, one to each side and some thinner ones between
  const list = [[0.66, 1, 0.3], [-0.66, 1, 0.9], [0.30, 0.86, 0.5], [-0.36, 0.9, 0.1], [0.98, 0.72, 0.7], [-0.98, 0.76, 0.2]];
  const nx = 44, ny = 340, pos = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pos.push(i / nx, j / ny, 0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
  const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx);
  g.setAttribute('way', new InstancedBufferAttribute(new Float32Array(list.flat()), 3)); g.instanceCount = list.length;
  const m = new MeshBasicNodeMaterial({ side: 2, transparent: true }), P = attribute('position', 'vec3'), A = attribute('way', 'vec3'), T = max(W.time.sub(born), 0);
  const fly = (u, q) => jetPlace(q.mul(51).sub(50), u, A, T);      // u: 0 at the slit, 1 the first water; q: 0 floor, 1 sea level
  const wp = fly(P.x, P.y); m.positionNode = wp;
  const vP = varying(wp), vA = varying(fly(P.x.add(0.02), P.y).sub(wp)), vB = varying(fly(P.x, P.y.add(0.003)).sub(wp)), vU = varying(P.xy), vZ = varying(A.z);
  m.colorNode = Fn(() => {
    const y = vU.y.mul(51).sub(50), s = length(vP.xz.sub(vec2(SEAM, 0)));
    const c = jetColor(vP, normalize(cross(vA, vB)), vA, vB, vec2(y.mul(0.52).add(vZ.mul(70)), vU.x.oneMinus().mul(T).mul(13)), s, vU.x, cameraPosition).toVar();
    c.a.lessThan(0.03).discard();
    return vec4(throughAir(c.rgb, cameraPosition, vP), c.a);
  })();
  const sheets = new Mesh(g, m); sheets.frustumCulled = false; sheets.renderOrder = 7; group.add(sheets);

  // ---- drops: from big wobbling ones to dust. Round while time stands, streaks at full speed
  const N = 20000, dg = new InstancedBufferGeometry(); dg.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); dg.setIndex([0, 1, 2, 0, 2, 3]);
  const r = new Float32Array(N * 4), r2 = new Float32Array(N * 4); let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < N * 4; i++) { r[i] = rnd(); r2[i] = rnd(); }
  dg.setAttribute('r', new InstancedBufferAttribute(r, 4)); dg.setAttribute('r2', new InstancedBufferAttribute(r2, 4)); dg.instanceCount = N;
  const dm = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false }), K = attribute('r', 'vec4'), J = attribute('r2', 'vec4'), Q = attribute('position', 'vec3');
  const rate = uniform(1), LIFE = 1.25, clock = max(W.time.sub(born), 0).div(LIFE).sub(K.x), t = fract(clock).mul(LIFE), on = step(0, clock);
  const y0 = K.y.mul(51).sub(50), sp = jetSpeed(y0).mul(J.x.mul(0.75).add(0.5)), fan = mix(K.z.sub(0.5).mul(2.5), mix(float(-0.68), float(0.68), step(0.5, K.z)).add(J.y.sub(0.5).mul(0.3)), step(0.42, J.z)), lift = J.w.sub(0.42).mul(0.5);
  const vel = vec3(cos(fan).negate(), lift, sin(fan)).mul(sp), at = vec3(SEAM, y0, 0).add(vel.mul(t)).add(vec3(0, t.mul(t).mul(-4.9), 0));
  const now = vel.add(vec3(0, t.mul(-9.8), 0)), eye = at.sub(cameraPosition), dist = length(eye), along = normalize(now.sub(normalize(eye).mul(dot(now, normalize(eye))))), across = normalize(cross(eye, along));
  const real = pow(K.w, 3.4).mul(0.15).add(0.013), size = max(real, dist.mul(W.pixel).mul(0.8)), streak = size.add(length(now).mul(0.010).mul(rate));
  dm.positionNode = at.add(along.mul(Q.y).mul(streak).mul(on)).add(across.mul(Q.x).mul(size).mul(on));
  const vQ = varying(Q.xy), vW = varying(at), vS = varying(along), vC = varying(across), vT = varying(real.div(size)), vL = varying(streak.div(size)), vZ2 = varying(size);
  dm.colorNode = Fn(() => {
    const d = length(vQ); d.greaterThan(1).discard();
    const to = normalize(vW.sub(cameraPosition)), px = length(vW.sub(cameraPosition)).mul(W.pixel).div(vZ2);
    const c = dropInDock(vW, vQ, normalize(vC), normalize(vS), to, clamp(px.mul(0.9), 0.008, 0.45));
    return vec4(throughAir(c, cameraPosition, vW), smoothstep(float(1).sub(px.mul(1.6).add(0.015)), 1, d).oneMinus().mul(pow(vT, 1.2)).mul(mix(float(1), float(0.5), clamp(vL.sub(1).div(5), 0, 1))));
  })();
  const drops = new Mesh(dg, dm); drops.frustumCulled = false; drops.renderOrder = 8; group.add(drops);

  // ---- the wall of water behind it
  const wg = new PlaneGeometry(1, 1, 150, 90), wm = new MeshBasicNodeMaterial({ side: 2 }), U = attribute('uv', 'vec2');
  const front = (q) => {
    const z = q.x.sub(0.5).mul(150), y = q.y.mul(62).sub(51), mid = exp(z.mul(z).div(-900));
    const n = noise3(vec3(z.mul(0.055), y.mul(0.07), W.time.mul(1.3))).mul(17).add(noise3(vec3(z.mul(0.17), y.mul(0.19), W.time.mul(2.6))).mul(7)).add(noise3(vec3(z.mul(0.5), y.mul(0.55), W.time.mul(5))).mul(2.4));
    const run = wall.mul(37).mul(mid.mul(0.5).add(0.5)).mul(float(1).sub(pow(q.y, 3).mul(0.5)));
    return vec3(float(SEAM).add(5).sub(run).sub(n.mul(0.42).mul(clamp(wall.mul(2.2), 0, 1))), y.sub(wall.mul(6).mul(pow(q.y, 2))), z.mul(mix(float(0.06), float(1), smoothstep(0, 0.62, wall))));
  };
  const fp = front(U); wm.positionNode = fp;
  const vF = varying(fp), vFa = varying(front(U.add(vec2(0.008, 0))).sub(fp)), vFb = varying(front(U.add(vec2(0, 0.012))).sub(fp)), vFu = varying(U);
  wm.colorNode = Fn(() => {
    const v = normalize(cameraPosition.sub(vF)), q = vec2(vF.z, vF.y.add(W.time.mul(14)));
    const a = fbm2(q.mul(0.34)), b = fbm2(q.mul(1.25).add(9)), f = fbm2(q.mul(4.6).add(3));
    const n = normalize(normalize(cross(vFb, vFa)).mul(-1).add(vec3(0, fbm2(q.mul(0.34).add(vec2(0, 0.35))).sub(a), fbm2(q.mul(0.34).add(vec2(0.35, 0))).sub(a)).mul(2.6)).add(vec3(0, fbm2(q.mul(1.25).add(vec2(9, 9.3))).sub(b), 0).mul(1.6)));
    const facing = n.mul(dot(n, v).sign());
    const white = clamp(a.mul(1.35).add(b.mul(0.85)).add(f.mul(0.55)).sub(0.78), 0, 1);
    return vec4(throughAir(waterLit(vF, facing, v, white), cameraPosition, vF), 1);
  })();
  const sea = new Mesh(wg, wm); sea.frustumCulled = false; group.add(sea);
  return { group, born, wall, rate, sheets, drops, sea };
}
