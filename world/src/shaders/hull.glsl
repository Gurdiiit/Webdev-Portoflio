#import W from ../world.js
#import hash12, noise2, noise3, fbm2 from ./common.glsl

// The hull: 52 rows of plates laid like bricks. The same sums build the plates, draw the
// light between them in the water, and throw it on the walls.

vec3 hullTurn(vec3 d){                        // world direction to hull direction
  float ct = cos(W.tilt);
  float st = sin(W.tilt);
  vec3 a = vec3(ct * d.x + st * d.y, ct * d.y - st * d.x, d.z);
  float cs = cos(W.spin);
  float ss = sin(W.spin);
  return vec3(cs * a.x + ss * a.z, a.y, cs * a.z - ss * a.x);
}
vec3 hullBack(vec3 d){                        // hull direction to world direction
  float cs = cos(W.spin);
  float ss = sin(W.spin);
  vec3 a = vec3(cs * d.x - ss * d.z, d.y, cs * d.z + ss * d.x);
  float ct = cos(W.tilt);
  float st = sin(W.tilt);
  return vec3(ct * a.x - st * a.y, ct * a.y + st * a.x, a.z);
}

// how many plates a row has
float rowCount(float lat){ return max(6.0, floor(6.2831853 * cos(lat) * 60.0 / 4.6 + 0.5)); }

// how much of a stretch w around x is gap, when a gap g wide comes every p metres
float train(float x, float p, float g, float w){
  float a = (x + 0.5 * g + 0.5 * w) / p;
  float b = (x + 0.5 * g - 0.5 * w) / p;
  float ia = floor(a) * g + min(fract(a) * p, g);
  float ib = floor(b) * g + min(fract(b) * p, g);
  return clamp((ia - ib) / w, 0.0, 1.0);
}

// how far the plate at this world direction is turned open, in radians
float turned(vec3 c, float h){
  if (W.rip.y + W.rip.w + W.rip2.y + W.rip2.w + W.open < 0.0005) { return 0.0; }
  float s = acos(clamp(dot(c, W.tow), -1.0, 1.0));
  float a = W.rip.y * exp(-pow((s - W.rip.x) * 3.6, 2.0));
  a += W.rip.w * exp(-pow((s - W.rip.z) * 3.6, 2.0));
  a += W.rip2.y * exp(-pow((s - W.rip2.x) * 3.6, 2.0));
  a += W.rip2.w * exp(-pow((s - W.rip2.z) * 3.6, 2.0));
  a *= 0.55 + 0.9 * h;
  float q = W.open * 1.45 - (0.5 - 0.5 * c.y) - h * 0.14;
  a += 1.5 * smoothstep(0.0, 0.24, q);
  return min(a, 1.52);
}

// share of light against steel around the hull direction d, averaged over w metres
float seams(vec3 d, float w, float extra){
  float lat = asin(clamp(d.y, -1.0, 1.0));
  float row = clamp(floor((lat + 1.5707963) / 0.0604152), 0.0, 51.0);
  float latc = (row + 0.5) * 0.0604152 - 1.5707963;
  float n = rowCount(latc);
  float pw = 6.2831853 * cos(latc) * 60.0 / n;
  float a = atan(d.z, d.x) / 6.2831853 * n + 0.5 * mod(row, 2.0);
  float gh = 0.17 + 3.3 * extra;
  float h = train((lat + 1.5707963) * 60.0, 3.6249, gh, w);
  float v = train(a * pw, pw, 0.17, w);
  return 1.0 - (1.0 - h) * (1.0 - v);
}

// light inside, seen through an open place: a slow boiling surface
vec3 coreLight(vec3 d, float facing){
  float t = W.time * 0.12;
  float n = noise3(d * 7.0 + vec3(t, -t * 1.7, t * 0.6)) * 0.6 + noise3(d * 17.0 - vec3(t * 2.1, t, t)) * 0.4;
  float heat = 0.62 + 0.75 * n;
  vec3 c = W.core * heat * (0.45 + 0.55 * facing);
  return c * W.glow;
}

// how far up the light inside reaches at the height y (-1 to 1) of the ball
float filled(float y){ return 1.0 - smoothstep(W.level - 0.012, W.level + 0.012, y); }

// the hull as something far away or mirrored in water: world direction, averaging width
vec3 hullFar(vec3 dw, float w, float facing){
  vec3 d = hullTurn(dw);
  float open = clamp(sin(turned(dw, 0.5)), 0.0, 1.0);
  float s = seams(d, max(w, 0.05), open * 0.9);
  vec3 steel = W.amb * 0.10 + W.skyLow * 0.05;
  vec3 lit = W.core * W.glow * filled(dw.y) * (0.35 + 0.65 * facing);
  return mix(steel, lit, s);
}
