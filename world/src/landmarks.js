// Buildings to discover in the skyline, each made out of simple solids: seen from the water, two kilometres away.
// Built in metres round their own middle, looking south (+z), then set on a quay in front of the city.
import { BoxGeometry, BufferAttribute, BufferGeometry, ExtrudeGeometry, Group, LatheGeometry, Matrix4, Mesh, MeshBasicNodeMaterial, Path, Shape, ShapeGeometry, Vector2, Vector3 } from 'three/webgpu';
import { Fn, attribute, cameraPosition, length, normalize, positionLocal, uniform, varying, vec4 } from 'three/tsl';
import { W } from './world.js';
import { landColor } from './shaders/city.glsl';
import { throughAir } from './shaders/air.glsl';

// gathers triangles: where, which way they look, their colour, and how much they shine by themselves
function kit() {
  const pos = [], nor = [], tint = [], glow = [];
  const add = (g, m, c, k = 0) => {
    const q = g.index ? g.toNonIndexed() : g; if (m) q.applyMatrix4(m);
    const p = q.attributes.position.array, n = q.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); tint.push(...c); glow.push(k); }
  };
  const at = (x, y, z, ry = 0, s = 1) => new Matrix4().makeRotationY(ry).scale(new Vector3(s, s, s)).setPosition(x, y, z);
  const box = (x, y, z, w, h, d, c, k) => { const g = new BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); add(g, null, c, k); };
  const turned = (profile, n, x, y, z, s, c, k = 0) => add(new LatheGeometry(profile.map(([a, b]) => new Vector2(a, b)), n), at(x, y, z, 0, s), c, k);
  // an opening with a pointed or a round head, as a picture on the wall
  const arch = (x, y, z, w, h, c, k, pointed = false, ry = 0) => {
    const s = new Shape(), r = w / 2, v = h - (pointed ? r * 1.25 : r); s.moveTo(-r, 0); s.lineTo(-r, v);
    if (pointed) { s.quadraticCurveTo(-r, v + r * 0.75, 0, h); s.quadraticCurveTo(r, v + r * 0.75, r, v); } else s.absarc(0, v, r, Math.PI, 0, true);
    s.lineTo(r, 0); add(new ShapeGeometry(s, 7), at(x, y, z, ry), c, k);
  };
  const solid = (shape, depth, x, y, z, c, k) => { const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 14 }); g.translate(x, y, z); add(g, null, c, k); };
  const sheet = (nu, nv, f, colour) => {                       // a curved surface out of f(u, v)
    const p = [], id = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(i / nu, j / nv));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; id.push(a, b, d, a, d, c); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(id); g.computeVertexNormals();
    const q = g.toNonIndexed(), P = q.attributes.position.array, M = q.attributes.normal.array;
    for (let i = 0; i < P.length; i += 9) { const [c, k] = colour(Math.floor(i / 18 / nu), Math.floor(i / 18) % nu); for (let e = 0; e < 3; e++) { pos.push(P[i + e * 3], P[i + e * 3 + 1], P[i + e * 3 + 2]); nor.push(M[i + e * 3], M[i + e * 3 + 1], M[i + e * 3 + 2]); tint.push(...c); glow.push(k); } }
  };
  const done = (x, y, z, ry, s) => {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('tint', new BufferAttribute(new Float32Array(tint), 3)); g.setAttribute('glow', new BufferAttribute(new Float32Array(glow), 1)); g.applyMatrix4(at(x, y, z, ry, s)); return g;
  };
  return { box, turned, arch, solid, sheet, done };
}

const DOME = [[0.86, 0], [0.98, 0.2], [1.04, 0.48], [0.97, 0.82], [0.74, 1.12], [0.4, 1.34], [0.14, 1.46], [0.07, 1.6], [0.12, 1.7], [0.03, 1.84], [0, 2.15]];

function indiaGate() {
  const k = kit(), S = [0.80, 0.60, 0.40], D = [0.66, 0.48, 0.31];
  k.box(0, 0, 0, 36, 2.2, 20, D); k.box(-9.8, 2.2, 0, 11.6, 4.4, 14.6, S); k.box(9.8, 2.2, 0, 11.6, 4.4, 14.6, S);
  const s = new Shape(); s.moveTo(-14.4, 0); s.lineTo(14.4, 0); s.lineTo(14.4, 25.5); s.lineTo(-14.4, 25.5); s.closePath();
  const hole = new Path(); hole.moveTo(-4.7, 0); hole.lineTo(-4.7, 15.2); hole.absarc(0, 15.2, 4.7, Math.PI, 0, true); hole.lineTo(4.7, 0); hole.closePath(); s.holes.push(hole);
  k.solid(s, 12.4, 0, 2.2, -6.2, S);
  for (const x of [-9.7, 9.7]) { k.arch(x, 8.4, 6.3, 3.1, 7.4, D, 0.04); k.turned([[0, 0], [1.2, 0.05], [1.2, 0.3], [0, 0.35]], 12, x, 21.4, 6.2, 1, D); }
  k.box(0, 27.7, 0, 31.5, 1.5, 15, S); k.box(0, 29.2, 0, 28.6, 0.7, 13, D); k.box(0, 29.9, 0, 27, 6.1, 11.8, S); k.box(0, 31.4, 0, 15, 2.8, 12.3, D, 0.25);
  k.box(0, 36, 0, 29.4, 1.3, 13.6, S); k.box(0, 37.3, 0, 21, 1.7, 10.4, S); k.box(0, 39, 0, 16.5, 1.4, 8.8, S); k.box(0, 40.4, 0, 12, 1.2, 7.2, S);
  k.turned([[3.2, 0], [3.9, 0.7], [3.4, 1.3], [0, 1.6]], 18, 0, 41.6, 0, 1, S);
  return k;
}

function sail() {                                              // after the Burj Al Arab
  const k = kit(), C = [0.86, 0.90, 0.94], M = [0.72, 0.78, 0.84], N = 30, TOP = 268;
  const wide = (t) => 84 * Math.pow(1 - Math.pow(t, 2.1), 0.62) * (1 - 0.10 * (1 - t) ** 2) + 7;
  const front = (u, v) => [u * wide(v) - 34, 10 + v * (TOP - 10), 27 * Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)) ** 0.8 * (0.35 + 0.65 * wide(v) / 84)];
  k.sheet(10, N, front, (j, i) => (j % 3 === 2 ? [M, 0.02] : [C, i === 0 || i === 9 ? 0.1 : 0.34 + 0.25 * ((j * 7 + i * 3) % 5) / 5]));
  k.sheet(1, N, (u, v) => [(1 - u) * wide(v) - 34, 10 + v * (TOP - 10), -2], () => [M, 0]);
  k.box(-38, 0, -4, 7, 292, 11, C, 0.10); k.box(-37.5, 292, -2, 3, 26, 4, C, 0.5); k.box(-37, 318, -1, 1.2, 22, 1.2, C, 1);
  let last = null; for (let i = 0; i <= 22; i++) { const v = i / 22, x = wide(v) - 33 + 7 * Math.sin(Math.PI * v), y = 2 + v * 288; if (last) { const dx = x - last[0], dy = y - last[1], l = Math.hypot(dx, dy), g = new Shape(); g.moveTo(last[0] - 2, last[1]); g.lineTo(last[0] + 2, last[1]); g.lineTo(x + 2, y); g.lineTo(x - 2, y); g.closePath(); k.solid(g, 5, 0, 0, 2, C, 0.30); } last = [x, y]; }
  k.turned([[0, 0], [5, 0.5], [13, 3.4], [13, 4.6], [0, 4.7]], 20, wide(0.74) - 20, 208, 8, 1, M, 0.35);
  k.box(-46, 198, 1, 24, 6.5, 11, C, 0.7); k.box(0, 0, 4, 112, 10, 58, M, 0.18);
  return k;
}

function palace() {                                            // after the old palaces of Patiala
  const k = kit(), S = [0.86, 0.66, 0.45], T = [0.94, 0.84, 0.68], D = [0.60, 0.42, 0.28], WARM = [1, 0.72, 0.42], F = 13.1;
  const dome = (x, y, z, r, c = T) => k.turned(DOME, 20, x, y, z, r, c, 0.05);
  const chhatri = (x, y, z, s) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(x + a * 1.5 * s, y, z + b * 1.5 * s, 0.5 * s, 3 * s, 0.5 * s, T, 0.1); k.box(x, y + 3 * s, z, 4.6 * s, 0.45 * s, 4.6 * s, S); dome(x, y + 3.4 * s, z, 1.7 * s); k.box(x, y, z, 1.6 * s, 2.7 * s, 1.6 * s, WARM, 0.55); };
  k.box(0, 0, 4, 306, 3.4, 48, D); k.box(0, 3.4, 0, 286, 17, 26, S); k.box(0, 20.4, 0, 290, 1.3, 29, T);
  for (let i = -21; i <= 21; i++) if (Math.abs(i) > 3) { const x = i * 6.5; k.arch(x, 4.2, F, 4.1, 6.9, WARM, 0.62 + 0.25 * ((i * i) % 3) / 2, true); k.arch(x, 12.7, F, 3.4, 5.8, WARM, (i * 5 + 50) % 4 ? 0.42 : 0.10, true); }
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 1 && Math.abs(i) !== 5) chhatri(i * 26, 21.7, 9, 1.0);
  for (const a of [-1, 1]) {
    const x = a * 131; k.box(x, 3.4, 2, 31, 25, 33, S); k.box(x, 28.4, 2, 34, 1.5, 36, T); k.arch(x, 4, 18.7, 9.5, 17, WARM, 0.8, true); for (const b of [-1, 1]) { k.arch(x + b * 10.5, 5, 18.7, 4.4, 7.5, WARM, 0.6, true); k.arch(x + b * 10.5, 16, 18.7, 4.4, 7.5, WARM, 0.4, true); for (const e of [-1, 1]) chhatri(x + b * 13, 29.9, 2 + e * 14, 1.25); }
    k.turned([[8.4, 0], [8.4, 4]], 20, x, 29.9, 2, 1, S); dome(x, 33.9, 2, 8.4);
  }
  k.box(0, 3.4, 3, 47, 30, 36, S); k.box(0, 33.4, 3, 51, 1.6, 40, T); k.arch(0, 3.6, 21.2, 14, 23, WARM, 0.9, true); for (const b of [-1, 1]) { for (const y of [4.5, 14, 23.5]) k.arch(b * 15.5, y, 21.2, 5.6, 7.9, WARM, y < 10 ? 0.7 : 0.45, true); for (const e of [-1, 1]) chhatri(b * 20, 35, 3 + e * 15, 1.7); }
  const g = new Shape(); g.moveTo(-13, 0); g.quadraticCurveTo(-7, 8, 0, 8.6); g.quadraticCurveTo(7, 8, 13, 0); g.closePath(); k.solid(g, 9, 0, 35, 13, T, 0.06);
  k.turned([[11.5, 0], [11.5, 7]], 24, 0, 35, 1, 1, S); for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; k.arch(Math.cos(a) * 11.7, 35.8, 1 + Math.sin(a) * 11.7, 2.3, 5, WARM, 0.7, true, Math.PI / 2 - a); }
  dome(0, 42, 1, 12);
  return k;
}

function minar() {                                             // after the Qutub Minar
  const k = kit(), S = [0.74, 0.40, 0.27], T = [0.84, 0.70, 0.56], rows = [[0, 7.2], [29, 5.1], [41.5, 4.1], [50.5, 3.35], [62.5, 2.5], [72.5, 1.5]];
  k.turned([[11, 0], [11, 1.6], [0, 1.6]], 8, 0, 0, 0, 1, T);
  rows.slice(0, 5).forEach(([y0, r0], i) => {
    const [y1, r1] = rows[i + 1], c = i > 2 ? T : S, n = 44;
    k.sheet(n, 5, (u, v) => { const a = -u * Math.PI * 2, r = (r0 + (r1 * 1.04 - r0) * v) * (i < 3 ? 1 + 0.055 * (Math.floor(u * n) % 2 ? 1 : -1) : 1); return [Math.cos(a) * r, 1.6 + y0 + (y1 - y0) * v, Math.sin(a) * r]; }, (j) => [j % 2 ? T : c, j === 4 ? 0.10 : 0]);
    k.turned([[r1, -2.2], [r1 * 1.16 + 0.5, -1.2], [r1 * 1.38 + 1, 0], [r1 * 1.38 + 1, 1.2], [r1, 1.2]], 24, 0, 1.6 + y1, 0, 1, T, 0.45);
  });
  k.turned([[1.6, 0], [1.5, 1.6], [0.5, 2.8], [0, 3]], 16, 0, 75.3, 0, 1, T, 0.3);
  return k;
}

function lotus() {                                             // after the Lotus Temple
  const k = kit(), C = [0.92, 0.93, 0.92], D = [0.62, 0.62, 0.60];
  k.turned([[47, 0], [47, 1.6], [43, 1.6], [42, 3.2], [0, 3.2]], 36, 0, 0, 0, 1, D);
  const ring = (n, turn, base, out, tip, high, w, curl) => { for (let i = 0; i < n; i++) { const a = ((i + turn) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    k.sheet(8, 10, (u, v) => { const q = (u * 2 - 1), b = w * Math.pow(1 - v ** 1.9, 0.72) * (0.8 + 0.35 * Math.sin(Math.PI * Math.min(1, v * 1.2))), r = base + (out - base) * Math.sin(Math.PI * v * 0.62) + (tip - out) * v ** 2.4 - curl * q * q * (b / w), l = -q * b; return [c * r - s * l, 3.2 + v * high - 2.2 * q * q * v, s * r + c * l]; }, (j, e) => [C, e === 0 || e === 7 ? 0.22 : 0.05]); } };
  ring(9, 0.5, 30, 41, 44, 11, 12.5, 3); ring(9, 0, 25, 33, 24, 22, 12, 4); ring(9, 0.5, 16, 23, 6, 33, 10, 4);
  k.turned([[14, 0], [12, 14], [6, 24], [0, 28]], 18, 0, 3, 0, 1, [1, 0.82, 0.6], 0.5);
  return k;
}

// name, what makes it, where along the shore (x), how far in front of it, turned, size, half its width for the gap in the houses, its light at night
export const PLACES = [
  ['Lotus Temple', lotus, -1150, 52, -0.25, 1.9, 110, [0.80, 0.90, 1.0]],
  ['Qutub Minar', minar, 455, 30, 0, 1.95, 40, [1, 0.66, 0.36]],
  ['Burj Al Arab', sail, 735, 95, 0.16, 0.66, 62, [0.72, 0.90, 1.0]],
  ['India Gate', indiaGate, 1165, 34, 0.24, 2.9, 78, [1, 0.72, 0.40]],
  ['A palace in Patiala', palace, 1570, 46, 0.42, 1.36, 225, [1, 0.74, 0.44]],
];
export const gap = (x) => PLACES.some((p) => Math.abs(x - p[2]) < p[6]);

export function createLandmarks(shoreAt) {
  const group = new Group(), marks = [], quay = kit();
  for (const [name, make, x, off, turn, size, half, light] of PLACES) {
    const [sz, angle] = shoreAt(x), a = turn, z = sz + off, k = make(), g = k.done(x, 2.5, z, a, size), on = uniform(0.5), lit = uniform(new Vector3(...light));
    const m = new MeshBasicNodeMaterial({ side: 2 }), vP = varying(positionLocal), vN = varying(attribute('normal', 'vec3')), vT = varying(attribute('tint', 'vec3')), vG = varying(attribute('glow', 'float'));
    m.colorNode = Fn(() => vec4(throughAir(landColor(vP, normalize(vN), vT, vG, lit, on), cameraPosition, vP), 1))();
    const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -4; group.add(mesh);
    g.computeBoundingBox(); const b = g.boundingBox, mid = b.getCenter(new Vector3());
    marks.push({ name, on, mid, top: b.max.y, r: Math.max((b.max.x - b.min.x) / 2, (b.max.y - b.min.y) / 2), box: b });
    quay.box(x, -3, z - off / 2 - 8, half * 1.7, 5.6, off + 60, [0.34, 0.33, 0.32]);
  }
  return { group, marks, quay: quay.done(0, 0, 0, 0, 1) };
}
