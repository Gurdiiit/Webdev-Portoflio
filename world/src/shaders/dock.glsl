#import W from ../world.js
#import hash11, hash12, noise2, noise3, fbm2 from ./common.glsl
#import hullTurn, seams, filled, hullFar, turned from ./hull.glsl
#import ballShare from ./lit.glsl

// the ball standing between a place and a lamp
float ballShadow(vec3 p, vec3 L, float d){
  vec3 q = W.sun - p;
  float b = clamp(dot(q, L), 0.0, d);
  float h = length(q - L * b);
  float s = 0.6 + b * 0.02;
  return smoothstep(60.0 - s, 60.0 + s, h);
}

// one floodlight: at = where, aim = where it looks, cone = cosine of its half width
vec3 flood(vec3 p, vec3 n, vec3 v, vec3 alb, float rough, float metal, vec3 at, vec3 aim, float cone, float power){
  vec3 L = at - p;
  float d = length(L);
  L = L / d;
  float c = dot(-L, aim);
  float spot = smoothstep(cone - 0.10, cone + 0.12, c);
  float hot = 0.45 + 0.75 * smoothstep(cone, 1.0, c);
  float nl = clamp(dot(n, L), 0.0, 1.0);
  vec3 hv = normalize(L + v);
  float nh = clamp(dot(n, hv), 0.0, 1.0);
  float a = rough * rough + 0.003;
  float dn = nh * nh * (a * a - 1.0) + 1.0;
  float sp = min(a * a / (3.14159 * dn * dn) * 0.25, 20.0);
  vec3 f0 = mix(vec3(0.04), alb, metal);
  float fall = 6400.0 / (d * d + 1400.0) * ballShadow(p + n * 2.5, L, d);
  return vec3(0.90, 0.95, 1.0) * (power * spot * hot * nl * fall) * (alb * (1.0 - metal * 0.7) + f0 * sp);
}

// the melt falling into the top of the ball
vec3 spill(vec3 p, vec3 n, vec3 alb){
  vec3 L = vec3(-240.0, 80.0, 0.0) - p;
  float d = length(L);
  L = L / d;
  return W.core * 0.14 * W.spill * alb * (clamp(dot(n, L), 0.0, 1.0) * 0.9 + 0.1) * 500.0 / (d * d + 60.0) * ballShadow(p + n * 2.0, L, d - 8.0);
}

// light of all the lamps that has already bounced around the dock
vec3 bounce(vec3 p, vec3 n, float sum){
  float deep = smoothstep(8.0, -52.0, p.y);
  float up = n.y * 0.5 + 0.5;
  return vec3(0.52, 0.66, 0.82) * sum * mix(0.030, 0.062, deep) * (0.35 + 0.65 * up);
}

// how much of the sky and the walls the ball hides from a place
float ballAO(vec3 p, vec3 n){
  vec3 q = W.sun - p;
  float d2 = dot(q, q);
  float c = dot(n, q / sqrt(d2));
  return 1.0 - clamp(c * 0.6 + 0.4, 0.0, 1.0) * min(3600.0 / d2, 0.94);
}

// the lantern: light through the gaps, thrown on whatever stands around
vec3 lattice(vec3 p, vec3 n){
  vec3 q = p - W.sun;
  float d = length(q);
  vec3 dir = q / d;
  float c = clamp(dot(n, -dir), 0.0, 1.0);
  float s2 = min(3600.0 / (d * d), 0.95);
  float on = filled(dir.y);
  float open = clamp(sin(turned(dir, 0.5)), 0.0, 1.0);
  float s = seams(hullTurn(dir), 0.22 + 0.10 * max(d / 60.0 - 1.0, 0.0), open * 0.6);
  float flat1 = ballShare(dot(n, -dir), s2);
  float lines = s * c * pow(s2, 0.72) * on;
  return W.ball * W.glow * (flat1 * 0.20 + lines * 5.2);
}

vec3 wallStone(vec3 p, vec3 n, vec3 v, float id){
  float top = smoothstep(0.6, 0.9, n.y);
  float along = mix(p.x, p.z, step(0.5, abs(n.x)));
  vec2 q = mix(vec2(along, p.y), vec2(p.x, p.z), top);
  float big = fbm2(q * 0.06 + 7.0);
  float mid = fbm2(q * 0.42);
  float fine = noise2(q * 3.3);
  vec3 alb = vec3(0.30, 0.295, 0.28) * (0.55 + 0.55 * big + 0.28 * mid) * (0.9 + 0.2 * fine);
  // casts of 6 by 2.5 m, a darker line between them, and rust and lime running down
  vec2 g = q / vec2(6.0, 2.5);
  vec2 f = abs(fract(g) - 0.5) * vec2(6.0, 2.5);
  float line = smoothstep(0.03, 0.10, min(3.0 - f.x, 1.25 - f.y));
  alb *= mix(0.55, 1.0, line) * (0.88 + 0.24 * hash12(floor(g)));
  float run = noise2(vec2(along * 0.9, p.y * 0.035)) * noise2(vec2(along * 2.7, p.y * 0.09));
  alb = mix(alb, vec3(0.085, 0.060, 0.045), smoothstep(0.34, 0.62, run) * (1.0 - top) * 0.55);
  // the old water mark
  float tide = smoothstep(-4.0, -10.0, p.y + 2.5 * mid) * (1.0 - top * 0.5);
  alb = mix(alb, alb * vec3(0.56, 0.60, 0.60), tide);
  // lines painted on the quay, worn by wheels
  float yard = top * step(4.0, p.y) * smoothstep(0.34, 0.62, fbm2(q * 0.8) + 0.12);
  float az = abs(p.z);
  float mark = smoothstep(0.24, 0.16, abs(az - 99.5)) + smoothstep(0.24, 0.16, abs(az - 112.5)) * step(0.45, fract(p.x / 7.0));
  mark += smoothstep(0.2, 0.12, abs(abs(fract(p.x / 24.0) - 0.5) * 24.0 - 11.8)) * step(113.0, az) * step(az, 140.0);
  alb = mix(alb, vec3(0.50, 0.475, 0.38), clamp(mark, 0.0, 1.0) * yard * 0.8);
  return alb;
}

// what a wet floor mirrors: the ball, the lamps' haze, the dark
vec3 floorMirror(vec3 p, vec3 n, vec3 v, float blur){
  vec3 r = reflect(-v, n);
  vec3 oc = p - W.sun;
  float b = dot(oc, r);
  float h = sqrt(max(dot(oc, oc) - b * b, 0.0));
  float wide = max(-b * blur, 0.05);
  float hit = smoothstep(60.0 + wide, 60.0 - wide, h) * step(b, 0.0);
  float t = -b - sqrt(max(3600.0 - h * h, 0.0));
  vec3 d = normalize(oc + r * max(t, 0.0));
  return mix(W.skyLow * 0.10, hullFar(d, wide * 2.0, clamp(-dot(d, r), 0.0, 1.0)), hit);
}
