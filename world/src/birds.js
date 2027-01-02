// A flock of egrets that comes with the morning. They follow a leader; the leader follows the visitor's mouse, a little.
import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, Vector3 } from 'three/webgpu';
import { Fn, abs, attribute, cameraPosition, cos, cross, float, mix, normalize, sin, uniform, uniformArray, varying, vec3, vec4 } from 'three/tsl';
import { W } from './world.js';
import { throughAir } from './shaders/air.glsl';

const N = 19, rnd = (i) => { const s = Math.sin(i * 57.3 + 11.1) * 43758.5453; return s - Math.floor(s); };
export function createBirds() {
  // body: a slim spindle; wings: two joints each. x = across, y = 0, z = along (+ = forward). w in `joint` = how far out on the wing
  const p = [], tri = (...v) => p.push(...v);
  tri(-0.09, 0, -0.5, 0.09, 0, -0.5, 0, 0, 0.75); tri(-0.05, -0.03, 0.2, 0.05, -0.03, 0.2, 0, 0.02, 0.95);
  for (const s of [-1, 1]) { const a = [s * 0.05, 0, 0.34], b = [s * 0.05, 0, -0.22], c = [s * 0.62, 0, 0.42], d = [s * 0.60, 0, -0.20], e = [s * 1.34, 0, 0.12], f = [s * 1.10, 0, -0.16]; tri(...a, ...b, ...c); tri(...b, ...d, ...c); tri(...c, ...d, ...e); tri(...d, ...f, ...e); }
  const g = new InstancedBufferGeometry(), b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('position', b.attributes.position);
  const own = []; for (let i = 0; i < N; i++) own.push(rnd(i), rnd(i + 0.4), rnd(i + 0.7), i); g.setAttribute('own', new InstancedBufferAttribute(new Float32Array(own), 4)); g.instanceCount = N;
  const at = Array.from({ length: N }, () => new Vector3(0, -500, 0)), way = Array.from({ length: N }, () => new Vector3(1, 0, 0));
  const uAt = uniformArray(at, 'vec3'), uWay = uniformArray(way, 'vec3'), size = uniform(1.5);
  const m = new MeshBasicNodeMaterial({ side: 2 }), P = attribute('position', 'vec3'), O = attribute('own', 'vec4');
  const place = Fn(() => {
    const beat = W.time.mul(O.x.mul(1.4).add(8.2)).add(O.y.mul(6.28)), glide = sin(W.time.mul(0.5).add(O.z.mul(9))).mul(0.5).add(0.5), k = mix(float(0.25), float(1), glide);
    const out = abs(P.x), lift = out.mul(sin(beat).mul(0.62).mul(k).add(0.14)).add(out.sub(0.6).max(0).mul(sin(beat.sub(0.9)).mul(0.5).mul(k)));
    const f = normalize(uWay.element(O.w.toInt())), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f);
    return uAt.element(O.w.toInt()).add(r.mul(P.x.mul(cos(lift.mul(0.6)))).add(u.mul(lift.sub(sin(beat).mul(0.07)))).add(f.mul(P.z)).mul(size));
  })();
  m.positionNode = place; const vP = varying(place), vU = varying(abs(P.x));
  m.colorNode = Fn(() => vec4(throughAir(vec3(0.95, 0.95, 0.92).mul(W.amb.mul(0.62).add(W.key.mul(vU.mul(0.22).add(0.10)))), cameraPosition, vP), 1))();
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -5; mesh.visible = false;

  const pos = Array.from({ length: N }, () => new Vector3()), vel = Array.from({ length: N }, () => new Vector3()), A = new Vector3(), B = new Vector3(); let t = 0, on = false;
  // leader: where the first one wants to be; each of the others keeps its place in a loose arrow behind the one before
  const spot = (i, out) => { const row = Math.ceil(i / 2), s = i % 2 ? 1 : -1; return out.set(-row * 3.1 - rnd(i) * 1.6, (rnd(i + 3) - 0.5) * 2.6 - row * 0.15, s * row * 2.5 + (rnd(i + 9) - 0.5) * 1.8); };
  return {
    mesh, size,
    start(from, dir) { t = 0; on = true; mesh.visible = true; for (let i = 0; i < N; i++) { spot(i, A); pos[i].copy(from).addScaledVector(dir, A.x).add(B.set(-dir.z, 0, dir.x).multiplyScalar(A.z)); pos[i].y += A.y; vel[i].copy(dir).multiplyScalar(13); } },
    stop() { on = false; mesh.visible = false; },
    get on() { return on; },
    get lead() { return pos[0]; },
    update(dt, goal) {
      if (!on || dt <= 0) return; t += dt;
      const v0 = vel[0]; A.subVectors(goal, pos[0]); const l = A.length() || 1; A.multiplyScalar(14.5 / l).sub(v0); v0.addScaledVector(A, Math.min(1, dt * 0.62)); const s0 = v0.length(); v0.multiplyScalar(Math.max(12, Math.min(16, s0)) / s0); pos[0].addScaledVector(v0, dt);
      const f = B.copy(v0).normalize().clone();
      for (let i = 1; i < N; i++) {
        spot(i, A); const want = pos[0].clone().addScaledVector(f, A.x).add(new Vector3(-f.z, 0, f.x).multiplyScalar(A.z)); want.y += A.y + 0.5 * Math.sin(t * 0.7 + i);
        want.sub(pos[i]).multiplyScalar(0.85).add(v0); vel[i].lerp(want, 1 - Math.exp(-dt * (2.6 - i * 0.06))); pos[i].addScaledVector(vel[i], dt);
      }
      for (let i = 0; i < N; i++) { at[i].copy(pos[i]); way[i].copy(vel[i]); }
    },
  };
}
