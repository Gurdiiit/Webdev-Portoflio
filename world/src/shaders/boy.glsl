#import W from ../world.js
#import litBy from ./lit.glsl

vec3 boyColor(vec3 p, vec3 n, vec3 v, vec3 alb, float rough, float metal, float band, float skin, vec3 lamp, float power){
  // the lime glows a little in cold light, as real hi-vis cloth does
  float lime = smoothstep(0.25, 0.5, alb.g - alb.b) * (1.0 - skin);
  vec3 c = litBy(p, n, v, alb, max(rough, 0.2), metal, 1.0);
  c += alb * lime * (W.amb * (0.16 + 0.60 * W.stars) + W.key * 0.05);
  // thin skin at the edge lets the warm light through
  vec3 L = normalize(W.sun - p);
  float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5) * clamp(dot(L, -v) * 0.7 + 0.45, 0.0, 1.0);
  c += W.ball * W.glow * rim * (0.05 + alb * 0.55 + skin * vec3(0.16, 0.05, 0.02));
  // one floodlight in the dock
  vec3 D = lamp - p;
  float d = length(D);
  D = D / d;
  float nl = clamp(dot(n, D), 0.0, 1.0);
  vec3 hv = normalize(D + v);
  float sp = pow(clamp(dot(n, hv), 0.0, 1.0), mix(90.0, 8.0, rough)) * (1.0 - rough * 0.8);
  vec3 cold = vec3(0.90, 0.95, 1.0) * power;
  c += cold * nl * (alb * (1.0 + 0.7 * lime) + 0.10 * sp + metal * sp * 0.8);
  // the reflective bands send it straight back
  float back = pow(clamp(dot(v, D) * 0.5 + 0.5, 0.0, 1.0), 5.0);
  c += cold * band * nl * (0.7 + 2.6 * back);
  return c;
}
