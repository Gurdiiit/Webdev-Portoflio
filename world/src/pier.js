// The breakwater: a smooth walkway on a line of tetrapods, straight out to sea.
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, MeshBasicNodeMaterial, Quaternion, Vector3, Vector4, Euler } from 'three/webgpu';
import { Fn, attribute, cameraPosition, normalWorld, normalize, positionWorld, uniformArray, varying, vec3, vec4, float } from 'three/tsl';
import { PIER, W } from './world.js';
import { podColor, shade1, stoneColor } from './shaders/pier.glsl';
import { throughAir } from './shaders/air.glsl';

const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function tetrapod(sides = 9) {
  const pos = [], nor = [], deep = [], idx = [];
  const dirs = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map((d) => new Vector3(...d).normalize());
  // along the leg: distance, radius, how much the normal leans forward, how open the place is
  const rows = [[0.0, 0.74, -0.1, 0.10], [0.62, 0.60, 0.08, 0.42], [1.72, 0.47, 0.08, 0.95], [1.80, 0.43, 0.7, 1], [1.82, 0.36, 1, 1]];
  for (const d of dirs) {
    const u = new Vector3(0, 1, 0).cross(d).normalize(), v = d.clone().cross(u), base = pos.length / 3;
    for (const [l, r, lean, o] of rows) for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      pos.push(d.x * l + (u.x * c + v.x * s) * r, d.y * l + (u.y * c + v.y * s) * r, d.z * l + (u.z * c + v.z * s) * r);
      const n = new Vector3(u.x * c + v.x * s, u.y * c + v.y * s, u.z * c + v.z * s).multiplyScalar(1 - Math.abs(lean) * 0.9).addScaledVector(d, lean).normalize();
      nor.push(n.x, n.y, n.z); deep.push(o);
    }
    for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides, p = base + k * sides, q = p + sides; idx.push(p + i, p + j, q + j, p + i, q + j, q + i);
    }
    const c = pos.length / 3, last = base + (rows.length - 1) * sides; pos.push(d.x * 1.82, d.y * 1.82, d.z * 1.82); nor.push(d.x, d.y, d.z); deep.push(1);
    for (let i = 0; i < sides; i++) idx.push(c, last + i, last + ((i + 1) % sides));
  }
  return { pos, nor, deep, idx };
}

export function createPier() {
  const group = new Group();
  const balls = uniformArray([0, 1, 2, 3, 4, 5].map(() => new Vector4(0, -50, 0, 0.1)));

  const len = PIER.to - PIER.from + 1.2;
  const wg = new BoxGeometry(len, 2.6, PIER.half * 2, 1, 1, 1); wg.translate((PIER.from + PIER.to) / 2, PIER.y - 1.3, PIER.z);
  const wm = new MeshBasicNodeMaterial();
  wm.colorNode = Fn(() => {
    const p = positionWorld, v = normalize(cameraPosition.sub(p)).toVar(), n = normalize(normalWorld);
    const L = normalize(W.sun.add(vec3(0, 6, 0)).sub(p)).toVar();
    const s = float(1).toVar();
    for (let i = 0; i < 6; i++) s.mulAssign(shade1(p, n, balls.element(i), L, float(0.90)));
    return vec4(throughAir(stoneColor(p, n, v, s), cameraPosition, p), 1);
  })();
  const walk = new Mesh(wg, wm); walk.frustumCulled = false; walk.renderOrder = -8; group.add(walk);
  const hg = new CylinderGeometry(PIER.head, PIER.head, 2.6, 72, 1); hg.translate(PIER.to, PIER.y - 1.299, PIER.z);
  const head = new Mesh(hg, wm); head.frustumCulled = false; head.renderOrder = -8; group.add(head);

  const t = tetrapod(), g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(t.pos), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(t.nor), 3));
  g.setAttribute('deep', new BufferAttribute(new Float32Array(t.deep), 1)); g.setIndex(t.idx);
  const at = [], rot = [], q = new Quaternion(), e = new Euler();
  let k = 0;
  const row = (z, y, step, size) => {
    for (let x = PIER.from - 1; x < PIER.to + 4; x += step) {
      k++;
      if (Math.hypot(x - PIER.to, z - PIER.z) < PIER.head + 1.2) continue;
      at.push(x + (rnd(k) - 0.5) * 0.7, y + (rnd(k + 0.3) - 0.5) * 0.5, z + (rnd(k + 0.6) - 0.5) * 0.7, size * (0.94 + 0.12 * rnd(k + 0.9)));
      q.setFromEuler(e.set(rnd(k + 0.1) * 6.3, rnd(k + 0.2) * 6.3, rnd(k + 0.4) * 6.3)); rot.push(q.x, q.y, q.z, q.w);
    }
  };
  for (const s of [1, -1]) { row(PIER.z + s * 2.75, 0.55, 2.15, 0.84); row(PIER.z + s * 4.6, -0.55, 2.3, 0.9); if (s > 0) row(PIER.z + s * 6.4, -1.55, 2.5, 0.95); }
  // round the head: two rings, lower where he sits and looks out
  for (const [r, y, size, n] of [[4.5, -0.25, 0.86, 12], [6.3, -1.2, 0.92, 16], [8.0, -1.9, 0.95, 19]]) for (let i = 0; i < n; i++) {
    const a = -Math.PI * 0.62 + (i / (n - 1)) * Math.PI * 1.24; k++;
    at.push(PIER.to + Math.cos(a) * (r + rnd(k) * 0.4), y - 0.35 * Math.max(0, Math.cos(a + 0.9)) + (rnd(k + 0.3) - 0.5) * 0.4, PIER.z + Math.sin(a) * (r + rnd(k) * 0.4), size * (0.94 + 0.12 * rnd(k + 0.9)));
    q.setFromEuler(e.set(rnd(k + 0.1) * 6.3, rnd(k + 0.2) * 6.3, rnd(k + 0.4) * 6.3)); rot.push(q.x, q.y, q.z, q.w);
  }
  g.setAttribute('at', new InstancedBufferAttribute(new Float32Array(at), 4));
  g.setAttribute('rot', new InstancedBufferAttribute(new Float32Array(rot), 4));
  g.instanceCount = at.length / 4;
  const pm = new MeshBasicNodeMaterial();
  const turn = (p, r) => p.add(r.xyz.cross(r.xyz.cross(p).add(p.mul(r.w))).mul(2));
  const A = attribute('at', 'vec4'), Q = attribute('rot', 'vec4');
  const wp = turn(attribute('position', 'vec3').mul(A.w), Q).add(A.xyz);
  pm.positionNode = wp;
  const vP = varying(wp), vN = varying(turn(attribute('normal', 'vec3'), Q)), vD = varying(attribute('deep', 'float')), vI = varying(A.x.mul(0.317).fract());
  pm.colorNode = Fn(() => {
    const v = normalize(cameraPosition.sub(vP));
    return vec4(throughAir(podColor(vP, normalize(vN), v, vD, vI), cameraPosition, vP), 1);
  })();
  const pods = new Mesh(g, pm); pods.frustumCulled = false; pods.renderOrder = -8; group.add(pods);
  return { group, balls: balls.array, count: g.instanceCount };
}
