// Soft shapes that run together, for "One drop". A picture is a list of rounded boxes and
// rings; going from one picture to the next, they gather into a single drop and pour out
// again as the new one. The graphics card is asked one thing per pixel, how far it is to the
// nearest shape, first on a small picture and then drawn sharp from it at full size.
//
// Two layers: `a` holds the panels, `b` what lies on them and travels with them.
import { stage } from './stage.js';
import { letGo } from '../../let-go.js';

const MOST_A = 14, MOST_B = 32, MOST = MOST_A + MOST_B;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- drawing ---------- */
const flat = `#version 300 es
in vec2 p; out vec2 q; void main() { q = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

// how far, how thick, and of what: once for each layer
const field = `#version 300 es
precision highp float; precision highp int;
uniform int nA, nB; uniform float per; uniform vec2 K, bevel;
uniform vec4 box[${MOST}], more[${MOST}]; uniform vec2 tone[${MOST}];
layout(location = 0) out vec4 A; layout(location = 1) out vec4 B; layout(location = 2) out vec4 C;
uniform float unit; float light;
float far(vec2 p, vec4 b, vec4 m) {
  p -= b.xy; p = vec2(m.y * p.x + m.z * p.y, m.y * p.y - m.z * p.x);
  vec2 d = abs(p) - b.zw + m.x;
  float s = min(max(d.x, d.y), 0.) + length(max(d, 0.)) - m.x;
  return m.w > 0. ? abs(s + m.w) - m.w : s;
}
vec4 layer(vec2 p, int from, int to, float k, float bev) {
  float m = 1e4; vec3 c = vec3(0.);
  for (int i = from; i < to; i++) {
    vec4 b = box[i]; if (b.z < .15 || b.w < .15) continue;
    float d = far(p, b, more[i]), own = min(bev, more[i].w > 0. ? more[i].w : min(b.z, b.w));
    if (tone[i].x > 0.) { float g = clamp(1. - d / (15. * unit), 0., 1.); light = 1. - (1. - light) * (1. - tone[i].x * g * g * g); } // each lit shape gives off its own light
    float h = clamp(.5 + .5 * (d - m) / k, 0., 1.), hc = clamp(.5 + .5 * (d - m) / (k * 1.5 + 1.6), 0., 1.);
    m = mix(d, m, h) - k * h * (1. - h);
    c = mix(vec3(own, tone[i]), c, hc);
  }
  // how high the gel stands here: a dome as wide as the shape is thin, or a flat top
  float u = clamp(-m / max(c.x, .01), 0., 1.);
  return vec4(m, c.x * u * (2. - u), c.yz);
}
void main() {
  vec2 p = gl_FragCoord.xy * per;
  light = 0.; A = layer(p, 0, nA, K.x, bevel.x); C = vec4(light, 0., 0., 1.); B = layer(p, ${MOST_A}, ${MOST_A} + nB, K.y, bevel.y);
}`;

const wet = `#version 300 es
precision highp float;
in vec2 q; out vec4 o; uniform sampler2D tA, tB, tC; uniform vec2 size; uniform float px, unit, t, up;
// the colours of a daybreak, from the sky down to the sun, always slowly on the move
vec3 dawn(vec2 p) {
  float g = p.y * .92 + .02 + .11 * sin(p.x * 3.1 + t * .55) + .05 * sin(p.x * 6.4 + p.y * 4. - t * .4) + up * .24;
  vec3 a = vec3(.53, .64, 1.), b = vec3(.76, .62, .98), c = vec3(1., .62, .74), d = vec3(1., .74, .5);
  return g < .36 ? mix(a, b, smoothstep(0., .36, g)) : g < .66 ? mix(b, c, smoothstep(.36, .66, g)) : mix(c, d, smoothstep(.66, 1., g));
}
vec3 stuff(vec2 w, vec3 col) {
  float white = max(w.y, 0.), ink = max(-w.y, 0.), lit = clamp(w.x, 0., 1.);
  vec3 c = mix(vec3(.228, .245, .32), col, lit);
  c = mix(c, vec3(.945, .95, .985), clamp(white, 0., 1.));
  return mix(c, vec3(.115, .105, .17), clamp(ink, 0., 1.));
}
vec4 over(vec4 top, vec4 under) { return top + under * (1. - top.a); }
vec4 gel(sampler2D s, vec4 f, float steep, vec3 col) {
  float a = clamp(.5 - f.x / px, 0., 1.); if (a <= 0.) return vec4(0.);
  vec2 e = vec2(1.15) / size;
  vec2 g = vec2(texture(s, q + vec2(e.x, 0.)).y - texture(s, q - vec2(e.x, 0.)).y, texture(s, q + vec2(0., e.y)).y - texture(s, q - vec2(0., e.y)).y) / 2.3;
  vec3 n = normalize(vec3(-g * steep, 1.));
  float side = 1. - n.z, top = max(-n.y, 0.), low = max(n.y, 0.), lit = clamp(f.z, 0., 1.), white = clamp(f.w, 0., 1.);
  vec3 c = stuff(f.zw, col);
  // light from above lies along the upper edge, and comes out again, coloured, at the lower one
  c += mix(vec3(.2, .22, .3), vec3(.42), lit) * top * top * (1. - white * .7);
  c = mix(c, c * mix(vec3(1.5, 1.45, 1.7), vec3(1.12, 1.02, 1.) + .1, lit), low * (1. - white));
  c = mix(c, c * mix(vec3(.62), vec3(.78, .7, .84), max(lit, white)), smoothstep(.1, .75, side) * smoothstep(-.2, .5, n.x * .5 + n.y) * .55);
  float shine = pow(max(dot(n, normalize(vec3(-.3, -.86, 1.05))), 0.), 46.);
  c += shine * smoothstep(.03, .2, side) * mix(.34, .85, max(lit, white));
  return vec4(c, 1.) * a;
}
void main() {
  vec4 a = texture(tA, q), b = texture(tB, q);
  vec3 col = dawn(q);
  // what it stands on: a shade under it, with some of its own colour let through
  vec4 s = texture(tA, q - vec2(0., 2.1 * unit) / size);
  float near = smoothstep(4.4, -2.6, s.x / unit), glow = texture(tC, q - vec2(0., 2.6 * unit) / size).x;
  o = vec4(col * .42, .42) * glow;
  o = over(vec4(vec3(.02, .02, .045), 1.) * near * .5, o);
  o = over(gel(tA, a, 1.5, col), o);
  float fall = smoothstep(1.3, -.7, texture(tB, q - vec2(0., .75 * unit) / size).x / unit);
  o = over(vec4(vec3(.05, .03, .1), 1.) * fall * .3 * clamp(.5 - a.x / px, 0., 1.), o);
  o = over(gel(tB, b, 1.35, col), o);
  o.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5) / 255. * o.a;
}`;

function painter(gl) {
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const program = (fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, flat], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); if (import.meta.env?.DEV && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    const at = {}; return { p, at: (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) };
  };
  const one = program(field), two = program(wet), buf = gl.createBuffer(), fb = gl.createFramebuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = [gl.createTexture(), gl.createTexture(), gl.createTexture()];
  let w = 0, h = 0, per = 1;
  return {
    size(W, H, dpr) {
      const fine = Math.min(dpr, 1.5); w = Math.ceil(W * fine); h = Math.ceil(H * fine); per = W / w;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      tex.forEach((t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
      });
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
    },
    draw({ W, H, dpr, unit, box, more, tone, nA, nB, kA, kB, time, up }) {
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.useProgram(one.p);
      gl.uniform1i(one.at('nA'), nA); gl.uniform1i(one.at('nB'), nB); gl.uniform1f(one.at('per'), per); gl.uniform1f(one.at('unit'), unit); gl.uniform2f(one.at('K'), kA, kB); gl.uniform2f(one.at('bevel'), 2.5 * unit, 1.5 * unit);
      gl.uniform4fv(one.at('box'), box); gl.uniform4fv(one.at('more'), more); gl.uniform2fv(one.at('tone'), tone);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.useProgram(two.p);
      gl.uniform1i(two.at('tA'), 0); gl.uniform1i(two.at('tB'), 1); gl.uniform1i(two.at('tC'), 2); gl.uniform2f(two.at('size'), W, H); gl.uniform1f(two.at('px'), 1 / dpr); gl.uniform1f(two.at('unit'), unit); gl.uniform1f(two.at('t'), time); gl.uniform1f(two.at('up'), up);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/* ---------- the shapes ---------- */
const KEYS = ['x', 'y', 'w', 'h', 'r', 'a', 'ring', 'dawn', 'white'];
class Body {
  constructor(x, y) { this.v = {}; this.to = {}; for (const k of KEYS) { this[k] = 0; this.to[k] = 0; this.v[k] = 0; } this.x = this.to.x = x; this.y = this.to.y = y; this.wait = 0; this.tune(0.5, 0.3); this.live = false; }
  tune(seconds, bounce) { this.f = (2 * Math.PI) / seconds; this.z = Math.max(0.08, 1 - bounce); }
  // go there; anything not named stays as it is
  go(at, spring, wait = 0) { for (const k in at) if (k in this.to) this.to[k] = at[k]; if ('r' in at) this.round = at.r >= Math.min(this.to.w, this.to.h) / 2 - 0.02 && !this.to.ring; this.even = this.round ? this.even || 0 : 0; if (spring) this.tune(...spring); this.wait = wait / 1000; return this; }
  put(at) { for (const k in at) if (k in this.to) { this[k] = this.to[k] = at[k]; this.v[k] = 0; } this.fresh = true; return this; }
  kick(v) { for (const k in v) this.v[k] += v[k]; return this; }
  step(dt) {
    if (this.wait > 0) { this.wait -= dt; return true; }
    // solved exactly for the time that has passed, so a slow frame can't make it run away
    const { f, z, v, to } = this, wd = f * Math.sqrt(Math.max(1e-6, 1 - z * z)), e = Math.exp(-z * f * dt), c = Math.cos(wd * dt), s = Math.sin(wd * dt), g = (z * f * s) / wd, fade = Math.exp(-15 * dt);
    let busy = false;
    for (const k of KEYS) {
      const d = this[k] - to[k], was = v[k];
      if (Math.abs(d) < 0.0008 && Math.abs(was) < 0.004) { this[k] = to[k]; v[k] = 0; continue; }
      busy = true;
      if (k === 'dawn' || k === 'white') { this[k] = to[k] + d * fade; v[k] = 0; continue; } // colour never bounces
      this[k] = to[k] + e * (d * (c + g) + (was * s) / wd); v[k] = e * (was * (c - g) - (d * f * f * s) / wd);
    }
    if (this.round) { this.even = Math.min(1, this.even + dt * 9); this.r += (Math.min(this.w, this.h) / 2 - this.r) * this.even; v.r = 0; } // round things stay round
    return busy;
  }
}

// A stage 100 units wide, on which pictures are shown.
export function gel(root, { ink, high = 62 } = {}) {
  let W = 0, H = 0, dpr = 1, u = 1, paint = null, time = 0, awake = 6, kA = 0.12, kB = 0.1, pull = 0, up = 0, upTo = 0, clock = 0, next = null, shown = null, plan = [], zoom = 1, zoomTo = 1, soft = 0;
  const a = Array.from({ length: MOST_A }, () => new Body(50, high / 2)), b = Array.from({ length: MOST_B }, () => new Body(50, high / 2));
  const box = new Float32Array(MOST * 4), more = new Float32Array(MOST * 4), tone = new Float32Array(MOST * 2);
  const st = stage(root, { kind: 'webgl2', size(w, h, d) { W = w; H = h; dpr = d; u = w / 100; if (!paint && st.ctx) paint = painter(st.ctx); paint?.size(w, h, d); }, frame });
  st.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); paint = null; });
  st.canvas.addEventListener('webglcontextrestored', () => { paint = painter(st.ctx); paint?.size(W, H, dpr); wake(); });
  const wake = () => { awake = Math.max(awake, 1.2); st.wake(); };

  // Every shape on the second layer travels with the panel it lies on.
  const holds = (p, x, y) => Math.abs(x - p.to.x) <= p.to.w / 2 + 0.5 && Math.abs(y - p.to.y) <= p.to.h / 2 + 0.5;
  // Its own place is written as if that panel had already arrived; `at` is where it is now.
  const by = (v) => clamp(v, 0, 1.3);
  const at = (s) => { const p = s.on, q = s.base; if (!p || !q.w || !q.h) return [s.x, s.y, 1, 1]; const fx = p.w / q.w, fy = p.h / q.h; return [p.x + (s.x - q.x) * fx, p.y + (s.y - q.y) * fy, by(fx), by(fy)]; };
  function lay() {
    for (const s of b) {
      const [x, y, wide, tall] = at(s); let on = s.pin || null;
      if (!on && s.to.w > 0) for (const p of a) if (p.to.w > 0 && holds(p, s.to.x, s.to.y) && (!on || p.to.w * p.to.h < on.to.w * on.to.h)) on = p;
      if (!on && s.w > 0.1 && !s.to.w) on = s.on; // on its way out it stays with its panel
      s.on = on; const q = (s.base = on && { x: on.to.x, y: on.to.y, w: on.to.w, h: on.to.h });
      if (s.fresh) { s.fresh = false; continue; }
      // the panel was given another place: the shape is still drawn where it was, and goes from there
      if (!on || !q.w || !q.h) { s.x = x; s.y = y; s.w *= wide; s.h *= tall; continue; }
      const fx = on.w / q.w, fy = on.h / q.h; if (fx < 0.1 || fy < 0.1) continue;
      s.x = q.x + (x - on.x) / fx; s.y = q.y + (y - on.y) / fy; s.w *= wide / by(fx); s.h *= tall / by(fy);
    }
  }

  const full = (s) => ({ x: s.x, y: s.y, w: s.w, h: s.h, r: Math.min(s.r ?? 99, s.w / 2, s.h / 2), a: ((s.a || 0) * Math.PI) / 180, ring: s.ring || 0, dawn: s.tone[0], white: s.tone[1] });
  function pour(pic, soft) {
    const list = pic.a, rest = pic.b || [], cx = 50, cy = high / 2;
    a.forEach((s, i) => {
      const t = list[i];
      if (!t) { const p = list[0] || { x: cx, y: cy }; s.go({ x: p.x, y: p.y, w: 0, h: 0, r: 0, ring: 0 }, [0.34, 0.1]); return; }
      const born = s.w < 0.5 && s.to.w < 0.5;
      if (born) s.put({ x: soft ? t.x : s.x, y: soft ? t.y : s.y, a: ((t.a || 0) * Math.PI) / 180, dawn: t.tone[0], white: t.tone[1] });
      if (born && soft && t.fall) s.put({ y: t.y - 34, w: t.w, h: t.h, r: t.r });
      s.go(full(t), pic.spring || (soft ? [0.42, 0.42] : [0.52 + (i % 3) * 0.03, 0.36]), soft ? 0 : Math.hypot(t.x - cx, t.y - cy) * 1.5);
    });
    b.forEach((s, i) => {
      const t = rest[i]; s.pin = null;
      if (!t) { s.go({ w: 0, h: 0, r: 0, ring: 0 }, [0.2, 0]); return; }
      const born = s.to.w < 0.05;
      if (born || !soft) { const p = list.find((x) => Math.abs(t.x - x.x) <= x.w / 2 && Math.abs(t.y - x.y) <= x.h / 2); s.put({ x: p ? p.x + (t.x - p.x) * 0.5 : t.x, y: p ? p.y + (t.y - p.y) * 0.5 : t.y, w: 0, h: 0, r: 0, ring: 0, a: ((t.a || 0) * Math.PI) / 180, dawn: t.tone[0], white: t.tone[1] }); }
      s.go(full(t), [0.36, 0.4], soft ? (born ? i * 12 : 0) : 130 + i * 16);
    });
    lay();
    shown = pic; clock = 0; plan = [...(pic.then || [])];
    ink?.show(pic, soft);
  }
  // Show a picture. The same one again only changes where its shapes are going.
  function show(pic, { straight = false } = {}) {
    wake();
    if (straight || (shown && shown.id === pic.id && !next)) { next = null; pour(pic, true); return; }
    if (!shown) { pour(pic, false); a.forEach((s, i) => pic.a[i] && s.put(full(pic.a[i]))); b.forEach((s, i) => pic.b?.[i] && s.put(full(pic.b[i]))); lay(); return; }
    if (!next) gather();
    next = { pic, in: next ? next.in : 0.15 };
  }
  function gather() {
    pull = 1; ink?.hide();
    for (const s of a) if (s.w > 0.1) s.go({ x: 50, y: high / 2, w: 21, h: 21, r: 10.5, a: s.a, ring: 0, dawn: 1, white: 0 }, [0.26, 0.05]);
    for (const s of b) s.go({ w: 0, h: 0, r: 0, ring: 0 }, [0.12, 0]);
  }

  /* ---------- a finger ---------- */
  const poke = (e) => {
    const r = root.getBoundingClientRect(), x = 50 + ((e.clientX - r.left) / u - 50) / zoom, y = (e.clientY - r.top) / u / zoom, hard = e.type === 'pointerdown' ? 1 : 0;
    for (const s of a) { if (s.w < 1) continue; const dx = s.x - x, dy = s.y - y, d = Math.max(4, Math.hypot(dx, dy)), f = hard ? 150 * Math.exp(-d / 26) : 26 * Math.exp(-d / 12); s.kick({ x: (dx / d) * f, y: (dy / d) * f, w: hard && holds(s, x, y) ? 70 : 0, h: hard && holds(s, x, y) ? -70 : 0 }); }
    if (hard) pull = Math.max(pull, 0.3);
    awake = 4; st.wake();
  };
  root.addEventListener('pointermove', poke, { passive: true }); root.addEventListener('pointerdown', poke, { passive: true });

  const set = (i, s, x, y, w, h, z) => { box.set([x, y, w / 2, h / 2], i * 4); more.set([Math.min(s.r * z, w / 2, h / 2), Math.cos(s.a), Math.sin(s.a), s.ring > 0.02 ? s.ring * z : 0], i * 4); tone.set([s.dawn, s.white], i * 2); };
  function frame(dt) {
    time += dt; awake -= dt; let busy = awake > 0;
    if (next && (next.in -= dt) <= 0) { const { pic } = next; next = null; pour(pic, false); }
    if (shown && !next) { clock += dt * 1000; while (plan.length && plan[0][0] <= clock) { plan.shift()[1](a, b); lay(); busy = true; } if (plan.length) busy = true; }
    zoom += (zoomTo - zoom) * Math.min(1, dt * 9); if (Math.abs(zoomTo - zoom) > 0.0006) busy = true; else zoom = zoomTo;
    const z = u * zoom, X = (x) => W / 2 + (x - 50) * z, Y = (y) => y * z;
    pull += ((next ? 1 : 0) - pull) * Math.min(1, dt * (next ? 30 : 5.5)); up += (upTo - up) * Math.min(1, dt * 1.6);
    if (next || pull > 0.004 || Math.abs(upTo - up) > 0.004) busy = true;
    for (const s of a) busy = s.step(dt) || busy; for (const s of b) busy = s.step(dt) || busy;
    // the drop on its own is never quite still
    const loose = shown?.loose || 0, alone = loose ? 1 : 0;
    let nA = 0, nB = 0;
    a.forEach((s, i) => {
      // what moves fast is drawn out along its way
      const long = clamp((Math.abs(s.v.x) - Math.abs(s.v.y)) * 0.0007, -0.1, 0.1), wob = alone * Math.min(1, awake / 2);
      const x = s.x + wob * Math.sin(time * (0.9 + i * 0.23) + i * 2.1) * loose, y = s.y + wob * Math.cos(time * (0.8 + i * 0.31) + i) * loose;
      s.dx = X(x); s.dy = Y(y); const w = Math.max(0, s.w * (1 + long)), h = Math.max(0, s.h * (1 - long)); if (w > 0.3) nA = i + 1;
      set(i, s, s.dx, s.dy, w * z, h * z, z);
    });
    shown?.on?.(b);
    b.forEach((s, j) => {
      const i = MOST_A + j, [x, y, fx, fy] = at(s), out = !s.to.w && s.w < 0.9, w = out ? 0 : Math.max(0, s.w * fx), h = out ? 0 : Math.max(0, s.h * fy); if (w > 0.2) nB = j + 1;
      set(i, s, X(x), Y(y), w * z, h * z, z);
    });
    soft += ((shown?.k || 0) - soft) * Math.min(1, dt * 6);
    kA = (0.16 + pull * 2.6 + alone * 1.7 + soft) * z; kB = (0.12 + pull * 0.8 + soft * 0.6) * z;
    ink?.move(a, z, dt);
    paint?.draw({ W, H, dpr, unit: z, box, more, tone, nA, nB, kA, kB, time, up });
    return busy;
  }
  return { a, b, show, wake, zoom(v) { zoomTo = v; }, pull(v) { pull = v; }, rise(v) { upTo = v; wake(); }, ok: !!st.ctx, gone() { if (st.ctx) letGo(st.ctx); st.gone(); root.removeEventListener('pointermove', poke); root.removeEventListener('pointerdown', poke); } };
}
