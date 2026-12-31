// The large version of a logo: one picture drawn by one shader, plus the name as real letters on
// top of it. `scene` says what it looks like at any second; this file only runs the clock, the
// size, the finger and the screen.
const VERT = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}';
const HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uMid; uniform float uPx; uniform float uTime;
out vec4 frag;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
const mat2 TURN=mat2(.8,.6,-.6,.8);
float mist(vec2 p){float a=.5*noise(p);p=TURN*p*2.03+7.;a+=.28*noise(p);p=TURN*p*2.01+19.;a+=.15*noise(p);p=TURN*p*2.02+3.;return a+.07*noise(p);}
// the D itself, below 0 inside, in the box 12 wide and 16 high
float letterD(vec2 p){float a=abs(p.y-8.)-8.;if(p.x>4.)return length(p-vec2(4.,8.))-8.;vec2 q=vec2(-p.x,a);return length(max(q,0.))+min(max(q.x,q.y),0.);}
vec3 finish(vec3 c,vec2 px){return c+(hash(px+fract(uTime)*61.)-.5)/200.;}
`;

export class Stage {
  // canvas: where to draw. scene: { frag, end, look(t, live) → uniforms, letters?(t) }
  constructor(canvas, scene, { sharp = 2, auto = true } = {}) {
    Object.assign(this, { canvas, scene, sharp, rate: 1, pace: { n: 0, sum: 0, was: 0, from: sharp } });
    this.t = this.top = 0; this.live = { x: 0, y: 0, on: 0, down: 0, now: 0 };
    const film = new URLSearchParams(location.search).has('film');
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: film });
    if (!gl) { canvas.classList.add('none'); return; }
    this.build();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.dead = true; this.stop(); });
    canvas.addEventListener('webglcontextrestored', () => { this.dead = false; this.build(); this.size(); this.draw(); if (this.seen) this.run(); });
    this.sizer = new ResizeObserver(() => { this.size(); this.draw(); }); this.sizer.observe(canvas);
    this.size();
    this.touch();
    if (auto) {
      this.eye = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) { if (e.intersectionRatio > 0.45 && !this.played) this.play(); this.run(); } else this.stop(); }, { threshold: [0, 0.5] });
      this.eye.observe(canvas);
    }
  }
  // the finger or the mouse, in screen points from the picture's top left corner
  touch() {
    const { canvas, live } = this; let from = null;
    const at = (e) => { const b = canvas.getBoundingClientRect(); live.x = e.clientX - b.left; live.y = e.clientY - b.top; };
    canvas.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { at(e); live.on = 1; } });
    canvas.addEventListener('pointermove', (e) => { at(e); if (e.pointerType === 'mouse') live.on = 1; });
    canvas.addEventListener('pointerdown', (e) => { at(e); live.on = 1; live.down = 1; from = [live.x, live.y, performance.now()]; });
    const off = (e) => { at(e); live.down = 0; if (e.pointerType !== 'mouse' || e.type === 'pointerleave') live.on = 0; if (e.type === 'pointerup' && from && performance.now() - from[2] < 300 && Math.hypot(live.x - from[0], live.y - from[1]) < 12) this.scene.tap?.(this, live.x, live.y); from = null; };
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(n, off);
  }
  // run the mark backwards to a moment, then let it play on. The name stays where it is.
  rewind(to, seconds = 0.4) {
    if (this.t < this.scene.end - 0.4 || this.back) return;
    this.back = { a: Math.min(this.t, this.scene.end), b: to, s: seconds, k: 0 };
  }
  build() {
    const { gl, scene } = this, p = this.program = gl.createProgram(), parts = [];
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, HEAD + scene.frag]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); parts.push(s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(parts.map((s) => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p));
    gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); this.where = {};
    scene.setup?.(gl, p);
  }
  size() {
    const { canvas } = this, r = Math.min(window.devicePixelRatio || 1, this.sharp), w = Math.max(1, Math.round(canvas.clientWidth * r)), h = Math.max(1, Math.round(canvas.clientHeight * r));
    this.ratio = r;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }
  put(values) {
    const { gl } = this;
    for (const k in values) {
      const v = values[k]; let u = this.where[k];
      if (u === undefined) u = this.where[k] = gl.getUniformLocation(this.program, k);
      if (u === null) continue;
      if (typeof v === 'number') gl.uniform1f(u, v);
      else if (v.many) gl[`uniform${v.many}fv`](u, v.list);
      else gl[`uniform${v.length}fv`](u, v);
    }
  }
  // where the mark sits: `px` screen points to a unit, middle at x, y
  frame() { return this.scene.place(this.canvas.clientWidth, this.canvas.clientHeight); }
  draw() {
    const { gl, scene, canvas, ratio } = this; if (!gl || this.dead) return;
    const f = this.frame(), look = scene.look(this.t, this.live, f);
    gl.viewport(0, 0, canvas.width, canvas.height);
    scene.upload?.(gl, this.t, this.live, f, canvas);
    this.put({ uRes: [canvas.width, canvas.height], uTime: this.t, uPx: (look.px ?? f.px) * ratio, uMid: [(look.x ?? f.x) * ratio, (look.y ?? f.y) * ratio], ...look.uniforms });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.onframe?.(Math.max(this.t, this.top || 0), look);
  }
  at(t) { this.t = this.top = this.live.now = t; this.back = null; this.draw(); return this; }
  play(from = 0) { this.played = true; this.t = this.top = this.live.now = from; this.back = null; this.last = 0; if (this.seen !== false) this.run(); }
  run() {
    if (this.going || this.dead || !this.gl) return; this.going = true; this.last = 0;
    const step = (now) => {
      if (!this.going) return;
      const real = this.last ? (now - this.last) / 1000 : 0, dt = Math.min(0.05, real) * this.rate; this.last = now;
      if (this.back) { const r = this.back; r.k = Math.min(1, r.k + dt / r.s); this.t = r.a + (r.b - r.a) * r.k * r.k * (3 - 2 * r.k); if (r.k === 1) this.back = null; } else if (this.played) this.t += dt;
      this.live.now = this.t; this.top = Math.max(this.top || 0, this.t);
      this.scene.feel?.(dt, this.live, this.frame()); this.draw(); this.ease(real); this.id = requestAnimationFrame(step);
    };
    this.id = requestAnimationFrame(step);
  }
  // when frames keep coming late, draw a little less sharply. If that does not help, the phone is
  // saving battery and not struggling, so put the sharpness back and leave it alone.
  ease(real) {
    if (!real || real > 0.25 || this.settled) return;
    const p = this.pace; p.n++; p.sum += real; if (p.n < 30) return;
    const mean = p.sum / p.n; p.n = p.sum = 0;
    if (p.was && mean > p.was * 0.85) { this.sharp = p.from; this.settled = true; this.size(); return; }
    p.was = 0;
    if (mean > 1 / 50 && this.ratio > 1) { p.was = mean; p.from = this.sharp; this.sharp = Math.max(1, this.ratio - 0.4); this.size(); }
  }
  stop() { this.going = false; cancelAnimationFrame(this.id); }
  end() { this.stop(); this.sizer?.disconnect(); this.eye?.disconnect(); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
}
