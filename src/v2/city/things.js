// The real products of the First light city: a bottle of shampoo, a pair of sunglasses, a drill
// with its insert, a filter coffee and four resin coasters. Each lies in the photo on its
// project's page and comes out of it the way that thing would: the bottle tips up, the glasses
// unfold, the drill screws itself out of the ground.
// three.js makes them, into the same picture as the city, so buildings and products hide each
// other. The file is fetched once the opening stands. It holds no story: `out` says how far
// each one has come out of its photo.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, LatheGeometry, CylinderGeometry, CircleGeometry, PlaneGeometry, SphereGeometry, ExtrudeGeometry,
  Shape, Path, Vector2, Vector3, Matrix4, SplineCurve, CatmullRomCurve3, MeshPhysicalMaterial, MeshBasicMaterial, RawShaderMaterial, ShaderMaterial, DirectionalLight, PointLight, PMREMGenerator,
  CanvasTexture, Texture, SRGBColorSpace, NoColorSpace, RepeatWrapping, BackSide, DoubleSide, GLSL3, CustomToneMapping, ShaderChunk, Color,
} from 'three';
import { SKY } from './shaders.js';
import { BOTTLE } from './bottle.js';
import { clamp, mix, dice, smooth, span } from '../lib/gl.js';

// the same film as the rest of the city (shaders.js: film)
ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { return 1. - exp( -color*1.5*toneMappingExposure ); }');

const pics = import.meta.glob('./things/*.webp', { eager: true, query: '?url', import: 'default' });
const picture = async (n) => { const i = new Image(); i.src = pics[`./things/${n}.webp`]; await i.decode(); return i; };

// ---------------------------------------------------------------- shapes
// rings of points, one above the other, joined into a skin
function loft(rings, { closed = true, uv = null, caps = true } = {}) {
  const n = rings[0].length, P = [], U = [], I = [], w = closed ? n + 1 : n;
  rings.forEach((r, j) => { for (let i = 0; i < w; i++) { const p = r[i % n]; P.push(p[0], p[1], p[2]); U.push(...(uv ? uv(p, i / n, j / (rings.length - 1)) : [i / n, j / (rings.length - 1)])); } });
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + w; I.push(a, b, a + 1, a + 1, b, b + 1); }
  if (caps) for (const [j, flip] of [[0, 1], [rings.length - 1, 0]]) {
    const c = rings[j].reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]), k = P.length / 3; P.push(...c); U.push(...(uv ? uv(c, 0, j / (rings.length - 1)) : [.5, .5]));
    for (let i = 0; i < n; i++) { P.push(...rings[j][i]); U.push(...(uv ? uv(rings[j][i], i / n, j / (rings.length - 1)) : [.5, .5])); }
    for (let i = 0; i < n; i++) { const a = k + 1 + i, b = k + 1 + ((i + 1) % n); I.push(...(flip ? [k, a, b] : [k, b, a])); }
  }
  if (caps) { let v = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3]; v += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) + P[a + 1] * (P[b + 2] * P[c] - P[b] * P[c + 2]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); } if (v < 0) for (let k = 0; k < I.length; k += 3) { const a = I[k]; I[k] = I[k + 1]; I[k + 1] = a; } } // always the outside out
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); g.computeVertexNormals();
  if (closed) { const N = g.attributes.normal; for (let j = 0; j < rings.length; j++) { const a = j * w, b = a + n, v = new Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
const curve = (pts, n) => new SplineCurve(pts.map(([x, y]) => new Vector2(x, y))).getPoints(n);

// ---- the bottle, turned on a lathe
function bottle() {
  const R = BOTTLE.R;
  const body = new LatheGeometry([...curve([[.001, .016], [.14, .013], [.196, .002], [.232, .010], [.255, .042], [R, .096]], 14), ...curve([[R, .13], [R, .7], [R, 1.31]], 4), ...curve([[.2675, 1.338], [.258, 1.374], [.236, 1.408], [.205, 1.438], [.176, 1.457], [.161, 1.472], [.158, 1.505]], 18)], 96);
  const cap = [[.10, 1.474], [.164, 1.476], [.1715, 1.481], [.1725, 1.489], [.1725, 1.50], [.1722, 1.735], [.1712, 1.741], [.1655, 1.743], [.1650, 1.749], [.1705, 1.752], [.1712, 1.758], [.1690, 1.779], [.1610, 1.793], [.1440, 1.7995], [.001, 1.802]];
  const g = new LatheGeometry(cap.map(([x, y]) => new Vector2(x, y)), 256), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), r = Math.hypot(p.getX(i), p.getZ(i)); if (y > 1.495 && y < 1.737 && r > .17) { const k = 1 - .020 * (.5 + .5 * Math.cos(a * 64)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
  g.computeVertexNormals();
  const half = (57.9 * Math.PI) / 180, label = new CylinderGeometry(R + .0018, R + .0018, .8815, 40, 1, true, -half, half * 2); label.translate(0, .739, 0);
  return { body, cap: g, label };
}

// ---- square sunglasses: a cut-out front with rounded edges, bent round a face, and two arms
const HALF = [[0, .300], [.20, .335], [.55, .385], [.95, .425], [1.22, .440], [1.315, .405], [1.318, .30], [1.265, .12], [1.205, -.12], [1.115, -.36], [.985, -.505], [.76, -.565], [.50, -.545], [.31, -.42], [.205, -.20], [.145, .00], [.085, .085], [0, .105]];
const HOLE = [[.285, .215], [.50, .270], [.80, .300], [1.03, .295], [1.125, .235], [1.115, .08], [1.055, -.14], [.965, -.325], [.83, -.415], [.64, -.425], [.47, -.375], [.36, -.23], [.29, -.02], [.262, .13]];
const bend = (x) => -.15 * (x / 1.3) ** 2;
async function glasses(rest) {
  const right = new SplineCurve(HALF.map(([x, y]) => new Vector2(x, y))).getPoints(72), left = right.slice(1, -1).reverse().map((p) => new Vector2(-p.x, p.y));
  const front = new Shape([...right, ...left]), hole = new SplineCurve([...HOLE, HOLE[0]].map(([x, y]) => new Vector2(x, y))).getPoints(56).slice(0, -1);
  front.holes.push(new Path(hole), new Path(hole.map((p) => new Vector2(-p.x, p.y)).reverse()));
  const g = new ExtrudeGeometry(front, { depth: .085, bevelEnabled: true, bevelThickness: .034, bevelSize: .026, bevelOffset: -.026, bevelSegments: 4, curveSegments: 1 }); await rest();
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - .06 + bend(p.getX(i)));
  g.computeVertexNormals(); await rest(); soften(g, .62); await rest(); spotUV(g);
  // a lens is a skin over its hole, a little hollow so it holds a picture of the sky
  const lens = (s) => { const rings = [], c = [.69 * s, -.05]; for (let j = 0; j <= 8; j++) rings.push(hole.map((q) => { const k = .001 + (j / 8) * 1.045, x = c[0] + (q.x * s - c[0]) * k, y = c[1] + (q.y - c[1]) * k; return [x, y, bend(x) + .012 + .045 * (1 - ((x - c[0]) / .46) ** 2 - ((y - c[1]) / .40) ** 2 * .6)]; })); const l = loft(rings, { caps: false, uv: (q) => [q[0], (q[1] + .45) / .8] }); if (s > 0) flip(l); return l; };
  // an arm, from its hinge back over the ear
  const arm = (s) => { const c = new CatmullRomCurve3([[0, 0, 0], [.012, .002, -.45], [.004, -.004, -1.0], [-.035, -.03, -1.5], [-.07, -.13, -1.86], [-.09, -.34, -2.14], [-.095, -.47, -2.24]].map((q) => new Vector3(q[0] * s, q[1], q[2]))), rings = [], N = 34, M = 20;
    for (let j = 0; j <= N; j++) { const t = j / N, o = c.getPoint(t), d = c.getTangent(t), side = new Vector3(1, 0, 0), up = new Vector3().crossVectors(side, d).normalize().multiplyScalar(-1); if (up.y < 0) up.negate();
      const tall = mix(.135, .078, smooth(clamp(t * 1.5))) + .022 * smooth(span(t, .72, .95)), thick = mix(.046, .034, t); const end = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - .955) / .045) ** 2));
      rings.push(Array.from({ length: M }, (_, i) => { const a = (i / M) * Math.PI * 2, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .5 * thick * Math.max(end, .02), y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .5 * tall * Math.max(end, .02); return [o.x + side.x * x + up.x * y, o.y + side.y * x + up.y * y, o.z + side.z * x + up.z * y]; })); }
    const l = loft(rings); l.computeVertexNormals(); spotUV(l); return l; };
  const lenses = [lens(1), lens(-1)]; await rest(); const arms = [arm(1)]; await rest(); arms.push(arm(-1));
  return { front: g, lenses, arms, hinge: [[1.262, .315, -.205], [-1.262, .315, -.205]] };
}
function flip(g) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const a = i[k]; i[k] = i[k + 1]; i[k + 1] = a; } g.computeVertexNormals(); }
const spotUV = (g) => { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) * .42 + p.getZ(i) * .37; u[i * 2 + 1] = p.getY(i) * .42 + p.getZ(i) * .21; } g.setAttribute('uv', new BufferAttribute(u, 2)); };
// ExtrudeGeometry gives every triangle its own flat normal: join the ones that nearly agree
function soften(g, least) { const p = g.attributes.position, n = g.attributes.normal, at = new Map(), key = (i) => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`; for (let i = 0; i < p.count; i++) { const k = key(i); (at.get(k) || at.set(k, []).get(k)).push(i); }
  const o = new Float32Array(n.array.length); for (const list of at.values()) for (const i of list) { let x = 0, y = 0, z = 0; for (const j of list) if (n.getX(i) * n.getX(j) + n.getY(i) * n.getY(j) + n.getZ(i) * n.getZ(j) > least) { x += n.getX(j); y += n.getY(j); z += n.getZ(j); } const l = Math.hypot(x, y, z) || 1; o[i * 3] = x / l; o[i * 3 + 1] = y / l; o[i * 3 + 2] = z / l; } n.array.set(o); n.needsUpdate = true; }

// ---- a twist drill: two flutes winding round a core, a point at the top and a round shank below
export const DRILL = { r: .30, high: 2.62, shank: .72, point: .17 };
async function drill(rest) {
  const { r: R, high, shank, point } = DRILL, M = 120, rings = [], lead = 2.9;
  const cut = (a) => { // how deep the flute is at an angle, twice round
    const t = (((a / Math.PI) % 1) + 1) % 1; // 0..1 is half a turn: a narrow land, a step down, the flute
    if (t < .055) return 1; if (t < .30) return mix(1, .972, smooth(clamp((t - .055) / .012)));
    const f = (t - .30) / .70; return .972 - .47 * Math.sin(Math.min(1, f) * Math.PI) ** .75;
  };
  const row = (y, k, twist, flute) => rings.push(Array.from({ length: M }, (_, i) => { const a = (i / M) * Math.PI * 2, r = R * k * mix(1, cut(a), flute); return [Math.sin(a + twist) * r, y, Math.cos(a + twist) * r]; }));
  row(0, .93, 0, 0); row(.02, .97, 0, 0); row(shank - .02, .97, 0, 0);
  for (let j = 0; j <= 78; j++) { const t = j / 78, y = shank + t * (high - point - shank); row(y, mix(.97, 1, smooth(clamp(t * 9))), (y / lead) * Math.PI * 2, smooth(clamp(t * 7))); }
  for (let j = 1; j <= 6; j++) { const t = j / 6, y = high - point + t * point; row(y, mix(1, .055, t), (y / lead) * Math.PI * 2, mix(1, .82, t)); }
  await rest(); const g = loft(rings); await rest();
  // the insert that lies beside it: a square of hard metal with a hole for its screw
  const s = new Shape(), w = .335, q = .045; s.moveTo(-w + q, -w); s.lineTo(w - q, -w); s.quadraticCurveTo(w, -w, w, -w + q); s.lineTo(w, w - q); s.quadraticCurveTo(w, w, w - q, w); s.lineTo(-w + q, w); s.quadraticCurveTo(-w, w, -w, w - q); s.lineTo(-w, -w + q); s.quadraticCurveTo(-w, -w, -w + q, -w);
  const hole = new Path(); hole.absarc(0, 0, .135, 0, Math.PI * 2, true); s.holes.push(hole);
  const i = new ExtrudeGeometry(s, { depth: .17, bevelEnabled: true, bevelThickness: .05, bevelSize: .034, bevelOffset: -.034, bevelSegments: 2, curveSegments: 28 }); i.rotateX(-Math.PI / 2); i.translate(0, .05, 0); i.computeVertexNormals(); soften(i, .86);
  return { drill: g, insert: i };
}

// ---- filter coffee: a brass tumbler standing in its bowl
function coffee() {
  const turn = (pts, n) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), n);
  const cup = turn([...curve([[.001, .02], [.22, .02], [.262, .024], [.275, .05]], 6), ...curve([[.285, .12], [.318, .42], [.352, .74], [.366, .82], [.392, .862], [.411, .874]], 14), ...curve([[.414, .880], [.408, .884], [.390, .872]], 4), ...curve([[.356, .824], [.340, .74], [.334, .70]], 5)], 72);
  const bowl = turn([...curve([[.001, 0], [.28, 0], [.33, .008], [.385, .06], [.428, .16], [.452, .27], [.462, .325], [.486, .352], [.512, .362]], 18), ...curve([[.515, .368], [.508, .372], [.484, .364], [.452, .334], [.436, .27], [.41, .165], [.365, .07], [.31, .022]], 14), [.001, .018]], 72);
  const foam = new CircleGeometry(.352, 56); foam.rotateX(-Math.PI / 2); const p = foam.attributes.position, u = foam.attributes.uv; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)) / .352; p.setY(i, .800 + .022 * (1 - r * r) + (r > .97 ? .008 : 0)); u.setXY(i, .5 + (u.getX(i) - .5) * .87, .5 + (u.getY(i) - .5) * .87); } foam.computeVertexNormals();
  return { cup, bowl, foam };
}

// ---- a coaster: a small slab with soft edges. Resin and wood go right through it, so the sides
// carry on from the top.
function slab(w, d, h, at) {
  const r = .042, s = new Shape(), x = w / 2 - .018, z = d / 2 - .018; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z);
  const g = new ExtrudeGeometry(s, { depth: h - .036, bevelEnabled: true, bevelThickness: .018, bevelSize: .018, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, .018, 0); g.computeVertexNormals(); soften(g, .5);
  const p = g.attributes.position, u = new Float32Array(p.count * 2), [ux, uy] = at; for (let i = 0; i < p.count; i++) { u[i * 2] = ux + (clamp(p.getX(i) / w + .5, .035, .965)) * .5; u[i * 2 + 1] = uy + (clamp(.5 - p.getZ(i) / d, .05, .95)) * .5; } g.setAttribute('uv', new BufferAttribute(u, 2)); return g;
}
// where the four lie in the photo (page px), which way they point, and how the pile looks when they are out
const COASTERS = [
  { at: [415.5, 141], turn: .61, w: .645, d: .415, uv: [0, .5] }, { at: [487, 153], turn: 1.50, w: .575, d: .485, uv: [.5, .5] },
  { at: [454, 206], turn: -.745, w: .69, d: .445, uv: [0, 0] }, { at: [436.5, 250], turn: -.375, w: .755, d: .475, uv: [.5, 0] },
];

// ---------------------------------------------------------------- pictures made here
function tortoise() { // dark brown shell with amber showing through
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), rnd = dice(5); x.fillStyle = '#1d0c05'; x.fillRect(0, 0, n, n);
  for (let k = 0; k < 150; k++) { const a = rnd() * n, b = rnd() * n, r = 5 + rnd() ** 2 * 26, warm = rnd(); for (const [dx, dy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { const g = x.createRadialGradient(a + dx, b + dy, 0, a + dx, b + dy, r); const col = warm > .62 ? '214,110,28' : warm > .3 ? '140,58,14' : '14,6,3'; g.addColorStop(0, `rgba(${col},${.55 + rnd() * .3})`); g.addColorStop(.55, `rgba(${col},.30)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.save(); x.translate(a + dx, b + dy); x.rotate(rnd() * 3); x.scale(1, .55 + rnd() * .4); x.translate(-a - dx, -b - dy); x.fillRect(a + dx - r, b + dy - r, r * 2, r * 2); x.restore(); } }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
function softSpot() { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = Math.hypot(i - 63.5, j - 63.5) / 63.5, k = (j * n + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 0; d.data[k + 3] = 255 * clamp(1 - r) ** 1.7; } x.putImageData(d, 0, 0); const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; return t; }

// ---------------------------------------------------------------- shampoo
// Clear plastic round amber liquid. A round bottle is a strong lens, so every ray is bent on its
// way in, followed to the other side, and bent again on its way out. What it meets there, the
// lit page under it or the sky over the roofs, arrives through as much amber as it crossed.
const LIQUID_VS = `in vec3 position; in vec3 normal; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vO; out vec3 vN; out vec3 vW;
void main(){ vO = position; vN = normal; vec4 w = modelMatrix*vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const LIQUID_FS = `precision highp float;
uniform mat4 modelMatrix; uniform mat4 uInv; uniform vec3 cameraPosition; uniform vec4 uBall; uniform vec4 uTable; uniform vec4 uPhoto; uniform vec3 uShow; uniform sampler2D uPic;
// uTable: height of the photo it stands on, how bright it is, the page round it, shadow | uPhoto: the photo, its middle and half its size
in vec3 vO; in vec3 vN; in vec3 vW; out vec4 o;
${SKY}
const float R = ${BOTTLE.R}, FILL = ${BOTTLE.fill};
vec3 toWorld(vec3 d){ return mat3(modelMatrix)*d; }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
vec3 room(vec3 p, vec3 d, float blur){
  if (d.y < -.004) {
    float t = max(0., (p.y - uTable.x)/-d.y); vec2 q = p.xz + d.xz*t, k = (q - uPhoto.xy)/uPhoto.zw, e = abs(k);
    vec3 c = textureLod(uPic, k*.5 + .5, blur).rgb; c = c*c*(c*.3 + .7);
    float on = smoothstep(1.02, .98, max(e.x, e.y)), page = exp(-max(0., t - 1.2)*.55);
    return mix(vec3(.93,.90,.82)*uTable.z*page, c*uTable.y, on) + vec3(.62,1.,.06)*uBall.w*.10/(.06 + dot(q - uBall.xz, q - uBall.xz)*2.5);
  }
  vec3 s = sky(d);
  // the city, as far as a lens can tell it: warm windows in a band over the horizon
  float a = atan(d.x, d.z)*9., h = d.y*16.; vec2 g = vec2(floor(a*3.), floor(h*2.)); float w = step(.72, hash(g))*smoothstep(1., .0, d.y*4.5);
  return mix(s, s*.30 + vec3(1.,.62,.30)*.12*w, smoothstep(.30, .02, d.y)*(1. - uAir.y)*.75);
}
void main(){
  vec3 N = normalize(vN), eye = (uInv*vec4(cameraPosition, 1.)).xyz, D = normalize(vO - eye); if (dot(D, N) > 0.) N = -N;
  float wet = smoothstep(FILL + .004, FILL - .004, vO.y);
  vec3 col = vec3(0.);
  // through the bottle
  float n = mix(1.10, 1.40, wet); vec3 d = refract(D, N, 1./n), p = vO; float len = 0.;
  float seen = 1.; vec3 got = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float a = dot(d.xz, d.xz), b = dot(p.xz, d.xz), c = dot(p.xz, p.xz) - R*R*.98, t = (-b + sqrt(max(0., b*b - a*c)))/max(a, 1e-5);
    float ty = d.y < 0. ? (.018 - p.y)/d.y : (FILL - p.y)/max(d.y, 1e-4); bool side = t < ty; t = max(.0005, min(t, max(ty, 0.)));
    p += d*t; len += t; vec3 m = side ? vec3(-normalize(p.xz), 0.).xzy : vec3(0., d.y < 0. ? 1. : -1., 0.);
    vec3 q = refract(d, m, n); float f = .03;
    // the back of the label, when a ray comes out behind it
    float ang = abs(atan(p.x, p.z)), lab = side ? smoothstep(1.02, 1.00, ang)*step(.2985, p.y)*step(p.y, 1.18) : 0.;
    vec3 dark = exp(-vec3(.10,1.95,9.5)*len*wet);
    if (lab > .5) { got += seen*dark*vec3(.80,.72,.42)*(.18 + uTable.y*.42*exp(-p.y*.9) + uAir.y*.4); seen = 0.; break; }
    if (dot(q, q) > .01) { vec3 w = normalize(toWorld(q)); vec3 pw = (modelMatrix*vec4(p, 1.)).xyz; got += seen*(1. - f)*dark*room(pw, w, 2.2 + len*2.); seen *= f; break; }
    d = reflect(d, m); // it stays inside and tries the next wall
  }
  vec3 last = normalize(toWorld(d)); got += seen*step(.5, seen)*exp(-vec3(.10,1.95,9.5)*len*wet)*room((modelMatrix*vec4(p, 1.)).xyz, last, 4.);
  // shampoo is a little cloudy: it keeps some of the light that goes through it
  float up = exp(-max(0., vW.y - uTable.x)*1.15), edge = pow(1. - abs(dot(D, N)), 2.);
  vec3 S = normalize(uSun); float back = pow(max(0., dot(-S.xz/max(length(S.xz), .01), normalize(toWorld(-D).xz + 1e-4))*-.5 + .5), 1.5);
  vec3 milk = vec3(1.,.36,.020)*(uTable.y*(.16 + .30*up) + uAir.x*(1. - uAir.y)*.26*back + uAir.y*.42) + vec3(.80,.62,.02)*uBall.w*.045/(.10 + dot(uBall.xyz - vW, uBall.xyz - vW)*2.2);
  col = got*mix(vec3(1.), vec3(.86), wet) + milk*wet*(1. - .35*edge);
  // a line of small bubbles under the cap
  float ring = exp(-pow((vO.y - 1.446)/.010, 2.)); col += vec3(1.,.74,.30)*ring*.20*(uTable.y*.6 + uAir.y + .2);
  // the outside: plastic that holds the sky, the page and one soft window of light
  vec3 W = normalize(toWorld(N)), V = normalize(cameraPosition - vW), Q = reflect(-V, W); float fr = .035 + .965*pow(1. - max(0., dot(W, V)), 5.);
  col += room(vW, normalize(Q), 3.)*fr*.9;
  vec3 K = normalize(vec3(-.82, .34, .46)); vec2 c1 = normalize(Q.xz + 1e-4), c2 = normalize(K.xz); float strip = smoothstep(.945, .985, dot(c1, c2))*smoothstep(-.25, .10, Q.y)*smoothstep(1.0, .55, Q.y);
  col += mix(vec3(.62,.70,1.), vec3(1.,.95,.88), uAir.y)*strip*mix(.20, .34, uAir.y);
  vec3 sun = mix(vec3(2.6,1.30,.70)*uAir.x, vec3(1.62,1.40,1.08), uAir.y); vec3 H = normalize(S + V);
  col += sun*pow(max(0., dot(W, H)), 260.)*2.4 + vec3(.62,1.,.06)*uBall.w*pow(max(0., dot(W, normalize(normalize(uBall.xyz - vW) + V))), 180.)*1.2;
  o = vec4(film(col) + grain(gl_FragCoord.xy), 1.);
}`;

// the light a bottle lets through onto the table: a warm pool with a bright line in it
const POOL_VS = `in vec3 position; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec2 vQ; void main(){ vQ = uv*2. - 1.; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position, 1.); }`;
const POOL_FS = `precision highp float; in vec2 vQ; uniform vec4 uPool; out vec4 o; // strength, length
void main(){ float along = vQ.y*.5 + .5, w = mix(.60, .92, along); float x = vQ.x/w, body = smoothstep(1., .55, abs(x))*smoothstep(.0, .06, along)*pow(1. - along, 1.35);
  float line = exp(-pow(vQ.x*mix(5.5, 9., along), 2.))*smoothstep(.02, .20, along)*smoothstep(.95, .25, along) + .5*exp(-pow((abs(x) - .82)*9., 2.))*pow(1. - along, 2.);
  vec3 c = mix(vec3(1.,.50,.05), vec3(1.,.86,.42), clamp(line, 0., 1.)); float a = clamp(body*.62 + line*.5, 0., 1.)*uPool.x; o = vec4(c*a, a*.9); }`;

// ---------------------------------------------------------------- all of them together
const NAMES = ['bottle', 'glasses', 'coffee', 'drill', 'coasters'];

export class Things {
  constructor(city) {
    this.city = city; const { gl, canvas, phone } = city;
    const r = this.r = new WebGLRenderer({ canvas, context: gl, antialias: true });
    r.autoClear = false; r.toneMapping = CustomToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = false; r.info.autoReset = true;
    this.scene = new Scene(); this.eye = new PerspectiveCamera(); this.eye.matrixAutoUpdate = false; this.eye.matrixWorldAutoUpdate = false; this.scene.matrixWorldAutoUpdate = true;
    this.out = Object.fromEntries(NAMES.map((n) => [n, 0])); this.spin = 0; this.pile = 0; this.open = 1;
    this.sun = new DirectionalLight(0xffffff, 0); this.lamp = new PointLight(new Color(.62, 1, .06), 0, 0, 2); this.scene.add(this.sun, this.sun.target, this.lamp);
    this.phone = phone;
  }

  async build() {
    const [label, wood, foam, photo] = await Promise.all(['label', 'coasters', 'foam', 'photo'].map(picture)), { scene } = this;
    // one step a frame: the city goes on moving while all this is being made
    const rest = () => { this.after(); return new Promise((go) => { requestAnimationFrame(() => setTimeout(() => { this.r.resetState(); go(); })); }); };
    const tex = (i, extra = {}) => { const t = new Texture(i); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; Object.assign(t, extra); t.needsUpdate = true; return t; };
    const metal = (color, roughness, more = {}) => new MeshPhysicalMaterial({ color, metalness: 1, roughness, clearcoat: .01, clearcoatRoughness: .2, ...more }), T = this.textures = [];
    const shiny = (o) => new MeshPhysicalMaterial({ metalness: 0, clearcoat: 1, clearcoatRoughness: .06, ...o });
    this.white = tex(photo, { flipY: false }); T.push(this.white);
    const group = (n) => { const g = new Group(), inner = new Group(); g.add(inner); g.inner = inner; g.visible = false; scene.add(g); return (this[n] = g); };
    const put = (g, geometry, material, shade = true) => { const m = new Mesh(geometry, material); m.userData.shade = shade; m.frustumCulled = false; g.add(m); return m; };
    const spot = (g, w, d, dark) => { const m = put(g, new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0, map: null, alphaMap: null, transparent: true, depthWrite: false, opacity: dark, toneMapped: false }), false); m.material.map = this.soft ||= softSpot(); m.scale.set(w, 1, d); m.renderOrder = -1; m.userData.dark = dark; g.spots = [...(g.spots || []), m]; return m; };

    { const b = bottle(), g = group('bottle'), i = g.inner;
      this.liquid = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: LIQUID_VS, fragmentShader: LIQUID_FS, uniforms: { uInv: { value: new Matrix4() }, uBall: { value: [0, 0, 0, 0] }, uTable: { value: [0, 1, .5, 0] }, uPhoto: { value: [0, 0, 1, 1] }, uShow: { value: [0, 0, 0] }, uSun: { value: [0, 0, -1] }, uAir: { value: [0, 0, 0, 0] }, uGold: { value: 0 }, uPic: { value: this.white } } });
      this.body = put(i, b.body, this.liquid, false);
      put(i, b.cap, new MeshPhysicalMaterial({ color: 0x08090b, metalness: 0, roughness: .34, clearcoat: .65, clearcoatRoughness: .22 }));
      this.label = put(i, b.label, new MeshPhysicalMaterial({ map: tex(label), metalness: 0, roughness: .62, clearcoat: .25, clearcoatRoughness: .35, emissive: 0xffffff, emissiveIntensity: 0 })).material; this.label.emissiveMap = this.label.map;
      spot(g, 1.0, .95, .62); this.poolMat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: POOL_VS, fragmentShader: POOL_FS, uniforms: { uPool: { value: [0, 0, 0, 0] } }, transparent: true, depthWrite: false });
      this.pool = put(g, new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.poolMat, false); this.pool.renderOrder = -1; }
    await rest();

    { const b = await glasses(rest), g = group('glasses'), i = g.inner, shell = shiny({ map: tortoise(), roughness: .42, clearcoat: .8, clearcoatRoughness: .08, envMapIntensity: .75 });
      put(i, b.front, shell); const lens = new MeshPhysicalMaterial({ color: 0x1c0a03, metalness: 0, roughness: .06, transparent: true, opacity: .80, side: DoubleSide, ior: 1.6, envMapIntensity: .9 });
      for (const l of b.lenses) { const m = put(i, l, lens, false); m.renderOrder = 2; }
      g.arms = b.arms.map((a, k) => { const m = put(i, a, shell); m.position.set(...b.hinge[k]); return m; }); spot(g, 2.7, 1.0, .5); }
    await rest();

    { const b = coffee(), g = group('coffee'), i = g.inner, brass = this.brass = metal(0xd09a4c, .20, { side: DoubleSide });
      put(i, b.cup, brass); put(i, b.bowl, brass); put(i, b.foam, new MeshPhysicalMaterial({ map: tex(foam), roughness: .55, clearcoat: .5, clearcoatRoughness: .3 }), false); spot(g, 1.5, 1.45, .6); }
    await rest();

    { const b = await drill(rest), g = group('drill'), i = g.inner; this.steels = [metal(0xc6ccd6, .20), metal(0x9da3ae, .28)]; g.bit = put(i, b.drill, this.steels[0]); g.insert = put(g, b.insert, this.steels[1]); spot(g, 1.05, 1.0, .6); g.spot2 = spot(g, 1.15, 1.1, .6); }
    await rest();

    { const g = group('coasters'), mat = shiny({ map: tex(wood), roughness: .42, clearcoat: .7, clearcoatRoughness: .10 }); mat.onBeforeCompile = (q) => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFlat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlat = abs(normal.y);'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFlat;').replace('#include <map_fragment>', 'vec4 side = texture2D(map, vMapUv, mix(4.6, 0., smoothstep(.2, .9, vFlat))); diffuseColor *= vec4(side.rgb*mix(.78, 1., vFlat), 1.);'); }; g.slabs = []; for (const c of COASTERS) { const m = put(g, slab(c.w, c.d, .135, c.uv), mat); m.rotation.order = 'YXZ'; g.slabs.push(m); await rest(); } g.shades = COASTERS.map((c) => spot(g, c.w * 1.5, c.d * 1.6, .55)); }

    // the light round everything, once for the night, once for the first sun and once for the morning
    const pm = new PMREMGenerator(this.r), env = new Scene();
    const dome = new Mesh(new SphereGeometry(20, 48, 32), new ShaderMaterial({ side: BackSide, depthWrite: false, toneMapped: false, uniforms: { uSun: { value: [0, 0, -1] }, uAir: { value: [0, 0, 0, 0] }, uGold: { value: 0 }, uPage: { value: [0, 0, 0] } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
      fragmentShader: `varying vec3 vD; uniform vec3 uPage; ${SKY.replace(/uniform vec4 uAir;.*\n/, 'uniform vec4 uAir;\n')}
        void main(){ vec3 d = normalize(vD); vec3 c = min(sky(d), vec3(6.));
          if (d.y < 0.) c = mix(c*.35, uPage, smoothstep(.0, -.22, d.y));                              // the lit page it stands on
          else { float w = smoothstep(.36, .04, d.y); c = mix(c, c*.4, w*(1. - uAir.y)*.6); }              // roofs along the horizon
          vec3 k = normalize(vec3(-.80,.42,.42)); float q = smoothstep(.90, .955, dot(d, k)); c += mix(mix(vec3(.75,.85,1.25), vec3(1.05,.88,.95), uGold), vec3(1.5,1.4,1.3), uAir.y)*q*1.15;  // one tall window of light, from the left
          float z = smoothstep(.950, .975, dot(normalize(d.xz + 1e-4), normalize(vec2(.90, .30))))*smoothstep(.02, .12, d.y)*smoothstep(.95, .75, d.y); c += mix(vec3(1.1,.95,.85)*.55, vec3(4.0,1.80,.60), uGold)*z; // and a thin one on the right, the sun itself in the morning
          c += vec3(.55,.66,1.1)*smoothstep(.25, 1., d.y)*.16; gl_FragColor = vec4(c, 1.); }` })); env.add(dome);
    const set = (dawn, day, sun, page, gold = 0) => { const u = dome.material.uniforms; u.uAir.value = [dawn, day, .03, 0]; u.uGold.value = gold; const n = Math.hypot(...sun); u.uSun.value = sun.map((v) => v / n); u.uPage.value = page; return pm.fromScene(env, 0, .1, 60).texture; };
    const made = []; for (const s of [
      [.12, 0, [0, -.03, -1], [.62, .60, .56]], [1, .16, [.05, .16, -1], [.42, .36, .32]], [1, 1, [.55, .8, -.6], [.8, .77, .72]], [1, 0, [.12, .08, -1], [.62, .48, .36], 1],
      // for metal on a dark page: it has to have something dark to hold
      [1, .10, [.05, .16, -1], [.028, .034, .046]], [1, 1, [.55, .8, -.6], [.10, .12, .15]], [1, 0, [.12, .08, -1], [.040, .042, .060], 1], [1, 0, [.12, .08, -1], [.40, .27, .17], 1]]) { await rest(); made.push(set(...s)); }
    this.env = made.slice(0, 4); this.steel = [0, ...made.slice(4)];
    pm.dispose(); dome.geometry.dispose(); dome.material.dispose();
    scene.environment = this.env[0]; for (const m of [...this.steels, this.brass]) m.envMap = this.steel[1];
    // everything the graphics card has to prepare, before anyone sees it
    const maps = new Set([this.white]); scene.traverse((m) => { m.frustumCulled = false; if (m.material?.map) maps.add(m.material.map); }); for (const t of maps) { await rest(); this.r.initTexture(t); }
    await rest(); for (const n of NAMES) this[n].visible = true; const all = this.r.compileAsync(scene, this.eye); this.after(); await all; await rest();
    this.casters(); this.place(); this.after(); this.ready = true; return this;
  }

  // the same shapes once more, bare, for the city's shadow picture
  casters() {
    const { gl } = this.city; this.cast = [];
    this.scene.traverse((m) => { if (!m.isMesh || !m.userData.shade) return; const g = m.geometry, vao = gl.createVertexArray(), a = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.attributes.position.array), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      let n = g.attributes.position.count, index = 0; if (g.index) { index = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.index.array), gl.STATIC_DRAW); n = g.index.count; } gl.bindVertexArray(null); this.cast.push({ m, vao, n, index, inside: () => { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; } }); });
  }
  shade(program) { const { gl } = this.city; for (const c of this.cast) { if (!c.inside()) continue; program.set({ uModel: new Float32Array(c.m.matrixWorld.elements) }); gl.bindVertexArray(c.vao); if (c.index) gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, 0); else gl.drawArrays(gl.TRIANGLES, 0, c.n); } gl.bindVertexArray(null); }

  // The first time a shape is drawn the graphics card stops to get ready for it. So each is drawn once
  // as soon as it is here, one a frame, on a single pixel that the city then paints over.
  warm() {
    const n = NAMES[this.warmed = (this.warmed ?? -1) + 1]; if (!n) return; for (const m of NAMES) this[m].visible = m === n;
    this.r.resetState(); this.r.setViewport(0, 0, 1, 1); this.r.render(this.scene, this.eye); this.after();
  }

  // ---- where everything is. `out` runs from 0, lying in its photo, to 1, and may swing past it.
  place() {
    const { city: c, out } = this, page = (k, x, y) => { const p = c.pages[k], s = p[2]; return [p[0] + (x / 100 - 3.2) * s, p[1] + (y / 100 - 2) * s, s]; };
    const show = (g, o, k, x, y, table) => { g.visible = o > .004; const [px, pz, s] = page(k, x, y); g.position.set(px, table, pz); g.scale.setScalar(s); return s; };
    { const o = out.bottle, a = (1 - o) * Math.PI / 2, g = this.bottle, B = BOTTLE, z = mix(B.base, B.stands, clamp(o)); show(g, o, 0, B.x, z, c.top('store')); const i = g.inner;
      const puff = clamp(o * 14); i.rotation.set(-a, 0, 0); i.position.set(0, B.R * Math.abs(Math.sin(a)) * puff + (this.hop || 0) - B.R * (1 - puff) * .9, 0);
      const flat = Math.abs(Math.sin(a)), s = g.spots[0]; s.position.set(0, .004, -flat * .85); s.scale.set(.86 + flat * .1, 1, .84 + flat * 1.5); s.material.opacity = .62 * puff * (1 - clamp((this.hop || 0) * 2)); }
    { const o = out.glasses, g = this.glasses, k = .80, a = (1 - clamp(o, 0, 1.3)) * Math.PI / 2; show(g, o, 2, 425, 236, c.top('shiva')); const i = g.inner; i.scale.setScalar(k);
      i.rotation.set(-a + .115 * clamp(o), -.30 * clamp(o) + .12 * (1 - clamp(o)), 0, 'YXZ'); i.position.set(0, mix(-.05, .575 * k, smooth(clamp(o))), mix(-.46, 0, clamp(o)));
      g.arms.forEach((m, n) => { const s = n ? -1 : 1, shut = (1 - clamp(this.open)) * 1.45; m.rotation.set(0, s * shut + s * .05, 0); }); const s = g.spots[0]; s.position.set(0, .004, -.32); s.rotation.y = -.30; s.scale.set(2.2, 1, 1.75); s.material.opacity = .42 * clamp(o); }
    { const o = out.coffee, g = this.coffee; show(g, o, 3, 397, 214, c.top('tanjore')); g.inner.position.y = mix(-.90, 0, o); g.inner.scale.setScalar(1); g.spots[0].position.set(0, .004, .02); g.spots[0].material.opacity = .55 * clamp(o); }
    { const o = out.drill, g = this.drill; show(g, o, 4, 455, 176, c.top('crsr')); g.inner.position.y = mix(-DRILL.high - .05, -.10, o); g.inner.rotation.y = this.spin; g.spots[0].position.set(0, .004, 0); g.spots[0].material.opacity = .6 * clamp(o * 3);
      g.insert.position.set(1.12, mix(-.30, .0, clamp(o * 1.3)), .12); g.insert.rotation.y = .72; g.spot2.position.set(1.12, .004, .12); g.spot2.material.opacity = .55 * clamp(o); }
    { const o = out.coasters, g = this.coasters; show(g, o, 5, 440, 200, c.top('woodizm')); g.slabs.forEach((m, i) => { const q = COASTERS[i], up = clamp(o * 1.0, 0, 1.4); m.position.set((q.at[0] - 440) / 100, mix(-.138, .002, up), (q.at[1] - 200) / 100); m.rotation.set(0, q.turn, 0); const s = g.shades[i]; s.position.set(m.position.x, .003, m.position.z + .02); s.rotation.y = q.turn; s.material.opacity = .5 * clamp(up); }); }
  }

  // ---- one picture, on top of what the city has drawn
  draw() {
    if (!this.ready || !NAMES.some((n) => this.out[n] > .004)) return false; const { city: c, r, eye, liquid: { uniforms: u } } = this, l = c.look, day = clamp(l.day), dawn = l.dawn, gold = clamp(l.gold), when = day > .5 ? 2 : gold > .5 ? 3 : dawn > .55 ? 1 : 0;
    eye.projectionMatrix.fromArray(c.P); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); eye.matrixWorldInverse.fromArray(c.V); eye.matrixWorld.copy(eye.matrixWorldInverse).invert();
    const from = c.beam || c.sun, n = Math.hypot(...from), sun = from.map((v) => v / n), k = Math.PI * c.bright;
    this.sun.position.set(...sun).multiplyScalar(20); this.sun.color.setRGB(mix(mix(2.6 * dawn, 3.1, gold), 1.62, day), mix(mix(1.3 * dawn, 1.78, gold), 1.40, day), mix(mix(.7 * dawn, .88, gold), 1.08, day)); this.sun.intensity = k * clamp(sun[1] * 9) * .8;
    const w = c.ball.on * c.ball.glow; this.lamp.position.set(...c.ball.at); this.lamp.intensity = w * 1.5;
    this.scene.environment = this.env[when]; this.scene.environmentIntensity = day > .5 ? .9 : 1; for (const m of this.steels) m.envMap = this.steel[when || 1]; this.brass.envMap = when === 3 ? this.steel[4] : this.env[when];
    const t = c.top('store'), lit = this.lit ?? 1, P = c.photos.store, pg = c.pages[0]; u.uInv.value.copy(this.body.matrixWorld).invert(); u.uBall.value = [...c.ball.at, w]; u.uTable.value = [t, mix(.95 * lit, 1.15, day), mix(.50 * lit, .85, day), 0]; u.uPhoto.value = [pg[0] + P.dx * pg[2], pg[1] + P.dz * pg[2], P.w * pg[2], P.h * pg[2]]; u.uSun.value = sun; u.uAir.value = [dawn, day, l.haze, l.time]; u.uGold.value = gold;
    const flat = clamp(this.out.bottle); this.label.emissiveIntensity = (1 - day) * lit * mix(.86, .30, smooth(span(flat, 0, .9))) + day * .25 * (1 - flat);
    this.pool.position.set(0, .006, .43); this.pool.scale.set(.66, 1, .66); this.poolMat.uniforms.uPool.value = [smooth(span(flat, .7, 1)) * mix(.85, .5, day), 0, 0, 0];
    r.resetState(); r.setViewport(0, 0, c.canvas.width, c.canvas.height); r.render(this.scene, eye); this.after(); return true;
  }
  after() { this.r.resetState(); this.city.back3(); }
  dispose() { this.r.dispose(); }
}
