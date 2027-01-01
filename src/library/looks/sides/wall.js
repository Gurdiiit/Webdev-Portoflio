// The wall. It knows its discs, where each belongs and how it turns; the page (main.js) says
// which ones to show, where the pointer is and what was pressed. One step of the wall is 1.
import { Program, Pace, context, params, shape, texture, m4, clamp, span, smooth, dice } from '../../../v2/lib/gl.js';
import { force } from '../../../spring.js';
import { unpack } from '../paint.js';
import { DISC_VS, DISC_FS, SHEET_VS, SHEET_FS, R } from './shaders.js';
import { letGo } from '../../../let-go.js';

const PI = Math.PI, norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export class Wall {
  // discs: [{ group, square, ... }] in the order they hang. A bare one hangs between two groups.
  constructor(canvas, { discs, phone = false, ground = '#0d0e12' }) {
    const gl = context(canvas, { antialias: false }); if (!gl) throw new Error('no webgl2');
    Object.assign(this, { canvas, gl, phone, ground: [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16) / 255) });
    this.pace = new Pace(phone); this.time = 0; this.glow = 0; this.near = 0; this.news = []; this.lamp = [-.5, .66, .56]; this.lean = { x: 0, y: 0, tx: 0, ty: 0 };
    this.lens = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, g: 0, vg: 0, on: false };
    this.hang(discs); this.build();
  }

  /* where everything hangs: the discs with a picture in the middle, bare ones all round */
  hang(discs) {
    const row = []; discs.forEach((d, i) => { if (i && d.group !== discs[i - 1].group) row.push(null); row.push(d); });
    const C = this.columns = this.phone ? 6 : Math.max(6, Math.round(Math.sqrt(row.length * 1.2))), rows = this.rows = Math.ceil(row.length / C), r = dice(8);
    const pad = this.phone ? [2, 3] : [C, 5], nx = this.nx = C + pad[0] * 2, ny = this.ny = rows + pad[1] * 2;
    this.half = [C / 2, rows / 2]; this.from = [-nx / 2, -ny / 2]; this.all = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = i - pad[0], l = j - pad[1], d = c >= 0 && c < C && l >= 0 && l < rows ? row[l * C + c] || null : null;
      this.all.push({ ...(d || { square: -1 }), d, x: i - nx / 2 + .5, y: ny / 2 - j - .5, i, j: ny - 1 - j, own: r(), k: .82 + r() * .42, size: 1, base: 1, ang: PI, vel: 0, at: -1, then: null, lime: 0, here: 1, hv: 0, back: 0, pop: 0, pv: 0, out: 0, cx: 0, cy: 0, cz: 0 });
    }
    this.pictured = this.all.filter((d) => d.d);
  }
  build() {
    const { gl, all } = this; this.sheet = new Program(gl, SHEET_VS, SHEET_FS, 'sheet'); this.disc = new Program(gl, DISC_VS, DISC_FS, 'disc');
    this.data = Array.from({ length: 4 }, () => new Float32Array(all.length * 4)); this.mesh = shape(gl, this.data.map((d, i) => [i, 4, d, 1, gl.DYNAMIC_DRAW])); this.none = gl.createVertexArray(); this.state = new Uint8Array(all.length * 4);
    texture(gl, 0, gl.TEXTURE_2D, (t) => { gl.texImage2D(t, 0, gl.SRGB8_ALPHA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([34, 37, 47, 255])); params(gl, t); });
    texture(gl, 1, gl.TEXTURE_2D, (t) => { gl.texImage2D(t, 0, gl.RGBA8, this.nx, this.ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); params(gl, t, { min: gl.NEAREST, mag: gl.NEAREST }); });
  }
  get ready() { return this.sheet.ready && this.disc.ready; }
  async pictures(url, across, rows) {
    const { gl } = this, sheet = await unpack(url); if (gl.isContextLost()) return; this.grid = [across, rows];
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, sheet); sheet.close?.(); gl.generateMipmap(gl.TEXTURE_2D); params(gl, gl.TEXTURE_2D, { min: gl.LINEAR_MIPMAP_LINEAR }); this.pictures_ = true;
  }

  /* ---------- the eye ---------- */
  // `room`: where the discs with pictures have to fit, in pixels of the picture. `fade`: how far
  // from its edges the wall is whole; towards them the holes get smaller, down to nothing.
  resize(room = this.room, fade = this.fade) {
    const { canvas: c, gl } = this, r = this.pace.ratio; this.w = c.clientWidth; this.h = c.clientHeight; this.room = room; this.fade = fade;
    const w = Math.round(this.w * r), h = Math.round(this.h * r); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h);
    const { phone, half } = this, fov = this.fov = 28, turn = this.turn = phone ? [0, .05] : [.30, .045], mid = [(room[0] + room[2]) / this.w - 1, 1 - (room[1] + room[3]) / this.h], big = [(room[2] - room[0]) / this.w, (room[3] - room[1]) / this.h];
    let d = 30, box; for (let n = 0; n < 14; n++) { this.look(d, ...turn, 0, 0); box = [9, 9, -9, -9]; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const q = this.to([sx * half[0], sy * half[1], 0]); box = [Math.min(box[0], q[0]), Math.min(box[1], q[1]), Math.max(box[2], q[0]), Math.max(box[3], q[1])]; } d *= 1 + (Math.max((box[2] - box[0]) / 2 / big[0], (box[3] - box[1]) / 2 / big[1]) - 1) * .9; }
    this.rest = { d, sx: mid[0] - (box[0] + box[2]) / 2, sy: mid[1] - (box[1] + box[3]) / 2 };
    this.look(d, ...turn, this.rest.sx, this.rest.sy); const o = this.screen([0, 0, 0]), q = this.screen([1, 0, 0]), e = this.step_ = q[0] - o[0];
    for (const a of this.all) { const [x, y] = this.screen([a.x, a.y, 0]); a.size = this.room_(x, y); if (a.size < .12) a.size = 0; if (a.d) a.size = Math.max(a.size, .9); a.seen = a.size > 0 && x > -e && x < this.w + e && y > -e && y < this.h + e; }
    this.arrange();
  }
  // how large a hole may be at a place in the picture
  room_(x, y) { const { fade: f, step_: e } = this, in_ = (v, [near, over]) => (over ? smooth(span(v, near, near + over * e)) : 1); return in_(x, f.left) * in_(y, f.top) * in_(this.h - y, f.bottom); }
  look(d, yaw, pitch, sx, sy, at = [0, 0, 0]) {
    const cy = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), z = [s * cp, sp, cy * cp], x = [cy, 0, -s], y = [-s * sp, cp, -cy * sp], asp = this.w / this.h, ty = Math.tan((this.fov * PI) / 360), tx = ty * asp;
    this.eye = [0, 1, 2].map((i) => at[i] + z[i] * d); this.view = m4.mul(m4.perspective(this.fov, asp, .5, 300, sx, sy), m4.view(this.eye, x, y, z)); this.axes = { x, y, ty };
    this.F = [0, 1, 2].map((i) => -z[i] - x[i] * tx * sx - y[i] * ty * sy); this.X = x.map((v) => v * tx); this.Y = y.map((v) => v * ty);
  }
  // it starts close to a few discs and draws back until all of them are in the room
  camera() {
    const { rest: r, turn: t, lean: l, half } = this, n = 1 - this.near, e = this.phone ? .5 : 1;
    this.look(r.d * (1 - .60 * n), t[0] + .34 * n + l.x * .045 * e, t[1] + .16 * n - l.y * .03 * e, r.sx * (1 - n * .3), r.sy * (1 - n * .3), [half[0] * .30 * n, half[1] * .2 * n, 0]);
  }
  to([x, y, z]) { const m = this.view, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w]; }
  screen(p) { const q = this.to(p); return [((q[0] + 1) / 2) * this.w, ((1 - q[1]) / 2) * this.h, q[2]]; }
  under(px, py) { const u = (px / this.w) * 2 - 1, v = 1 - (py / this.h) * 2, r = [0, 1, 2].map((i) => this.F[i] + this.X[i] * u + this.Y[i] * v), t = -this.eye[2] / r[2]; return [this.eye[0] + r[0] * t, this.eye[1] + r[1] * t]; }
  // the disc at a point of the picture, as it hangs there
  hit(px, py) {
    const [x, y] = this.under(px, py); let best = null, near = .74; for (const a of this.all) { if (!a.size) continue; const d = Math.hypot(a.x - x, a.y - y); if (d < near) { near = d; best = a; } } return best;
  }
  // where a disc is in the picture now: its middle, and how large it is
  spot(a) { const p = this.screen([a.cx, a.cy, a.cz]), q = this.screen([a.cx, a.cy + R * a.big, a.cz]); return [p[0], p[1], Math.abs(p[1] - q[1])]; }

  /* ---------- what happens ---------- */
  // the morning comes up, the eye draws back, and every disc turns over as the wave gets to it.
  // `how`: 'brief' has all of it standing within half a second, 'still' at once. While the pictures
  // are not there the discs keep their bare side; show() turns them over later
  open(how = '') {
    const still = how === 'still', brief = this.brief = how === 'brief', [start, each] = brief ? [0, .012] : [.26, this.phone ? .075 : .085];
    this.opening = still ? 0 : .001; if (still) { this.near = 1; this.glow = 1; }
    for (const a of this.all) {
      if (a.d && !this.pictures_) continue;
      if (still) { a.base = a.d ? 0 : 1; a.ang = a.base * PI; } else if (!brief || a.d) a.at = this.time + start + Math.hypot(a.x - this.half[0] * .30, a.y - this.half[1] * .2) * each + a.own * (brief ? .03 : .10);
    }
  }
  // turns over the discs whose picture should or shouldn't show: a wave from x, y.
  // `want(disc)` is the square it has to show, or -1 for its bare side
  show(want, { x = this.lens.x, y = this.lens.y, speed = 26 } = {}) {
    for (const a of this.pictured) {
      const q = want(a), now = a.at >= 0 ? a.goal : a.base % 2 === 0 ? a.square : -1; if (q === now) continue;
      a.goal = q; a.at = this.time + Math.hypot(a.x - x, a.y - y) / speed + a.own * .05;
    }
  }
  // pressed: it turns to its lime side, and the ones round it feel it a moment later
  press(a) {
    a.lime = 1; a.base += a.base % 2 ? 2 : 1; a.at = -1; a.pv += 7; this.held = a;
    for (const o of this.all) { const d = Math.hypot(o.x - a.x, o.y - a.y); if (o !== a && d < 6) this.news.push([this.time + d * .034, o, (d % 2 > 1 ? -1 : 1) * 17 / (1 + d * .9)]); }
  }
  // and back to its picture, once nobody is looking
  let_go() { const a = this.held; if (!a) return; this.held = null; a.base += 1; a.fade = true; }
  // a bare one turns to lime and then leaves its hole for good; a new one grows in its place later
  limed(a) { a.lime = 1; a.base += a.base % 2 ? 2 : 1; a.at = -1; a.vel += 8; }
  gone(a) { a.here = 0; a.hv = 0; a.back = this.time + 1.5; }
  hover(a) { if (this.over === a) return; this.over = a; if (a) a.pv += 2.4; }

  step(dt) {
    this.time += dt; const T = this.time, n = Math.max(1, Math.ceil(dt * 120 - .01)), s = dt / n, { lens: l, lean: e } = this, [k, c] = force('turn'), [pk, pc] = force('pop');
    if (this.opening) {
      const t = this.opening += dt, b = this.brief; this.glow = b ? 1 : smooth(span(t, 0, .5)); this.near = b ? 1 - .14 * (1 - span(t, 0, .5)) ** 3 : 1 - (1 - span(t, .05, 1.9)) ** 3.2;
      if (t > (b ? .5 : 2)) this.opening = 0;
    }
    const soft = 1 - Math.exp(-dt / .16); e.x += (e.tx - e.x) * soft; e.y += (e.ty - e.y) * soft;
    const to = this.over ? [l.tx + (this.over.x - l.tx) * .55, l.ty + (this.over.y - l.ty) * .55] : [l.tx, l.ty];
    for (let j = 0; j < n; j++) { l.vx += ((to[0] - l.x) * 260 - l.vx * 27) * s; l.vy += ((to[1] - l.y) * 260 - l.vy * 27) * s; l.x += l.vx * s; l.y += l.vy * s; l.vg += (((l.on ? 1 : 0) - l.g) * 150 - l.vg * 17) * s; l.g += l.vg * s; }
    for (let i = this.news.length - 1; i >= 0; i--) if (T >= this.news[i][0]) { this.news[i][1].vel += this.news[i][2]; this.news.splice(i, 1); }
    for (const a of this.all) {
      if (a.at >= 0 && T >= a.at) { a.at = -1; if (a.d) { const g = a.goal ?? a.square, even = a.base % 2 === 0; if (g < 0) { if (even) a.base++; } else if (!even) { a.square = g; a.base++; } else if (g !== a.square) { a.base++; a.then = [T + .17, g]; } } else a.base++; }
      if (a.then && T >= a.then[0]) { a.square = a.then[1]; a.then = null; a.base++; }
      const goal = a.base * PI, K = k * a.k, C = c * Math.sqrt(a.k) * .86; for (let j = 0; j < n; j++) { a.vel += ((goal - a.ang) * K - a.vel * C) * s; a.ang += a.vel * s; a.pv += (((this.over === a ? .16 : 0) - a.pop) * pk - a.pv * pc) * s; a.pop += a.pv * s; }
      if (a.back && T > a.back) { a.lime = 0; for (let j = 0; j < n; j++) { a.hv += ((1 - a.here) * pk * .5 - a.hv * pc * .7) * s; a.here += a.hv * s; } if (Math.abs(1 - a.here) + Math.abs(a.hv) < .002) { a.here = 1; a.back = 0; } }
      if (a.fade && Math.abs(goal - a.ang) < .3) { a.lime = 0; a.fade = false; } if (a.base > 40) { a.base -= 40; a.ang -= 40 * PI; }
    }
    this.arrange();
  }

  // where every disc is this moment, how large, and which way it faces
  arrange() {
    const { all, lens: l, state } = this, g = clamp(l.g, 0, 1.15), T = this.time, line = this.line = []; this.camera();
    // while the eye still draws back, they keep clear of the words where they are seen now
    const clear = this.opening ? (a) => this.room_(...this.screen([a.x, a.y, 0])) : () => 1;
    for (const a of all) {
      if (!a.seen && !this.opening) { state[(a.j * this.nx + a.i) * 4] = a.size * 255; continue; } if (!a.size) { state.fill(0, (a.j * this.nx + a.i) * 4, (a.j * this.nx + a.i) * 4 + 4); continue; }
      const vx = a.x - l.x, vy = a.y - l.y, r = Math.hypot(vx, vy) || 1e-4, bell = g * Math.exp(-r * r * .85), push = g * .52 * r * Math.exp(-r * r * .24), lean = g * .56 * r * Math.exp(-r * r * .34), ux = vx / r, uy = vy / r;
      const breath = (a.own - .5) * .085 + .05 * Math.sin(a.x * .5 + a.y * .37 - T * 1.1), ang = a.ang + breath, size = a.size * clear(a), big = a.big = Math.max(0, size * a.here * (1 + .78 * bell + a.pop)), sn = Math.sin(ang), cs = Math.cos(ang);
      // turned on a level axle, then leaned away from the pointer
      const w = [-uy * lean, ux * lean, 0], tip = (v) => { const q = cross(w, v); return [v[0] + q[0], v[1] + q[1], v[2] + q[2]]; }, N = norm(tip([(a.own - .5) * .05, sn, cs])); let X = tip([1, 0, 0]); const d = X[0] * N[0] + X[1] * N[1] + X[2] * N[2]; X = norm([X[0] - d * N[0], X[1] - d * N[1], X[2] - d * N[2]]);
      a.cx = a.x + ux * push; a.cy = a.y + uy * push; a.cz = bell * .95 + a.pop * .8; const far = Math.max(0, bell + a.pop * 1.5), open = clamp(1 - Math.abs(cs) * Math.min(1, a.here) + push * 1.25 * a.size);
      const o = (a.j * this.nx + a.i) * 4; state[o] = size * 255; state[o + 1] = open * 255; state[o + 2] = (a.lit || 0) * 255; state[o + 3] = 255;
      line.push([a.cz, [a.cx, a.cy, a.cz, R * big], [...N, this.pictures_ ? a.square : -1], [...X, a.lime], [a.own, far, clamp(open * .9), 0]]);
    }
  }

  draw() {
    const { gl, data, state, canvas: c, line } = this; if (gl.isContextLost() || !line) return;
    line.sort((p, q) => p[0] - q[0]); line.forEach((v, i) => { for (let j = 0; j < 4; j++) data[j].set(v[j + 1], i * 4); });
    data.forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, this.mesh.buffers[i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, line.length * 4); });
    gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.nx, this.ny, gl.RGBA, gl.UNSIGNED_BYTE, state);
    const both = { uEye: this.eye, uGlow: this.glow, uSun: norm([.10 + this.lean.x * .25, -.10, -1]), uPx: (2 * this.axes.ty) / c.height, uHigh: this.half[1] + 1 };
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    this.sheet.use().set({ ...both, uF: this.F, uX: this.X, uY: this.Y, uGround: this.ground, uCells: [...this.from, this.nx, this.ny], uState: { unit: 1 } }); gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.disc.use().set({ ...both, uView: this.view, uRight: this.axes.x, uUp: this.axes.y, uLamp: norm([-.5 + this.lean.x * .35, .66 - this.lean.y * .2, .56]), uKey: 1, uPics: { unit: 0 }, uGrid: this.grid || [1, 1] }); gl.bindVertexArray(this.mesh.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, line.length); gl.bindVertexArray(null);
  }
  dispose() { letGo(this.gl); }
}
