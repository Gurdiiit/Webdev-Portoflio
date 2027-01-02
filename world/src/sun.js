// The sun as a ship: about 2,700 steel plates in 52 rows round a ball of light.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter,
  Group, Mesh, MeshBasicNodeMaterial, NoColorSpace, SphereGeometry, DoubleSide,
} from 'three/webgpu';
import { Fn, If, attribute, cameraPosition, dot, faceDirection, float, fract, length, max, mix, normalize, positionLocal, select, smoothstep, step, texture, varying, vec2, vec3, vec4, clamp } from 'three/tsl';
import { W, R } from './world.js';
import { drawLetter, setWord } from './letters.js';
import { plateAngle, plateColor, plateNormal, platePlace, plateSpot, plateStuff, corePlace, rivets } from './shaders/plate.glsl';
import { floods } from './floods.js';
import { hullBack } from './shaders/hull.glsl';
import { throughAir } from './shaders/air.glsl';
import { hullWords } from './paint.js';

export const ROWS = 52, DLAT = Math.PI / ROWS;
export const rowCount = (lat) => Math.max(6, Math.floor((2 * Math.PI * Math.cos(lat) * R) / 4.6 + 0.5));

// one plate: a flat face, a ground edge, and the cut side going down. Corners slightly round.
function plate() {
  const ring = [], r = 0.055;
  for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const first = sx * sy > 0;
    for (let k = 0; k < 3; k++) {
      const a = ((first ? k : 2 - k) / 2) * (Math.PI / 2);
      ring.push([sx * (1 - r * (1 - Math.cos(a))), sy * (1 - r * (1 - Math.sin(a))), sx * Math.cos(a), sy * Math.sin(a)]);
    }
  }
  const n = ring.length, a = [], nr = [], idx = [];
  a.push(0, 0, 0.2, 0.02); nr.push(0, 0, 1);
  // inset from the edge, height over the hull, and how much the normal leans outwards
  const rows = [[0.16, 0.0, 0.05], [0.05, -0.035, 0.75], [0.0, -0.06, 1], [0.0, -0.2, 1]];
  for (const [inset, h, lean] of rows) for (const [x, y, nx, ny] of ring) { a.push(x, y, inset, h); nr.push(nx * lean, ny * lean, 1 - lean + 0.02); }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    idx.push(0, 1 + j, 1 + i);
    for (let k = 0; k < rows.length - 1; k++) { const p = 1 + k * n, q = p + n; idx.push(p + i, q + j, q + i, p + i, p + j, q + j); }
  }
  // the inside face
  const c = a.length / 4, last = 1 + (rows.length - 1) * n;
  a.push(0, 0, 0.0, -0.2); nr.push(0, 0, -1);
  for (let i = 0; i < n; i++) idx.push(c, last + i, last + ((i + 1) % n));
  return { a: new Float32Array(a), nr: new Float32Array(nr), idx };
}

// DAYBREAK round the hull, 17 m high, as a picture of how white the paint is
function nameTexture() {
  const w = 2048, h = 320, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff';
  for (const { c, x, w: lw } of setWord('DAYBREAK', 26, w - 52, 0.17)) drawLetter(g, c, x, 20, lw, h - 40, 62, 56);
  const t = new CanvasTexture(cv); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8;
  return t;
}
export const NAME = { lat: 0.20, high: 17.5 / R, wide: 2.02 };   // middle, height and width in radians

export function createSun() {
  const group = new Group();
  const { a, nr, idx } = plate();
  const list = [];
  for (let j = 0; j < ROWS; j++) {
    const lat = (j + 0.5) * DLAT - Math.PI / 2, n = rowCount(lat);
    for (let i = 0; i < n; i++) {
      const lon = ((i + 0.5 - 0.5 * (j % 2)) / n) * Math.PI * 2;
      const s = Math.sin(j * 127.1 + i * 311.7) * 43758.5453;
      list.push(lat, lon, Math.PI / n, s - Math.floor(s));
    }
  }
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array((a.length / 4) * 3), 3));
  g.setAttribute('a', new BufferAttribute(a, 4));
  g.setAttribute('nr', new BufferAttribute(nr, 3));
  g.setAttribute('pl', new InstancedBufferAttribute(new Float32Array(list), 4));
  g.setIndex(idx); g.instanceCount = list.length / 4;

  const m = new MeshBasicNodeMaterial({ side: DoubleSide });
  const A = attribute('a', 'vec4'), PL = attribute('pl', 'vec4');
  const ang = plateAngle(PL).toVar();
  m.positionNode = platePlace(A, PL, ang);
  const vPos = varying(platePlace(A, PL, plateAngle(PL)));
  const vNor = varying(plateNormal(attribute('nr', 'vec3'), PL, plateAngle(PL)));
  const size = vec2(PL.z.mul(PL.x.cos()).mul(R).sub(0.075), DLAT * R * 0.5 - 0.075);
  const vUv = varying(A.xy.mul(size.sub(A.z)));
  const vSize = varying(size), vId = varying(PL.w), vAng = varying(plateAngle(PL));
  const vEast = varying(plateNormal(vec3(1, 0, 0), PL, plateAngle(PL))), vNorth = varying(plateNormal(vec3(0, 1, 0), PL, plateAngle(PL)));
  const vSide = varying(smoothstep(-0.05, -0.12, A.w));
  const vAt = varying(plateSpot(A, PL));
  const name = nameTexture(), words = hullWords(ROWS, rowCount, DLAT);
  m.colorNode = Fn(() => {
    const n = normalize(vNor).toVar();
    const far = length(cameraPosition.sub(vPos));
    const v = cameraPosition.sub(vPos).div(far).toVar();
    const rv = rivets(vUv, vSize).mul(smoothstep(120, 30, far)).mul(vSide.oneMinus()).toVar();
    n.assign(normalize(n.add(vEast.mul(rv.x).add(vNorth.mul(rv.y)).mul(0.75))));
    // longitude runs the other way round when you stand outside and read
    const s = float(Math.PI / 2).sub(vAt.x).div(NAME.wide).add(0.5);
    const t = vAt.y.sub(NAME.lat).div(NAME.high).add(0.5);
    const inside = step(0.0, s).mul(step(s, 1.0)).mul(step(0.0, t)).mul(step(t, 1.0));
    const letter = texture(name, vec2(clamp(s, 0, 1), clamp(t, 0, 1))).r.mul(inside).toVar();
    letter.assign(max(letter, words(vAt, far.mul(W.pixel).mul(1.4))));
    const back = step(faceDirection, 0.0);
    const stuff = plateStuff(vUv, vSize, vId, letter).toVar();
    const c = plateColor(vPos, n, v, vUv, vSize, stuff.rgb, stuff.a, vSide, vAng, back, letter.mul(stuff.r.mul(1.25))).toVar();
    If(W.lampSum.greaterThan(0.001), () => { c.addAssign(floods(vPos, n, v, stuff.rgb, stuff.a, float(0.3), { ao: clamp(n.y.mul(0.35).add(0.75), 0.3, 1) })); });
    If(W.spark.greaterThan(0.0005), () => {
      const to = W.sparkAt.sub(vPos), d2 = dot(to, to), L = to.div(d2.sqrt()), nl = max(dot(n, L), 0), hv = normalize(L.add(v)), sp = max(dot(n, hv), 0).pow(38).mul(0.5);
      c.addAssign(vec3(1, 0.74, 0.46).mul(W.spark).mul(stuff.rgb.mul(nl).add(sp)).mul(float(1.15).div(d2.add(0.05))));
    });
    return vec4(throughAir(c, cameraPosition, vPos), 1);
  })();
  const plates = new Mesh(g, m); plates.frustumCulled = false; plates.renderOrder = -6;
  group.add(plates);

  // the light inside
  const cm = new MeshBasicNodeMaterial();
  const d = normalize(positionLocal);
  const cp = hullBack(d.mul(R - 2.2)).add(W.sun);
  cm.positionNode = cp;
  const vD = varying(d), vC = varying(cp);
  cm.colorNode = Fn(() => {
    const v = normalize(cameraPosition.sub(vC));
    return vec4(throughAir(corePlace(normalize(vD), v, float(1)), cameraPosition, vC), 1);
  })();
  const core = new Mesh(new SphereGeometry(1, 96, 64), cm); core.frustumCulled = false; core.renderOrder = -7;      // first: it hides the plates of the far side
  group.add(core);
  return { group, plates, core, count: list.length / 4 };
}
