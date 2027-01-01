// The wall of the Elements page: a thin dark sheet full of round holes with the morning behind
// it, and a metal disc in every hole. The metal, the morning and the night are those of the home
// page's wall (src/v2/wall/shaders.js). There the discs are tiny and carry one colour each; here
// they are large, carry a picture each, and may leave their holes, so every disc is drawn by
// itself: one flat square, and for each of its pixels the place where the eye meets the disc.
export const R = 0.452, HOLE = 0.482; // a disc and its hole, in shares of the way from one to the next

const SKY = `
const float R = ${R}, H = .034, HOLE = ${HOLE};
uniform float uGlow; uniform vec3 uSun;
float sq(float x) { return x*x; }
vec3 dawn(vec3 d) {
  float h = d.y*1.5 + .40;
  vec3 c = mix(vec3(1.00, .52, .22), vec3(.92, .27, .28), smoothstep(.02, .36, h));
  c = mix(c, vec3(.42, .20, .66), smoothstep(.30, .70, h));
  c = mix(c, vec3(.085, .125, .46), smoothstep(.58, 1.08, h));
  float s = max(0., dot(d, uSun));
  return c + vec3(1., .60, .30)*(sq(sq(s))*.22 + pow(s, 26.)*.55 + pow(s, 260.)*1.6);
}
vec3 tone(vec3 c) { return pow(1. - exp(-c*1.72), vec3(1./2.2)); }
uint mixer(uvec2 q) { uint h = q.x*1597334677u ^ q.y*3812015801u; h = (h ^ (h >> 15))*2246822519u; return h ^ (h >> 13); }
float grit(vec2 at) { return (float(mixer(uvec2(at)) & 255u)/255. - .5)/255.; }
`;

/* ---------- the sheet and its holes ---------- */
export const SHEET_VS = `
out vec2 vQ; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vQ = p*2. - 1.; gl_Position = vec4(vQ, 0., 1.); }`;
// uState, one pixel for each hole: how large it is, how far it is open, and how lit its group is
export const SHEET_FS = `${SKY}
in vec2 vQ; out vec4 o; uniform vec3 uEye, uF, uX, uY, uGround; uniform vec4 uCells; uniform float uPx, uHigh; uniform sampler2D uState;
vec3 behind(vec2 g) { return dawn(vec3(g.x*.03, g.y/uHigh*.56 - .02, -1.)*vec3(1., 1., .8)); }
void main() {
  vec3 rd = normalize(uF + vQ.x*uX + vQ.y*uY); float t = -uEye.z/rd.z; vec2 g = uEye.xy + rd.xy*t, cell = floor(g - uCells.xy) + uCells.xy;
  vec3 c = vec3(0.); float in_ = 0., slant = uPx*t/max(.25, -rd.z);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 k = cell + vec2(i, j); ivec2 id = ivec2(k - uCells.xy); if (any(lessThan(id, ivec2(0))) || any(greaterThanEqual(id, ivec2(uCells.zw)))) continue;
    vec4 s = texelFetch(uState, id, 0); if (s.r < .02) continue;
    float hole = HOLE*s.r, re = length(g - k - .5), open = s.g;
    // the light that comes through falls a little way over the sheet
    c += behind(k + .5)*uGlow*(.016 + .034*s.b + open*(.30 + .1*s.b))*s.r*exp(-max(0., re - hole)*mix(30., 7.5, open))*(1. - smoothstep(.75, 1.45, re));
    if (i == 0 && j == 0) in_ = clamp(.5 + (hole - re)/slant, 0., 1.)*(.55 + .25*s.b + open);
  }
  vec3 sky = behind(g)*uGlow; c = mix(c, sky*min(1.5, in_), min(1., in_*1.3));
  o = vec4(uGround + tone(c*.62) + grit(gl_FragCoord.xy), 1.);
}`;

/* ---------- a disc ---------- */
export const DISC_VS = `
layout(location = 0) in vec4 iAt;    // its middle, and how large it is
layout(location = 1) in vec4 iTo;    // the way its front faces, and its picture (-1: none)
layout(location = 2) in vec4 iRight; // its own right hand, and how lime its back is
layout(location = 3) in vec4 iOwn;   // a number of its own, how far it stands out, how much of the morning reaches it, -
uniform mat4 uView; uniform vec3 uEye, uRight, uUp;
out vec3 vRay; out vec2 vQ; flat out vec4 vAt, vTo, vRight, vOwn;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1)*2. - 1.; float big = iAt.w*(1.08 + .75*min(1., iOwn.y)) + .05;
  vec3 p = iAt.xyz + (uRight*q.x + uUp*q.y)*big; vRay = p - uEye; vQ = q*big/iAt.w; vAt = iAt; vTo = iTo; vRight = iRight; vOwn = iOwn; gl_Position = uView*vec4(p, 1.);
}`;
export const DISC_FS = `${SKY}
in vec3 vRay; in vec2 vQ; flat in vec4 vAt, vTo, vRight, vOwn; out vec4 o;
uniform vec3 uEye, uLamp; uniform float uPx, uKey, uHigh; uniform sampler2D uPics; uniform vec2 uGrid;
// night, on the near side: graphite, one long soft lamp above, which goes where the pointer goes
vec3 night(vec3 d) { vec3 c = mix(vec3(.010, .011, .016), vec3(.052, .060, .098), smoothstep(-.6, .9, d.y)); float l = smoothstep(.62, .97, dot(d, uLamp)); return c + vec3(.62, .72, 1.)*l*l*.62; }
vec3 around(vec3 d) { return mix(night(d)*uKey, dawn(d)*uGlow, smoothstep(.22, -.30, d.z)); }
vec3 light(vec3 n) {
  float back = .5 - .5*n.z; vec3 c = vec3(.125, .142, .205)*(.55 + .45*n.y)*(1. - back)*uKey;
  c += vec3(.92, .97, 1.10)*max(0., dot(n, normalize(uLamp + vec3(0., 0., .1))))*.80*uKey;
  return c + (vec3(1., .60, .47)*.46*back*back + vec3(1.12, .90, .74)*pow(max(0., dot(n, uSun)), 1.35)*1.02 + vec3(.24, .22, .46)*back*max(0., n.y)*.5)*uGlow;
}
// where the eye meets the disc (q on its face, p on its cut edge), and how much of the
// pixel it covers
float meet(vec3 ro, vec3 rd, vec3 n, float rad, out vec3 p, out vec3 q, out float side, out float rr, out float px) {
  float dn = dot(rd, n); side = dn > 0. ? -1. : 1.; dn = -side*max(abs(dn), .0025);
  float h = H*rad/R, on = dot(ro, n), tf = (side*h - on)/dn; q = ro + rd*tf - n*side*h; rr = length(q);
  vec3 e = rd/dn - n; float d = clamp(-dot(q, e)/max(dot(e, e), 1e-7), min(0., -2.*h*side), max(0., -2.*h*side));
  p = q + e*d; float r = max(length(p), 1e-5), th = tf + d/dn; if (th <= 0.) return 0.;
  px = uPx*th; float g = px*sqrt(1. + sq(dot(p, rd)/(r*dn))); return clamp(.5 + (rad - r)/(g*1.15), 0., 1.);
}
void main() {
  vec3 rd = normalize(vRay), n = normalize(vTo.xyz), p, q; float side, rr, px, rad = vAt.w, c = meet(uEye - vAt.xyz, rd, n, rad, p, q, side, rr, px);
  // what stands out throws a shadow on what lies behind it
  float far = min(1., vOwn.y), dark = far > .01 ? .66*far*smoothstep(1.04 + .55*far, .70, length(vQ - vec2(.10, -.20)*far)) : 0.;
  if (c < .002 && dark < .004) discard;
  vec3 fn = n*side, out_ = normalize(p + 1e-6), right = vRight.xyz; float u = rr/rad;
  float bevel = smoothstep(.885, .99, u), wall = smoothstep(rad - px*.7, rad + px*.7, rr);
  vec3 N = normalize(mix(fn, out_, clamp(bevel*.62 + wall, 0., 1.))), tang = cross(fn, out_);
  // turned metal: fine rings, which fan the light out across them
  float fine = smoothstep(.030, .010, px/rad*.45), a = atan(dot(q, cross(n, right)), dot(q, right));
  float ring = (float(mixer(uvec2(uint(u*190. + 40.), uint(vOwn.x*999.))) & 1023u)/1023. - .5)*fine;
  vec4 b = vec4(.0137, .0152, .0232, 0.);
  if (side > 0. && vTo.w >= 0.) {
    vec2 uv = vec2(dot(q, right), dot(q, cross(n, right)))/rad/.93; float texel = px/rad*80.;
    vec2 at = clamp(uv*.5 + .5, .01, .99); at.y = 1. - at.y;
    vec3 pic = textureLod(uPics, (vec2(mod(vTo.w, uGrid.x), floor(vTo.w/uGrid.x)) + at)/uGrid, log2(max(1., texel))).rgb;
    b = mix(b, vec4(pic, 1.), 1. - smoothstep(.925 - px/rad, .925 + px/rad, u));
  } else if (side < 0.) b = mix(b, vec4(.56, 1., .035, 1.), vRight.w*(1. - smoothstep(.925 - px/rad, .925 + px/rad, u)));
  float bare = 1. - b.a; N = normalize(N + (out_*ring*.05 + tang*sin(a*2. + vOwn.x*6.)*.06)*bare*(1. - wall));
  vec3 L = light(N), re = reflect(rd, N); float f = pow(1. - max(0., dot(N, -rd)), 5.);
  vec3 env = mix(around(re), around(re)*.4 + around(normalize(re + tang*.6))*.3 + around(normalize(re - tang*.6))*.3, bare);
  vec3 alb = b.rgb, col = alb*(L*mix(1.9, .85, bare) + (1. - bare)*.16) + env*(mix(vec3(.022), alb*3.2 + .10, bare)*(1. + ring*.9) + f*.5);
  col = mix(col, vec3(.16, .17, .20)*L*1.3 + env*.62, wall); // the cut edge
  col *= mix(1., .80 + .40*smoothstep(.6, 1., dot(out_, vec3(0., 1., 0.))*side), bevel*.5*(1. - wall));
  // the morning comes round the rim of a disc that has left its hole
  col += dawn(vec3(vAt.x*.03, vAt.y/uHigh*.56, -.8))*uGlow*vOwn.z*smoothstep(.80, 1.02, u)*.55;
  col += vec3(.40, .72, .02)*b.a*vRight.w*(side < 0. ? .42 : 0.);
  o = vec4((tone(col) + grit(gl_FragCoord.xy))*c, c + dark*(1. - c));
}`;
