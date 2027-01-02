#import W from ../world.js
#import hash12, hash11, noise2, fbm2, noise3 from ./common.glsl
#import litBy from ./lit.glsl

// shadow of the boy on the stone: five balls standing in the light of the big one
float shade1(vec3 p, vec3 n, vec4 ball, vec3 L, float open){
  vec3 d = ball.xyz - p;
  float l = length(d);
  float c = dot(d / l, L);
  float a = ball.w / l;
  float s = smoothstep(open - a * 0.9, 1.0, c) * clamp(a * a * 2.6, 0.0, 1.0);
  float ao = a * a * clamp(dot(d / l, n) * 0.5 + 0.5, 0.0, 1.0) * 0.55;
  return (1.0 - clamp(s, 0.0, 0.92)) * (1.0 - clamp(ao, 0.0, 0.8));
}

vec3 stoneColor(vec3 p, vec3 n, vec3 v, float shadow){
  float top = smoothstep(0.6, 0.9, n.y);
  vec2 q = mix(vec2(p.x, p.y), vec2(p.x, p.z), top);
  float big = fbm2(q * 0.55 + 3.0);
  float fine = fbm2(q * 5.5);
  float slab = abs(fract(p.x / 3.2) - 0.5) * 3.2;
  float id = floor(p.x / 3.2);
  float joint = smoothstep(0.022, 0.05, 1.6 - slab);
  vec3 alb = vec3(0.15, 0.146, 0.138) * (0.72 + 0.5 * big) * (0.86 + 0.28 * hash11(id * 3.7)) * (0.8 + 0.4 * fine);
  float wet = smoothstep(0.40, 0.62, big + 0.10 * hash11(id * 9.1) - 0.05) * top;
  float lowwet = smoothstep(1.6, 0.4, p.y);
  wet = max(wet * 0.95, lowwet);
  alb *= mix(1.0, 0.42, wet) * mix(0.25, 1.0, joint);
  float pool = smoothstep(0.58, 0.72, big) * top;
  float rough = mix(mix(0.78, 0.34, wet), 0.05, pool);
  vec2 e = vec2(0.02, 0.0);
  float hx = fbm2((q + e.xy) * 5.5) - fine;
  float hy = fbm2((q + e.yx) * 5.5) - fine;
  vec3 nn = normalize(n + vec3(-hx, 0.0, -hy) * mix(2.2, 0.0, pool) * top);
  return litBy(p, nn, v, alb, rough, 0.0, mix(0.4, 1.0, joint)) * shadow;
}

vec3 podColor(vec3 p, vec3 n, vec3 v, float deep, float id){
  float fine = fbm2(p.xy * 2.1 + p.z * 1.7 + id * 20.0);
  float pit = noise3(p * 7.0 + id * 9.0);
  vec3 alb = vec3(0.115, 0.112, 0.106) * (0.55 + 0.9 * fine) * (0.7 + 0.6 * hash11(id * 77.0)) * (0.75 + 0.5 * pit);
  float tide = smoothstep(1.7, 0.5, p.y + 0.5 * fine);
  alb = mix(alb, vec3(0.022, 0.028, 0.021), tide * 0.9);
  float rough = mix(0.82, 0.22, tide);
  float ao = deep * smoothstep(-1.6, 1.9, p.y);
  return litBy(p, n, v, alb, rough, 0.0, ao);
}
