#import W from ../world.js
#import hash11, noise2, fbm2 from ./common.glsl
#import around from ./drop.glsl
#import skyBase from ./air.glsl

// A wave breaks on the round end of the breakwater and is thrown up, for less than half a second.
// u: 0 to 1 round the stones. v: 0 the last of the water, 1 the first, above 1 the drops that flew ahead. T: seconds since.
vec3 crown(float u, float v, float seed, float T){
  float a = -0.95 + (u - 0.5) * 2.9;
  float tongue = noise2(vec2(u * 7.5 + seed * 31.0, seed * 5.0));
  float finger = noise2(vec2(u * 27.0 + seed * 13.0, seed * 9.0 + 4.0));
  float hair = noise2(vec2(u * 110.0 + seed * 21.0, seed * 3.0)) * step(1.0001, v);
  float mid = 1.0 - 0.6 * pow(abs(u - 0.45) * 2.0, 2.0);
  float age = max(T - (1.0 - v) * min(T, 0.42), 0.0);
  float rise = (3.0 + 7.4 * tongue * tongue + (4.4 * finger * finger * finger + 0.9 * hair) * v) * mid;
  float r = 4.7 + 1.9 * hash11(seed * 7.0) + (mix(-0.9, 2.4, hash11(seed * 3.0 + 1.0)) + 2.0 * (tongue - 0.5)) * age;
  float side = ((u - 0.5) * 4.0 + 2.2 * (finger - 0.5) + 0.8 * (hair - 0.5)) * age;
  vec2 d = vec2(cos(a), sin(a));
  return vec3(260.0 + d.x * r - d.y * side, 1.2 + rise * age - 4.9 * age * age, 80.0 + d.y * r + d.x * side);
}

// how thick the sheet is, in long soft folds
float folds(vec2 q){ return noise2(q * vec2(1.1, 0.5)) + 0.30 * noise2(q * vec2(3.1, 1.3) + 11.0) + 0.05 * noise2(q * vec2(11.0, 5.0) + 5.0); }

// share of water at a place of the sheet, 0 in the holes
float torn(vec2 q){ return noise2(q * vec2(0.8, 0.5)) * 0.50 + noise2(q * vec2(2.3, 1.1) + 7.0) * 0.34 + noise2(q * vec2(6.5, 2.7) + 23.0) * 0.16; }

vec4 crownColor(vec3 p, vec3 n0, vec3 au, vec3 av, vec2 uv, float seed, float T, vec3 eye){
  vec2 q = vec2(uv.x * 15.0 + seed * 40.0, (1.0 - uv.y) * min(T, 0.42) * 15.0);
  float h = torn(q);
  float need = 0.20 + 0.30 * smoothstep(0.0, 1.0, uv.y) + 0.30 * smoothstep(0.90, 1.0, uv.y) + 0.30 * smoothstep(0.16, 0.0, uv.y) + 0.6 * smoothstep(0.14, 0.0, min(uv.x, 1.0 - uv.x)) + 0.55 * smoothstep(0.78, 1.5, T);
  float a = smoothstep(need, need + clamp(fwidth(h) * 1.6, 0.006, 0.08), h);
  float in1 = clamp((h - need) / 0.075, 0.0, 1.0);
  float rim = 1.0 - in1;
  float k = folds(q);
  vec2 g = vec2(folds(q + vec2(0.04, 0.0)) - k, folds(q + vec2(0.0, 0.06)) - k) * vec2(25.0, 16.7);
  vec2 e = vec2(torn(q + vec2(0.03, 0.0)) - h, torn(q + vec2(0.0, 0.05)) - h) * vec2(33.0, 20.0);
  e = e / (length(e) + 0.15);
  vec3 tu = normalize(au);
  vec3 tv = normalize(av);
  vec3 rd = normalize(p - eye);
  // a rim is a rope of water: it bends the light like a glass rod
  float rod = sin(in1 * 3.14159) * rim;
  vec3 fold = tu * g.x + tv * g.y;
  vec3 edge = (tu * e.x + tv * e.y) * cos(in1 * 3.14159) * step(in1, 0.999);
  vec3 n = normalize(n0 * (-sign(dot(n0, rd))) - fold * 0.30 - edge * 1.1);
  vec3 through = normalize(rd - fold * 0.030 - edge * 0.34);
  vec3 L = normalize(W.sun - p);
  float fr = 0.02 + 0.98 * pow(1.0 - clamp(-dot(rd, n), 0.0, 1.0), 5.0);
  // as soft as the picture is coarse, so that thin lines of light never break up into dots
  vec2 step1 = fwidth(q);
  float blur = clamp(0.0018 + 0.006 * rim + (step1.x + step1.y) * (0.03 + 0.45 * rim), 0.0, 0.03);
  vec3 c = around(p, through, blur) * mix(0.93, 0.80, rim) * (1.0 - fr) + (skyBase(reflect(rd, n)) + W.ball * W.glow * 0.16 * smoothstep(0.5, 0.95, dot(reflect(rd, n), L))) * fr;
  // the sun stands behind it: thick water drinks that light and glows
  float ahead = clamp(dot(rd, L), 0.0, 1.0);
  float thick = clamp(0.25 + 0.75 * in1, 0.0, 1.0) * smoothstep(0.35, 1.05, k);
  c += W.ball * W.glow * (0.10 + 0.30 * pow(ahead, 6.0)) * mix(vec3(0.34, 0.62, 0.66), vec3(0.86, 0.96, 0.84), smoothstep(0.55, 1.15, k)) * thick * (0.45 + 0.55 * smoothstep(1.0, 0.1, uv.y));
  // white where air is beaten into it
  float beaten = fbm2(q * vec2(2.2, 1.0) + 3.0) * 0.75 + 0.25 * fbm2(q * vec2(9.0, 4.0));
  float fizz = noise2(q * vec2(46.0, 26.0)) * 0.5 + noise2(q * vec2(110.0, 60.0)) * 0.5;
  float w = smoothstep(0.60, 0.86, beaten + 0.26 * smoothstep(0.4, 0.0, uv.y) + 0.10 * rod + 0.22 * (fizz - 0.5)) * 0.92;
  c = mix(c, vec3(0.90, 0.94, 0.96) * (mix(W.ball, vec3(1.0), 0.45) * W.glow * (0.30 + 0.75 * abs(dot(n, L)) * (0.5 + fizz)) + W.amb * 0.6), w);
  // glints
  float sp = clamp(dot(reflect(rd, n), L), 0.0, 1.0);
  c += W.core * W.glow * (pow(sp, 90.0) * 0.35 + pow(sp, 14.0) * 0.03);
  return vec4(c, a);
}
