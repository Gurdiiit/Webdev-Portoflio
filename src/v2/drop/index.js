// The gel: keeps the pieces, cuts the picture into squares and draws. It knows nothing about the
// page; the story moves the pieces.
import { GEL_VS, GEL_FS, DAWN_VS, DAWN_FS, MOST } from './shaders.js';
import { Program, Pace, texture, params, clamp } from '../lib/gl.js';

const TILE = 44, MANY = 16, SIZE = MANY + 8;
export class Gel {
  constructor(canvas, { phone = false } = {}) {
    const keep = new URLSearchParams(location.search).has('film');
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: keep }); if (!gl) throw new Error('no webgl2');
    Object.assign(this, { canvas, gl, phone, pieces: [], time: 0, sky: [0, 0, 1, 1], patch: [0, 0, 1, 1], key: 1, dawn: null }); this.pace = new Pace(phone); if (phone) this.pace.steps = [2, 1.5, 1.2];
    this.program = new Program(gl, GEL_VS, GEL_FS, 'gel'); this.air = new Program(gl, DAWN_VS, DAWN_FS, 'dawn');
    texture(gl, 0, gl.TEXTURE_2D, (t) => { gl.texImage2D(t, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); params(gl, t); });
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    // sixteen piece numbers and a place, 24 bytes a square
    for (const l of [0, 1, 2, 3]) { gl.enableVertexAttribArray(l); gl.vertexAttribIPointer(l, 4, gl.UNSIGNED_BYTE, SIZE, l * 4); gl.vertexAttribDivisor(l, 1); }
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 2, gl.FLOAT, false, SIZE, MANY); gl.vertexAttribDivisor(4, 1); gl.bindVertexArray(null);
    this.P = new Float32Array(MOST * 4); this.Q = new Float32Array(MOST * 4); this.C = new Float32Array(MOST * 4); this.R = new Float32Array(MOST * 4);
    this.resize();
  }
  get ready() { return this.program.ready && this.air.ready; }
  resize() {
    const { canvas: c, gl } = this, r = this.pace.ratio; this.w = c.clientWidth; this.h = c.clientHeight; const w = Math.round(this.w * r), h = Math.round(this.h * r);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h); this.ratio = r;
    this.nx = Math.ceil(this.w / TILE); this.ny = Math.ceil(this.h / TILE); const n = this.nx * this.ny; this.data = new ArrayBuffer(n * SIZE); this.u8 = new Uint8Array(this.data); this.f32 = new Float32Array(this.data); this.count = new Uint8Array(n);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, n * SIZE, gl.DYNAMIC_DRAW);
  }
  // A piece: middle x, y; half its width and height; corner r; edge `bev`; `melt` in pixels;
  // `ball`; tones dawn, light, clear, glow; turn in radians; layer; how much of it is there
  piece(o) { const p = { x: 0, y: 0, w: 0, h: 0, r: 20, bev: 12, melt: 0, ball: 0, dawn: 0, light: 0, clear: 0, glow: 0, turn: 0, layer: 1, on: 1, ...o }; this.pieces.push(p); return p; }
  drop(p) { const i = this.pieces.indexOf(p); if (i >= 0) this.pieces.splice(i, 1); }
  // what the clear ones see behind them: a canvas and where it lies on the page
  behind(source, x, y, w, h) { const { gl } = this; gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); this.patch = [x, y, w, h]; }

  draw() {
    const { gl, P, Q, C, R, nx, ny, u8, f32, count } = this, all = this.pieces.filter((p) => p.on > .004 && p.w > .4 && p.h > .4).sort((a, b) => a.layer - b.layer || a.melt - b.melt).slice(0, MOST);
    count.fill(0); const lists = this.lists ||= [], far = this.phone ? 74 : 112, reach = all.reduce((m, p) => Math.max(m, p.melt), 0); let n = 0;
    all.forEach((p, i) => {
      const o = i * 4, c = Math.cos(p.turn), s = Math.sin(p.turn); P[o] = p.x; P[o + 1] = p.y; P[o + 2] = p.w; P[o + 3] = p.h; Q[o] = p.r; Q[o + 1] = Math.max(.5, Math.min(p.bev, p.w, p.h)); Q[o + 2] = p.melt; Q[o + 3] = p.ball; C[o] = p.dawn; C[o + 1] = p.light; C[o + 2] = p.clear; C[o + 3] = p.glow; R[o] = c; R[o + 1] = s; R[o + 2] = p.layer; R[o + 3] = p.on;
      const m = 2 + Math.max(reach, p.glow > .01 ? far + 14 : 0), hx = Math.abs(c) * p.w + Math.abs(s) * p.h + m, hy = Math.abs(s) * p.w + Math.abs(c) * p.h + m;
      const x0 = clamp(Math.floor((p.x - hx) / TILE), 0, nx), x1 = clamp(Math.ceil((p.x + hx) / TILE), 0, nx), y0 = clamp(Math.floor((p.y - hy) / TILE), 0, ny), y1 = clamp(Math.ceil((p.y + hy) / TILE), 0, ny);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const t = y * nx + x; if (count[t] < MANY) (lists[t] ||= new Uint8Array(MANY))[count[t]++] = i; }
    });
    for (let t = 0; t < nx * ny; t++) if (count[t]) { const b = n * SIZE; for (let k = 0; k < MANY; k++) u8[b + k] = k < count[t] ? lists[t][k] : 255; const f = (b + MANY) / 4; f32[f] = (t % nx) * TILE; f32[f + 1] = ((t / nx) | 0) * TILE; n++; }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(this.vao);
    // the light in the air lies under all of them. dawn: x, y (the line), w, h, on
    const d = this.dawn; if (d && d.on > .004) { const high = Math.min(d.y, d.h * 1.2); this.air.use().set({ uView: [this.w, this.h], uBox: [0, d.y - high, this.w, high + d.h * .09], uAt: [d.x, d.y, d.w, d.h], uOn: d.on, uT: this.time }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    if (!n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, u8, 0, n * SIZE);
    this.program.use().set({ uView: [this.w, this.h], uTile: TILE, uPx: 1 / this.ratio, uT: this.time, uKey: this.key, uFar: far, uSky: this.sky, uPatch: this.patch, uBack: { unit: 0 }, 'uP[0]': { many: '4', list: P }, 'uQ[0]': { many: '4', list: Q }, 'uC[0]': { many: '4', list: C }, 'uR[0]': { many: '4', list: R } });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
