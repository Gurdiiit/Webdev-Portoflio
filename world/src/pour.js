// Liquid light: the stream from the ladle into the top of the ball, and the sparks where it lands.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, Vector3 } from 'three/webgpu';
import { Fn, attribute, cameraPosition, clamp, cos, cross, dot, exp, float, fract, length, max, mix, normalize, pow, sin, smoothstep, sqrt, step, uniform, varying, vec2, vec3, vec4, abs, floor } from 'three/tsl';
import { W } from './world.js';
import { noise2, noise3, hash11 } from './shaders/common.glsl';
import { throughAir } from './shaders/air.glsl';

const TOP = 87.4, FALL = 30;           // the lip, and how far down the stream is drawn
export function createPour(side) {
  const group = new Group(), on = uniform(-99), off = uniform(-98);     // world seconds: the tap opens, the tap shuts
  const n = 90, k = 20, a = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j < k; j++) { a.push(i / n, j / k, 0); if (i < n) { const p = i * k + j, q = i * k + ((j + 1) % k); idx.push(p, q, q + k, p, q + k, p + k); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(a), 3)); g.setIndex(idx);
  const m = new MeshBasicNodeMaterial({ side: 2 }), P = attribute('position', 'vec3');
  const s = P.x.mul(P.x).mul(FALL), ang = P.y.mul(Math.PI * 2), tau = sqrt(s.mul(2).add(0.35).div(9.81)).sub(0.26);
  const left = W.time.sub(tau);          // when this piece of the stream left the lip
  const there = smoothstep(on, on.add(0.35), left).mul(smoothstep(off.add(0.22), off, left));
  const thick = mix(float(1.55), float(0.86), smoothstep(0, 8, s)).mul(there.mul(0.9).add(0.1)).mul(step(0.01, there));
  const ripple = noise3(vec3(cos(ang).mul(1.3), sin(ang).mul(1.3), left.mul(5.2))).sub(0.5).mul(0.62).add(noise3(vec3(cos(ang).mul(3), sin(ang).mul(3), left.mul(13))).sub(0.5).mul(0.25)).mul(smoothstep(0, 3, s).mul(0.8).add(0.2));
  const r = thick.mul(ripple.add(1));
  const flat = mix(float(1.5), float(1), smoothstep(0, 5, s));          // leaves the lip wide and thin
  const dir = vec3(side.x, 0, side.z), cross1 = vec3(side.z, 0, -side.x);
  const mid = vec3(-240, TOP, 0).add(dir.mul(tau.mul(0.9).sub(0.6))).add(vec3(0, s.negate(), 0)).add(vec3(noise2(vec2(left.mul(1.7), 3)).sub(0.5), 0, noise2(vec2(left.mul(1.7), 9)).sub(0.5)).mul(tau.mul(0.7)));
  const p = mid.add(dir.mul(cos(ang)).mul(r).div(flat)).add(cross1.mul(sin(ang)).mul(r).mul(flat));
  m.positionNode = p;
  const vP = varying(p), vM = varying(mid), vL = varying(left), vA = varying(P.y), vT = varying(there);
  m.colorNode = Fn(() => {
    vT.lessThan(0.02).discard();
    const v = normalize(cameraPosition.sub(vP)), nn = normalize(vP.sub(vM)), face = clamp(abs(dot(nn, v)), 0, 1);
    const streak = noise2(vec2(vA.mul(14), vL.mul(3))).mul(0.5).add(noise2(vec2(vA.mul(34), vL.mul(7))).mul(0.35));
    const c = W.core.mul(mix(vec3(0.62, 0.40, 0.20), vec3(1.5), smoothstep(0.1, 0.75, face))).mul(streak.mul(0.9).add(0.62));
    return vec4(throughAir(c, cameraPosition, vP), 1);
  })();
  const stream = new Mesh(g, m); stream.frustumCulled = false; group.add(stream);

  // sparks: each one flies, lands, and is thrown again
  const N = 420, sg = new InstancedBufferGeometry(); sg.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); sg.setIndex([0, 1, 2, 0, 2, 3]);
  sg.setAttribute('id', new InstancedBufferAttribute(new Float32Array([...Array(N)].map((_, i) => i)), 1)); sg.instanceCount = N;
  const sm = new MeshBasicNodeMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false }), I = attribute('id', 'float'), Q = attribute('position', 'vec3');
  const h = (x) => fract(sin(I.mul(x).add(x)).mul(43758.5453)), life = h(1.31).mul(0.9).add(0.7), clock = W.time.div(life).add(h(2.7)), turn = floor(clock), age = fract(clock).mul(life);
  const h2 = (x) => fract(sin(I.mul(x).add(turn.mul(7.13)).add(x)).mul(43758.5453));
  const az = h2(3.1).mul(6.2832), up = h2(4.7).mul(9).add(3), outw = h2(5.9).mul(6).add(1.2), born = W.time.sub(age);
  const vel = vec3(cos(az).mul(outw), up, sin(az).mul(outw)), sp = vec3(-240, 74.6, 0).add(vec3(cos(az), 0, sin(az)).mul(2.2)).add(vel.mul(age)).add(vec3(0, age.mul(age).mul(-4.9), 0));
  const speed = vel.add(vec3(0, age.mul(-9.8), 0)), eye = sp.sub(cameraPosition), dist = length(eye), along = normalize(speed), across = normalize(cross(along, eye));
  const size = max(h(8.3).pow(3).mul(0.11).add(0.022), dist.mul(W.pixel).mul(0.7)), len = length(speed).mul(0.016).add(size);
  const alive = smoothstep(on.add(0.75), on.add(1.0), born).mul(smoothstep(off.add(1.1), off.add(0.9), born));
  sm.positionNode = sp.add(along.mul(Q.y).mul(len).mul(alive)).add(across.mul(Q.x).mul(size).mul(alive));
  const vQ = varying(Q.xy), vH = varying(age.div(life)), vK = varying(h(8.3).pow(3).mul(0.11).add(0.022).div(size));
  sm.colorNode = Fn(() => { const d = length(vQ); return vec4(W.core.mul(mix(vec3(1.5), vec3(0.9, 0.34, 0.09), smoothstep(0.1, 1, vH))).mul(smoothstep(1, 0.2, d)).mul(vK).mul(smoothstep(1, 0.75, vH)), 1); })();
  const sparks = new Mesh(sg, sm); sparks.frustumCulled = false; sparks.renderOrder = 6; group.add(sparks);
  return { group, on, off };
}
