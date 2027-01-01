// Soft shapes made of dawn light. Every shape is a box with round corners, and shapes that come
// close run into each other like drops do. One pass, and only over the part of the canvas where
// there is something to draw.
import { context, Program } from '../v2/lib/gl.js';

export const MOST = 16;
const VERTEX = 'void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }';
const FRAGMENT = `
uniform vec2 uView;
uniform float uRatio, uTime, uCount;
uniform vec4 uRange;
uniform vec4 uBox[${MOST}];  // middle, half size
uniform vec4 uMore[${MOST}]; // corner, how softly it joins, pearl, strength
uniform vec4 uTint[${MOST}]; // a colour of its own, and how much of it
uniform vec3 uLight[4];
out vec4 o;
// how far a point is from a box with round corners, and which way is out
vec3 box(vec2 p, vec2 b, float r) {
  vec2 s = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0), w = abs(p) - b + r, q = max(w, 0.0);
  float g = max(w.x, w.y), l = length(q);
  return vec3((g > 0.0 ? l : g) - r, s * (g > 0.0 ? q / max(l, 1e-4) : (w.x > w.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0))));
}
vec3 dawn(float t) {
  t = clamp(t, 0.0, 1.0) * 3.0;
  return t < 1.0 ? mix(uLight[0], uLight[1], smoothstep(0.0, 1.0, t)) : t < 2.0 ? mix(uLight[1], uLight[2], smoothstep(0.0, 1.0, t - 1.0)) : mix(uLight[2], uLight[3], smoothstep(0.0, 1.0, t - 2.0));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uView.y * uRatio - gl_FragCoord.y) / uRatio;
  vec3 a = vec3(1e4, 0.0, 0.0), k = vec3(20.0, 0.0, 1.0); // distance and way out; round edge, pearl, strength
  vec4 c = vec4(0.0), far = vec4(0.0); vec2 sum = vec2(0.0); float all = 1e-4;
  for (int i = 0; i < ${MOST}; i++) {
    if (float(i) >= uCount) break;
    vec4 b = uBox[i], m = uMore[i], n4 = uTint[i];
    vec3 d = box(p - b.xy, b.zw, m.x), e = vec3(clamp(m.x, 6.0, 26.0), m.z, m.w);
    float w = exp(-max(d.x, 0.0) / 16.0); all += w; sum += w * m.zw; far += w * vec4(n4.rgb * n4.a, n4.a);
    float soft = max(m.y, 0.5), h = max(soft - abs(a.x - d.x), 0.0) / soft, n = 0.5 * h, dip = h * h * 0.25 * soft;
    if (d.x < a.x) { a = vec3(d.x - dip, mix(d.yz, a.yz, n)); k = mix(e, k, n); c = mix(n4, c, n); }
    else { a = vec3(a.x - dip, mix(a.yz, d.yz, n)); k = mix(k, e, n); c = mix(c, n4, n); }
  }
  sum /= all; far /= all;
  vec2 at = (p - uRange.xy) / max(uRange.zw, vec2(1.0));
  float t = at.y * 0.8 + at.x * 0.24 - 0.03 + 0.05 * sin(p.x * 0.013 + uTime * 0.7) + 0.04 * sin(p.y * 0.017 - uTime * 0.5);
  vec3 sky = dawn(t), light = mix(sky, c.rgb, c.a);
  float inside = clamp(0.5 - a.x * uRatio, 0.0, 1.0);
  vec3 col = vec3(0.0);
  if (inside > 0.0) {
    // round towards the edge, level in the middle
    float e = clamp(-a.x / k.x, 0.0, 1.0), f = 1.0 - e, z = sqrt(max(0.0, 1.0 - f * f));
    vec3 N = normalize(vec3(a.yz * f, max(z, 0.05)));
    // one lamp, up and to the left of the whole group
    vec3 L = normalize(vec3(uRange.xy + vec2(uRange.z * 0.16, -150.0) - p, 250.0)), H = normalize(L + vec3(0.0, 0.0, 1.0));
    float to = dot(N, L), nh = max(dot(N, H), 0.0), rim = pow(1.0 - z, 2.2);
    vec3 gel = light * (0.94 + 0.14 * to);
    gel += mix(vec3(1.0, 0.72, 0.46), light, 0.4) * 0.3 * pow(clamp(0.42 - to * 0.55, 0.0, 1.0), 2.0); // light that went through leaves at the far side
    gel = mix(gel, mix(vec3(1.0, 0.97, 0.94), light, 0.35), 0.42 * rim * clamp(0.45 - N.y, 0.0, 1.0));
    gel += vec3(1.0, 0.97, 0.94) * (0.3 * pow(nh, 46.0) * f + 0.1 * pow(nh, 7.0) * f);
    vec3 pearl = mix(vec3(0.958, 0.948, 0.966), light, 0.09) * (0.92 + 0.1 * to);
    pearl = mix(pearl, light, 0.5 * rim * clamp(0.5 + N.y, 0.0, 1.0));
    col = mix(gel, pearl, clamp(k.y, 0.0, 1.0));
  }
  // it lights whatever is around it
  float out1 = max(a.x, 0.0), glow = (exp(-out1 / 52.0) * 0.17 + exp(-out1 / 15.0) * 0.13) * mix(1.0, 0.3, sum.x) * sum.y;
  glow *= smoothstep(130.0, 60.0, out1);
  vec3 halo = mix(sky, far.rgb / max(far.a, 1e-3), far.a);
  float cover = inside * k.z;
  o = vec4(col * cover + halo * glow * (1.0 - cover), cover + glow * 0.5 * (1.0 - cover));
}`;

export const DAWN = [[1, 0.84, 0.64], [1, 0.58, 0.42], [0.91, 0.42, 0.62], [0.55, 0.49, 1]];

export class Gel {
  constructor(canvas) {
    Object.assign(this, { canvas, light: DAWN.map((c) => [...c]), goal: DAWN, sharp: 2, slow: 0, t: 0, range: null, w: 0, h: 0, ratio: 1 });
    this.box = new Float32Array(MOST * 4); this.more = new Float32Array(MOST * 4); this.tint = new Float32Array(MOST * 4);
    this.gl = context(canvas, { alpha: true, antialias: false });
    if (this.gl) this.setup();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.setup(); });
  }
  setup() { this.program = new Program(this.gl, VERTEX, FRAGMENT, 'gel'); }
  resize(w = this.canvas.clientWidth, h = this.canvas.clientHeight) {
    const r = Math.min(window.devicePixelRatio || 1, this.sharp), W = Math.round(w * r), H = Math.round(h * r);
    Object.assign(this, { w, h, ratio: r });
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
  }
  /** shapes: [{ x, y, w, h, r, soft, pearl, on, tint }], x and y in the middle, in pixels of the canvas's own box */
  draw(shapes, dt) {
    const { gl } = this; this.t += dt;
    if (!gl || this.lost) return;
    if (dt < 0.25) { // frames keep coming late: draw a little less sharp, once
      this.slow = this.slow * 0.95 + (dt > 1 / 40 ? 0.05 : 0);
      if (this.slow > 0.75 && this.sharp > 1) { this.sharp = this.sharp > 1.5 ? 1.5 : 1; this.slow = 0; this.resize(this.w, this.h); }
    }
    this.light.forEach((c, i) => c.forEach((v, j) => { c[j] = v + (this.goal[i][j] - v) * (1 - Math.exp(-dt * 7)); }));
    const list = shapes.filter((s) => s.on > 0.01 && s.w > 0.5 && s.h > 0.5).slice(0, MOST), r = this.ratio;
    if (!list.length && this.empty) return;
    gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    this.empty = !list.length; if (this.empty) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach((s, i) => {
      const hw = s.w / 2, hh = s.h / 2, n = s.tint;
      this.box.set([s.x, s.y, hw, hh], i * 4); this.more.set([Math.min(s.r, hw, hh), s.soft, s.pearl || 0, Math.min(1, s.on)], i * 4); this.tint.set(n ? [n[0], n[1], n[2], n[3] ?? 1] : [0, 0, 0, 0], i * 4);
      if (s.stray) return; // a drop that falls away does not pull the colours with it
      x0 = Math.min(x0, s.x - hw); x1 = Math.max(x1, s.x + hw); y0 = Math.min(y0, s.y - hh); y1 = Math.max(y1, s.y + hh);
    });
    // the colours run once from the top of the group to its foot, and go along with it
    const goal = [x0, y0, Math.max(40, x1 - x0), Math.max(40, y1 - y0)], f = list.filter((s) => !s.stray).length < 2 ? 1 : 1 - Math.exp(-dt * 40);
    this.range = this.range && !this.jump ? this.range.map((v, i) => v + (goal[i] - v) * f) : goal; this.jump = false;
    list.forEach((s) => { x0 = Math.min(x0, s.x - s.w / 2); x1 = Math.max(x1, s.x + s.w / 2); y0 = Math.min(y0, s.y - s.h / 2); y1 = Math.max(y1, s.y + s.h / 2); });
    const pad = 130, X = Math.max(0, Math.floor((x0 - pad) * r)), Y = Math.max(0, Math.floor((this.h - y1 - pad) * r));
    const W = Math.min(this.canvas.width, Math.ceil((x1 + pad) * r)) - X, H = Math.min(this.canvas.height, Math.ceil((this.h - y0 + pad) * r)) - Y;
    if (W <= 0 || H <= 0) return;
    gl.enable(gl.SCISSOR_TEST); gl.scissor(X, Y, W, H);
    this.program.use().set({
      uView: [this.canvas.width / r, this.canvas.height / r], uRatio: r, uTime: this.t, uCount: list.length, uRange: this.range,
      'uBox[0]': { many: 4, list: this.box }, 'uMore[0]': { many: 4, list: this.more }, 'uTint[0]': { many: 4, list: this.tint }, 'uLight[0]': { many: 3, list: new Float32Array(this.light.flat()) },
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
