// Bubbles and dust in the water, only while the camera is in it.
import { BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Group, Mesh, MeshBasicNodeMaterial } from 'three/webgpu';
import { Fn, attribute, cameraPosition, cameraWorldMatrix, clamp, dot, exp, float, fract, length, max, mix, normalize, pow, sin, smoothstep, sqrt, step, uniform, varying, vec3, vec4 } from 'three/tsl';
import { W } from './world.js';
import { throughAir } from './shaders/air.glsl';

export function createUnder(N = 2600) {
  const t = uniform(0), g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const r = new Float32Array(N * 4), r2 = new Float32Array(N * 2); for (let i = 0; i < N * 4; i++) { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; r[i] = s - Math.floor(s); } for (let i = 0; i < N * 2; i++) { const s = Math.sin(i * 78.233 + 1.7) * 43758.5453; r2[i] = s - Math.floor(s); }
  g.setAttribute('r', new InstancedBufferAttribute(r, 4)); g.setAttribute('r2', new InstancedBufferAttribute(r2, 2)); g.instanceCount = N;
  const m = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false }), P = attribute('position', 'vec3'), K = attribute('r', 'vec4'), J = attribute('r2', 'vec2');
  // a box of water 44 m wide that goes with the camera; whoever leaves at the top comes back in below
  const box = float(44), near = step(0.55, J.x), b = mix(box, float(12), near);
  const rise = vec3(sin(t.mul(3.1).add(K.w.mul(40))).mul(0.10), t.mul(K.w.mul(2.2).add(0.9)), sin(t.mul(2.6).add(K.w.mul(70))).mul(0.10)).mul(mix(float(1), float(0.06), step(0.9, J.y)));
  const rel = fract(K.xyz.add(rise.sub(cameraPosition).div(b))).sub(0.5).mul(b), at = cameraPosition.add(rel), d = length(rel);
  const real = pow(K.w, 3).mul(0.11).add(0.008).mul(mix(float(1), float(0.35), near)), size = max(real, d.mul(W.pixel).mul(0.7));
  const right = cameraWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz, up = cameraWorldMatrix.mul(vec4(0, 1, 0, 0)).xyz;
  // at first the water is full of air, then it clears
  const many = exp(t.mul(-0.95)).mul(0.96).add(0.10), on = step(J.y.mul(0.999), many);
  m.positionNode = at.add(right.mul(P.x.mul(size)).add(up.mul(P.y.mul(size).mul(0.9))).mul(on));
  const vQ = varying(P.xy), vP = varying(at), vT = varying(real.div(size)), vE = varying(smoothstep(0.35, 1.2, d).mul(smoothstep(box.mul(0.3), box.mul(0.5), d).oneMinus()));
  m.colorNode = Fn(() => {
    const q = length(vQ); q.greaterThan(1).discard();
    const ring = smoothstep(0.50, 0.92, q).mul(smoothstep(0.94, 1, q).oneMinus()), L = normalize(W.sun.sub(vP)), cam = cameraWorldMatrix;
    const n = normalize(cam.mul(vec4(vQ.x, vQ.y, sqrt(max(q.mul(q).oneMinus(), 0)), 0)).xyz), s = pow(clamp(dot(n, L).mul(0.5).add(0.5), 0, 1), 3), dist = length(W.sun.sub(vP));
    const light = W.ball.mul(W.glow).mul(clamp(float(3600).div(dist.mul(dist)), 0, 0.9).pow(0.8)).mul(vec3(0.72, 1, 0.92));
    const c = light.mul(ring.mul(1.6).add(0.10).mul(s.mul(1.4).add(0.25)).add(pow(clamp(dot(n, L), 0, 1), 40).mul(2.4)));
    return vec4(throughAir(c, cameraPosition, vP), ring.mul(0.75).add(0.16).mul(vT).mul(vE));
  })();
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 9; const group = new Group(); group.add(mesh);
  return { group, t };
}
