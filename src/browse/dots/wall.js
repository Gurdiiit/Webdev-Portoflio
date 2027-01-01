// A wall of small metal discs. Each one has two sides, and turns over on a level axis: what is
// on the front gives way to what is on the back, starting where it was pressed. Between turns
// the discs close up into the sharp picture. One drawing, one triangle, no library.
//
// Either side can be the page itself (PAGE, on a wall made with glass: true). Nothing is copied
// then: the discs are holes that the page is seen through, and they are steel while they turn.
// The new layer lies on top of the old one and is cut to a circle that grows under the steel
// (cut), so two working pieces of a site can be the two sides of one wall.
import { every, clamp } from '../springs.js';

const VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const FS = `precision highp float;
uniform sampler2D A, B; uniform vec2 R, sA, sB, at, ptr; uniform vec2 org; uniform float cell, T, dir, peek, rad, keepA, keepB, spread, tA, tB, glass, glassB;
vec2 uv(vec2 p, vec2 s, float t){ return vec2((p.x/R.x - .5)*s.x + .5, t + (1. - p.y/R.y)*s.y*(1. - t)); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.31, 289.17)))*43758.5453); }
vec3 dawn(vec2 p){ float x = clamp(p.x/R.x*.72 + p.y/R.y*.28, 0., 1.)*3.;
  vec3 a = vec3(1.,.71,.52), b = vec3(1.,.55,.66), c = vec3(.74,.55,1.), d = vec3(.45,.6,1.);
  return x < 1. ? mix(a,b,x) : x < 2. ? mix(b,c,x-1.) : mix(c,d,x-2.); }
void main(){
  vec2 p = gl_FragCoord.xy, id = floor((p - org)/cell), c = (id + .5)*cell + org, q = (p - c)/cell;
  float t = T - distance(c, at)/length(R)*spread - hash(id)*.045;      // seconds since this disc let go
  float e = t <= 0. ? 0. : 1. - exp(-8.5*t)*(cos(11.5*t) + .74*sin(11.5*t)); // half a turn, and a flutter
  float n = peek*exp(-dot(c - ptr, c - ptr)/(rad*rad)), over = smoothstep(.22, .72, n);
  e += over*(1. - step(0., t));
  float th = 3.14159*e*dir, co = cos(th), si = sin(th);
  bool back = co < 0.; float sideways = max(abs(co), .055);
  // the picture parts into discs just ahead of the turn, and closes up behind it
  float form = max(smoothstep(-.13, 0., t), keepA), closed = smoothstep(.42, .74, t)*(1. - keepB);
  form = max(form*(1. - closed), smoothstep(.015, .17, n));
  float r = mix(.76, .452, form);
  vec2 s = vec2(q.x, q.y/sideways); float d = length(s);
  float aa = 1.1/cell*length(vec2(s.x, s.y/sideways))/max(d, .001);
  float m = 1. - smoothstep(r - aa, r + aa, d);
  vec2 look = mix(p, c, form*.97);
  vec3 k = back ? texture2D(B, uv(look, sB, tB)).rgb : texture2D(A, uv(look, sA, tA)).rgb;
  // steel in the turning, a flash as it faces the light, and a rim that catches it from above
  float tilt = si*(back ? -1. : 1.);
  k = mix(k, vec3(.40, .43, .55)*(.62 + .5*tilt), .42*abs(si)*form);
  k *= 1. + .30*tilt*form; k += vec3(1., .93, .86)*pow(max(0., tilt), 6.)*.34*form*abs(co);
  float rim = smoothstep(r*.66, r*.98, d)*form; k += rim*(q.y > 0. ? .16 : -.14)*abs(q.y)*2.4;
  float open = abs(si)*form;
  vec3 hole = mix(vec3(.030, .033, .043), dawn(p), open*open*.92);
  if ((back ? glassB : glass) < .5) { gl_FragColor = vec4(mix(hole, k, m), 1.); return; }
  // Glass: this side is the page itself, seen through the disc until it starts to turn, and again
  // once it has. In between it is steel.
  float st = smoothstep(.02, .42, abs(si)); vec3 steel = vec3(.40, .43, .55)*(.66 + .5*tilt) + vec3(1., .93, .86)*pow(max(0., tilt), 6.)*.4*abs(co);
  float v = rim*(q.y > 0. ? .16 : -.14)*abs(q.y)*2.4*(1. - st);
  float al = mix(1., st + (1. - st)*abs(v), m);
  gl_FragColor = vec4(mix(hole, steel*st + max(v, 0.), m), al);
}`;

/** Stands for whatever the page shows under the wall. Only for a wall made with glass: true. */
export const PAGE = { page: true, w: 16, h: 10 };
const EDGE = 0.1175; // seconds after a disc lets go it is steel through and through, and stands on its edge
/** grid: [x, y], where one corner of a disc's square lies, from the lower left: two walls on top of each other can have their discs in the same places */
export function wall(host, { cell = 9, spread = 0.5, speed = 1, glass = false, most = 2, grid = [0, 0] } = {}) {
  const cv = document.createElement('canvas'); cv.className = 'discs'; // every page of this look has a wall of its own, called .wall
  cv.setAttribute('aria-hidden', 'true'); host.append(cv);
  const keep = /[?&]film\b/.test(location.search);
  const gl = cv.getContext('webgl', { alpha: glass, antialias: false, depth: false, preserveDrawingBuffer: keep });
  if (!gl) return null;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = {}; for (const n of ['A', 'B', 'R', 'sA', 'sB', 'at', 'ptr', 'cell', 'T', 'dir', 'peek', 'rad', 'keepA', 'keepB', 'spread', 'tA', 'tB', 'glass', 'glassB', 'org']) at[n] = gl.getUniformLocation(pr, n);
  gl.uniform1i(at.A, 0); gl.uniform1i(at.B, 1);

  let D = 1, W = 0, H = 0, a = null, b = null, T = -1, stop = null, from = [0, 0], dir = 1, reach = spread;
  const ptr = { x: 0, y: 0, k: 0 };
  const make = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const fill = (o, src, w, h) => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); o.w = w; o.h = h; return o; };

  // pictures are fetched when they are wanted, and only the last few stay in graphics memory
  const store = new Map();
  function picture(url, trim = 0) {
    if (store.has(url)) { const p = store.get(url); store.delete(url); store.set(url, p); return p; }
    const p = (async () => { const im = new Image(); im.src = url; await im.decode(); return { ...fill({ t: make() }, im, im.naturalWidth, im.naturalHeight), trim }; })();
    store.set(url, p);
    if (store.size > 7) { const [old, q] = store.entries().next().value; store.delete(old); q.then((o) => { if (o !== a && o !== b) gl.deleteTexture(o.t); }).catch(() => {}); }
    return p;
  }
  /** a texture that is filled again and again: a film, or a drawing */
  const sheet = (keep = 0) => ({ t: make(), w: 1, h: 1, trim: 0, keep, from(src, w, h) { fill(this, src, w, h); return this; } });

  const scale = (o) => { const ia = o.w / (o.h * (1 - (o.trim || 0))), ra = W / H; return ra > ia ? [1, ia / ra] : [ra / ia, 1]; };
  function draw() {
    if (!a || !W) return; const q = b || a;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t || q.t || blank()); gl.uniform1f(at.glass, a.page ? 1 : 0); gl.uniform1f(at.glassB, q.page ? 1 : 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q.t || blank());
    gl.uniform2f(at.R, cv.width, cv.height); gl.uniform2f(at.sA, ...scale(a)); gl.uniform2f(at.sB, ...scale(q));
    gl.uniform1f(at.tA, a.trim || 0); gl.uniform1f(at.tB, q.trim || 0); gl.uniform1f(at.keepA, a.keep || 0); gl.uniform1f(at.keepB, q.keep || 0);
    gl.uniform2f(at.at, from[0] * D, cv.height - from[1] * D); gl.uniform1f(at.cell, cell * D); gl.uniform2f(at.org, grid[0] * D, grid[1] * D); gl.uniform1f(at.T, T); gl.uniform1f(at.dir, dir); gl.uniform1f(at.spread, reach);
    gl.uniform2f(at.ptr, ptr.x * D, cv.height - ptr.y * D); gl.uniform1f(at.peek, ptr.k); gl.uniform1f(at.rad, Math.min(W, H) * 0.3 * D);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let none = null, snap = null; const blank = () => (none ||= fill({ t: make() }, new ImageData(new Uint8ClampedArray(4).fill(255), 1, 1), 1, 1).t);
  const show = (v) => { cv.style.visibility = v ? '' : 'hidden'; }; // shown means: as visible as what it stands in
  function size() { D = Math.min(most, devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); draw(); }
  size(); show(false);
  return {
    el: cv, picture, sheet, size, draw, ptr, show,
    get turning() { return !!stop; },
    /** the picture that is on its way in */
    get coming() { return stop ? b : null; },
    /**
     * The wall as it stands this moment, half turned discs and all, as a picture to go on from (into o, a sheet).
     * page: on glass, a picture of what the page shows under it.
     */
    still(o, page) { const was = a; if (a.page && page) a = page; draw(); a = was; snap ||= document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height; snap.getContext('2d').drawImage(cv, 0, 0); return o.from(snap, cv.width, cv.height); },
    /** lay a picture on the front, whole */
    lay(o) { a = o; b = null; T = -1; draw(); show(true); },
    /** what the pointer uncovers */
    under(o) { b = o; },
    /**
     * Turn the wall over from one picture to another, starting at a place in the window.
     * way: 1 to the back, -1 to the front again. done() comes when the last disc has closed.
     */
    turn(o1, o2, x, y, way, done, wide = spread, cut = null, start = -0.13) {
      if (stop) stop(); reach = wide;
      a = o1; b = o2; from = [x, y]; dir = way; T = start; draw(); show(true);
      const far = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) / Math.hypot(W, H), end = far * reach + (o2.keep ? 1.1 : 0.8);
      if (cut) cut(Math.max(0, (T - EDGE) / reach * Math.hypot(W, H)));
      const off = every((dt) => { T = Math.min(end, T + dt * speed); draw(); if (cut) cut(T >= end ? -1 : Math.max(0, (T - EDGE) / reach * Math.hypot(W, H))); if (T >= end) { off(); stop = null; a = o2; b = null; T = -1; if (done) done(); } });
      stop = () => { off(); stop = null; };
    },
    /**
     * The same turn, held at one moment of it: p from 0 (all front) to 1 (all back). For a turn
     * that follows a scroll. exact: p is the moment itself, in seconds. Gives the size of the circle the new layer is cut to, -1 for whole.
     */
    hold(o1, o2, x, y, p, wide, exact = false) {
      if (stop) stop(); reach = wide; a = o1; b = o2; from = [x, y]; dir = 1;
      const far = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) / Math.hypot(W, H), end = far * reach + (o2.keep ? 1.1 : 0.8);
      T = exact ? p : -0.13 + p * (end + 0.13); if (T <= -0.13 || T >= end) { show(false); return T >= end ? -1 : 0; }
      draw(); show(true); return Math.max(0, (T - EDGE) / reach * Math.hypot(W, H));
    },
    stop() { if (stop) stop(); },
    get at() { return T; },
    /** how far a turn has to be for the circle to be this wide */
    when: (r, wide) => EDGE + r / Math.hypot(W, H) * wide,
    /** stand on another part of the page */
    on(h) { host = h; h.append(cv); show(false); size(); },
    /** give the graphics memory back */
    drop() { if (stop) stop(); a = b = null; cv.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    get gone() { return gl.isContextLost(); },
    clampTo: (x, y) => [clamp(x, 0, W), clamp(y, 0, H)],
  };
}
