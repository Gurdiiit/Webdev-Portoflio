#import W from ../world.js
#import hash12, hash11, noise2, fbm2 from ./common.glsl
#import hullBack, turned, filled, coreLight from ./hull.glsl
#import litBy from ./lit.glsl

vec3 onBall(float lat, float lon){ return vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon)); }

// pl = latitude and longitude of the plate's middle, half its width in radians, its own random number
float plateAngle(vec4 pl){ return turned(hullBack(onBall(pl.x, pl.y)), pl.w); }

vec3 swing(vec3 p, vec3 c, vec3 axis, float a){
  vec3 q = p - c;
  float ca = cos(a);
  float sa = sin(a);
  return c + q * ca + cross(axis, q) * sa + axis * dot(axis, q) * (1.0 - ca);
}

// a = place on the plate (-1 to 1 both ways), how far in from its edge (m), height over the hull (m)
// Hand-built: no plate sits exactly where the drawing says.
vec2 plateSpot(vec4 a, vec4 pl){
  float inset = a.z + 0.075;
  float r1 = hash11(pl.w * 53.1) - 0.5;
  float r2 = hash11(pl.w * 71.9) - 0.5;
  float r3 = hash11(pl.w * 33.7) - 0.5;
  float cl = max(cos(pl.x), 0.03);
  float u = a.x * (pl.z * 60.0 * cl - inset);
  float w = a.y * (1.8125 - inset);
  vec2 q = vec2(u - w * r3 * 0.022 + r1 * 0.13, w + u * r3 * 0.022 + r2 * 0.12);
  return vec2(pl.y + q.x / (60.0 * cl), pl.x + q.y / 60.0);       // longitude, latitude: the words were painted when the plates were on
}
vec3 platePlace(vec4 a, vec4 pl, float ang){
  vec2 at = plateSpot(a, pl);
  vec3 p = onBall(at.y, at.x) * (60.0 + a.w + (hash11(pl.w * 53.1) - 0.5) * 0.10);
  vec3 c = onBall(pl.x + 0.024, pl.y) * 60.0;
  vec3 east = vec3(-sin(pl.y), 0.0, cos(pl.y));
  p = swing(p, c, east, ang);
  // the lid: the top three rows fold outwards
  float lid = W.hatch * smoothstep(1.41, 1.42, pl.x);
  p = swing(p, onBall(pl.x - 0.0285, pl.y) * 60.0, east, lid * -2.15);
  return hullBack(p) + W.sun;
}
vec3 plateNormal(vec3 nl, vec4 pl, float ang){
  vec3 up = onBall(pl.x, pl.y);
  vec3 east = vec3(-sin(pl.y), 0.0, cos(pl.y));
  vec3 north = cross(up, east);
  vec3 n = normalize(east * nl.x + north * nl.y + up * nl.z);
  float lid = W.hatch * smoothstep(1.41, 1.42, pl.x);
  return hullBack(swing(swing(n, vec3(0.0), east, ang), vec3(0.0), east, lid * -2.15));
}

// round rivet heads along the edges: slope x, slope y, and where they are
vec3 rivets(vec2 uv, vec2 size){
  vec2 a = vec2((fract(uv.x / 0.46) - 0.5) * 0.46, abs(uv.y) - (size.y - 0.27));
  vec2 b = vec2(abs(uv.x) - (size.x - 0.27), (fract(uv.y / 0.46) - 0.5) * 0.46);
  float la = length(a);
  float lb = length(b);
  float ma = smoothstep(0.062, 0.050, la);
  float mb = smoothstep(0.062, 0.050, lb) * (1.0 - ma);
  vec2 s = a / 0.062 * ma * vec2(1.0, sign(uv.y)) + b / 0.062 * mb * vec2(sign(uv.x), 1.0);
  return vec3(s, max(ma, mb));
}

// what the plate is made of: colour and roughness. uv = metres from its middle, size = half its size
vec4 plateStuff(vec2 uv, vec2 size, float id, float letter){
  float edge = max(min(size.x - abs(uv.x), size.y - abs(uv.y)), 0.0);
  float shade = 0.72 + 0.56 * hash11(id * 91.7);
  float scale = fbm2(uv * 1.3 + id * 57.0);
  float runs = noise2(vec2(uv.x * 3.1 + id * 31.0, uv.y * 0.32));
  vec3 steel = vec3(0.060, 0.078, 0.095) * shade * (0.75 + 0.5 * scale);
  steel = mix(steel, steel * 0.55, smoothstep(0.55, 0.85, runs) * 0.6);
  float primer = step(0.945, hash11(id * 17.3));
  steel = mix(steel, vec3(0.135, 0.060, 0.042) * (0.7 + 0.5 * scale), primer);
  float bead = smoothstep(0.20, 0.12, edge) * smoothstep(0.03, 0.10, edge);
  steel = mix(steel, vec3(0.16, 0.18, 0.2), bead * 0.35);
  float worn = smoothstep(0.52, 0.86, fbm2(uv * 2.4 + id * 11.0) + 0.16 * smoothstep(0.4, 0.05, edge));
  vec3 paint = vec3(0.62, 0.605, 0.56) * (0.86 + 0.14 * scale) * (1.0 - 0.3 * smoothstep(0.5, 0.9, runs));
  vec3 alb = mix(steel, paint, letter * (1.0 - 0.75 * worn));
  return vec4(alb, mix(0.42 + 0.2 * scale, 0.62, letter));
}

vec3 plateColor(vec3 p, vec3 n, vec3 v, vec2 uv, vec2 size, vec3 alb, float rough, float side, float ang, float back, float letter){
  float edge = max(min(size.x - abs(uv.x), size.y - abs(uv.y)), 0.0);
  vec3 up = normalize(p - W.sun);
  vec3 c = litBy(p + up * 400.0, n, v, alb, rough, 0.25, 1.0);
  // light of the gaps licking over the edge, more of it when the plate is open
  float fill = filled(up.y);
  float open = clamp(sin(ang), 0.0, 1.0);
  float lick = exp(-edge / 0.10) * 0.085 + exp(-edge / 0.5) * 0.008;
  float low = smoothstep(size.y, -size.y, uv.y);
  lick += open * low * 0.05;
  c += W.core * W.glow * fill * lick * (0.4 + alb * 4.0) * (1.0 - side);
  // the cut edges and the inside face look straight at it
  c += W.core * W.glow * fill * side * 0.34;
  // the paint drinks the light and gives it back
  c += letter * (1.0 - side) * mix(W.ball, vec3(1.0), 0.5) * W.glow * fill * 0.20 * W.afloat;
  c = mix(c, W.core * W.glow * fill * vec3(0.5, 0.42, 0.34), back);
  // warm light coming up from the water
  float wet = smoothstep(0.35, -0.7, n.y) * exp(-max(p.y, 0.0) / 26.0) * W.afloat;
  c += alb * W.ball * W.glow * wet * 0.5;
  return c;
}

vec3 corePlace(vec3 d, vec3 v, float ribs){
  vec3 dw = hullBack(d);
  float facing = clamp(dot(dw, v), 0.0, 1.0);
  float f = filled(dw.y);
  vec3 c = coreLight(d, facing) * f;
  // the skin of the liquid: a bright moving line
  float line = exp(-pow((dw.y - W.level) * 55.0, 2.0)) * step(-0.999, W.level);
  c += W.core * W.glow * line * 0.8;
  return c + vec3(0.0015, 0.0022, 0.003) * ribs;
}
