// Gel, drawn from distances. Every soft thing on the page is a piece: a ball, a key, a tray.
// Pieces close to each other melt together, a piece on another one lies on top of it, and all
// of them catch the same lamp. The picture is cut into small squares and each square only knows
// the few pieces near it, so thirty pieces cost no more than the ground they cover.
export const MOST = 48;
export const GEL_VS = `
layout(location = 0) in uvec4 aA; layout(location = 1) in uvec4 aB; layout(location = 2) in uvec4 aC; layout(location = 3) in uvec4 aD; layout(location = 4) in vec2 aAt;
uniform vec2 uView; uniform float uTile;
flat out uvec4 vA, vB, vC, vD; out vec2 vP;
void main() {
  vP = aAt + vec2(gl_VertexID & 1, gl_VertexID >> 1)*uTile; vA = aA; vB = aB; vC = aC; vD = aD;
  vec2 q = vP/uView*2. - 1.; gl_Position = vec4(q.x, -q.y, 0., 1.);
}`;

// The sky over the line on which the letters lie: first light while the drop still hangs, morning
// while a wish is told. uAt: where the sun is (x, line), how wide and how high its light reaches.
export const DAWN_VS = `
uniform vec2 uView; uniform vec4 uBox; out vec2 vP;
void main() { vP = uBox.xy + vec2(gl_VertexID & 1, gl_VertexID >> 1)*uBox.zw; vec2 q = vP/uView*2. - 1.; gl_Position = vec4(q.x, -q.y, 0., 1.); }`;
export const DAWN_FS = `
in vec2 vP; out vec4 o; uniform vec4 uAt; uniform float uOn, uT;
void main() {
  vec2 q = (vP - uAt.xy)/uAt.zw; float up = q.y < 0. ? -q.y : q.y*14., wave = .05*sin(q.x*3.1 + uT*.31) + .03*sin(q.x*7.3 - uT*.23), r = sqrt(q.x*q.x*.62 + up*up) + wave*up;
  vec3 c = mix(vec3(1.10, .50, .16), vec3(1.00, .19, .17), smoothstep(.0, .36, r)); c = mix(c, vec3(.44, .125, .62), smoothstep(.22, .70, r)); c = mix(c, vec3(.075, .13, .72), smoothstep(.55, 1.05, r));
  float light = .62*exp(-r*3.1) + .34*exp(-up*46. - q.x*q.x*2.2); light *= (1. - smoothstep(.80, 1.2, r))*smoothstep(0., .42*uAt.w, vP.y);   // and none of it at the upper edge of the canvas
  vec3 l = 1. - exp(-c*light*uOn*1.45); l = pow(l, vec3(1./1.7))*.9;
  uvec2 u = uvec2(gl_FragCoord.xy); uint z = u.x*1597334677u ^ u.y*3812015801u; z = (z ^ (z >> 15))*2246822519u; float j = (float(z & 255u)/255. - .5)/255.;
  o = vec4(max(l + j*1.5, 0.), 0.);
}`;

export const GEL_FS = `
flat in uvec4 vA, vB, vC, vD; in vec2 vP; out vec4 o;
uniform vec4 uP[${MOST}];   // middle, half its size
uniform vec4 uQ[${MOST}];   // corner, how wide its round edge is, how far it melts, 1 for a ball
uniform vec4 uC[${MOST}];   // how much dawn, how much daylight, how clear, how it glows
uniform vec4 uR[${MOST}];   // turned by (cos, sin), its layer (x.5: with a sunrise of its own), how much is there
uniform vec2 uView;
uniform vec4 uSky;          // the piece of sky all dawn pieces share: left, top, wide, high
uniform vec4 uPatch;        // what lies behind the clear ones: left, top, wide, high
uniform float uPx, uT, uKey, uFar;   // uFar: how far a glow reaches
uniform sampler2D uBack;
const vec2 LAMP = vec2(-.42, -.66);

float sq(float x) { return x*x; }
vec3 sky(vec2 q) {          // 0 at the top, 1 at the bottom
  float h = clamp(1. - q.y + .10*sin(q.x*2.6 + uT*.35) + .04*sin(q.x*6.1 - uT*.5), 0., 1.);
  vec3 c = mix(vec3(1.10, .43, .13), vec3(1.00, .17, .17), smoothstep(.02, .36, h));
  c = mix(c, vec3(.42, .125, .66), smoothstep(.28, .66, h));
  return mix(c, vec3(.085, .155, .90), smoothstep(.56, 1., h));
}
vec3 box(vec2 p, vec2 b, float r) {
  vec2 w = abs(p) - (b - r), s = vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.), q = max(w, 0.); float g = max(w.x, w.y), l = length(q);
  return vec3(g > 0. ? l - r : g - r, s*(g > 0. ? q/max(l, 1e-5) : (w.x > w.y ? vec2(1., 0.) : vec2(0., 1.))));
}
vec3 egg(vec2 p, vec2 ab) {
  vec2 k = p/ab, q = p/(ab*ab); float a = length(k), b = length(q);
  return vec3(a < 1e-4 ? -min(ab.x, ab.y) : a*(a - 1.)/b, q/max(b, 1e-6));
}
// the window of the lamp, mirrored in the gel
float lamp(vec3 n, float soft) {
  vec3 r = vec3(2.*n.z*n.xy, 2.*n.z*n.z - 1.); vec2 q = r.xy - LAMP; q = abs(vec2(q.x*.80 - q.y*.6, q.y*.80 + q.x*.6)) - vec2(.17, .015);
  return smoothstep(soft, -soft*.4, length(max(q, 0.)) - .105)*step(0., r.z + .4);
}
vec4 res = vec4(0.);        // what is there already, colour already multiplied by how much
vec3 lit = vec3(0.);
void over(vec3 c, float a) { res = vec4(c*a + res.rgb*(1. - a), a + res.a*(1. - a)); }

// the light a piece throws on what lies under it, further away from the lamp than towards it
void shine(float d, vec2 g, vec3 own, float much, float big) {   // a small one throws a small light
  float dl = max(0., d - dot(g, vec2(.30, .72))*14.*big)/big, win = sq(clamp(1. - dl/uFar, 0., 1.));
  lit = 1. - (1. - lit)*(1. - min(vec3(.96), own*much*win*(.34*exp(-dl*.055) + .20*exp(-dl*.014))));
}
// one layer of melted pieces, seen from above
void shade(float d, vec2 g, float bev, vec4 tone, vec3 own, vec2 mid, float there) {
  float a = clamp(.5 - d/uPx, 0., 1.)*there;
  if (a <= 0.) return;
  float t = clamp(-d/bev, 0., 1.), e = 1. - t, flat_ = 1. - smoothstep(10., 26., bev);
  vec2 nx = g*mix(e, e*e*.92, flat_); float nz = sqrt(max(1e-4, 1. - dot(nx, nx))); vec3 n = vec3(nx, nz);
  float wrap = .5 + .5*dot(n, normalize(vec3(-.40, -.62, .68))), rim = pow(1. - nz, 2.2), away = max(0., dot(nx, -LAMP)*1.28);
  // three kinds of gel: dawn, daylight and graphite
  vec3 day = mix(vec3(.82, .84, .93), own, .07), dark = vec3(.0078, .0090, .0142);
  vec3 body = dark*(.75 + 1.05*wrap) + own*rim*.10;
  body = mix(body, day*(.62 + .46*wrap) + own*(rim*.26 + away*e*.20), tone.y);
  vec3 warm = own*(.50 + .62*wrap) + own*own*away*away*e*1.5 + vec3(1., .78, .50)*pow(away*e, 3.)*.55;
  if (tone.z > 0.) {        // clear: a lens. Bends what is behind it, and the light gathers low on the far side
    float R = bev; vec2 off = -nx*R*(.62*e + .10); vec2 q = (vP + off - uPatch.xy)/uPatch.zw; vec4 b = texture(uBack, q)*step(abs(q.x - .5), .5)*step(abs(q.y - .5), .5);
    vec3 thin = mix(warm*.62, warm, smoothstep(.0, .9, e)); b.rgb = pow(max(b.rgb, 0.), vec3(2.2)); warm = mix(warm, thin + own*.18 + b.rgb*mix(own, vec3(1.), .30)*.95, tone.z);
  }
  body = mix(body, warm, tone.x);
  body += mix(vec3(.62, .70, 1.), vec3(1.), max(tone.x, tone.y))*lamp(n, mix(.13, .24, flat_))*mix(.26, .55, tone.x)*uKey;
  body += vec3(.50, .60, 1.)*rim*max(0., -n.y)*.20*uKey;
  over(body, a);
}

void main() {
  float d = 1e3, bev = 1., layer = -1., there = 0.; vec2 g = vec2(0., 1.), mid = vec2(0.); vec4 tone = vec4(0.); vec3 own = vec3(0.);
  for (int k = 0; k < 16; k++) {
    uint i = k < 4 ? vA[k] : k < 8 ? vB[k - 4] : k < 12 ? vC[k - 8] : vD[k - 12]; if (i == 255u) break;
    vec4 P = uP[i], Q = uQ[i], C = uC[i], T = uR[i]; vec2 p = vP - P.xy, q = vec2(p.x*T.x + p.y*T.y, p.y*T.x - p.x*T.y);
    vec3 s = Q.w > .99 ? egg(q, P.zw) : Q.w < .01 ? box(q, P.zw, min(Q.x, min(P.z, P.w))) : mix(box(q, P.zw, min(Q.x, min(P.z, P.w))), egg(q, P.zw), Q.w); s.yz = vec2(s.y*T.x - s.z*T.y, s.z*T.x + s.y*T.y);
    vec2 in_ = clamp(q, -P.zw, P.zw); vec3 c = sky(mix(fract(T.z) > .2 ? vec2(.3 + (P.x + in_.x)/uView.x*.5, .80 + .19*in_.y/P.w) : vec2((P.x + in_.x - uSky.x)/uSky.z, mix(.5 + .36*in_.y/P.w, (P.y + in_.y - uSky.y)/uSky.w, .5)), vec2(in_.x/P.z*.3 + .5, .5 + .56*in_.y/P.w), Q.w));
    if (C.w > .004) shine(s.x, s.yz, c, C.w*T.w, clamp(min(P.z, P.w)/26., .22, 1.));
    if (T.z != layer) { if (layer >= 0.) shade(d, g, bev, tone, own, mid, there); d = s.x; g = s.yz; bev = Q.y; tone = C; own = c; mid = P.xy; there = T.w; layer = T.z; continue; }
    float h = Q.z > 0. ? clamp(.5 + .5*(d - s.x)/Q.z, 0., 1.) : step(s.x, d);
    d = mix(d, s.x, h) - Q.z*h*(1. - h); g = mix(g, s.yz, h); bev = mix(bev, Q.y, h); tone = mix(tone, C, h); own = mix(own, c, h); mid = mix(mid, P.xy, h); there = mix(there, T.w, h);
  }
  if (layer >= 0.) shade(d, g, bev, tone, own, mid, there);
  vec3 c = 1. - exp(-(res.rgb/max(res.a, 1e-4))*1.72); c = pow(c, vec3(1./2.2)); vec3 l = 1. - exp(-lit*1.45); l = pow(l, vec3(1./1.7))*.9*(1. - res.a);
  uvec2 u = uvec2(gl_FragCoord.xy); uint z = u.x*1597334677u ^ u.y*3812015801u; z = (z ^ (z >> 15))*2246822519u; float j = (float(z & 255u)/255. - .5)/255.;
  o = vec4(c*res.a + l + j*step(.004, l.r + l.g + l.b + res.a), res.a);
}`;
