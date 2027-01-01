// Three plots of land, one for each kind of work. About fifteen blocks live on each, and they
// arrange themselves into whichever of the nine solutions is asked for: the same blocks jump,
// stretch and sink, nothing is swapped for a new picture. Then the solution shows what it does.
// Uses the city's canvas, its shadow map and the shape of its blocks.
// clear: the ground is left out and only the light on it is drawn, for a canvas that lies over a page.
import { Program, shape, texture, params, m4, clamp, mix, smooth } from '../lib/gl.js';
import { Ease, Bounce } from '../lib/move.js';
import { boxShape } from './index.js';
import { sheet, FACES } from './faces.js';
import { NINE, LOT } from './nine.js';
import * as S from './plots.shaders.js';

const COUNT = 18, LAMPS = 18, WAYS = ['x', 'z', 'w', 'd', 'tall', 'foot'];
export const PITCH = 7.9; // from the middle of one plot to the next
const wave = (t, b) => { const w = (2 * Math.PI) / t; return [w * w, 2 * (1 - b) * w]; };
const KIND = { x: wave(.50, .16), z: wave(.50, .16), w: wave(.44, .14), d: wave(.44, .14), tall: wave(.46, .36), foot: wave(.52, .22) };

class Block {
  constructor(i) { this.i = i; this.on = false; this.p = {}; this.v = {}; this.to = {}; for (const k of WAYS) this.p[k] = this.v[k] = this.to[k] = 0; this.paint = [.2, .2, .3]; this.paintTo = this.paint; this.glow = this.glowTo = 0; this.r = .1; this.face = null; this.next = undefined; this.shown = 0; this.shownTo = 0; this.hot = 0; this.lean = [0, 0]; }
  step(dt) {
    for (const k of WAYS) { const [s, c] = KIND[k]; let x = this.p[k], v = this.v[k]; for (let l = dt; l > 1e-6; l -= 1 / 240) { const h = Math.min(1 / 240, l); v += ((this.to[k] - x) * s - v * c) * h; x += v * h; } this.p[k] = x; this.v[k] = v; }
    const e = 1 - Math.exp(-dt * 9), q = 1 - Math.exp(-dt * 16); this.paint = this.paint.map((c, i) => c + (this.paintTo[i] - c) * e); this.glow += (this.glowTo - this.glow) * e; this.hot *= Math.exp(-dt * 3.2);
    if (this.next !== undefined) { this.shown += (0 - this.shown) * q; if (this.shown < .04 || !this.face) { this.face = this.next; this.next = undefined; this.shown = 0; } } else this.shown += ((this.face ? this.shownTo : 0) - this.shown) * q;
    this.lean[0] += (clamp(this.v.x * -.030, -.3, .3) - this.lean[0]) * q; this.lean[1] += (clamp(this.v.z * -.030, -.3, .3) - this.lean[1]) * q;
  }
}

class Plot {
  constructor(n) { Object.assign(this, { n, id: null, clock: 0, due: [], lamps: [], blocks: Array.from({ length: COUNT }, (_, i) => new Block(i)), by: {}, sun: new Ease(.34, .9), turn: new Bounce(0, .7, .25), up: false }); }
  later(t, fn) { this.due.push([this.clock + t, fn]); }
  goals(b, s) {
    if (s.x !== undefined || s.w !== undefined) b.to.x = ((s.x ?? b.spec.x) + (s.w ?? b.spec.w) / 2 - LOT[0] / 2) / 100; if (s.y !== undefined || s.h !== undefined) b.to.z = ((s.y ?? b.spec.y) + (s.h ?? b.spec.h) / 2 - LOT[1] / 2) / 100;
    if (s.w !== undefined) b.to.w = s.w / 200; if (s.h !== undefined) b.to.d = s.h / 200; if (s.tall !== undefined) b.to.tall = s.tall; if (s.foot !== undefined) b.to.foot = s.foot;
    if (s.paint) b.paintTo = s.paint; if (s.glow !== undefined) b.glowTo = s.glow; if (s.r) b.r = s.r / 100; if (s.shown !== undefined) b.shownTo = s.shown; if (s.face !== undefined && s.face !== (b.next === undefined ? b.face : b.next)) b.next = s.face;
    b.spec = { ...b.spec, ...s };
  }
  // change something about a block, now or a little later
  set(name, s, wait = 0) { const b = this.by[name]; if (!b) return; if (wait) { this.later(wait, () => this.by[name] === b && this.set(name, s)); return; } const d = Math.hypot(((s.x ?? b.spec.x) - b.spec.x), ((s.y ?? b.spec.y) - b.spec.y)) / 100; if (d > 1.2) b.v.foot += 3.2 + d * 1.1; this.goals(b, s); }
  press(name, how = 1) { const b = this.by[name]; if (b) { b.v.tall -= 4.6 * how * Math.min(1, .35 + b.p.tall); b.hot = Math.max(b.hot, .8 * Math.min(1, how)); } }
  kick(name, how = 1) { const b = this.by[name]; if (b) { b.v.tall += 3.4 * how; b.v.foot += 1.6 * how; } }
  flash(name, paint) { const b = this.by[name]; if (!b) return; this.press(name, .8); b.hot = 1; b.paintTo = paint; this.later(1.2, () => { if (this.by[name] === b) b.paintTo = b.spec.paint; }); }
  // one block jumps from the roof of another to where it belongs
  throw(from, to, s, high = 1) { const a = this.by[from], b = this.by[to]; if (!a || !b) return; this.lamp(0, [[from], to], { on: { [to]: () => { this.set(to, s); this.kick(to, .6); } }, high, quick: 1.3 }); this.press(from, .7); }

  // Turn the plot into another solution. `at` is where the change starts from, on this plot.
  show(id, at = [0, 2.3], fast = false) {
    if (id === this.id) return; const first = !this.id, next = Object.entries(NINE[id].blocks).map(([n, q]) => [n, { ...q, ...NINE[id].start?.[n] }]), old = this.blocks.filter((b) => b.on); this.id = id; this.due = []; this.lamps.length = 0; this.clock = 0; this.odd = false;
    // the block that matters stays itself; the others go to whoever is nearest and about as large
    const free = new Set(old), pairs = new Map(), key = this.by.key; if (key) { pairs.set('key', key); free.delete(key); }
    for (const [n, s] of [...next].sort((a, b) => b[1].w * b[1].h - a[1].w * a[1].h)) { if (pairs.has(n)) continue; let best = null, far = 2.6; for (const b of free) { const d = Math.hypot((s.x + s.w / 2 - LOT[0] / 2) / 100 - b.to.x, (s.y + s.h / 2 - LOT[1] / 2) / 100 - b.to.z) + Math.abs(s.w / 200 - b.to.w) * .7 + Math.abs(s.h / 200 - b.to.d) * .7; if (d < far) { far = d; best = b; } } if (best) { pairs.set(n, best); free.delete(best); } }
    const spare = this.blocks.filter((b) => !b.on), by = {}, wait = (x, z) => (fast ? 0 : Math.min(.42, Math.hypot(x - at[0], z - at[1]) * .060));
    for (const b of free) { b.on = false; this.later(wait(b.p.x, b.p.z) * .6, () => { b.to.tall = 0; b.to.foot = -.35; b.shownTo = 0; }); }
    for (const [n, s] of next) {
      let b = pairs.get(n); const x = (s.x + s.w / 2 - LOT[0] / 2) / 100, z = (s.y + s.h / 2 - LOT[1] / 2) / 100, late = wait(x, z) + (first ? .1 : 0);
      if (!b) { b = spare.shift() || [...free].pop(); Object.assign(b.p, { x, z, w: s.w / 260, d: s.h / 260, tall: 0, foot: -.35 }); for (const k of WAYS) { b.v[k] = 0; b.to[k] = b.p[k]; } b.paint = s.paint; b.paintTo = s.paint; b.glow = b.glowTo = 0; b.face = null; b.next = undefined; b.shown = 0; }
      b.on = true; b.name = n; by[n] = b; const d = Math.hypot(x - b.to.x, z - b.to.z); b.spec = { ...s }; b.shownTo = 0;
      this.later(late, () => { if (this.by[n] !== b) return; if (d > .25) b.v.foot += Math.min(5.4, 2.4 + d * 1.3); this.goals(b, { ...s, shown: s.shown ?? 1 }); });
    }
    this.by = by; this.turn.v += (at[0] > 0 ? -1 : 1) * .5; const script = () => { NINE[id].play(this); this.later(NINE[id].again, script); }; this.later(first ? 1.25 : .85, script);
  }

  // ---- lights that come by. A way is a list: a block by name (hop onto it), ['name'] or ['street', x]
  // (start there), { run } (straight along the ground) and { fall } (off the edge and out).
  lamp(t, way, { on = {}, quick = 1, high = 1 } = {}) {
    this.later(t, () => {
      const first = way[0], name = Array.isArray(first) ? first[0] : first, start = name === 'street' ? [Array.isArray(first) ? first[1] : -1.6, .07, 4.6] : null;
      this.lamps.push({ at: start || this.roof(name), from: null, name: start ? null : name, way: way.slice(1), on, quick, high, k: 0, goal: 1, v: [0, 0, 0], street: !!start });
    });
  }
  roof(name) { const b = this.by[name]; return b ? [b.p.x, b.p.foot + Math.max(b.p.tall, 0) + .09, b.p.z] : [0, .1, 0]; }
  step(dt) {
    this.clock += dt; for (let i = 0; i < this.due.length; i++) if (this.due[i][0] <= this.clock) { const [, fn] = this.due.splice(i--, 1)[0]; fn(); }
    for (const b of this.blocks) if (b.on || b.p.tall > .002) b.step(dt); this.sun.step(dt); this.turn.step(dt);
    for (const l of this.lamps) {
      const old = [...l.at], to = l.way[0]; l.k += (l.goal - l.k) * (1 - Math.exp(-dt * 12)); l.rest = Math.max(0, (l.rest || 0) - dt);
      if (!to) { l.goal = 0; if (l.name) { const r = this.roof(l.name); l.at = r; } } else if (l.rest > 0) { if (l.name) l.at = this.roof(l.name); } else {
        if (!l.from) { l.from = [...l.at]; l.p = 0; }
        const run = to.run || to.fall, goal = to.fall ? [(to.fall[0] - LOT[0] / 2) / 100, .07, (to.fall[1] - LOT[1] / 2) / 100 + .6] : this.roof(to.run || to), d = Math.hypot(goal[0] - l.from[0], goal[2] - l.from[2]);
        const time = (to.run ? .26 + d * .055 : l.street && l.from[2] > 4 ? .62 : clamp(.34 + d * .075, .38, .74)) / l.quick; l.p = Math.min(1, l.p + dt / time); const p = l.p;
        if (to.run) l.at = [mix(l.from[0], goal[0], smooth(p)), mix(l.from[1], goal[1], p) + Math.sin(p * Math.PI) * .12, mix(l.from[2], goal[2], smooth(p))];
        else { const top = Math.max(l.from[1], goal[1]) + (.34 + d * .16) * l.high, a = Math.sqrt(top - l.from[1]), c = Math.sqrt(Math.max(.001, top - goal[1])), u = p * (a + c) - a; l.at = [mix(l.from[0], goal[0], p), top - u * u, mix(l.from[2], goal[2], p)]; }
        if (p >= 1) { const n = to.run || (to.fall ? null : to); l.way.shift(); l.from = null; l.name = n; l.rest = .16 / l.quick; if (n) { l.on[n]?.(); } else l.goal = 0; }
      }
      l.v = l.at.map((x, i) => (x - old[i]) / Math.max(dt, 1e-4));
    }
    for (let i = this.lamps.length - 1; i >= 0; i--) if (this.lamps[i].goal === 0 && this.lamps[i].k < .02) this.lamps.splice(i, 1);
  }
}

export class Plots {
  constructor(city, { phone = false, clear = false } = {}) {
    const { gl } = city; Object.assign(this, { city, gl, phone, plots: [0, 1, 2].map((i) => new Plot(i)), pan: new Ease(0, .7), lean: new Ease(0, .6), rise: 0 });
    const g = boxShape(phone ? 5 : 7, [[0, 0, 0], [0, 1, -1], [.3, 1, -.3], [1, 1, 0]]), quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]); this.n = 3 * (COUNT + 1);
    this.data = [0, 1, 2, 3, 4].map(() => new Float32Array(this.n * 4)); const own = this.data.map((d, i) => [2 + i, 4, d, 1, gl.DYNAMIC_DRAW]);
    this.boxes = shape(gl, [[0, 4, g[0]], [1, 3, g[1]], ...own], g[2]); this.feet = shape(gl, [[0, 2, quad]]);
    gl.bindVertexArray(this.feet.vao); this.boxes.buffers.slice(2, 7).forEach((b, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(2 + i, 1); }); gl.bindVertexArray(null);
    this.lampData = [new Float32Array(LAMPS * 4), new Float32Array(LAMPS * 4)]; this.lamps = shape(gl, [[0, 2, quad], [1, 4, this.lampData[0], 1, gl.DYNAMIC_DRAW], [2, 4, this.lampData[1], 1, gl.DYNAMIC_DRAW]]);
    this.p = { block: new Program(gl, S.BLOCK_VS, S.BLOCK_FS, 'plot'), shade: new Program(gl, S.SHADE_VS, S.SHADE_FS, 'plot shade'), feet: new Program(gl, S.FOOT_VS, S.FOOT_FS, 'plot feet'), ground: new Program(gl, S.GROUND_VS, clear ? S.LIGHT_FS : S.GROUND_FS, 'plot ground'), lamp: new Program(gl, S.LAMP_VS, S.LAMP_FS, 'lamp') };
  }
  get ready() { return !!this.faces && Object.values(this.p).every((p) => p.ready); }
  // the faces are painted here, from the fonts and the project pictures the page already has
  paint(pictures, k = this.phone ? 1.1 : 1.5) {
    const { gl } = this, { cv, at } = sheet(pictures, k); this.at = at;
    this.faces = texture(gl, 4, gl.TEXTURE_2D, (t) => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(t, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(t); params(gl, t, { min: gl.LINEAR_MIPMAP_LINEAR }); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(t, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); });
    gl.activeTexture(gl.TEXTURE0); cv.width = cv.height = 1;
  }

  // px: how many css px lie between the middles of two plots. tall: how the plots sit in the canvas.
  // `one` is for phones: only this plot is in view, and the camera goes along to the next.
  frame({ px, one = null, mid = .5, turns = [.26, .10, -.26], pitch = .82 }) { Object.assign(this, { px, one, mid, turns, pitch }); if (one !== null) this.pan.goal = (one - 1) * PITCH * 1.12; else this.pan.goal = 0; }
  light(i) { this.plots.forEach((p, j) => { p.sun.goal = i === null || i === j ? 1 : .40; }); }

  step(dt) {
    this.pan.step(dt); this.lean.step(dt); for (const p of this.plots) p.step(dt);
  }
  draw() {
    const { gl, p, city } = this, { canvas } = city, W = canvas.width, H = canvas.height; if (gl.isContextLost() || !this.faces) return;
    const fov = 19, cssH = canvas.clientHeight, unit = PITCH / this.px, far = (cssH * unit) / (2 * Math.tan((fov * Math.PI) / 360)), pitch = this.pitch, wide = this.one === null ? 1 : 1.12;
    const sn = Math.sin(pitch), cs = Math.cos(pitch), z = [0, sn, cs], up = [0, cs, -sn], x = [1, 0, 0], at = [this.pan.x, .45, 0], eye = at.map((v, i) => v + z[i] * far);
    const P = m4.perspective(fov, W / H, .5, 220, 0, 1 - 2 * this.mid), vp = m4.mul(P, m4.view(eye, x, up, z)); this.vp = vp; this.back = m4.invert(vp);
    const plots = this.plots.map((q, i) => [(i - 1) * PITCH * wide, 0, this.turns[i] + q.turn.x * .1 + this.lean.x * .05, q.sun.x]);

    // everything that moves, written out for the card
    const [d0, d1, d2, d3, d4] = this.data; let k = 0; const put = (a, b, c, d, e) => { d0.set(a, k); d1.set(b, k); d2.set(c, k); d3.set(d, k); d4.set(e, k); k += 4; };
    this.plots.forEach((q, i) => put([0, 0, LOT[0] / 200, LOT[1] / 200], [-.02, .14 * (q.slab ?? 0), .2, 0], [0, 0, 1, 1], [.105, .135, .195, 0], [i, 0, 0, 0]));
    this.plots.forEach((q, i) => {
      for (const b of q.blocks) { if (b.p.tall < .003) { put([0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 1, 1], [0, 0, 0, 0], [i, 0, 0, 0]); continue; } const r = b.face ? this.at[b.face] : null; put([b.p.x, b.p.z, Math.max(.02, b.p.w), Math.max(.02, b.p.d)], [b.p.foot + .004 * b.i * .1, b.p.tall, b.r, b.glow + b.hot * .5], r || [0, 0, 0, 0], [...b.paint, r ? clamp(b.shown) : 0], [i, b.lean[0], b.lean[1], b.i]); }
    });
    this.data.forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, this.boxes.buffers[2 + i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); });
    const list = []; this.plots.forEach((q, i) => { const [px, pz, t] = plots[i], c = Math.cos(t), s = Math.sin(t), spin = ([a, b, e]) => [c * a + s * e, b, c * e - s * a]; for (const l of q.lamps) { const w = spin(l.at), v = spin(l.v), sp = Math.hypot(...v), str = Math.min(2.2, sp * .15); list.push({ at: [w[0] + px, w[1], w[2] + pz], way: sp > .5 ? v.map((a) => (a / sp) * str) : [0, 0, 0], k: l.k }); } }); list.length = Math.min(list.length, LAMPS);
    list.forEach((l, i) => { this.lampData[0].set([...l.at, .060], i * 4); this.lampData[1].set([...l.way, l.k], i * 4); }); this.lampData.forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, this.lamps.buffers[1 + i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); });
    const near = [...list].sort((a, b) => b.k - a.k).slice(0, 6), glow = new Float32Array(36); near.forEach((l, i) => glow.set([...l.at, l.k], i * 4)); this.plots.forEach((q, i) => { const b = q.by.key; if (!b) return; const [px, pz, t] = plots[i], c = Math.cos(t), sn2 = Math.sin(t); glow.set([c * b.p.x + sn2 * b.p.z + px, b.p.foot + b.p.tall + .25, c * b.p.z - sn2 * b.p.x + pz, (b.glow + b.hot) * 1.5], 24 + i * 4); }); this.list = list;

    const b0 = [-.62, .56, -.55], bn = Math.hypot(...b0), beam = b0.map((v) => v / bn), lx0 = Math.hypot(beam[0], beam[2]), lx = [beam[2] / lx0, 0, -beam[0] / lx0], ly = [beam[1] * lx[2], beam[2] * lx[0] - beam[0] * lx[2], -beam[1] * lx[0]];
    const mid = this.one === null ? 0 : this.pan.x, light = m4.mul(m4.ortho(this.one === null ? 11.5 : 7, this.one === null ? 9.5 : 6.5, .1, 60), m4.view([beam[0] * 30 + mid, beam[1] * 30, beam[2] * 30], lx, ly, beam)), PL = { many: '4', list: new Float32Array(plots.flat()) }, LA = { many: '4', list: glow };
    gl.activeTexture(gl.TEXTURE0 + 4); gl.bindTexture(gl.TEXTURE_2D, this.faces.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, city.shadeTex.t); gl.activeTexture(gl.TEXTURE0);
    const from = (n) => { gl.bindVertexArray(this.boxes.vao); this.data.forEach((_, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, this.boxes.buffers[2 + i]); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 0, n * 16); }); };
    const blocks = (a = 0, n = this.n - a) => { from(a); gl.drawElementsInstanced(gl.TRIANGLES, this.boxes.count, gl.UNSIGNED_SHORT, 0, n); };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true); gl.frontFace(gl.CCW);
    gl.bindFramebuffer(gl.FRAMEBUFFER, city.shadeBuf); gl.viewport(0, 0, city.shadeSize, city.shadeSize); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); p.shade.use().set({ uVP: light, uPlot: PL }); blocks(); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H); gl.clear(gl.DEPTH_BUFFER_BIT); const shade = city.shadeTex;
    p.ground.use().set({ uVP: vp, uLight: light, uMid: mid, uShade: shade, uGround: city.look.ground, uEye: eye, uBeam: beam, uPlot: PL, uLamp: LA, uEdge: [W, H, .10, .30] });
    gl.disable(gl.CULL_FACE); gl.bindVertexArray(city.quad.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.CULL_FACE);
    p.block.use().set({ uVP: vp, uLight: light, uPlot: PL, uFace: this.faces, uShade: shade, uEye: eye, uBeam: beam, uLamp: LA, uMirror: 1 });
    gl.frontFace(gl.CW); blocks(3); gl.frontFace(gl.CCW); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); p.block.set({ uMirror: 0 }); blocks(0, 3); gl.disable(gl.BLEND); blocks(3);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2);
    p.feet.use().set({ uVP: vp, uPlot: PL }); gl.bindVertexArray(this.feet.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); gl.disable(gl.POLYGON_OFFSET_FILL);
    if (list.length) { gl.blendFunc(gl.ONE, gl.ONE); p.lamp.use().set({ uVP: vp, uRight: x, uUp: up }); gl.bindVertexArray(this.lamps.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length); }
    gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
}
export { NINE, FACES };
