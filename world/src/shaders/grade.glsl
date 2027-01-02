#import hash12 from ./common.glsl

// scene light to screen: exposure, a film curve, a slight cold shadow and warm highlight, grain
vec3 develop(vec3 x, float exposure){
  vec3 c = max(x * exposure, vec3(0.0));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, vec3(l), 0.55 * smoothstep(1.2, 14.0, l));
  c = c * 0.62;
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  return clamp(c, 0.0, 1.0);
}
vec3 toScreen(vec3 c){
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(max(c, vec3(0.0031308)), vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}
vec3 grain(vec3 c, vec2 px, float t, float amount){
  float n = hash12(px + fract(t) * 517.3) + hash12(px * 1.37 + fract(t * 1.7) * 311.9 + 91.0) - 1.0;
  float l = dot(c, vec3(0.3, 0.6, 0.1));
  return c + n * (amount * (1.0 - 0.6 * l) + 0.5 / 255.0);
}
