// The little WebGL2 the three heroes share: programs, buffers, textures, matrices. There is no
// 3D library behind them: each hero draws one thing, so it only ships what it draws.

// ---------------------------------------------------------------- matrices (column by column)
export const m4 = {
  mul(a, b, o = new Float32Array(16)) {
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  },
  // `sx` and `sy` slide the picture without turning the camera, as a building photographer's
  // lens does, so upright walls stay upright. 1 is half a screen.
  perspective(fov, aspect, near, far, sx = 0, sy = 0) {
    const f = 1 / Math.tan((fov * Math.PI) / 360), o = new Float32Array(16);
    o[0] = f / aspect; o[5] = f; o[8] = -sx; o[9] = -sy;
    o[10] = (far + near) / (near - far); o[11] = -1; o[14] = (2 * far * near) / (near - far);
    return o;
  },
  ortho(w, h, near, far) {
    const o = new Float32Array(16);
    o[0] = 1 / w; o[5] = 1 / h; o[10] = -2 / (far - near); o[14] = -(far + near) / (far - near); o[15] = 1;
    return o;
  },
  // from an eye, looking along `z` backwards, with x to the right and y up
  view(eye, x, y, z) {
    const d = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]);
  },
  invert(a) {
    const o = new Float32Array(16), b = [];
    const s = (i, j, k, l) => a[i] * a[l] - a[j] * a[k];
    b[0] = s(0, 1, 4, 5); b[1] = s(0, 2, 4, 6); b[2] = s(0, 3, 4, 7); b[3] = s(1, 2, 5, 6); b[4] = s(1, 3, 5, 7); b[5] = s(2, 3, 6, 7);
    b[6] = s(8, 9, 12, 13); b[7] = s(8, 10, 12, 14); b[8] = s(8, 11, 12, 15); b[9] = s(9, 10, 13, 14); b[10] = s(9, 11, 13, 15); b[11] = s(10, 11, 14, 15);
    const d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]);
    o[0] = (a[5] * b[11] - a[6] * b[10] + a[7] * b[9]) * d; o[1] = (a[2] * b[10] - a[1] * b[11] - a[3] * b[9]) * d;
    o[2] = (a[13] * b[5] - a[14] * b[4] + a[15] * b[3]) * d; o[3] = (a[10] * b[4] - a[9] * b[5] - a[11] * b[3]) * d;
    o[4] = (a[6] * b[8] - a[4] * b[11] - a[7] * b[7]) * d; o[5] = (a[0] * b[11] - a[2] * b[8] + a[3] * b[7]) * d;
    o[6] = (a[14] * b[2] - a[12] * b[5] - a[15] * b[1]) * d; o[7] = (a[8] * b[5] - a[10] * b[2] + a[11] * b[1]) * d;
    o[8] = (a[4] * b[10] - a[5] * b[8] + a[7] * b[6]) * d; o[9] = (a[1] * b[8] - a[0] * b[10] - a[3] * b[6]) * d;
    o[10] = (a[12] * b[4] - a[13] * b[2] + a[15] * b[0]) * d; o[11] = (a[9] * b[2] - a[8] * b[4] - a[11] * b[0]) * d;
    o[12] = (a[5] * b[7] - a[4] * b[9] - a[6] * b[6]) * d; o[13] = (a[0] * b[9] - a[1] * b[7] + a[2] * b[6]) * d;
    o[14] = (a[13] * b[1] - a[12] * b[3] - a[14] * b[0]) * d; o[15] = (a[8] * b[3] - a[9] * b[1] + a[10] * b[0]) * d;
    return o;
  },
};

// ---------------------------------------------------------------- the drawing context
export function context(canvas, { alpha = false, antialias = true } = {}) {
  // `?film` keeps each frame so a test can take its picture
  const keep = new URLSearchParams(location.search).has('film');
  return canvas.getContext('webgl2', { alpha, antialias, depth: true, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: keep });
}

// A program is asked for early and only waited for when it is first drawn with, so the browser
// can prepare several at once without holding the page.
export class Program {
  constructor(gl, vs, fs, name = '') {
    this.gl = gl; this.name = name;
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, `#version 300 es\n${src}`); gl.compileShader(s); return s; };
    this.vs = make(gl.VERTEX_SHADER, vs);
    this.fs = make(gl.FRAGMENT_SHADER, `precision highp float;\nprecision highp int;\nprecision highp sampler2DArray;\nprecision highp sampler2DShadow;\n${fs}`);
    this.p = gl.createProgram();
    gl.attachShader(this.p, this.vs); gl.attachShader(this.p, this.fs);
    gl.linkProgram(this.p);
    this.soon = gl.getExtension('KHR_parallel_shader_compile');
    this.at = {};
  }
  get ready() { return this.linked || !this.soon || this.gl.getProgramParameter(this.p, this.soon.COMPLETION_STATUS_KHR); }
  use() {
    const { gl } = this;
    if (!this.linked) {
      if (!gl.getProgramParameter(this.p, gl.LINK_STATUS) && !gl.isContextLost()) {
        throw new Error(`${this.name}: ${gl.getProgramInfoLog(this.p)} ${gl.getShaderInfoLog(this.vs)} ${gl.getShaderInfoLog(this.fs)}`);
      }
      this.linked = true;
    }
    gl.useProgram(this.p);
    return this;
  }
  // set({ uName: value }): numbers, arrays of 2 to 4, matrices, and [unit] for a texture
  set(values) {
    const { gl } = this;
    for (const [name, v] of Object.entries(values)) {
      let loc = this.at[name];
      if (loc === undefined) loc = this.at[name] = gl.getUniformLocation(this.p, name);
      if (loc === null) continue;
      if (typeof v === 'number') gl.uniform1f(loc, v);
      else if (v.unit !== undefined) gl.uniform1i(loc, v.unit);
      else if (v.many) gl[`uniform${v.many}fv`](loc, v.list); // an array of numbers or of fours
      else if (v.length === 16) gl.uniformMatrix4fv(loc, false, v);
      else gl[`uniform${v.length}fv`](loc, v);
    }
    return this;
  }
}

// A vertex array from a list of [location, size, data, perInstance]
export function shape(gl, parts, index) {
  const vao = gl.createVertexArray(), buffers = [];
  gl.bindVertexArray(vao);
  for (const [loc, size, data, per = 0, use = gl.STATIC_DRAW] of parts) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, use);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    if (per) gl.vertexAttribDivisor(loc, 1);
    buffers.push(b);
  }
  if (index) { const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); buffers.push(b); }
  gl.bindVertexArray(null);
  return { vao, buffers, count: index ? index.length : 0 };
}

export function texture(gl, unit, target, setup) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(target, t);
  setup(target);
  return { t, unit, target };
}
export const params = (gl, target, { min = gl.LINEAR, mag = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE } = {}) => {
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, mag);
  gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap);
};

// ---------------------------------------------------------------- how sharp to draw
// Starts at the sharpness the screen deserves and steps down when frames keep coming late. If the
// smallest picture comes no faster, the size was not what took the time: a phone that saves its
// battery shows thirty a second, whatever it draws. Then it goes back to the sharp picture and
// stays there, so it does not swing back and forth.
export class Pace {
  constructor(phone) {
    this.steps = phone ? [1.5, 1.25, 1] : [2, 1.6, 1.3, 1];
    this.i = 0; this.late = 0; this.seen = 0; this.away = 0; this.usual = 0; this.was = 0; this.enough = 0;
    const real = window.devicePixelRatio || 1;
    while (this.i < this.steps.length - 1 && this.steps[this.i + 1] >= real) this.i++;
    this.top = this.i;
  }
  get ratio() { return Math.min(window.devicePixelRatio || 1, this.steps[this.i]); }
  /** Feed it the seconds since the last frame, before this one is drawn: a new size empties the canvas. True when the size changed. */
  frame(dt) {
    const last = this.i === this.steps.length - 1, go = (i) => { this.was ||= this.usual; this.i = i; this.late = this.seen = this.away = 0; return true; };
    if (dt > 0.25) { if (++this.away < 6) return false; } else this.away = 0; // the tab was away; six times in a row, and it is the machine
    this.usual += (dt - this.usual) * (++this.seen > 1 ? 0.06 : 1);
    if (this.away && !last) return go(this.steps.length - 1);
    if (this.seen < 20) return false;
    this.late += ((dt > 1 / 45 ? 1 : 0) - this.late) * 0.06;
    if (last) { // has it helped? Asked once, a moment after the last step
      if (!this.was || this.seen < 45) return false;
      const helped = this.late < 0.55 || this.usual < this.was * 0.85; this.enough = this.usual * 1.5; if (!helped) go(this.top); this.was = 0; return !helped;
    }
    return this.late >= 0.55 && this.usual >= this.enough && go(this.i + 1);
  }
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const span = (x, a, b) => clamp((x - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);

// The same dice every time, so the city, the wall and a film of them never change by chance.
export const dice = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
