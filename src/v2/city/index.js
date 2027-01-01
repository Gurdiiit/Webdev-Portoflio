// The First light city. Six project pages lie on the ground as six blocks of a city, and every
// box on them (a photo, a price, a button) stands up as a building. It holds no story: the page
// tells it where the camera is, how far the night has gone and which block is pressed, and it
// draws that. src/v2/first-light tells the story.
import { context, Program, shape, texture, params, m4, dice, clamp, Pace } from '../lib/gl.js';
import * as S from './shaders.js';
import BLOCKS from './blocks.json';

export const PAGES = ['store', 'dash', 'shiva', 'tanjore', 'crsr', 'woodizm'];
export const PAGE_W = 6.4, PAGE_H = 4, AVENUE = 1.5, STREET = 1.1;
// where each page lies: two columns with the avenue between them, the store and the
// dashboard furthest north
export const HOME = PAGES.map((_, i) => [(i % 2 ? 1 : -1) * (PAGE_W + AVENUE) / 2, (Math.floor(i / 2) - 1) * (PAGE_H + STREET)]);
const NORTH = -62, CELLS = 72, CELL = 0.25; // the field of springs under the streets

// how tall each kind of box stands, lowest and highest
const TALL = { photo: [.42, .5], panel: [.2, .24], bar: [.24, .3], strip: [.12, .12], btn: [.95, 1.45], ico: [.5, 1.1], tag: [.6, 1.1], field: [.5, .7], head: [.34, .5], nav: [.5, .85], line: [.16, .28], logo: [.8, 1], price: [.85, .95], round: [1.4, 1.5], col: [1, 1] };
const RISE = { btn: 1.15, ico: 1.35, tag: 1.1 }; // pages further from the story may stand taller
// blocks the story presses, by the name they carry on their page
export const KEYS = ['search', 'photo', 'price', 'buy', 'pay', 'bar', 'add', 'basket'];

// ---------------------------------------------------------------- one box, drawn thousands of times
export function boxShape(seg, rows) {
  const ring = [], P = [], Q = [], I = [];
  for (let c = 0; c < 4; c++) for (let i = 0; i <= seg; i++) {
    const a = ((c + i / seg) * Math.PI) / 2, s = [[1, 1], [-1, 1], [-1, -1], [1, -1]][c];
    ring.push([...s, Math.cos(a), Math.sin(a)]);
  }
  const n = ring.length;
  for (const r of rows) for (const d of ring) { P.push(...d); Q.push(...r); }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + ((i + 1) % n);
    I.push(a, a + n, b, b, a + n, b + n);
  }
  const t = (rows.length - 1) * n;
  for (let i = 1; i < n - 1; i++) I.push(t, t + i + 1, t + i);
  return [new Float32Array(P), new Float32Array(Q), new Uint16Array(I)];
}

function pageBlocks(id, k, rnd, story) {
  const out = [], stood = [], U = 1 / 100;
  out.push([[0, 0, PAGE_W / 2, PAGE_H / 2], [.1, 0, .06, rnd()], [0, 0, 1, 1], [k, 0, 0, 0]]);
  for (const [x, y, w, h, r, kind, name] of BLOCKS[id]) {
    let foot = .06; const leaf = id === 'tanjore' && y > 200 && y < 230 && x < 50; // the one button that is not a rectangle
    for (const q of stood) if (x >= q[0] - 2 && y >= q[1] - 2 && x + w <= q[0] + q[2] + 2 && y + h <= q[1] + q[3] + 2) foot = Math.max(foot, q[4]);
    const [lo, hi] = TALL[kind] || [.3, .5];
    let tall = lo + (hi - lo) * rnd() ** 1.3;
    if (!story) tall *= RISE[kind] || 1;
    if (w * h > 30000) tall *= .55;
    if (kind === 'col') tall = name ? .22 : h / 44;            // a bar as high as it is long; the last one has still to come
    tall = Math.min(tall, .22 + (Math.min(w, h) / 100) * 3.6); // no needles
    if (id === 'dash' && kind !== 'col' && kind !== 'panel') tall *= kind === 'photo' ? .5 : .3; // nothing stands before its bars
    if (id === 'shiva' && y > 290 && y < 330 && x > 285) tall = .10;          // the strip in front of the sunglasses stays low
    stood.push([x, y, w, h, foot + tall]);
    // the page fills in from the search field at its top right, down and to the left
    const turn = story ? .06 + .94 * clamp(Math.hypot((x + w / 2 - 494) / 640, (y + h / 2 - 36) / 330) / 1.12) : .1 + .5 * (x / 640) + .4 * (y / 400);
    const key = name ? KEYS.indexOf(name) + 1 : 0;
    out.push([[(x + w / 2) * U - PAGE_W / 2, (y + h / 2) * U - PAGE_H / 2, w * U / 2 - .004, h * U / 2 - .004],
      [Math.max(.02, (leaf ? 21 : r) * U), foot, tall, rnd()], [x / 640, y / 400, w / 640, h / 400], [k, kind === 'col' && name ? 2 : kind === 'photo' || leaf ? 1.25 : 1, turn, key]]);
  }
  return out;
}

// The rest of the city: plain blocks laid out like pages nobody has filled in yet. Low beside
// the avenue and taller away from it, so the street stays open to the light at its end.
function plainBlocks(rnd, phone) {
  const out = [], colX = [], rows = phone ? 8 : 10, side = phone ? 2 : 3;
  for (let c = 0; c < side; c++) for (const s of [-1, 1]) colX.push(s * (AVENUE / 2 + PAGE_W / 2 + c * (PAGE_W + STREET)));
  for (let gz = 2; gz >= -rows; gz--) for (const ox of colX) {
    if (gz <= 1 && gz >= -1 && Math.abs(ox) < PAGE_W) continue;
    if (gz > 1 && Math.abs(ox) < PAGE_W) continue;
    const oz = gz * (PAGE_H + STREET), far = Math.max(0, -gz - 1), edge = Math.abs(ox) / 20;
    let y = 0;
    while (y < 3.7) {
      const h = .34 + rnd() * (far > 3 ? 1.5 : 1.05); let x = 0;
      while (x < 6) {
        const w = (far > 3 ? .6 : .34) + rnd() * rnd() * 2.5;
        if (rnd() > .1) {
          const cx = ox - 3.2 + x + w / 2, near = clamp((Math.abs(cx) - .9) / 9);
          const tall = .22 + rnd() ** 2.6 * (1.5 + near * 2.2 + far * .34 + edge) * (w * h > 1.6 ? .5 : 1) * (.55 + .45 * near);
          out.push([[cx, oz - 2 + y + h / 2, w / 2 - .035, h / 2 - .035], [Math.min(w, h) * .16, 0, tall, rnd()], [0, 0, 1, 1], [6, 1, 0, 0]]);
        }
        x += w;
      }
      y += h;
    }
  }
  return out;
}

const pack = (list) => [0, 1, 2, 3].map((j) => new Float32Array(list.flatMap((b) => b[j])));

export class City {
  constructor(canvas, { phone = false, size = '' } = {}) {
    const gl = this.gl = context(canvas);
    if (!gl) throw new Error('no WebGL2');
    this.canvas = canvas; this.phone = phone; this.pace = new Pace(phone);
    const rnd = dice(11);

    // everything the page may set
    this.pages = HOME.map(([x, z]) => [x, z, 1, 0]);      // x, z, size, how far loaded
    this.keys = KEYS.map(() => [0, 0, 0, 0]);             // pressed (z), lit (w)
    this.duck = HOME.map(() => 1);                         // blocks in front of the camera get out of its way
    this.look = { rise: 0, tall: 1, plain: 1, dawn: 0, day: 0, haze: .030, clear: 6, night: 1, gold: 0, windows: 1, exact: 0, wet: 1, page: 0, time: 0, cars: 1, ground: [11 / 255, 13 / 255, 18 / 255] };
    this.sun = [0, .02, -1]; this.beam = null; this.bright = 1; this.large = 1; this.deep = 0; // the light may fall steeper than the sun hangs, and stronger
    this.cam = { at: [0, 1, 0], yaw: 0, pitch: 0, far: 10, fov: 38, sx: 0, sy: 0 };
    this.ball = { at: [0, .1, 0], r: .06, glow: 1, on: 0, way: [0, 1, 0], stretch: 1 };
    this.tint = [210 / 255, 1, 58 / 255];

    // ---- the blocks
    const near = PAGES.flatMap((id, k) => pageBlocks(id, k, rnd, id === 'store'));
    const far = plainBlocks(rnd, phone);
    this.roofs = {}; for (const [a, b, , d] of near) if (d[3]) this.roofs[`${PAGES[d[0]]}/${KEYS[d[3] - 1]}`] = { x: HOME[d[0]][0] + a[0], z: HOME[d[0]][1] + a[1], foot: b[1], tall: b[2] };
    this.photos = {}; PAGES.forEach((id, k) => { const list = BLOCKS[id], i = list.reduce((m, b, j) => (b[5] === 'photo' && (m < 0 || b[2] * b[3] > list[m][2] * list[m][3]) ? j : m), -1); if (i < 0) return;
      const [a, b, , d] = near.filter((n) => n[3][0] === k)[i + 1]; this.photos[id] = { k, dx: a[0], dz: a[1], w: a[2], h: a[3], foot: b[1], tall: b[2], own: b[3], turn: d[2] }; });
    const fine = boxShape(phone ? 4 : 6, [[0, 0, 0], [0, 1, -1], [.3, 1, -.3], [1, 1, 0]]);
    const plain = boxShape(2, [[0, 0, 0], [0, 1, -1], [1, 1, 0]]);
    const make = (g, list) => { const [a, b, c, d] = pack(list); return { ...shape(gl, [[0, 4, g[0]], [1, 3, g[1]], [2, 4, a, 1], [3, 4, b, 1], [4, 4, c, 1], [5, 4, d, 1]], g[2]), n: list.length }; };
    this.near = make(fine, near); this.far = make(plain, far);
    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const feet = near.filter((b) => b[3][1]), [a, b, c, d] = pack(feet);
    this.feet = { ...shape(gl, [[0, 2, quad], [2, 4, a, 1], [3, 4, b, 1], [4, 4, c, 1], [5, 4, d, 1]]), n: feet.length };
    this.quad = shape(gl, [[0, 2, quad]]);
    this.count = { blocks: near.length + far.length, triangles: (near.length * fine[2].length + far.length * plain[2].length) / 3 };

    // ---- traffic, up and down the avenue and across the side streets
    const cars = [], N = phone ? 260 : 620;
    for (let i = 0; i < N; i++) {
      const main = rnd() < .62, dir = rnd() < .5 ? 1 : -1, blue = rnd() < .08 ? 1 : 0;
      if (main) { const lane = (.13 + Math.floor(rnd() * 4) * .15) * (dir > 0 ? -1 : 1); cars.push([[lane, dir > 0 ? -58 : 13, 0, dir], [71, 1.1 + rnd() * 1.5, rnd(), blue]]); }
      else {
        const row = Math.floor(rnd() * 9) - 7, z = row * (PAGE_H + STREET) - (PAGE_H + STREET) / 2 + (dir > 0 ? .16 : -.16);
        const long = rnd() < .5;
        if (long) cars.push([[dir > 0 ? -22 : 22, z, dir, 0], [44, .7 + rnd() * 1.1, rnd(), blue]]);
        else { const x = (AVENUE / 2 + PAGE_W + STREET / 2) * (rnd() < .5 ? 1 : -1) + (dir > 0 ? -.16 : .16); cars.push([[x, dir > 0 ? -46 : 12, 0, dir], [58, .7 + rnd() * 1.1, rnd(), blue]]); }
      }
    }
    const [e, f] = [0, 1].map((j) => new Float32Array(cars.flatMap((q) => q[j])));
    this.cars = { ...shape(gl, [[0, 2, quad], [1, 4, e, 1], [2, 4, f, 1]]), n: cars.length };

    // ---- the tail behind the ball
    this.tail = shape(gl, [[0, 4, new Float32Array(48 * 2 * 4), 0, gl.DYNAMIC_DRAW]]);
    this.path = [];

    // ---- programs
    this.p = {
      block: new Program(gl, S.BLOCK_VS, S.BLOCK_FS, 'block'), shade: new Program(gl, S.SHADE_VS, S.SHADE_FS, 'shade'), cast: new Program(gl, S.CAST_VS, S.SHADE_FS, 'cast'),
      ground: new Program(gl, S.GROUND_VS, S.GROUND_FS, 'ground'), sky: new Program(gl, S.SKY_VS, S.SKY_FS, 'sky'),
      feet: new Program(gl, S.FOOT_VS, S.FOOT_FS, 'feet'), cars: new Program(gl, S.CARS_VS, S.CARS_FS, 'cars'),
      ball: new Program(gl, S.BALL_VS, S.BALL_FS, 'ball'), tail: new Program(gl, S.TAIL_VS, S.TAIL_FS, 'tail'),
    };

    // ---- textures: the six pages, the field of springs, the shadow
    this.size = size;
    const [w, h] = this.picSize = size ? [960, 600] : [1600, 1000];
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    this.pics = texture(gl, 0, gl.TEXTURE_2D_ARRAY, (t) => {
      gl.texStorage3D(t, Math.floor(Math.log2(w)) + 1, gl.RGBA8, w, h, PAGES.length);
      params(gl, t, { min: gl.LINEAR_MIPMAP_LINEAR });
      if (sharp) gl.texParameterf(t, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(phone ? 4 : 8, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    });
    this.field = new Float32Array(CELLS * CELLS * 2); this.speed = new Float32Array(CELLS * CELLS);
    this.fieldTex = texture(gl, 1, gl.TEXTURE_2D, (t) => {
      gl.texStorage2D(t, 1, gl.RG32F, CELLS, CELLS); params(gl, t, { min: gl.NEAREST, mag: gl.NEAREST });
    });
    this.half = (CELLS * CELL) / 2;
    this.shadeSize = phone ? 1024 : 2048;
    this.shadeTex = texture(gl, 2, gl.TEXTURE_2D, (t) => {
      gl.texStorage2D(t, 1, gl.DEPTH_COMPONENT24, this.shadeSize, this.shadeSize); params(gl, t);
      gl.texParameteri(t, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(t, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    });
    this.shadeBuf = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadeBuf);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadeTex.t, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.fresh = true; this.resize();
  }

  // the six pictures, one at a time so no frame waits for all of them
  async load(url, done = () => {}) {
    const { gl } = this, [w, h] = this.picSize; let n = 0;
    await Promise.all(PAGES.map(async (id, k) => {
      const blob = await (await fetch(url(id))).blob();
      const img = await createImageBitmap(blob, { premultiplyAlpha: 'none' });
      await new Promise((r) => requestAnimationFrame(r));
      gl.activeTexture(gl.TEXTURE0);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, k, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, img);
      img.close(); done(++n / PAGES.length);
    }));
    gl.activeTexture(gl.TEXTURE0); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    this.pictured = true;
  }

  // the products, and the photo as it looks once the bottle has left it
  async furnish(on = () => {}) {
    const { Things } = await import('./things.js'), t = await new Things(this).build(), { gl } = this, img = t.white.image;
    this.cleanTex = texture(gl, 3, gl.TEXTURE_2D, (k) => { gl.texImage2D(k, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(k); params(gl, k, { min: gl.LINEAR_MIPMAP_LINEAR }); });
    gl.activeTexture(gl.TEXTURE0); this.things = t; on(t); return t;
  }

  get ready() { return Object.values(this.p).every((p) => p.ready); }

  resize() {
    const r = this.pace.ratio, w = Math.max(1, Math.round(this.canvas.clientWidth * r)), h = Math.max(1, Math.round(this.canvas.clientHeight * r));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.ratio = r;
  }

  // ---------------------------------------------------------------- the springs under the streets
  // Push the ground at a place: blocks there go down (or up) and the push runs outward.
  push(x, z, r, how) {
    const cx = (x + this.half) / CELL, cz = (z + this.half) / CELL, n = Math.ceil((r / CELL) * 2);
    for (let j = Math.max(1, Math.floor(cz) - n); j <= Math.min(CELLS - 2, cz + n); j++) for (let i = Math.max(1, Math.floor(cx) - n); i <= Math.min(CELLS - 2, cx + n); i++) {
      const d = Math.hypot(i - cx, j - cz) * CELL / r; this.speed[j * CELLS + i] += how * Math.exp(-d * d * 2);
    }
    this.awake = true;
  }
  // Light a place up; it fades by itself.
  shine(x, z, r, how) {
    const cx = (x + this.half) / CELL, cz = (z + this.half) / CELL, n = Math.ceil((r / CELL) * 1.6);
    for (let j = Math.max(0, Math.floor(cz) - n); j <= Math.min(CELLS - 1, cz + n); j++) for (let i = Math.max(0, Math.floor(cx) - n); i <= Math.min(CELLS - 1, cx + n); i++) {
      const d = Math.hypot(i - cx, j - cz) * CELL / r, k = (j * CELLS + i) * 2 + 1, v = how * Math.exp(-d * d * 1.8);
      if (v > this.field[k]) this.field[k] = v;
    }
    this.awake = true;
  }
  // A ring that runs out through the streets: every block hops as it passes, and its windows come on.
  ring(x, z, { speed = 9, reach = 15, lit = 1.15, high = 4.6 } = {}) { (this.rings ||= []).push({ x, z, r: 0, speed, reach, lit, high }); this.awake = true; }
  spread(dt) {
    const { field: f, speed: v } = this, n = CELLS;
    this.rings = this.rings.filter((q) => {
      const a = q.r, k = 1 - a / q.reach, b = q.r += q.speed * dt; for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const d = Math.hypot(i * CELL - this.half - q.x, j * CELL - this.half - q.z); if (d < a || d >= b) continue; const c = j * n + i; v[c] += q.high * k; f[c * 2 + 1] = Math.max(f[c * 2 + 1], q.lit * Math.min(1, k * 1.6)); }
      return q.r < q.reach;
    }); this.awake = true;
  }
  step(dt) {
    if (this.rings?.length) this.spread(dt);
    if (!this.awake) return;
    const { field: f, speed: v } = this, n = CELLS; let most = 0;
    for (let left = Math.min(dt, .05); left > 1e-5; left -= 1 / 120) {
      const h = Math.min(1 / 120, left);
      for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
        const k = j * n + i, a = f[k * 2], near = (f[k * 2 - 2] + f[k * 2 + 2] + f[(k - n) * 2] + f[(k + n) * 2]) / 4 - a;
        v[k] += (near * 520 - a * 120 - v[k] * 7.5) * h;
      }
      for (let k = 0; k < n * n; k++) f[k * 2] += v[k] * h;
    }
    const fade = Math.exp(-dt * 1.5);
    for (let k = 0; k < n * n; k++) { f[k * 2 + 1] *= fade; const m = Math.abs(f[k * 2]) + Math.abs(v[k]) * .05 + f[k * 2 + 1]; if (m > most) most = m; }
    if (most < .002) { f.fill(0); v.fill(0); this.awake = false; }
    this.fresh = true;
  }

  // how high a page's photo stands right now (the same sum as place() in shaders.js)
  top(id) {
    const p = this.photos[id], pg = this.pages[p.k], l = this.look, land = (t) => (t <= 0 ? 0 : 1 - Math.exp(-t * 5.2) * (Math.cos(t * 8.6) + .6 * Math.sin(t * 8.6)));
    const x = pg[0] + p.dx * pg[2], z = pg[1] + p.dz * pg[2], near = clamp((z - NORTH) / 60), up = land(l.rise * 2.6 - near * 1.05 - p.own * .22), turn = pg[3] * 1.35 - p.turn;
    const hop = turn > 0 && turn < .5 ? Math.sin(Math.min(turn / .5, 1) * 3.14159) * (1 - turn * 1.4) * .42 : 0, down = (1 + (.46 - 1) * land(Math.max(0, turn) * 2.4)) * this.duck[p.k];
    let h = p.tall * down * (1 + hop); const i = KEYS.indexOf('photo'), key = id === 'store' ? this.keys[i][2] : 0;
    const gx = clamp((x + this.half) / CELL, 0, CELLS - 2), gz = clamp((z + this.half) / CELL, 0, CELLS - 2), a = Math.floor(gx), b = Math.floor(gz), f = this.field, fx = gx - a, fz = gz - b, at = (i, j) => f[(j * CELLS + i) * 2];
    const wave = (at(a, b) * (1 - fx) + at(a + 1, b) * fx) * (1 - fz) + (at(a, b + 1) * (1 - fx) + at(a + 1, b + 1) * fx) * fz;
    h = Math.max(h + key, h * .18) + Math.max(wave, -h * .72); h *= up * l.tall; return (p.foot > .061 ? .06 + (p.foot - .06) * down * up * l.tall : p.foot) + h;
  }
  // three.js puts its own pictures where ours were: hang ours back
  back3() { const { gl } = this; for (const t of [this.fieldTex, this.shadeTex, this.cleanTex]) if (t) { gl.activeTexture(gl.TEXTURE0 + t.unit); gl.bindTexture(t.target, t.t); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.pics.t); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); }

  // ---------------------------------------------------------------- where things are on screen
  setCamera() {
    const { at, yaw, pitch, far, fov, sx, sy } = this.cam, cy = Math.cos(yaw), sn = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const z = [sn * cp, sp, cy * cp], up = [-sn * sp, cp, -cy * sp], x = [cy, 0, -sn];
    this.eye = [at[0] + z[0] * far, at[1] + z[1] * far, at[2] + z[2] * far]; this.right = x; this.up = up;
    this.P = m4.perspective(fov, this.canvas.width / this.canvas.height, .05, 160, sx, sy); this.V = m4.view(this.eye, x, up, z); this.vp = m4.mul(this.P, this.V);
    this.back = m4.invert(this.vp);
  }
  // a place in the city, in px of the canvas; the third number is its distance
  project(p) {
    const m = this.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    const x = (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, y = (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w;
    return [(x * .5 + .5) * this.canvas.clientWidth, (.5 - y * .5) * this.canvas.clientHeight, w];
  }
  // the place at height `y` under a point of the canvas
  under(px, py, y = .5) {
    const X = (px / this.canvas.clientWidth) * 2 - 1, Y = 1 - (py / this.canvas.clientHeight) * 2, m = this.back;
    const at = (z) => { const w = m[3] * X + m[7] * Y + m[11] * z + m[15]; return [0, 1, 2].map((i) => (m[i] * X + m[4 + i] * Y + m[8 + i] * z + m[12 + i]) / w); };
    const a = at(-1), b = at(1), t = (y - a[1]) / (b[1] - a[1]);
    return t > 0 && t < 1 ? [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t] : null;
  }

  // ---------------------------------------------------------------- one frame
  draw() {
    const { gl, p, look: l } = this, W = this.canvas.width, H = this.canvas.height;
    if (gl.isContextLost()) return;
    this.setCamera(); if (this.things?.ready) { this.things.warm(); this.things.place(); this.things.scene.updateMatrixWorld(); }
    const n = Math.hypot(...this.sun), sun = this.sun.map((v) => v / n), from = this.beam || sun, bl = Math.hypot(...from), beam = from.map((v) => v / bl), shadows = l.tall > .02 ? clamp(l.dawn * 4) * (beam[1] > .03 ? 1 : 0) : 0;
    if (this.fresh) {
      gl.activeTexture(gl.TEXTURE1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CELLS, CELLS, gl.RG, gl.FLOAT, this.field); this.fresh = false;
    }
    // the sun looks at the six pages from its own side
    const lz = beam, lx0 = Math.hypot(lz[0], lz[2]) || 1, lx = [lz[2] / lx0, 0, -lz[0] / lx0], ly = [lz[1] * lx[2] - lz[2] * lx[1], lz[2] * lx[0] - lz[0] * lx[2], lz[0] * lx[1] - lz[1] * lx[0]];
    const light = m4.mul(m4.ortho(10.5, 9.5, .1, 60), m4.view(beam.map((v) => v * 30), lx, ly, lz));
    const air = [l.dawn, l.day, l.haze, l.time], see = [l.night, l.windows, l.exact, shadows];
    const where = {
      uPage: { many: '4', list: new Float32Array([...this.pages.flat(), 0, 0, 1, 0]) }, uKey: { many: '4', list: new Float32Array(this.keys.flat()) },
      uField: this.fieldTex, uGrid: [-this.half, -this.half, 1 / CELL, CELLS], uNorth: NORTH, uSettle: .46, uDuck: { many: '1', list: new Float32Array([...this.duck, 1]) },
    };
    const rise = (mirror) => [l.rise, l.tall, l.plain, mirror];
    const boxes = (all = true) => {
      gl.bindVertexArray(this.near.vao); gl.drawElementsInstanced(gl.TRIANGLES, this.near.count, gl.UNSIGNED_SHORT, 0, this.near.n);
      if (all && l.plain > .01) { gl.bindVertexArray(this.far.vao); gl.drawElementsInstanced(gl.TRIANGLES, this.far.count, gl.UNSIGNED_SHORT, 0, this.far.n); }
    };

    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
    if (shadows > 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadeBuf); gl.viewport(0, 0, this.shadeSize, this.shadeSize); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      p.shade.use().set({ ...where, uVP: light, uRise: rise(1) }); boxes();
      if (this.things?.ready) { gl.disable(gl.CULL_FACE); this.things.shade(p.cast.use().set({ uVP: light })); gl.enable(gl.CULL_FACE); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT);

    // the sun is round wherever it stands in the frame (a wide lens would stretch it near the edge)
    const sp = this.project(sun.map((v, i) => this.eye[i] + v * 60)), disc = [sp[0] * this.ratio, H - sp[1] * this.ratio, .0470 * this.large * H / (2 * Math.tan((this.cam.fov * Math.PI) / 360)), sp[2] > 0 ? 1 : 0];
    const wet = [l.wet, l.page, 0, 0], one = [...this.ball.at, this.ball.on * this.ball.glow * .55];
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    p.sky.use().set({ uBack: this.back, uEye: this.eye, uSun: sun, uAir: air, uGold: l.gold, uWet: wet, uGround: l.ground, uDisc: disc, uDeep: this.deep });
    gl.bindVertexArray(this.quad.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);

    const paint = { ...where, uVP: this.vp, uLight: light, uPics: this.pics, uShade: this.shadeTex, uClean: this.cleanTex || this.fieldTex, uGone: this.things ? clamp(this.things.out.bottle * 9) : 0, uEye: this.eye, uFar: l.clear, uSun: sun, uBeam: [...beam, this.bright], uAir: air, uGold: l.gold, uBall: one, uLook: see };
    const cars = (mirror) => {
      if (l.cars < .01) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE);
      p.cars.use().set({ uVP: this.vp, uEye: this.eye, uCars: [l.time, mirror, l.cars * clamp(l.rise * 3 - 1.6) * (1.5 - .5 * clamp(l.dawn)), .0006 * (900 / Math.max(400, this.canvas.clientHeight))] });
      gl.bindVertexArray(this.cars.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.cars.n);
      gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND);
    };
    const wetNow = l.wet > .02 && this.cam.pitch < .75 && l.page < .5;
    if (wetNow) { // the city upside down, seen through the wet street
      gl.frontFace(gl.CW); p.block.use().set({ ...paint, uRise: rise(-1) }); boxes(); gl.frontFace(gl.CCW);
      cars(-1); this.drawBall(-1);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    p.ground.use().set({ uVP: this.vp, uLight: light, uShade: this.shadeTex, uEye: this.eye, uFar: l.clear, uSun: sun, uBeam: [...beam, this.bright], uAir: air, uGold: l.gold, uBall: one, uLook: see, uGround: l.ground, uWet: [wetNow ? l.wet : 0, l.page, 0, 0] });
    gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.quad.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);

    p.block.use().set({ ...paint, uRise: rise(1) }); boxes();

    if (l.tall > .03) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2);
      p.feet.use().set({ ...where, uVP: this.vp, uRise: rise(1), uSoft: clamp(l.tall * 6) });
      gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.feet.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.feet.n);
      gl.enable(gl.CULL_FACE); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND);
    }
    this.things?.draw();
    cars(1); this.drawBall(1);
    gl.bindVertexArray(null);
  }

  // remember where the ball has been, for its tail
  leave(dt) { this.path.unshift([...this.ball.at, dt]); if (this.path.length > 48) this.path.length = 48; }

  drawBall(mirror) {
    const { gl, p, ball: b } = this; if (b.on < .01) return;
    const at = [b.at[0], b.at[1] * mirror, b.at[2]];
    gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    if (this.path.length > 3) {
      const v = new Float32Array(48 * 2 * 4); let age = 0;
      const P = this.path, n = P.length;
      for (let i = 0; i < 48; i++) {
        const q = P[Math.min(i, n - 1)], a = P[Math.max(0, Math.min(i, n - 1) - 1)], c = P[Math.min(i + 1, n - 1)];
        age += q[3]; const fade = Math.max(0, 1 - age / .42), dir = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], e = [this.eye[0] - q[0], this.eye[1] - q[1], this.eye[2] - q[2]];
        let s = [dir[1] * e[2] - dir[2] * e[1], dir[2] * e[0] - dir[0] * e[2], dir[0] * e[1] - dir[1] * e[0]]; const L = Math.hypot(...s) || 1, w = b.r * .8 * fade;
        for (const [j, k] of [[0, 1], [1, -1]]) v.set([q[0] + (s[0] / L) * w * k, (q[1] + (s[1] / L) * w * k) * mirror, q[2] + (s[2] / L) * w * k, fade * fade], (i * 2 + j) * 4);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.tail.buffers[0]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v);
      gl.blendFunc(gl.ONE, gl.ONE); p.tail.use().set({ uVP: this.vp, uTint: [...this.tint, .5 * b.on] });
      gl.bindVertexArray(this.tail.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 96);
    }
    const all = { uVP: this.vp, uAt: [...at, b.r], uAxis: [b.way[0], b.way[1] * mirror, b.way[2], b.stretch], uRight: this.right, uUp: this.up };
    gl.bindVertexArray(this.quad.vao);
    gl.blendFunc(gl.ONE, gl.ONE); p.ball.use().set({ ...all, uSize: 5.5, uTint: [...this.tint.map((c) => c * b.glow * b.on * .8), 5.5] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); p.ball.set({ uSize: 1.12, uTint: [...this.tint, 0] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND);
  }

  // Safari keeps a canvas's memory for a while after it leaves the page, so hand it back.
  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.canvas.width = this.canvas.height = 1; }
}
