// A wall of small metal discs, each with two faces, and daylight behind it. A picture is painted
// on whichever face is hidden and shows when the disc turns over, so every change on the wall is
// thousands of small turns: the wall has no other way to change.
//
// Each disc is a weight on a spring (it overshoots and rattles to rest). The script moves them;
// the graphics card only draws them, in one pass.
import { context, Program } from '../v2/lib/gl.js';
import { Pen } from './pen.js';

const TURN = (2 * Math.PI) / 0.42, RATTLE = 0.5; // one turn in 0.42 s, with a flutter at the end
const EDGE = Math.PI / 2;

const VERTEX = 'void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }';
const FRAGMENT = `
uniform vec2 uSize, uGrid, uSun, uWind;
uniform vec3 uFade;
uniform float uPitch, uDawn;
uniform sampler2D uTurn, uA, uB;
out vec4 o;
const vec3 GROUND = vec3(0.051, 0.055, 0.071);
float dice(ivec2 c) { uint h = uint(c.x) * 374761393u + uint(c.y) * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return float((h ^ (h >> 16)) & 1023u) / 1023.0; }
// the light behind: peach where the sun is, then rose, violet and blue
vec3 sky(vec2 at) {
  float w = uSize.x / uSize.y, d = distance(at * vec2(w, 1.0), uSun * vec2(w, 1.0));
  vec3 c = mix(vec3(1.0, 0.82, 0.6), vec3(1.0, 0.5, 0.43), smoothstep(0.05, 0.45, d));
  c = mix(c, vec3(0.62, 0.42, 0.93), smoothstep(0.34, 0.92, d));
  c = mix(c, vec3(0.23, 0.31, 0.72), smoothstep(0.78, 1.5, d));
  return c * mix(0.6, 1.12, uDawn) * mix(1.0, 0.45, smoothstep(0.2, 1.5, d) * (1.0 - 0.6 * uDawn));
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y), g = px / uPitch;
  ivec2 c = ivec2(g);
  if (float(c.x) >= uGrid.x || float(c.y) >= uGrid.y) { o = vec4(0.0); return; }
  vec2 q = fract(g) * 2.0 - 1.0, at = vec2(c) + 0.5;
  // towards the words the discs get smaller until there are none
  float beside = smoothstep(0.0, max(uFade.x, 0.01), at.x), keep = beside * smoothstep(0.0, max(uFade.y, 0.01), at.y) * smoothstep(0.0, max(uFade.z, 0.01), uGrid.y - at.y);
  float luck = dice(c);
  // a light wind keeps them alive
  float wind = sin(at.x * 0.13 + at.y * 0.06 - uWind.x * 1.9 + 1.5 * sin(at.y * 0.05 + uWind.x * 0.5)) * (0.55 + 0.45 * luck);
  float t = texelFetch(uTurn, c, 0).r, edge = abs(sin(t));
  t += wind * uWind.y * (0.045 + 0.2 * edge);
  float cs = cos(t), sn = sin(t), side = cs >= 0.0 ? 1.0 : -1.0;
  // seen edge on, a disc is as thick as its rim
  float thin = max(abs(cs), 0.075), open = 1.0 - abs(cs);
  vec4 paint = side > 0.0 ? texelFetch(uA, c, 0) : texelFetch(uB, c, 0);
  // the lime one, the customer, has a light of its own
  float own = step(0.6, paint.r) * smoothstep(0.08, 0.16, paint.g - max(paint.r, paint.b)) * step(0.5, paint.a);
  float r = mix(0.91, 1.03, own) * sqrt(keep);
  vec2 d = vec2(q.x, q.y / thin);
  float far = length(d), soft = length(vec2(d.x, d.y / thin)) / max(far, 0.001) * 2.0 / uPitch;
  float disc = keep < 0.03 ? 0.0 : 1.0 - smoothstep(r - soft * 0.8, r + soft * 0.3, far);
  vec3 light = sky(g / uGrid);
  vec3 back = GROUND + light * keep * (0.15 + 0.92 * open);
  vec3 metal = mix(vec3(0.163, 0.175, 0.216), vec3(0.086, 0.095, 0.128), step(0.1, paint.a)) * (0.86 + 0.3 * luck);
  vec3 col = paint.a > 0.5 ? paint.rgb * (0.96 + 0.08 * luck) : metal;
  // it leans a little, its face is slightly domed, and the light comes from above left
  vec2 e = d / max(r, 0.05);
  vec3 n = normalize(vec3(e.x * 0.2 + (luck - 0.5) * 0.1, sn * side - e.y * 0.22, max(abs(cs), 0.08)));
  vec3 L = vec3(-0.25, 0.615, 0.748), H = vec3(-0.134, 0.329, 0.935);
  float lit = 0.36 + 0.86 * max(dot(n, L), 0.0), glint = pow(max(dot(n, H), 0.0), 40.0);
  col = col * mix(lit, max(lit, 1.12), own) + vec3(1.0, 0.93, 0.84) * glint * (0.045 + 0.55 * smoothstep(0.02, 0.5, open));
  // the rim catches the light once a disc is large enough to have one
  col += vec3(1.0, 0.94, 0.88) * 0.1 * smoothstep(7.0, 12.0, uPitch) * smoothstep(0.7, 1.0, far / max(r, 0.05)) * max(dot(normalize(vec2(-0.4, -0.9)), e), 0.0);
  // beside the words the wall lets the page through, so it has no edge there
  float solid = max(smoothstep(0.0, 0.7, beside), disc);
  o = vec4(mix(back, col, disc) * solid, solid);
}`;

export class Wall {
  /** pitch: how far apart the discs are, in CSS pixels. fade: discs left out towards the words
      [left, top, bottom]. room: discs a picture leaves free [left, top, right, bottom]. */
  constructor(canvas, { pitch = 6, fade = [0, 0, 0], room = [3, 3, 3, 3] } = {}) {
    this.canvas = canvas; this.pitch = pitch; this.fade = fade; this.room = room;
    this.now = 0; this.last = 0; this.dawn = 0; this.toDawn = 0; this.sun = [0.5, 1.1]; this.toSun = [0.5, 1.1];
    this.wind = 1; this.face = null; this.other = null; this.sharp = 2; this.slow = 0;
    const brush = () => document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    this.brush = brush(); this.brush2 = brush(); this.pen = new Pen();
    this.gl = context(canvas, { alpha: true, antialias: false });
    if (this.gl) this.setup();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.setup(); this.resize(true); });
  }
  setup() {
    const { gl } = this;
    this.program = new Program(gl, VERTEX, FRAGMENT, 'wall');
    this.tex = [0, 1, 2].map((unit) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    });
    this.sized = false;
  }
  resize(force) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    const cols = Math.max(8, Math.round(w / this.pitch)), step = w / cols, rows = Math.max(8, Math.ceil(h / step)), n = cols * rows;
    const ratio = Math.min(window.devicePixelRatio || 1, this.sharp), W = Math.round(w * ratio), H = Math.round(h * ratio);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    this.step = step;
    if (cols === this.cols && rows === this.rows && !force) { this.wake(); return; }
    for (const b of [this.brush, this.brush2]) { b.canvas.width = cols; b.canvas.height = rows; }
    this.cols = cols; this.rows = rows; this.n = n;
    const F = () => new Float32Array(n);
    this.turn = F(); this.speed = F(); this.base = F(); this.tilt = F(); this.due = F(); this.hold = F().fill(-1);
    this.faces = [new Uint8Array(n * 4), new Uint8Array(n * 4)]; this.up = new Uint8Array(n); this.moving = new Uint8Array(n);
    this.sized = false; this.fresh = true; this.data = this.behind = null; this.film = true;
    this.wake();
  }

  /** Turn to another picture: { draw(pen, seconds), back, sky }. The turn spreads from a point
      (0 to 1 across and down). `other` is what the discs show when somebody brushes past. */
  show(face, { x = 0.5, y = 1, seconds = 0.75, way = 1, other = null } = {}) {
    if (!this.cols) this.resize();
    Object.assign(this, { face, other, way, began: this.now, film: true, data: null, behind: null });
    if (!this.cols) return;
    const { cols, rows, due, now } = this, ox = x * cols, oy = y * rows;
    const far = Math.max(Math.hypot(ox, oy), Math.hypot(cols - ox, oy), Math.hypot(ox, rows - oy), Math.hypot(cols - ox, rows - oy));
    for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) due[i] = now + (Math.hypot(c - ox, r - oy) / far) * seconds + Math.random() * 0.07 + 0.001;
    this.until = now + seconds + 0.1;
    this.hold.fill(-1);
    this.wake();
  }
  /** Repaint the picture that is up, when what it says has changed. */
  again() { this.film = true; this.behind = null; this.wake(); }
  /** The other side shows for a moment around a point (CSS pixels), as if brushed by a hand. */
  brushAt(px, py, vx = 0, vy = 0, radius = 46) {
    if (!this.cols || !this.other || this.now < this.until) return;
    const { cols, rows, step, hold, now } = this, cx = px / step, cy = py / step, r = radius / step;
    const push = Math.max(-14, Math.min(14, vy * 0.02 + vx * 0.008));
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(rows - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(cols - 1, cx + r); x++) {
      const d = Math.hypot(x - cx, y - cy); if (d > r) continue;
      const i = y * cols + x;
      hold[i] = Math.max(hold[i], now + 0.3 + (1 - d / r) * 0.5);
      if (push) { this.speed[i] += push * (1 - d / r) * 0.35; this.moving[i] = 1; }
    }
    this.brushed = now + 1.1; this.owed = true;
    this.wake();
  }
  light(dawn, sun = this.toSun) { this.toDawn = dawn; this.toSun = sun; this.wake(); }

  wake() { if (!this.running && !this.asleep && this.cols) { this.running = true; this.last = performance.now(); requestAnimationFrame((t) => this.frame(t)); } }
  /** Stop altogether while the wall is off the screen. */
  rest(on) { this.asleep = on; if (!on) this.wake(); }

  frame(t) {
    if (this.asleep || !this.cols) { this.running = false; return; }
    const real = Math.max(0, (t - this.last) / 1000), dt = Math.min(0.05, real);
    this.last = t; this.now += dt;
    // too slow for this screen: draw it less sharp
    if (real < 0.25) { this.slow = this.slow * 0.95 + (real > 1 / 40 ? 0.05 : 0); if (this.slow > 0.7 && this.sharp > 1) { this.sharp = this.sharp > 1.5 ? 1.5 : 1; this.slow = 0; this.resize(); } }
    const busy = this.move(dt);
    // when nothing turns there is only the wind, and every second frame is plenty for that
    this.odd = !this.odd;
    if (busy || this.odd) this.draw();
    requestAnimationFrame((u) => this.frame(u));
  }

  paint(brush, face, t) {
    const { cols, rows } = this;
    brush.clearRect(0, 0, cols, rows);
    const more = face.draw(this.pen.use(brush, cols, rows, this.room), t);
    return [brush.getImageData(0, 0, cols, rows).data, more === true];
  }
  // Paint, compare and turn. Returns whether anything is still going on.
  move(dt) {
    const { n, now, face, due, hold, turn, speed, base, tilt, up, moving, faces } = this;
    const brushing = this.other && this.brushed > now, turning = now < this.until;
    let busy = this.film || brushing || turning || this.owed;
    if (face && busy) {
      this.owed = false;
      if (this.film || !this.data) { const [data, more] = this.paint(this.brush, face, now - this.began); this.data = data; this.film = more; }
      if (brushing && !this.behind) [this.behind] = this.paint(this.brush2, this.other, 60);
      const main = this.data, alt = brushing ? this.behind : null;
      for (let i = 0, j = 0; i < n; i++, j += 4) {
        const late = due[i];
        if (late > now) continue;
        const held = alt && hold[i] > now, from = held ? alt : main, look = held ? this.other : face, a0 = from[j + 3];
        let r = 0, g = 0, b = 0, a = look.back ? 64 : 0, o = 0;
        if (a0 >= 40) { if (look.sky && a0 < 215) o = Math.min(1, (215 - a0) / 115); else { r = from[j]; g = from[j + 1]; b = from[j + 2]; a = 255; } }
        const f = faces[up[i]], apart = Math.abs(f[j] - r) + Math.abs(f[j + 1] - g) + Math.abs(f[j + 2] - b) + (f[j + 3] !== a ? 90 : 0);
        if (!late) {
          if (o !== tilt[i]) { tilt[i] = o; moving[i] = 1; }
          if (!apart) continue;
          // small changes of shade are painted over; anything else has to turn
          if (apart < 46) { f[j] = r; f[j + 1] = g; f[j + 2] = b; f[j + 3] = a; this.painted = true; continue; }
        } else if (this.fresh) { f[j] = r; f[j + 1] = g; f[j + 2] = b; f[j + 3] = a; tilt[i] = o; turn[i] = base[i] + o * EDGE; due[i] = 0; continue; }
        // the face it is leaving must be out of sight before it can be painted
        if (Math.abs(turn[i] - base[i] - tilt[i] * EDGE) > 1.2) { this.owed = true; continue; }
        due[i] = 0; up[i] ^= 1; tilt[i] = o;
        const h = faces[up[i]]; h[j] = r; h[j + 1] = g; h[j + 2] = b; h[j + 3] = a;
        base[i] += Math.PI * this.way; moving[i] = 1; this.painted = true;
      }
      if (this.fresh) { this.fresh = false; this.painted = true; }
    }
    const h = dt / 2, k = TURN * TURN, c = 2 * RATTLE * TURN;
    for (let i = 0; i < n; i++) {
      if (!moving[i]) continue;
      const goal = base[i] + tilt[i] * EDGE; let x = turn[i] - goal, v = speed[i];
      for (let s = 0; s < 2; s++) { v += (-k * x - c * v) * h; x += v * h; }
      if (Math.abs(x) < 0.004 && Math.abs(v) < 0.06) {
        x = v = 0; moving[i] = 0;
        // standing on edge both faces can be seen, so both are bare
        if (tilt[i] > 0.4) { const f = faces[up[i]], g = faces[up[i] ^ 1], j = i * 4; g[j] = f[j]; g[j + 1] = f[j + 1]; g[j + 2] = f[j + 2]; g[j + 3] = f[j + 3]; this.painted = true; }
      } else busy = true;
      turn[i] = goal + x; speed[i] = v;
    }
    // the light follows slowly
    const e = 1 - Math.exp(-dt * 2.4);
    this.dawn += (this.toDawn - this.dawn) * e;
    this.sun = this.sun.map((s, i) => s + (this.toSun[i] - s) * e);
    return busy;
  }
  draw() {
    const { gl, cols, rows } = this;
    if (!gl) { this.plain(); return; }
    if (this.lost) return;
    const F = [gl.R32F, gl.RED, gl.FLOAT], P = [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
    [[F, this.turn], [P, this.faces[0]], [P, this.faces[1]]].forEach(([[inside, format, type], data], unit) => {
      if (unit && !this.painted && this.sized) return;
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, this.tex[unit]);
      if (this.sized) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, format, type, data);
      else gl.texImage2D(gl.TEXTURE_2D, 0, inside, cols, rows, 0, format, type, data);
    });
    this.sized = true; this.painted = false;
    const { width, height } = this.canvas;
    gl.viewport(0, 0, width, height);
    this.program.use().set({ uSize: [width, height], uGrid: [cols, rows], uPitch: width / cols, uSun: this.sun, uDawn: this.dawn, uFade: this.fade, uWind: [this.now, this.wind], uTurn: { unit: 0 }, uA: { unit: 1 }, uB: { unit: 2 } });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Without WebGL 2 the wall is a plain picture made of round dots.
  plain() {
    const { cols, n, faces, up, tilt } = this, c = (this.flat ||= this.canvas.getContext('2d')), s = this.canvas.width / cols;
    if (!c) return;
    c.fillStyle = '#0d0e12'; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = 0; i < n; i++) {
      const f = faces[up[i]], j = i * 4;
      c.fillStyle = tilt[i] > 0.4 ? '#ff9a7a' : f[j + 3] === 255 ? `rgb(${f[j]},${f[j + 1]},${f[j + 2]})` : f[j + 3] ? '#181a23' : '#2a2d37';
      c.beginPath(); c.arc(((i % cols) + 0.5) * s, (Math.floor(i / cols) + 0.5) * s, s * 0.45, 0, 7); c.fill();
    }
  }
}
