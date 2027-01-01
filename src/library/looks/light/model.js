// The model on the table. It knows its streets and its buildings and where the lamp hangs; the
// page (main.js) says where the pointer is and what was pressed.
import { Program, Pace, context, shape, texture, params, m4, clamp, dice } from '../../../v2/lib/gl.js';
import { force } from '../../../spring.js';
import { unpack } from '../paint.js';
import { BOX_VS, BOX_FS, GROUND_VS, GROUND_FS, DOT_VS, DOT_FS, LAMP_VS, LAMP_FS, MOST, STORES } from './shaders.js';
import { letGo } from '../../../let-go.js';

const HALF = 0.41, FLOOR = 0.105, LOW = 0.12; // half a building's side, one floor, the shop at its foot
const lin = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

export class Model {
  // streets: [{ id, name, jobs: [{ id, name, stores: [0, 2, ...], square }] }], stores: ['#faf8f3', ...]
  constructor(canvas, { streets, stores, phone = false, light = phone, ground = '#0b0d12' }) {
    const gl = context(canvas); if (!gl) throw new Error('no webgl2');
    Object.assign(this, { canvas, gl, phone, streets, stores: stores.map(lin), ground: [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16) / 255) });
    this.pace = new Pace(light); this.time = 0; this.power = 0; this.goal = 0; this.pick = [0, 0, 0, 0]; this.news = [];
    this.lamp = { x: 0, y: 0, z: 1.75, vx: 0, vy: 0, tx: 0, ty: 0 };
    this.plan(); this.build(); this.resize();
  }

  /* where everything stands: three blocks of streets with an avenue between each two. Two blocks
     where the picture is narrow, and on a phone all the streets under each other */
  plan() {
    const { phone, streets } = this, wings = this.wings = phone ? 1 : this.canvas.clientWidth < 1120 ? 2 : 3, rows = Math.ceil(streets.length / wings), most = Math.max(...streets.map((s) => s.jobs.length));
    // three blocks are as wide as the picture, which leaves height for broader roads and larger names
    const [deep, gap, letter] = phone ? [1.58, 0, 0.285] : wings === 2 ? [1.56, 1.4, 0.25] : [1.84, 1.15, 0.32], wide = most, rnd = dice(11); Object.assign(this, { deep, letter });
    this.most = most; this.houses = []; this.half = [(wings * (wide + gap) - gap) / 2, (rows * deep) / 2]; this.avenues = Array.from({ length: wings - 1 }, (_, i) => -this.half[0] + (i + 1) * (wide + gap) - gap / 2);
    streets.forEach((s, n) => {
      const wing = Math.floor(n / rows), row = n % rows, x0 = -this.half[0] + wing * (wide + gap), y = this.half[1] - row * deep - HALF - 0.04;
      Object.assign(s, { x0, x1: x0 + wide, y, road: y - HALF - letter / 2 - 0.07 });
      for (let c = 0; c < most; c++) {
        const job = s.jobs[c], x = x0 + c + 0.5;
        this.houses.push(job ? { ...job, street: s, x, y, high: LOW + FLOOR * job.stores.length, own: rnd() } : { street: s, x, y, high: 0, own: rnd(), plot: true });
      }
    });
    this.built = this.houses.filter((h) => !h.plot).slice(0, MOST);
    for (const h of this.built) Object.assign(h, { up: 0, v: 0, lift: 0, w: 0, want: 0, wait: 1e9, lit: 0, dim: 0, off: false });
    this.edge = [this.half[0] + 0.1, this.half[1] + 0.1, this.half[0] + (phone ? 0.5 : 1.5), this.half[1] + (phone ? 0.5 : 0.95)];
  }

  build() {
    const { gl, built } = this;
    this.box = new Program(gl, BOX_VS, BOX_FS, 'houses'); this.land = new Program(gl, GROUND_VS, GROUND_FS, 'ground');
    this.dots = new Program(gl, DOT_VS, DOT_FS, 'people'); this.bulb = new Program(gl, LAMP_VS, LAMP_FS, 'lamp');
    // five sides of a box
    const at = [], to = [], ix = [];
    for (const [n, a, b] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, 1]]]) {
      const k = at.length / 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const up = n[2] ? 1 : v > 0 ? 1 : 0; at.push(n[0] + a[0] * u + (n[2] ? b[0] * v : 0), n[1] + a[1] * u + (n[2] ? b[1] * v : 0), up); to.push(...n); }
      ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const N = built.length; this.now = new Float32Array(N * 4); this.where = new Float32Array(N * 4); this.boxes = new Float32Array(MOST * 4);
    const is = new Float32Array(N * 4); built.forEach((h, i) => is.set([h.square, h.stores.length, h.stores.reduce((a, s, f) => a + s * STORES ** (h.stores.length - 1 - f), 0), h.own * 40], i * 4));
    this.mesh = shape(gl, [[0, 3, new Float32Array(at)], [1, 3, new Float32Array(to)], [2, 4, this.where, 1, gl.DYNAMIC_DRAW], [3, 4, is, 1], [4, 4, this.now, 1, gl.DYNAMIC_DRAW]], new Uint16Array(ix));
    this.none = gl.createVertexArray();
    // people on the roads
    const r = dice(4), road = [], own = [];
    for (const s of this.streets) for (let i = 0; i < (this.phone ? 5 : 7); i++) { const back = r() < 0.5; road.push(...(back ? [s.x1 + 0.3, s.x0 - 0.3] : [s.x0 - 0.3, s.x1 + 0.3]), s.road - this.letter / 2 - 0.17, back ? -0.07 : 0.07); own.push(r(), 0.030 + r() * 0.035); }
    this.people = own.length / 2; this.walk = shape(gl, [[0, 4, new Float32Array(road), 1], [1, 2, new Float32Array(own), 1]]);
    texture(gl, 0, gl.TEXTURE_2D, (t) => { gl.texImage2D(t, 0, gl.SRGB8_ALPHA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([24, 28, 38, 255])); params(gl, t); });
    texture(gl, 1, gl.TEXTURE_2D, (t) => { gl.texImage2D(t, 0, gl.RG8, 1, 1, 0, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array(4)); params(gl, t); });
  }
  get ready() { return this.box.ready && this.land.ready && this.dots.ready && this.bulb.ready; }

  // the sheet with every element's picture
  async pictures(url, across, rows) {
    const { gl } = this, sheet = await unpack(url); this.grid = [across, rows];
    if (gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, sheet); sheet.close?.(); gl.generateMipmap(gl.TEXTURE_2D);
    params(gl, gl.TEXTURE_2D, { min: gl.LINEAR_MIPMAP_LINEAR }); this.sharp(); this.pictured = true;
  }
  sharp() { const { gl } = this, e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }

  // what is painted on the ground: the names of the streets, the lines on the roads, and the
  // plots where nothing has been built yet. Red is paint, green is pavement.
  paintGround(font) {
    const { gl, half, streets, phone } = this, room = [-half[0] - 0.8, -half[1] - 0.8, half[0] + 0.8, half[1] + 0.8], k = clamp(this.unit * this.pace.ratio * 1.15, 90, 220);
    const most = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), W = Math.min(most, Math.round((room[2] - room[0]) * k)), H = Math.min(most, Math.round((room[3] - room[1]) * k));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.setTransform(W / (room[2] - room[0]), 0, 0, -H / (room[3] - room[1]), (-room[0] * W) / (room[2] - room[0]), (room[3] * H) / (room[3] - room[1]));
    for (const s of streets) { g.fillStyle = '#0f0'; g.beginPath(); g.roundRect(s.x0 - 0.02, s.y - HALF - 0.07, s.x1 - s.x0 + 0.04, 2 * HALF + 0.14, 0.10); g.fill(); }
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#500000'; g.lineWidth = 0.016;
    for (const h of this.houses) if (h.plot) { g.setLineDash([0.07, 0.055]); g.beginPath(); g.roundRect(h.x - HALF + 0.03, h.y - HALF + 0.03, 2 * HALF - 0.06, 2 * HALF - 0.06, 0.05); g.stroke(); }
    g.setLineDash([0.16, 0.16]); g.strokeStyle = '#640000'; g.lineWidth = 0.03; for (const x of this.avenues) { g.beginPath(); g.moveTo(x, -half[1] - 0.6); g.lineTo(x, half[1] + 0.6); g.stroke(); }
    g.setLineDash([]); g.fillStyle = '#f00'; g.textBaseline = 'middle'; const size = this.letter;
    for (const s of streets) { g.save(); g.translate(s.x0 + 0.06, s.road); g.scale(0.01, -0.01); g.font = `${font.weight} ${size * 100}px ${font.family}`; if ('letterSpacing' in g) g.letterSpacing = `${-size * 2}px`; s.long = g.measureText(s.name).width / 100; g.fillText(s.name, 0, 0); g.restore(); }
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); params(gl, gl.TEXTURE_2D, { min: gl.LINEAR_MIPMAP_LINEAR }); this.sharp();
    this.sheet = room; this.painted = true; this.font = font;
  }

  /* ---------- the eye ---------- */
  resize() {
    const { canvas: c, gl, half, phone } = this, r = this.pace.ratio; this.w = c.clientWidth; this.h = c.clientHeight;
    const w = Math.round(this.w * r), h = Math.round(this.h * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h);
    const a = ((phone ? 60 : 56) * Math.PI) / 180, fov = phone ? 15 : 24, x = [1, 0, 0], z = [0, -Math.cos(a), Math.sin(a)], y = [0, Math.sin(a), Math.cos(a)], asp = this.w / this.h;
    const edge = (phone ? 12 : clamp(this.w * 0.032, 18, 48)) / (this.w / 2), room = [1 - edge, 0.98];
    // as near as it can be with everything still on the picture, and slid to its middle
    let d = 20, mid = 0;
    for (let i = 0; i < 12; i++) {
      const view = m4.mul(m4.perspective(fov, asp, 1, 400), m4.view(z.map((v) => v * d), x, y, z)); let wide = 0, top = -9, low = 9;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const up of [0, sy > 0 ? 0.75 : 0]) { const q = this.to(view, [sx * half[0], sy * (half[1] + 0.06), up]); wide = Math.max(wide, Math.abs(q[0])); top = Math.max(top, q[1]); low = Math.min(low, q[1]); }
      const grow = Math.max(wide / room[0], (top - low) / 2 / room[1]); d *= 1 + (grow - 1) * 0.9; mid = (top + low) / 2;
    }
    this.eye = z.map((v) => v * d); this.view = m4.mul(m4.perspective(fov, asp, 1, 400, 0, -mid), m4.view(this.eye, x, y, z)); this.back = m4.invert(this.view);
    const p = this.screen([0, 0, 0]), q = this.screen([1, 0, 0]); this.unit = q[0] - p[0];
    // the table melts into the page before the picture ends
    const low = -this.under(this.w / 2, this.h)[1], far = this.under(this.w / 2, 0)[1]; this.edge[3] = Math.max(half[1] + 0.12, Math.min(half[1] + 0.95, low - 0.01, far - 0.01)); this.edge[1] = Math.min(half[1] + 0.02, this.edge[3] - 0.35);
    if (this.painted) this.paintGround(this.font);
  }
  to(m, [x, y, z]) { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w]; }
  screen(p) { const q = this.to(this.view, p); return [((q[0] + 1) / 2) * this.w, ((1 - q[1]) / 2) * this.h, q[2]]; }
  // the place on the table under a point of the picture, at a height
  under(px, py, z = 0) {
    const q = [(px / this.w) * 2 - 1, 1 - (py / this.h) * 2], at = (d) => { const [x, y, w] = [0, 1, 3].map((r) => this.back[r] * q[0] + this.back[4 + r] * q[1] + this.back[8 + r] * d + this.back[12 + r]); const z3 = (this.back[2] * q[0] + this.back[6] * q[1] + this.back[10] * d + this.back[14]) / w; return [x / w, y / w, z3]; };
    const a = at(-1), b = at(1), t = (z - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  top(h) { return h.up * h.high + h.lift; }
  // the building under a point: its roof first, then its front
  hit(px, py) {
    let best = null;
    for (const h of this.built) {
      if (h.off) continue; const z = this.top(h), [x, y] = this.under(px, py, z);
      if (Math.abs(x - h.x) < HALF + 0.04 && Math.abs(y - h.y) < HALF + 0.05) { if (!best || h.y < best.y) best = h; continue; }
      const [fx, fy] = this.under(px, py, 0); if (Math.abs(fx - h.x) < HALF && fy < h.y - HALF && y > h.y - HALF && y < h.y + HALF + z && (!best || h.y < best.y)) best = h;
    }
    return best;
  }

  /* ---------- what happens ---------- */
  // it gets dark to light: the lamp comes on over x, y and the streets rise round it. `how`: 'brief'
  // has all of it standing within half a second, 'still' at once
  wake(x = this.phone ? 0.2 : -1.2, y = this.half[1] * 0.35, how = '') {
    const [start, each, up, power] = { still: [0, 0, 1, 1], brief: [0, 0.010, 0.55, 0.6] }[how] || [0.10, 0.052, 0, 0];
    Object.assign(this.lamp, { x, y, tx: x, ty: y }); this.goal = 1; this.power = Math.max(this.power, power);
    for (const h of this.built) { h.want = 1; h.wait = this.time + start + Math.hypot(h.x - x, h.y - y) * each; h.up = Math.max(h.up, up); }
  }
  to_(x, y) { this.lamp.tx = clamp(x, -this.half[0] - 0.3, this.half[0] + 0.3); this.lamp.ty = clamp(y, -this.half[1] - 0.5, this.half[1] + 0.5); }
  hover(h) { if (this.over === h) return; this.over = h; if (h) h.w += 1.1; }
  // pressed: it goes down, and the ones round it feel it a moment later
  press(h) { h.w -= 5.2; for (const o of this.built) { const d = Math.hypot(o.x - h.x, o.y - h.y); if (o !== h && d < 3.4) this.news.push([this.time + d * 0.045, o, (2.3 * (d < 1.8 ? -1 : 1)) / (0.6 + d)]); } }
  // only one project's buildings stay up; the rest go down to their shop floor and the lights go out
  only(store) { for (const h of this.built) { const on = store < 0 || h.stores.includes(store); h.off = !on; h.want = on ? 1 : 0.16; h.wait = this.time + Math.hypot(h.x - this.lamp.x, h.y - this.lamp.y) * 0.03; } }

  step(dt) {
    this.time += dt; const { lamp: l, time: T } = this, n = Math.max(1, Math.ceil(dt * 120)), s = dt / n, [k, c] = force('land'), [tk, tc] = force('travel'); let moving = false;
    this.power += (this.goal - this.power) * (1 - Math.exp(-dt / 0.16));
    for (let i = this.news.length - 1; i >= 0; i--) if (T >= this.news[i][0]) { this.news[i][1].w += this.news[i][2]; this.news.splice(i, 1); }
    for (let j = 0; j < n; j++) { l.vx += ((l.tx - l.x) * tk * 0.55 - l.vx * tc * 0.86) * s; l.vy += ((l.ty - l.y) * tk * 0.55 - l.vy * tc * 0.86) * s; l.x += l.vx * s; l.y += l.vy * s; }
    for (const h of this.built) {
      const up = T >= h.wait ? h.want : h.up, over = this.over === h ? 0.26 : 0;
      for (let j = 0; j < n; j++) { h.v += ((up - h.up) * k - h.v * c) * s; h.up += h.v * s; h.w += ((over - h.lift) * 300 - h.w * 15) * s; h.lift += h.w * s; }
      if (h.up < 0) { h.up = 0; h.v = 0; } const e = 1 - Math.exp(-dt / 0.09); h.lit += ((over ? 1 : 0) - h.lit) * e; h.dim += ((h.off ? 1 : 0) - h.dim) * e;
      if (Math.abs(h.v) + Math.abs(h.w) > 0.002) moving = true;
    }
    this.pick[3] += ((this.street ? 1 : 0) - this.pick[3]) * (1 - Math.exp(-dt / 0.12)); if (this.street) { this.pick[0] = this.street.x0 - 0.6; this.pick[1] = this.street.x1 + 0.6; this.pick[2] = this.street.road; }
    this.moving = moving || Math.hypot(l.vx, l.vy) > 0.01;
  }

  draw() {
    const { gl, built, lamp: l, where, now, boxes, canvas: c } = this; if (gl.isContextLost()) return;
    built.forEach((h, i) => { const z = Math.max(0.004, this.top(h)); where.set([h.x, h.y, z, HALF], i * 4); now.set([h.lit, h.dim * 0.8, HALF, 0], i * 4); boxes.set([h.x, h.y, z, HALF], i * 4); });
    gl.bindBuffer(gl.ARRAY_BUFFER, this.mesh.buffers[2]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, where); gl.bindBuffer(gl.ARRAY_BUFFER, this.mesh.buffers[4]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
    gl.clearColor(...this.ground, 1); gl.clearDepth(1); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const light = { uView: this.view, uLamp: [l.x, l.y, l.z], uPower: 4.6 * this.power, uNight: 1, uFade: this.edge, uGround: this.ground, 'uBox[0]': { many: '4', list: boxes } };
    const count = (p) => gl.uniform1i(gl.getUniformLocation(p.p, 'uCount'), built.length);
    this.land.use().set({ ...light, uRoom: [-this.edge[2], -this.edge[3], this.edge[2], this.edge[3]], uSheet: this.sheet || [-1, -1, 1, 1], uPaint: { unit: 1 }, uPick: this.pick }); count(this.land); gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.box.use().set({ ...light, uPics: { unit: 0 }, uGrid: this.pictured ? this.grid : [1, 1], 'uStore[0]': { many: '3', list: [...this.stores.flat(), ...Array(STORES * 3).fill(.1)].slice(0, STORES * 3) } }); count(this.box); gl.bindVertexArray(this.mesh.vao); gl.drawElementsInstanced(gl.TRIANGLES, this.mesh.count, gl.UNSIGNED_SHORT, 0, built.length);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    const px = (n) => [(n * 2) / this.w, (n * 2) / this.h];
    this.dots.use().set({ uView: this.view, uT: this.time, uSize: px(this.phone ? 7 : 9) }); gl.bindVertexArray(this.walk.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.people);
    gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.bulb.use().set({ uView: this.view, uAt: [l.x, l.y, l.z], uSize: px(this.phone ? 78 : 112), uOn: this.power }); gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(true); gl.bindVertexArray(null);
  }
  dispose() { letGo(this.gl); }
}
