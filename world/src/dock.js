// The dry dock: stepped basin, gate, scaffold, cranes, lamps, and him on a plank.
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, CylinderGeometry, LatheGeometry, Vector2, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry,
  Matrix4, Mesh, MeshBasicNodeMaterial, PlaneGeometry, Quaternion, Vector3,
} from 'three/webgpu';
import {
  Fn, If, abs, attribute, cameraPosition, clamp, cross, dot, exp, faceDirection, float, fract, length, max, mix, modelWorldMatrix, normalize, positionLocal, positionWorld, normalWorld, pow, smoothstep, sqrt, step, texture, uniform, varying, vec2, vec3, vec4, sin, uv,
} from 'three/tsl';
import { AFLOAT, R, W } from './world.js';
import { LAMPS, ballAO, floods } from './floods.js';
import { floorMirror, lattice, wallStone } from './shaders/dock.glsl';
import { throughAir } from './shaders/air.glsl';
import { fbm2, hash11, noise2 } from './shaders/common.glsl';
import { litBy } from './shaders/lit.glsl';
import { gateWord } from './paint.js';

export const DOCK = { west: -330, east: -90, floor: -50, quay: 5, half: 66, rim: 78, x: -240 };
const rnd = (i) => { const s = Math.sin(i * 78.233 + 12.9898) * 43758.5453; return s - Math.floor(s); };
const V = (x, y, z) => new Vector3(x, y, z);

// ---- many boxes in one call. kind: 0 concrete, 1 dark steel, 2 crane paint, 3 timber
function createBoxes(list, stencil) {
  const b = new BoxGeometry(1, 1, 1), g = new InstancedBufferGeometry(); g.setIndex(b.index); g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal);
  const at = [], size = [], rot = [];
  for (const o of list) { const q = o.q || new Quaternion(); at.push(o.p.x, o.p.y, o.p.z, o.kind ?? 0); size.push(...o.s, rnd(at.length)); rot.push(q.x, q.y, q.z, q.w); }
  g.setAttribute('at', new InstancedBufferAttribute(new Float32Array(at), 4)); g.setAttribute('size', new InstancedBufferAttribute(new Float32Array(size), 4)); g.setAttribute('rot', new InstancedBufferAttribute(new Float32Array(rot), 4));
  g.instanceCount = list.length;
  const turn = (p, r) => p.add(r.xyz.cross(r.xyz.cross(p).add(p.mul(r.w))).mul(2));
  const P = attribute('position', 'vec3'), N = attribute('normal', 'vec3'), A = attribute('at', 'vec4'), S = attribute('size', 'vec4'), Q = attribute('rot', 'vec4');
  const local = turn(P.mul(S.xyz), Q).add(A.xyz), m = new MeshBasicNodeMaterial();
  m.positionNode = local;
  const vP = varying(modelWorldMatrix.mul(vec4(local, 1)).xyz), vN = varying(modelWorldMatrix.mul(vec4(turn(N, Q), 0)).xyz), vAt = varying(local), vL = varying(P.mul(S.xyz)), vLN = varying(N), vS = varying(S), vK = varying(A.w);
  m.colorNode = Fn(() => {
    const p = vP, n = normalize(vN).toVar(), v = normalize(cameraPosition.sub(p)).toVar();
    const q = mix(mix(vec2(vL.x, vL.y), vec2(vL.z, vL.y), step(0.5, abs(vLN.x))), vec2(vL.x, vL.z), step(0.5, abs(vLN.y))).add(vS.w.mul(37)).toVar();
    const big = fbm2(q.mul(0.22)), fine = fbm2(q.mul(2.6)), run = noise2(vec2(q.x.mul(1.4), q.y.mul(0.12)));
    const concrete = vec3(0.24, 0.235, 0.22).mul(big.mul(0.7).add(0.55)).mul(fine.mul(0.3).add(0.85));
    const steel = vec3(0.050, 0.060, 0.070).mul(big.mul(0.8).add(0.6));
    const paint = mix(vec3(0.205, 0.225, 0.235), vec3(0.105, 0.060, 0.042), smoothstep(0.60, 0.84, run.mul(0.55).add(fine.mul(0.5)))).mul(big.mul(0.5).add(0.7));
    const wood = vec3(0.30, 0.20, 0.115).mul(noise2(vec2(q.x.mul(0.5), q.y.mul(9))).mul(0.6).add(0.6));
    const alb = mix(mix(concrete, steel, step(0.5, vK)), mix(paint, wood, step(2.5, vK)), step(1.5, vK)).toVar();
    // 4: the gate, once painted pale, with rust running from every rib
    const worn = smoothstep(0.58, 0.86, run.mul(0.55).add(fine.mul(0.30)).add(big.mul(0.25)));
    alb.assign(mix(alb, mix(vec3(0.20, 0.215, 0.22).mul(big.mul(0.5).add(0.66)), vec3(0.090, 0.050, 0.032), worn), step(3.5, vK)));
    const word = stencil ? stencil(vAt).mul(worn.mul(0.6).oneMinus()).toVar() : float(0);
    if (stencil) alb.assign(mix(alb, vec3(0.86, 0.84, 0.78).mul(fine.mul(0.3).add(0.8)), word));
    const rough = mix(float(0.8), float(0.5), step(0.5, vK).mul(step(vK, 2.5)));
    const ao = ballAO(p, n).toVar();
    const c = litBy(p.add(n.mul(600)), n, v, alb, rough, float(0.1), ao.mul(0.8)).toVar();
    c.addAssign(floods(p, n, v, alb, rough, float(0.1), { ao }));
    c.addAssign(alb.mul(lattice(p, n)).mul(step(3.5, vK).mul(1.3).add(1)));
    if (stencil) c.addAssign(W.ball.mul(W.glow).mul(word).mul(0.085).mul(smoothstep(-1, 0.9, W.level)));
    c.addAssign(vec3(1, 0.74, 0.42).mul(step(4.5, vK)).mul(1.5));       // 5: a window with somebody's light on
    return vec4(throughAir(c, cameraPosition, p), 1);
  })();
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; return mesh;
}

// ---- thin round things: two triangles each, always facing you, never thinner than a hair
const fall = { on: uniform(0) };      // seconds since the water hit the scaffold
function createTubes(list, { falls = false } = {}) {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = [], b = []; for (const t of list) { a.push(t.a.x, t.a.y, t.a.z, t.r); b.push(t.b.x, t.b.y, t.b.z, rnd(a.length * 0.37)); }
  g.setAttribute('ta', new InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('tb', new InstancedBufferAttribute(new Float32Array(b), 4)); g.instanceCount = list.length;
  const P = attribute('position', 'vec3'), A = attribute('ta', 'vec4'), B = attribute('tb', 'vec4'), m = new MeshBasicNodeMaterial({ side: DoubleSide });
  let pa = A.xyz, pb = B.xyz;
  if (falls) {
    // the wave comes from the gate: what stands nearest goes first
    const mid = A.xyz.add(B.xyz).mul(0.5), late = float(-95).sub(mid.x).div(52).add(B.w.mul(0.5)).add(mid.y.add(50).div(90));
    const t = max(fall.on.sub(late), 0), dir = normalize(vec3(-1, 0.1, B.w.sub(0.5).mul(1.6)));
    const way = dir.mul(t.mul(7).add(t.mul(t).mul(3))).add(vec3(0, t.mul(t).mul(-4.9).add(t.mul(3)), 0));
    const spin = t.mul(B.w.mul(2.6).add(0.5)).mul(step(0.5, fract(B.w.mul(7.3))).mul(2).sub(1)), ax = normalize(vec3(B.w.sub(0.5), 0.3, 1));
    const swing = (q) => { const c = spin.cos(), s = spin.sin(); return q.mul(c).add(cross(ax, q).mul(s)).add(ax.mul(dot(ax, q)).mul(c.oneMinus())); };
    pa = mid.add(way).add(swing(A.xyz.sub(mid))); pb = mid.add(way).add(swing(B.xyz.sub(mid)));
  }
  const at = mix(pa, pb, P.x), eye = at.sub(cameraPosition), d = length(eye);
  const side = normalize(cross(pb.sub(pa), eye)), wide = max(A.w, d.mul(W.pixel).mul(0.62));
  m.positionNode = at.add(side.mul(P.y.mul(wide)));
  const vP = varying(at), vSide = varying(side), vY = varying(P.y), vThin = varying(A.w.div(wide)), vTone = varying(B.w);
  m.colorNode = Fn(() => {
    const v = normalize(cameraPosition.sub(vP)).toVar(), y = clamp(vY, -1, 1);
    const n = normalize(normalize(vSide).mul(y).add(v.mul(sqrt(max(y.mul(y).oneMinus(), 0.02))))).toVar();
    const alb = mix(vec3(0.30, 0.31, 0.32), vec3(0.22, 0.13, 0.085), step(0.72, vTone)).mul(vTone.mul(0.5).add(0.6)).toVar();
    const c = litBy(vP.add(n.mul(600)), n, v, alb, float(0.45), float(0.4), float(0.7)).toVar();
    c.addAssign(floods(vP, n, v, alb, float(0.42), float(0.4), { ao: float(0.8) }));
    c.addAssign(alb.mul(lattice(vP, n)));
    return vec4(throughAir(c.mul(vThin.mul(0.8).add(0.2)), cameraPosition, vP), 1);
  })();
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; return mesh;
}

// a square lattice mast from a to b, w wide
function mast(list, a, b, w, step2 = w, r = 0.13, rr = 0.06) {
  const d = b.clone().sub(a), len = d.length(); d.normalize();
  const u = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), s = d.clone().cross(u).normalize(), t = s.clone().cross(d), n = Math.max(1, Math.round(len / step2));
  const c = (k, i) => a.clone().addScaledVector(d, (len * i) / n).addScaledVector(s, (k === 0 || k === 3 ? -1 : 1) * w * 0.5).addScaledVector(t, (k < 2 ? -1 : 1) * w * 0.5);
  for (let k = 0; k < 4; k++) { list.push({ a: c(k, 0), b: c(k, n), r }); for (let i = 0; i < n; i++) { const e = (k + 1) % 4; list.push({ a: c(k, i), b: c(e, i + 1), r: rr }); if (i % 2 === 0) list.push({ a: c(k, i), b: c(e, i), r: rr }); } }
}

export function createDock() {
  const group = new Group(), solid = new Group(), gate = new Group(); group.add(solid, gate);

  // ---- basin: five steps down
  const prof = [[DOCK.half, -50], [66, -39], [69, -39], [69, -28], [72, -28], [72, -17], [75, -17], [75, -6], [78, -6], [78, DOCK.quay]];
  const pos = [], nor = [], idx = [];
  const quad = (a, b, c, d) => { const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(), k = pos.length / 3; for (const p of [a, b, c, d]) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const wx = (h) => DOCK.west - (h - DOCK.half), E = DOCK.east + 4;
  for (let i = 0; i < prof.length - 1; i++) {
    const [h0, y0] = prof[i], [h1, y1] = prof[i + 1];
    quad(V(E, y0, h0), V(wx(h0), y0, h0), V(wx(h1), y1, h1), V(E, y1, h1));            // south side, looking north
    quad(V(wx(h0), y0, -h0), V(E, y0, -h0), V(E, y1, -h1), V(wx(h1), y1, -h1));        // north side
    quad(V(wx(h0), y0, h0), V(wx(h0), y0, -h0), V(wx(h1), y1, -h1), V(wx(h1), y1, h1)); // west end
  }
  quad(V(wx(66), -50, 66), V(E, -50, 66), V(E, -50, -66), V(wx(66), -50, -66));
  const q5 = DOCK.quay;
  quad(V(-430, q5, 196), V(E, q5, 196), V(E, q5, 78), V(-430, q5, 78)); quad(V(-430, q5, -78), V(E, q5, -78), V(E, q5, -176), V(-430, q5, -176)); quad(V(-430, q5, 78), V(-342, q5, 78), V(-342, q5, -78), V(-430, q5, -78));
  quad(V(-430, -6, 196), V(E, -6, 196), V(E, q5, 196), V(-430, q5, 196)); quad(V(E, -60, 196), V(E, -60, 78), V(E, q5, 78), V(E, q5, 196)); quad(V(E, -60, -78), V(E, -60, -176), V(E, q5, -176), V(E, q5, -78));
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setIndex(idx);
  const m = new MeshBasicNodeMaterial({ side: DoubleSide });
  m.colorNode = Fn(() => {
    const p = positionWorld, n = normalize(normalWorld).toVar(), d = length(cameraPosition.sub(p)), v = cameraPosition.sub(p).div(d).toVar();
    const alb = wallStone(p, n, v, float(0)).toVar(), flat2 = smoothstep(0.7, 0.95, n.y);
    const floor1 = step(p.y, -49.5), wet = smoothstep(mix(float(0.42), float(0.20), floor1), mix(float(0.60), float(0.44), floor1), fbm2(p.xz.mul(0.055).add(3))).mul(flat2).toVar();
    alb.mulAssign(mix(float(1), float(0.5), wet));
    const ao = ballAO(p, n).toVar();
    // darker where floor and steps meet the wall
    const c = litBy(p.add(n.mul(600)), n, v, alb, float(0.8), float(0), ao).toVar();
    c.addAssign(floods(p, n, v, alb, mix(float(0.75), float(0.16), wet), float(0), { ao }));
    c.addAssign(alb.mul(lattice(p, n)));
    c.addAssign(alb.mul(vec3(1, 0.68, 0.36)).mul(flat2).mul(exp(length(p.sub(vec3(-201.4, 5, 151.6))).div(-3.2))).mul(2.6));      // the hut's window on the ground
    If(wet.greaterThan(0.01), () => {
      const rip = vec3(noise2(p.xz.mul(1.1).add(W.time.mul(0.15))).sub(0.5), 0, noise2(p.xz.mul(1.1).add(40)).sub(0.5)).mul(0.016);
      const fr = pow(clamp(dot(n, v), 0, 1).oneMinus(), 5).mul(0.9).add(0.03);
      c.addAssign(floorMirror(p, normalize(n.add(rip)), v, float(0.005)).mul(fr).mul(wet));
    });
    return vec4(throughAir(c, cameraPosition, p), 1);
  })();
  const basin = new Mesh(g, m); basin.frustumCulled = false; solid.add(basin);

  // ---- boxes
  const boxes = [], up = V(0, 1, 0);
  const box = (x, y, z, w, h, d, kind = 0, ry = 0) => boxes.push({ p: V(x, y, z), s: [w, h, d], kind, q: new Quaternion().setFromAxisAngle(up, ry) });
  for (const s of [1, -1]) { box(-211, 5.25, s * 78.7, 244, 0.5, 1.4); for (let i = 0; i < 13; i++) box(-98 - i * 18.6, 5.75, s * 82.5, 0.9, 1.0, 0.9, 1); for (const r of [86.5, 93.5]) box(-240, 5.1, s * r, 330, 0.18, 0.35, 1); }
  box(-342.7, 5.25, 0, 1.4, 0.5, 158);
  for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) if (Math.hypot(i * 5, j * 6.5) < 19) box(-240 + i * 5, -48, j * 6.5, 2.6, 4 + Math.hypot(i * 5, j * 6.5) ** 2 / 120, 4.2, j % 2 ? 0 : 3);
  // the big portal crane: a box girder on two pairs of legs, over the west end
  const GX = -322;
  box(GX, 104, 0, 9, 12, 206, 2);
  for (const s of [1, -1]) for (const e of [1, -1]) {
    const a = V(GX + e * 17, 5.5, s * 92), b = V(GX + e * 3.4, 99, s * 92), d = b.clone().sub(a);
    boxes.push({ p: a.clone().add(b).multiplyScalar(0.5), s: [3.6, d.length(), 4.6], kind: 2, q: new Quaternion().setFromUnitVectors(up, d.normalize()) });
    box(GX + e * 17, 6.6, s * 92, 9, 2.4, 5.6, 1);
  }
  for (const s of [1, -1]) box(GX, 46, s * 92, 23, 2.4, 2.6, 2);
  box(GX, 96, 34, 12, 4, 10, 1);
  // the crane that carries the ladle: a mast on the north quay, its arm reaching over the middle
  box(-240, 117.6, -124, 7, 6.5, 13, 0); box(-240, 108.5, -92, 4.6, 5, 5.2, 2); box(-240, 112.3, 0, 4.4, 2.2, 7, 1);
  // sheds, containers, stacked plate along the south quay
  for (let i = 0; i < 46; i++) { const big = rnd(i) < 0.3, x = -420 + rnd(i + 0.1) * 320, z = (rnd(i + 0.2) < 0.72 ? 128 + rnd(i + 0.3) * 56 : -(118 + rnd(i + 0.3) * 50)), h = big ? 9 + rnd(i + 0.4) * 9 : 2.6 * (1 + Math.floor(rnd(i + 0.4) * 3)); if (z > 0 && x > -262 && x < -96) continue; box(x, 5 + h / 2, z, big ? 26 + rnd(i + 0.5) * 20 : 12.2, h, big ? 15 : 2.5, big ? 1 : rnd(i + 0.6) < 0.25 ? 2 : 1, big ? 0 : rnd(i + 0.7) * 0.5); }

  for (const [x, z, n, ry] of [[-176, 121, 7, 0.06], [-169, 127.5, 4, -0.1], [-181, 128, 9, 0.12], [-246, 117, 6, 0.02], [-252, 123.4, 10, -0.06], [-152, 166, 5, 0.3]]) for (let i = 0; i < n; i++) box(x + rnd(x + i) * 0.5, 5.35 + i * 0.27, z + rnd(z + i) * 0.5, 4.5, 0.19, 3.5, 1, ry + (rnd(i * 3.1 + x) - 0.5) * 0.12);
  for (const [x, z, y, ry, k] of [[-132, 132, 0, 0.1, 1], [-131, 135, 0, 0.1, 2], [-132, 133.4, 1, 0.14, 1], [-112, 158, 0, 1.2, 2], [-222, 160, 0, -0.05, 1]]) box(x, 6.3 + y * 2.6, z, 12.2, 2.6, 2.5, k, ry);
  box(-203, 6.55, 148, 7.2, 2.7, 3.2, 1, 0.16); box(-203, 8.0, 148, 7.8, 0.22, 3.8, 1, 0.16);
  { const q = new Quaternion().setFromAxisAngle(up, 0.16), w = V(1.1, 0.25, 1.62).applyQuaternion(q); boxes.push({ p: V(-203, 6.55, 148).add(w), s: [2.3, 1.15, 0.06], kind: 5, q }); }

  // ---- scaffold round the lower half
  const pipes = [], decks = [], N = 46, y0 = DOCK.floor, tier = 4, T = 15;
  const at = (k, r, y) => { const a = ((k + 0.5) / N) * Math.PI * 2; return V(DOCK.x + Math.cos(a) * r, y, Math.sin(a) * r); };
  for (let k = 0; k < N; k++) for (let j = 0; j < T; j++) {
    const y = y0 + j * tier, e = k + 1, top = y + tier;
    for (const r of [63.1, 65.1]) { pipes.push({ a: at(k, r, y), b: at(k, r, top), r: 0.075 }, { a: at(k, r, top), b: at(e, r, top), r: 0.06 }); }
    pipes.push({ a: at(k, 63.1, top), b: at(k, 65.1, top), r: 0.05 });
    if ((k + j) % 2 === 0) pipes.push({ a: at(k, 65.1, y), b: at(e, 65.1, top), r: 0.05 });
    const rel = top - AFLOAT, hull = Math.sqrt(Math.max(0, R * R - rel * rel));
    if (hull < 61 && k % 2 === 0) pipes.push({ a: at(k, 63.1, top), b: at(k, hull + 0.7, top), r: 0.06 });
    if (j % 2 === 1) { const a = at(k, 64.1, top + 0.06), b = at(e, 64.1, top + 0.06), d = b.clone().sub(a); decks.push({ p: a.add(b).multiplyScalar(0.5), s: [d.length(), 0.07, 1.5], kind: 3, q: new Quaternion().setFromUnitVectors(V(1, 0, 0), d.normalize()) }); }
  }
  const scaffold = createTubes(pipes, { falls: true }); group.add(scaffold);
  const deck = createBoxes(decks); group.add(deck);

  // ---- lattice: lamp masts, two tower cranes, hangers of the crane
  const thin = [];
  LAMPS.forEach((l, i) => { if (i < 5) { mast(thin, V(l.at.x, 5, l.at.z), V(l.at.x, l.at.y - 1.5, l.at.z), 1.6, 2.2, 0.1, 0.05); } });
  for (const [x, z, h, jib, turn] of [[-318, 122, 98, 80, 0.62], [-140, -118, 112, 92, 3.6]]) {
    mast(thin, V(x, 5, z), V(x, h, z), 2.4, 2.8, 0.16, 0.07);
    const d = V(Math.cos(turn), 0, -Math.sin(turn)), a = V(x, h, z); mast(thin, a.clone().addScaledVector(d, -19), a.clone().addScaledVector(d, jib), 1.7, 2.6, 0.12, 0.05);
    const tip = V(x, h + 9, z); thin.push({ a: V(x, h, z), b: tip, r: 0.3 }, { a: tip, b: a.clone().addScaledVector(d, jib * 0.66), r: 0.06 }, { a: tip, b: a.clone().addScaledVector(d, -16), r: 0.06 });
    box(x - d.x * 15, h - 1.4, z - d.z * 15, 4.5, 3.2, 3.2, 0, turn);
    const hook = a.clone().addScaledVector(d, jib * 0.52); thin.push({ a: hook, b: hook.clone().setY(h - 34), r: 0.05 });
  }
  mast(thin, V(-240, 5, -98), V(-240, 112, -98), 5.2, 5.2, 0.34, 0.15); mast(thin, V(-240, 114, -132), V(-240, 114, 26), 3.6, 3.9, 0.26, 0.11);
  thin.push({ a: V(-240, 116, -98), b: V(-240, 131, -98), r: 0.5 }, { a: V(-240, 131, -98), b: V(-240, 116, 8), r: 0.12 }, { a: V(-240, 131, -98), b: V(-240, 116, -128), r: 0.12 });
  const lattice2 = createTubes(thin); solid.add(lattice2);

  // ---- the ladle: hangs beside the middle and tips towards it. side = along the picture, seen from the pour camera
  const side = V(0.581, 0, -0.814), ladle = new Group(), lx = new Vector3(-240, 91.6, 0).addScaledVector(side, -6.0);
  const bowl = [[3.5, -7.6], [4.0, -7.2], [5.3, 0.0], [5.55, 0.0], [5.55, -0.7], [5.3, -0.9], [5.2, -2.6], [5.42, -2.8], [5.36, -3.3], [5.1, -3.5], [4.25, -7.7], [3.4, -8.1], [0, -8.1]].map(([x, y]) => new Vector2(x, y));
  const lg = new LatheGeometry(bowl, 56), lm = new MeshBasicNodeMaterial({ side: DoubleSide }); const hot = uniform(0), tip = uniform(0);
  const spec = (y0) => Fn(() => {
    const p = positionWorld, n = normalize(normalWorld).mul(faceDirection).toVar(), v = normalize(cameraPosition.sub(p)).toVar(), alb = mix(vec3(0.030, 0.031, 0.034), vec3(0.085, 0.050, 0.034), smoothstep(0.45, 0.7, fbm2(vec2(p.x.add(p.z).mul(0.9), p.y.mul(0.35)))));
    const c = litBy(p.add(n.mul(600)), n, v, alb, float(0.5), float(0.3), float(1)).toVar(); c.addAssign(floods(p, n, v, alb, float(0.5), float(0.3)));
    // the inside and the lip glow
    const q = positionLocal, r = length(q.xz), inside = smoothstep(5.36, 5.28, r.sub(q.y.mul(0.17)).sub(0)).mul(step(-7.5, q.y));
    return vec4(throughAir(c.add(W.core.mul(hot.mul(0.5).add(0.5)).mul(tip).mul(inside.mul(0.5))), cameraPosition, p), 1);
  })();
  lm.colorNode = spec();
  const pot = new Mesh(lg, lm); pot.frustumCulled = false;
  const pool = new CircleGeometry(5.0, 48); pool.rotateX(-Math.PI / 2); const pm = new MeshBasicNodeMaterial({ side: DoubleSide });
  pm.colorNode = Fn(() => vec4(W.core.mul(noise2(positionLocal.xz.mul(0.9).add(W.time.mul(0.6))).mul(0.6).add(0.75)).mul(1.3), 1))();
  const melt = new Mesh(pool, pm); ladle.add(pot, melt); ladle.position.copy(lx); solid.add(ladle);
  const sling = createTubes([1, -1].flatMap((e) => { const ax = V(side.z, 0, -side.x).multiplyScalar(e * 6.0), a = lx.clone().add(ax); return [{ a: a.clone().add(V(0, 0.3, 0)), b: a.clone().add(V(0, 9, 0)), r: 0.2 }, { a: a.clone().add(V(0, 9, 0)), b: lx.clone().add(V(0, 9, 0)), r: 0.32 }, { a: lx.clone().add(V(0, 9, 0)), b: V(-240, 111.5, 0), r: 0.11 }]; }));
  solid.add(sling);
  // how far it is tipped, 0 to 1; the melt inside stays level
  const axis = V(side.z, 0, -side.x), tq = new Quaternion();
  const setLadle = (k) => { const a = -1.12 * k; tq.setFromAxisAngle(axis, -a); ladle.quaternion.copy(tq); melt.quaternion.copy(tq).invert(); melt.position.set(0, -1.2 - 1.6 * k, 0); melt.scale.setScalar(1 - 0.25 * k); tip.value = k; };
  setLadle(0);

  // ---- gate: two leaves that meet in a flat V towards the sea
  const leaf = (s) => {
    const list = [], gl = new Group(), L = 68.6, b = (x, y, z, w, h, d, kind = 4) => list.push({ p: V(x, y, z), s: [w, h, d], kind });
    // half of KEEP SHUT, painted straight over plating and ribs
    const word = gateWord(s > 0 ? 'SHUT' : 'KEEP'), paint = (q) => { const st = vec2(q.z.sub(s > 0 ? -52.5 : 52.5).div(25).add(0.5), q.y.add(18).div(15.5).add(0.5)).toVar(), on = step(0, st.x).mul(step(st.x, 1)).mul(step(0, st.y)).mul(step(st.y, 1)); return texture(word, st).r.mul(on); };
    b(0.2, -22.5, -s * L / 2, 1.0, 57, L);
    for (let i = 0; i <= 8; i++) b(-0.95, -49.4 + i * 6.9, -s * L / 2, 1.3, 0.6, L);
    for (let i = 0; i <= 8; i++) b(-0.8, -22, -s * (0.6 + i * (L - 1.2) / 8), 0.9, 56, 0.45);
    b(0.2, 6.4, -s * L / 2, 3.2, 0.3, L, 3);
    gl.add(createBoxes(list, paint)); gl.position.set(DOCK.east, 0, s * 67.5); gl.userData.rest = s * -0.2; gl.rotation.y = gl.userData.rest; gate.add(gl); return gl;
  };
  const leaves = [leaf(1), leaf(-1)];
  for (const s of [1, -1]) box(-87, -23, s * 71.5, 11, 58, 9.5);
  solid.add(createBoxes(boxes));

  // ---- lamps: a frame of twelve, and the cone of light in the mist
  const heads = new Group(); group.add(heads);
  const hg = new PlaneGeometry(1, 1), lampNodes = [];
  LAMPS.forEach((l, i) => {
    const hm = new MeshBasicNodeMaterial({ side: DoubleSide }), w = i === 5 ? 9 : 6.4, h = i === 5 ? 6 : 4.4;
    hm.colorNode = Fn(() => { const q = uv().mul(vec2(4, 3)), f = fract(q).sub(0.5), r = length(f); const lens = smoothstep(0.42, 0.34, r); return vec4(throughAir(vec3(0.018).add(vec3(0.92, 0.96, 1).mul(lens).mul(W.lamp[i]).mul(smoothstep(0.5, 0, r).mul(1.4).add(0.6)).mul(15).mul(smoothstep(-0.35, 0.95, dot(normalize(cameraPosition.sub(positionWorld)), vec3(l.aim.x, l.aim.y, l.aim.z))).mul(0.9).add(0.1))), cameraPosition, positionWorld), 1); })();
    const head = new Mesh(hg, hm); head.scale.set(w, h, 1); head.position.copy(l.at); head.lookAt(l.at.clone().add(l.aim)); heads.add(head);
    const len = i === 5 ? 120 : 150, rad = Math.tan((l.half * 0.72 * Math.PI) / 180) * len, cg = new CylinderGeometry(rad, 2.6, len, 48, 1, true); cg.translate(0, len / 2, 0);
    const cm = new MeshBasicNodeMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
    cm.colorNode = Fn(() => {
      const t = uv().y, n = normalize(normalWorld), v = normalize(cameraPosition.sub(positionWorld)), soft = pow(abs(dot(n, v)), 1.6);
      const dust = noise2(vec2(uv().x.mul(40), t.mul(9).sub(W.time.mul(0.05)))).mul(0.3).add(0.85);
      const near = smoothstep(0, 24, length(cameraPosition.sub(positionWorld)));
      return vec4(vec3(0.75, 0.87, 1).mul(W.lamp[i]).mul(soft).mul(exp(t.mul(-3.1))).mul(t.oneMinus()).mul(dust).mul(near).mul(0.075), 1);
    })();
    const beam = new Mesh(cg, cm); beam.position.copy(l.at); beam.quaternion.setFromUnitVectors(up, l.aim); beam.renderOrder = 5; beam.frustumCulled = false; heads.add(beam);
    lampNodes.push({ head, beam });
  });

  // ---- his plank, hung from the top of the hull
  const stage = new Group(), face = (62 * Math.PI) / 180, out = V(Math.cos(face), 0, Math.sin(face));
  const seat = V(DOCK.x + out.x * (R + 0.72), AFLOAT + 1.0, out.z * (R + 0.72)), yaw = Math.atan2(out.z, -out.x);
  const plank = createBoxes([{ p: V(-0.015, -0.022, 0), s: [0.35, 0.044, 3.4], kind: 3 }, { p: V(-0.015, -0.085, 1.45), s: [0.5, 0.08, 0.08], kind: 1 }, { p: V(-0.015, -0.085, -1.45), s: [0.5, 0.08, 0.08], kind: 1 }]);
  stage.add(plank); stage.position.copy(seat); stage.rotation.y = yaw;
  const lines = [];
  for (const z of [1.45, -1.45]) { const loc = (x, y) => V(x, y, z).applyAxisAngle(up, yaw).add(seat); lines.push({ a: loc(-0.24, -0.08), b: loc(0.02, 1.9), r: 0.011 }, { a: loc(0.22, -0.08), b: loc(0.02, 1.9), r: 0.011 }, { a: loc(0.02, 1.9), b: loc(0.3, 17), r: 0.014 }, { a: loc(0.3, 17), b: loc(6, 36), r: 0.014 }); }
  const hang = createTubes(lines); group.add(stage, hang);

  return { group, solid, gate, leaves, setLadle, plank: stage, side, heads, scaffold, deck, hang, stage, seat, yaw, out, fall: fall.on, hot, count: { boxes: boxes.length + decks.length, tubes: pipes.length + thin.length } };
}
