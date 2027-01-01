// The wall: a few tens of thousands of metal discs, each on its own small spring. Every disc
// has two sides and keeps what is painted on both. Nothing here knows about the page: it turns,
// paints, presses and looks; the story decides when.
import { WALL_VS, WALL_FS } from './shaders.js';
import { Program, Pace, context, texture, params, clamp, mix, dice } from '../lib/gl.js';

const PI = Math.PI;
export class Wall {
  // nx by ny discs have a memory; beyond them the wall goes on, dark. `share`: a further wall on the
  // same canvas as an earlier one (one of them draws at a time). `faces`: its discs carry pieces of
  // sharp pictures on both sides, see face() and turn()
  constructor(canvas, { phone = false, nx = 288, ny = 184, share = null, faces = false } = {}) {
    const gl = share ? share.gl : context(canvas, { antialias: false }); if (!gl) throw new Error('no webgl2');
    const N = nx * ny; Object.assign(this, { canvas, gl, phone, nx, ny, N, faces });
    this.pace = share ? share.pace : new Pace(phone); this.time = 0;
    this.ang = new Float32Array(N); this.vel = new Float32Array(N); this.base = new Int16Array(N); this.extra = new Int8Array(N); this.hold = new Float32Array(N);
    this.at = new Float32Array(N).fill(-1); this.job = new Array(N).fill(null); this.goal = new Uint8Array(N * 4); this.far = false; this.busy = new Uint8Array(N);
    this.size = new Float32Array(N).fill(1); this.sizeV = new Float32Array(N); this.sizeAt = new Float32Array(N).fill(-1); this.sizeTo = new Float32Array(N).fill(1); this.sizing = false;
    this.lift = new Float32Array(N); this.liftV = new Float32Array(N); this.lifting = false;
    this.side = [new Uint8Array(N * 4), new Uint8Array(N * 4)]; this.dirty = [true, true];
    const r = dice(21); this.k = new Float32Array(N); for (let i = 0; i < N; i++) this.k[i] = .82 + r() * .42; this.r = new Float32Array(N); for (let i = 0; i < N; i++) this.r[i] = r();
    this.pack = new Uint8Array(N * 4);
    this.cam = { x: 0, y: 0, w: 200, yaw: 0, pitch: 0, fov: 40, sx: 0, sy: 0, z: 0 };
    this.look = { glow: 1, key: 1, ring: 1, breath: 1, plain: 0, sharp: 0, punch: 0, see: 2, ground: [0.0037, 0.0044, 0.0060], round: 1 };
    this.sun = [.10, -.10, -1]; this.free = { x: 0, y: 0, z: 0, size: 0, n: [0, 0, 1], glow: 0 }; this.drop = { x: 0, y: 0, run: 0, high: 0 };
    this.rects = Array.from({ length: 6 }, () => [1e6, 1e6, 1e6 + 1, 1e6 + 1]); this.fits = Array.from({ length: 6 }, () => [1, 1, 0, 0]);
    this.program = share && !faces ? share.program : new Program(gl, WALL_VS, WALL_FS(faces ? 3 : phone ? 12 : 16, faces), 'wall'); this.vao = share ? share.vao : gl.createVertexArray();
    this.tex = [texture(gl, 0, gl.TEXTURE_2D, (t) => { gl.texStorage2D(t, 1, gl.RGBA8, nx, ny); params(gl, t, { min: gl.NEAREST, mag: gl.NEAREST }); }),
      texture(gl, 1, gl.TEXTURE_2D_ARRAY, (t) => { gl.texStorage3D(t, 1, gl.SRGB8_ALPHA8, nx, ny, 2); params(gl, t, { min: gl.NEAREST, mag: gl.NEAREST }); }),
      texture(gl, 2, gl.TEXTURE_2D_ARRAY, (t) => { gl.texStorage3D(t, 1, gl.RGBA8, 1, 1, 6); params(gl, t); })];
    this.went = new Float32Array(N).fill(-9); this.tilt = null; // when each disc last turned, and how far it leans open
    this.bare = [31, 33, 42, 0]; for (const s of this.side) for (let i = 0; i < N * 4; i++) s[i] = this.bare[i & 3];
    this.resize();
  }
  get ready() { return this.program.ready; }
  resize() {
    const { canvas: c, gl } = this, r = this.pace.ratio, w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h); this.w = c.clientWidth; this.h = c.clientHeight;
  }
  bind() { const { gl } = this; for (const { t, unit, target } of this.tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); } }
  index(x, y) { return Math.floor(this.ny / 2 - y) * this.nx + Math.floor(x + this.nx / 2); }
  px(i) { return (i % this.nx) - this.nx / 2 + .5; }
  py(i) { return this.ny / 2 - .5 - ((i / this.nx) | 0); }

  // ---------------------------------------------------------------- what is painted
  // a clean board the size of the wall: rgb, and how much of it is enamel (0 is bare metal)
  board() { const b = new Uint8Array(this.N * 4); for (let i = 0; i < b.length; i++) b[i] = this.bare[i & 3]; return b; }
  // lays a picture on a board with its top left disc at column x, row y
  lay(board, img, x, y, w, h, { enamel = 255, flip = false, crop } = {}) {
    const c = this.sheet || (this.sheet = document.createElement('canvas')); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; const [sx, sy, sw, sh] = crop || [0, 0, img.width || img.naturalWidth, img.height || img.naturalHeight];
    // halve until it is close, so every disc gets the average of what it covers
    let src = img, a = [sx, sy, sw, sh]; while (a[2] > w * 2.2) { const t = document.createElement('canvas'); t.width = a[2] / 2; t.height = a[3] / 2; const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, ...a, 0, 0, t.width, t.height); src = t; a = [0, 0, t.width, t.height]; }
    g.drawImage(src, ...a, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= this.nx || Y >= this.ny) continue; const s = (j * w + (flip ? w - 1 - i : i)) * 4, o = (Y * this.nx + X) * 4; if (d[s + 3] < 20) continue; board[o] = d[s]; board[o + 1] = d[s + 1]; board[o + 2] = d[s + 2]; board[o + 3] = enamel * d[s + 3] / 255; }
    return board;
  }
  // which side of a disc the eye sees (`far`: from behind the wall)
  sideOf(i, far = this.far) { return ((this.base[i] & 1) ^ (far ? 1 : 0)); }
  same(a, b, i) { const o = i * 4; return Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]) + Math.abs(a[o + 3] - b[o + 3]) < 14; }
  dab(side, board, i) { const S = this.side[side], o = i * 4; S[o] = board[o]; S[o + 1] = board[o + 1]; S[o + 2] = board[o + 2]; S[o + 3] = board[o + 3]; this.dirty[side] = true; }
  // the whole wall at once, on the side the eye sees or on the one it does not
  show(board) { for (let i = 0; i < this.N; i++) this.dab(this.sideOf(i), board, i); this.goal.set(board); }
  hide(board) { for (let i = 0; i < this.N; i++) this.dab(this.sideOf(i) ^ 1, board, i); }

  // ---------------------------------------------------------------- turning
  // Makes the wall show `board`: every disc that has to look different turns over once, as a
  // wave from x, y. Its new colour goes on the side nobody sees, the moment before it turns.
  into(board, { x = 0, y = 0, speed = 160, jitter = .10, wait = 0, dir = [1, 1], pick } = {}) {
    const { goal, at, job } = this;
    for (let i = 0; i < this.N; i++) {
      if (this.same(board, goal, i)) continue; const X = this.px(i), Y = this.py(i); if (pick && !pick(i, X, Y)) continue;
      const o = i * 4; goal[o] = board[o]; goal[o + 1] = board[o + 1]; goal[o + 2] = board[o + 2]; goal[o + 3] = board[o + 3];
      if (at[i] >= 0 && this.same(board, this.side[this.sideOf(i)], i)) { at[i] = -1; job[i] = null; continue; } // it had not left yet
      job[i] = board; at[i] = this.time + wait + Math.hypot((X - x) * dir[0], (Y - y) * dir[1]) / speed + this.r[i] * jitter; this.busy[i] = 1;
    }
  }
  // the pointer turns the discs it passes; they come back by themselves
  touch(x, y, r, stay = .5) {
    const i0 = Math.max(0, Math.floor(x + this.nx / 2 - r)), i1 = Math.min(this.nx - 1, Math.ceil(x + this.nx / 2 + r)), j0 = Math.max(0, Math.floor(this.ny / 2 - y - r)), j1 = Math.min(this.ny - 1, Math.ceil(this.ny / 2 - y + r));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const n = j * this.nx + i, d = Math.hypot(i + .5 - this.nx / 2 - x, this.ny / 2 - j - .5 - y) / r; if (d > .72 + .28 * this.r[n]) continue; if (!this.extra[n] && !this.busy[n] && this.reveal) this.dab(this.sideOf(n) ^ 1, this.reveal(n), n); this.extra[n] = 1; this.hold[n] = stay * (1.25 - d * .5) + this.r[n] * .35; this.busy[n] = 1; }
  }
  // a press: a ring of discs turns over and back again, running out from it and thinning on its way
  ring(x, y, { reach = 74, speed = 120, stay = .13, wide = 1.35 } = {}) { (this.rings ||= []).push({ x, y, reach, speed, stay, wide, r: 0 }); }
  spread(dt) {
    const { nx, ny, extra, hold, busy, r, at } = this;
    this.rings = this.rings.filter((q) => {
      const a = q.r, k = a / q.reach, b = q.r += q.speed * (1.15 - .75 * k) * dt, thin = q.wide * (1 - k), cx = q.x + nx / 2 - .5, cy = ny / 2 - q.y - .5;
      for (let j = Math.max(0, Math.ceil(cy - b)); j <= Math.min(ny - 1, Math.floor(cy + b)); j++) {
        const dy = (j - cy) ** 2, out = Math.sqrt(b * b - dy), into = a * a > dy ? Math.sqrt(a * a - dy) : 0;
        for (const [i0, i1] of into ? [[cx - out, cx - into], [cx + into, cx + out]] : [[cx - out, cx + out]]) for (let i = Math.max(0, Math.ceil(i0)); i <= Math.min(nx - 1, Math.floor(i1)); i++) { const n = j * nx + i; if (r[n] > thin || at[n] >= 0) continue; if (!extra[n] && !busy[n] && this.reveal) this.dab(this.sideOf(n) ^ 1, this.reveal(n), n); extra[n] = 1; hold[n] = Math.max(hold[n], q.stay + r[n] * .1); busy[n] = 1; }
      }
      return q.r < q.reach;
    });
  }
  grow(to, { x = 0, y = 0, speed = 90, wait = 0, pick, jitter = .06 } = {}) { this.sizing = true; for (let i = 0; i < this.N; i++) { const X = this.px(i), Y = this.py(i); if (pick && !pick(i, X, Y)) continue; this.sizeAt[i] = this.time + wait + Math.hypot(X - x, Y - y) / speed + this.r[i] * jitter; this.sizeTo[i] = to; } }

  step(dt) {
    const { N, ang, vel, base, extra, hold, at, busy, job, k, pack } = this; this.far = !!this.eye && this.eye[2] < 0; this.time += dt; const T = this.time, n = Math.max(1, Math.ceil(dt * 120 - .01)), h = dt / n; let moved = false;
    if (this.rings?.length) this.spread(dt);
    for (let i = 0; i < N; i++) {
      if (!busy[i]) continue;
      if (at[i] >= 0 && T >= at[i]) {
        if (extra[i]) { extra[i] = 0; at[i] = T + .10; } else if (Math.abs(base[i] * PI - ang[i]) > .7 && this.size[i] > .5) at[i] = T + .03; // still on its way from the last time
        else { if (job[i]) { this.dab(this.sideOf(i) ^ 1, job[i], i); job[i] = null; } base[i]++; at[i] = -1; vel[i] += 2.2; this.went[i] = T; }
      } else if (at[i] >= 0 && this.size[i] < .01) continue; // not there yet
      moved = true;
      if (extra[i] && (hold[i] -= dt) <= 0) extra[i] = 0;
      const goal = (base[i] + extra[i]) * PI + (this.tilt ? this.tilt[i] : 0), K = 232 * k[i], C = 2 * .60 * Math.sqrt(K); let a = ang[i], v = vel[i];
      for (let s = 0; s < n; s++) { v += ((goal - a) * K - v * C) * h; a += v * h; }
      if (at[i] < 0 && !extra[i] && Math.abs(v) < .02 && Math.abs(goal - a) < .002) { a = goal; v = 0; busy[i] = 0; if (base[i] > 60) { base[i] -= 60; a -= 60 * PI; } }
      ang[i] = a; vel[i] = v;
    }
    if (this.sizing) { let any = false; for (let i = 0; i < N; i++) { const t = this.sizeAt[i]; if (t < 0) continue; any = true; if (T < t) continue; const g = this.sizeTo[i]; for (let s = 0; s < n; s++) { this.sizeV[i] += ((g - this.size[i]) * 210 * k[i] - this.sizeV[i] * 19) * h; this.size[i] += this.sizeV[i] * h; } if (Math.abs(this.sizeV[i]) < .01 && Math.abs(g - this.size[i]) < .003) { this.size[i] = g; this.sizeAt[i] = -1; } } this.sizing = any; moved = true; }
    if (this.lifting) { let any = 0; for (let i = 0; i < N; i++) { const l = this.lift[i], v = this.liftV[i]; if (!l && !v) continue; any++; let L = l, V = v; for (let s = 0; s < n; s++) { V += (-L * 260 - V * 13) * h; L += V * h; } if (Math.abs(L) < .002 && Math.abs(V) < .02) L = V = 0; this.lift[i] = L; this.liftV[i] = V; } this.lifting = any > 0; moved = true; }
    if (moved || !this.packed) { this.packed = true; this.fresh = true; for (let i = 0, o = 0; i < N; i++, o += 4) { let t = ang[i] / (2 * PI); t = ((t - Math.floor(t)) * 65536) & 65535; pack[o] = t >> 8; pack[o + 1] = t & 255; pack[o + 2] = clamp(this.lift[i] * .5 + .50196) * 255; pack[o + 3] = clamp(this.size[i] / 4) * 255 + .5; } }
  }

  // ---------------------------------------------------------------- the eye
  // cam: looks at x, y on the wall so that `w` discs fill the width, from an angle; z slides it along its own line
  setCamera() {
    const { cam: c, look: l } = this, asp = this.w / this.h, ty = Math.tan(c.fov * PI / 360), tx = ty * asp, d = c.d !== undefined && c.d !== null ? c.d : c.w / 2 / tx;
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), z = [sy * cp, sp, cy * cp], x = [cy, 0, -sy], y = [-sy * sp, cp, -cy * sp];
    this.eye = [c.x + z[0] * d, c.y + z[1] * d, (c.zAt || 0) + z[2] * d]; const f = [-z[0], -z[1], -z[2]]; this.axes = { x, y, z, tx, ty };
    // sliding the picture without turning: where the middle of the screen looks
    this.F = [0, 1, 2].map((i) => f[i] - x[i] * tx * c.sx - y[i] * ty * c.sy); this.X = x.map((v) => v * tx); this.Y = y.map((v) => v * ty); this.d = d;
  }
  ray(px, py) { const u = (px / this.w) * 2 - 1, v = 1 - (py / this.h) * 2; return [0, 1, 2].map((i) => this.F[i] + this.X[i] * u + this.Y[i] * v); }
  hit(px, py) { const r = this.ray(px, py), t = -this.eye[2] / r[2]; return t > 0 && t < 1e4 ? [this.eye[0] + r[0] * t, this.eye[1] + r[1] * t] : null; }
  project(x, y, z = 0) { const { axes: a, cam: c } = this, d = [x - this.eye[0], y - this.eye[1], z - this.eye[2]], dot = (p) => d[0] * p[0] + d[1] * p[1] + d[2] * p[2], w = -dot(a.z); return [(dot(a.x) / (w * a.tx) + c.sx + 1) / 2 * this.w, (1 - (dot(a.y) / (w * a.ty) + c.sy)) / 2 * this.h, w]; }

  draw() {
    const { gl, look: l, free: f, drop: q } = this; this.setCamera(); this.bind();
    if (this.fresh) { this.fresh = false; gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.nx, this.ny, gl.RGBA, gl.UNSIGNED_BYTE, this.pack); }
    for (const s of [0, 1]) if (this.dirty[s]) { this.dirty[s] = false; gl.activeTexture(gl.TEXTURE1); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, s, this.nx, this.ny, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.side[s]); }
    const sl = Math.hypot(...this.sun), un = [f.n[0], f.n[1], f.n[2]];
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    this.program.use().set({
      uEye: this.eye, uF: this.F, uX: this.X, uY: this.Y, uSun: this.sun.map((v) => v / sl), uGround: l.ground, uGrid: [this.nx, this.ny], uGone: this.gone || [1e6, 1e6], uOne: this.one || [0, 0, 0, 1e6], uPx: 2 * this.axes.ty / this.canvas.height, uDot: this.canvas.height / this.h, uT: this.time, uBox: this.box || [-this.nx / 2, -this.ny / 2, this.nx / 2, this.ny / 2],
      uGlow: l.glow, uKey: l.key, uRing: l.ring, uBreath: l.breath, uSlab: this.lifting ? .97 : .47, uPlain: l.plain, uSharp: l.sharp, uSee: l.see, uSoft: 1.15, uPunch: l.punch * (1 - l.plain), uRound: l.round,
      uState: { unit: 0 }, uBoard: { unit: 1 }, uPics: { unit: 2 }, 'uRect[0]': { many: '4', list: this.rects.flat() }, 'uFit[0]': { many: '4', list: this.fits.flat() },
      uFree: [f.x, f.y, f.z, f.size], uFreeN: [...un, f.glow], uDrop: [q.x, q.y, q.run, q.high],
    });
    gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // the pages, sharp, for the moment the discs close up into them
  async load(pics, size) {
    const { gl } = this, [W, H] = size; const imgs = await Promise.all(pics.map(async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; }));
    gl.deleteTexture(this.tex[2].t); this.tex[2] = texture(gl, 2, gl.TEXTURE_2D_ARRAY, (t) => { gl.texStorage3D(t, Math.floor(Math.log2(W)) + 1, gl.RGBA8, W, H, imgs.length); params(gl, t, { min: gl.LINEAR_MIPMAP_LINEAR }); });
    for (let i = 0; i < imgs.length; i++) { this.bind(); gl.activeTexture(gl.TEXTURE2); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, imgs[i]); await new Promise((r) => setTimeout(r)); }
    this.bind(); gl.activeTexture(gl.TEXTURE2); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); this.pics = imgs;
    // the same pictures small, for the discs: made now, so that the landing finds them ready
    this.less = imgs.map((i) => { let src = i, w = W; while (w > 440) { const c = Object.assign(document.createElement('canvas'), { width: w / 2, height: w / 2 * H / W }), q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, c.width, c.height); src = c; w /= 2; } return src; }); return imgs;
  }

  // ---------------------------------------------------------------- walls whose discs carry sharp pictures
  // Closed up, the discs are larger than their holes and the picture is whole and exact. To change it
  // they draw in just ahead of a wave, turn over with the next picture on their backs, and close again.
  // Each of `slots` places holds one picture, drawn at the very size it is seen at.
  pictures(slots, W, H) { const { gl } = this; if (this.sheetOf && this.sheetOf[0] === W && this.sheetOf[1] === H) return false; this.sheetOf = [W, H]; gl.deleteTexture(this.tex[2].t); this.tex[2] = texture(gl, 2, gl.TEXTURE_2D_ARRAY, (t) => { gl.texStorage3D(t, 1, gl.RGBA8, W, H, slots); params(gl, t); }); return true; }
  picture(slot, img) {
    const { gl } = this, [W, H] = this.sheetOf, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H);
    this.bind(); gl.activeTexture(gl.TEXTURE2); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, slot, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }
  // the board that shows the picture in a slot on every disc
  face(slot) { const b = this.boards ||= []; if (!b[slot]) { b[slot] = new Uint8Array(this.N * 4); for (let i = 3; i < this.N * 4; i += 4) b[slot][i] = 20 * (slot + 1); } return b[slot]; }
  get closed() { return 1.72; }
  // which discs are drawn in, which close up again; call it after step()
  close() {
    const { N, at, went, busy, extra, size, sizeTo, time: T } = this; let open = 0;
    for (let i = 0; i < N; i++) { const to = (at[i] >= 0 && T > at[i] - .17) || T - went[i] < .36 || extra[i] ? 1 : 1.72; if (sizeTo[i] !== to) { sizeTo[i] = to; this.sizeAt[i] = T; this.sizing = true; } if (to === 1 || at[i] >= 0 || busy[i] || size[i] < 1.7) open++; }
    return open === 0;
  }
  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
export { clamp, mix };
