// The model city: boxes on a table under one lamp. Every building's shadow is worked out from
// the lamp for each point, so it is soft at its far end and sharp at its foot, and no picture of
// the shadows has to be kept in memory.
export const MOST = 72; // boxes that can throw a shadow
export const STORES = 12; // projects that can have a colour

const LIGHT = `
uniform vec3 uLamp; uniform float uPower, uNight; uniform int uCount; uniform vec4 uBox[${MOST}];
const float LAMP = .17;
// how much of the lamp reaches p (x), and how much of the sky (y)
vec2 reach(vec3 p, int self) {
  vec2 ab = uLamp.xy - p.xy; float len = length(ab) + 1e-4, lz = max(.05, uLamp.z - p.z); vec2 u = ab / len, n = vec2(-u.y, u.x);
  float lit = 1., sky = 1., na = abs(n.x) + abs(n.y), ua = abs(u.x) + abs(u.y); vec2 inv = 1. / max(abs(u), 1e-3), su = vec2(u.x < 0. ? -1. : 1., u.y < 0. ? -1. : 1.);
  for (int i = 0; i < uCount; i++) {
    vec4 b = uBox[i]; if (i == self || b.z <= p.z + .004) continue;
    vec2 c = b.xy - p.xy; vec2 q = max(abs(c) - b.w, 0.); float near = dot(q, q);
    if (near < .3) sky *= 1. - .46 * exp(-sqrt(near) * 7.) * min(1., (b.z - p.z) * 4.);
    float along = dot(c, u), run = len * (b.z - p.z) / lz; if (along - b.w * ua > run + .25 || along + b.w * ua < 0.) continue;
    float side = abs(dot(c, n)) - b.w * na; if (side > .25) continue;
    vec2 t = (c * su - b.w) * inv; float enter = max(max(t.x, t.y), 0.);
    float h = clamp(max(along, 0.) / len, 0., .96), soft = .008 + LAMP * h / (1. - h), top = clamp((b.z - p.z) / lz, 0., .96), ends = .008 + LAMP * top / (1. - top) * 1.3;
    lit *= 1. - smoothstep(soft, -soft, side) * smoothstep(ends, -ends, enter - run);
  }
  return vec2(lit, sky);
}
vec3 shine(vec3 p, vec3 n, vec2 r) {
  vec3 l = uLamp - p; float d = length(l); l /= d;
  float near = 1. / (1. + d * d * .30);
  return vec3(1., .63, .36) * (max(dot(n, l), 0.) * near * r.x * uPower) + vec3(.088, .106, .175) * (.62 + .38 * n.z) * r.y * uNight;
}
vec3 show(vec3 c) { c = c * (1. + c * .14) / (1. + c * .62) * 1.28; return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;

export const BOX_VS = `
layout(location = 0) in vec3 aAt; layout(location = 1) in vec3 aTo;
layout(location = 2) in vec4 iAt; layout(location = 3) in vec4 iIs; layout(location = 4) in vec4 iNow;
uniform mat4 uView; out vec3 vAt, vIn; flat out vec3 vTo; flat out vec4 vIs, vNow; flat out int vMe; flat out float vHigh;
void main() {
  vec3 p = vec3(iAt.xy + aAt.xy * iAt.w, aAt.z > .5 ? iAt.z : 0.);
  vIn = vec3(aAt.xy, p.z); vAt = p; vTo = aTo; vIs = iIs; vNow = iNow; vMe = gl_InstanceID; vHigh = iAt.z;
  gl_Position = uView * vec4(p, 1.);
}`;
// iIs: picture (or -1), floors, whose floors they are (packed), a number of its own
// iNow: how lit its windows are, how dimmed it is, half its width, 1 for a plain house
export const BOX_FS = `${LIGHT}
in vec3 vAt, vIn; flat in vec3 vTo; flat in vec4 vIs, vNow; flat in int vMe; flat in float vHigh; out vec4 o;
uniform sampler2D uPics; uniform vec2 uGrid; uniform vec3 uStore[${STORES}];
void main() {
  vec2 r = reach(vAt + vTo * .004, vMe); vec3 c = shine(vAt, vTo, r), base; float px = fwidth(vIn.x) + fwidth(vIn.y), glow = 0.; vec3 warm = vec3(0.);
  if (vTo.z > .5) {
    vec2 uv = vIn.xy * .5 + .5; float edge = min(min(uv.x, 1. - uv.x), min(uv.y, 1. - uv.y));
    if (vIs.x >= 0.) {
      vec2 cell = vec2(mod(vIs.x, uGrid.x), floor(vIs.x / uGrid.x)), at = clamp((uv - .035) / .93, .006, .994);
      base = textureGrad(uPics, (cell + vec2(at.x, 1. - at.y)) / uGrid, dFdx(uv) / uGrid, dFdy(uv) / uGrid).rgb; base = mix(base, vec3(.05, .055, .075), smoothstep(.035, .025, edge));
      // a picture is never burnt out by the lamp, and keeps some light of its own away from it
      c = .40 * (1. - exp(-c * 2.5)); warm = base * mix(.20, .11, uPower * .5) * (.5 + .5 * r.y); c *= vec3(1., 1.05, 1.16);
    } else base = vec3(.045, .05, .068) * (.8 + .5 * hash(vec2(vIs.w, 3.)));
    warm += vec3(1., .8, .6) * smoothstep(.02, .0, edge) * .035 * (.4 + r.x);
  } else {
    float n = max(1., vIs.y), rows = vHigh / .17, f = clamp(floor(vIn.z / vHigh * n), 0., n - 1.); int who = int(mod(floor(vIs.z / pow(${STORES}., f) + 1e-4), ${STORES}.));
    base = uStore[who]; if (vNow.w > .5) base = vec3(.05, .055, .075);
    float u = abs(vTo.x) > .5 ? vIn.y : vIn.x; vec2 w = vec2((u * .5 + .5) * 7., vIn.z / .085), i = floor(w), q = fract(w) - .5;
    vec2 a = fwidth(w); float fine = smoothstep(1.1, .35, max(a.x, a.y));
    float pane = (1. - smoothstep(.27 - a.x, .27 + a.x, abs(q.x))) * (1. - smoothstep(.30 - a.y, .30 + a.y, abs(q.y))) * step(.5, i.x) * step(i.x, 5.5) * step(.6, vIn.z / .085) * step(vIn.z, vHigh - .05);
    float on = step(hash(i + vIs.w * 17.3 + vTo.xy * 5.), mix(.30, .95, vNow.x));
    base = mix(base, base * .28 + vec3(.01, .012, .02), pane * .85 * fine + .25 * (1. - fine));
    glow = pane * on * fine * (.55 + .9 * vNow.x) * (1. - .62 * clamp(c.r * 1.2, 0., 1.)) + (1. - fine) * .05;
    float line = vIn.z / vHigh * n; base *= 1. - .5 * smoothstep(.05 * n, .0, abs(fract(line + .5) - .5)) * step(.3, line) * step(line, n - .3);
    c *= .55 + .45 * smoothstep(0., .22, vIn.z); warm = vec3(1., .62, .30) * glow;
  }
  vec3 lit = base * c * 2.9 + warm; lit = mix(lit, lit * vec3(.20, .22, .30), vNow.y);
  o = vec4(show(lit), 1.);
}`;

export const GROUND_VS = `
uniform vec4 uRoom; uniform mat4 uView; out vec2 vAt;
void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vAt = mix(uRoom.xy, uRoom.zw, q); gl_Position = uView * vec4(vAt, 0., 1.); }`;
export const GROUND_FS = `${LIGHT}
in vec2 vAt; out vec4 o; uniform sampler2D uPaint; uniform vec4 uSheet, uFade; uniform vec3 uGround; uniform vec4 uPick; // the street that is pointed at: from, to, its road, how lit
void main() {
  vec3 p = vec3(vAt, 0.); vec2 r = reach(p, -1), uv = (vAt - uSheet.xy) / (uSheet.zw - uSheet.xy); uv.y = 1. - uv.y;
  vec2 m = texture(uPaint, uv).rg; float grain = hash(floor(vAt * 90.)) - .5;
  vec3 base = mix(vec3(.030, .034, .046), vec3(.052, .058, .078), m.g) * (1. + grain * .22);
  float here = uPick.w * smoothstep(.62, .30, abs(vAt.y - uPick.z)) * step(uPick.x, vAt.x) * step(vAt.x, uPick.y);
  base = mix(base, vec3(.86, .88, .95), m.r * (.60 + .40 * here));
  vec3 lit = base * shine(p, vec3(0., 0., 1.), r) * 2.9 + m.r * vec3(.062, .069, .098) * (1. + 2.4 * here);
  vec2 away = smoothstep(uFade.xy, uFade.zw, abs(vAt)); o = vec4(mix(show(lit), uGround, max(away.x, away.y)), 1.);
}`;

// Small lights on the road: people on their way to an element. And the lamp itself.
export const DOT_VS = `
layout(location = 0) in vec4 iRoad; layout(location = 1) in vec2 iOwn;
uniform mat4 uView; uniform float uT; uniform vec2 uSize; out vec2 vQ; flat out float vOn, vTone;
void main() {
  float t = fract(iOwn.x + uT * iOwn.y); vec3 p = vec3(mix(iRoad.x, iRoad.y, t), iRoad.z + iRoad.w, .035);
  vQ = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vOn = smoothstep(0., .08, t) * smoothstep(1., .9, t); vTone = iOwn.x;
  vec4 c = uView * vec4(p, 1.); gl_Position = c + vec4(vQ * uSize * c.w, 0., 0.);
}`;
export const DOT_FS = `in vec2 vQ; flat in float vOn, vTone; out vec4 o; void main() { float d = length(vQ), a = smoothstep(.34, .22, d) + .30 * exp(-d * d * 6.); o = vec4(mix(vec3(1., .74, .46), vec3(.86, .90, 1.), step(.55, fract(vTone * 7.))) * a * vOn * .85, 0.); }`;
export const LAMP_VS = `uniform mat4 uView; uniform vec3 uAt; uniform vec2 uSize; out vec2 vQ; void main() { vQ = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 c = uView * vec4(uAt, 1.); gl_Position = c + vec4(vQ * uSize * c.w, 0., 0.); }`;
export const LAMP_FS = `in vec2 vQ; out vec4 o; uniform float uOn; void main() { float d = length(vQ) * 9., core = smoothstep(1.06, .94, d); vec3 c = mix(vec3(1., .80, .58), vec3(1., .97, .90), smoothstep(1., .35, d)) * core + vec3(1., .55, .30) * (.34 / (1. + d * d * 1.6)) * smoothstep(9., 3., d); o = vec4(c * uOn, core * uOn); }`;
