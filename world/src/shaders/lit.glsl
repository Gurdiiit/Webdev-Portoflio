#import W from ../world.js

// light of a ball lamp on a surface, c = cosine between the normal and the centre, s2 = (radius / distance)^2
float ballShare(float c, float s2){
  float s = sqrt(s2);
  // fully above the horizon: c * s2. Partly below: a smooth way down to nothing
  float k = smoothstep(-s, s, c);
  return mix(0.0, max(c, 0.0) * s2 + (1.0 - abs(c)) * s2 * s * 0.42, k);
}

// one surface under everything that shines in the film except the floodlights
vec3 litBy(vec3 p, vec3 n, vec3 v, vec3 albedo, float rough, float metal, float ao){
  vec3 amb = mix(W.ambLow, W.amb, n.y * 0.5 + 0.5);
  vec3 L = W.sun - p;
  float d2 = dot(L, L);
  L = L / sqrt(d2);
  float s2 = min(3600.0 / d2, 0.96);
  float e = ballShare(dot(n, L), s2);
  vec3 f0 = mix(vec3(0.04), albedo, metal);
  float nv = clamp(dot(n, v), 0.0, 1.0);
  float a = 1.0 - rough;
  vec3 fr = f0 + (max(vec3(a * a), f0) - f0) * pow(1.0 - nv, 5.0);
  vec3 r = reflect(-v, n);
  float ca = sqrt(1.0 - s2);
  float spread = 0.03 + rough * rough * 0.9;
  float cover = smoothstep(ca - spread, ca + spread * 0.35, dot(r, L)) / (1.0 + rough * rough * 3.0);
  vec3 dif = albedo * (1.0 - metal);
  vec3 c = dif * (amb * ao + W.ball * W.glow * e * ao);
  c += fr * W.ball * W.glow * cover * mix(ao, 1.0, 0.3);
  c += fr * mix(W.ambLow, W.skyLow, smoothstep(-0.3, 0.4, r.y)) * ao;
  float nl = clamp(dot(n, W.keyDir), 0.0, 1.0);
  vec3 hv = normalize(v + W.keyDir);
  float nh = clamp(dot(n, hv), 0.0, 1.0);
  float al = rough * rough + 0.002;
  float al2 = al * al;
  float dn = nh * nh * (al2 - 1.0) + 1.0;
  float sp = al2 / (3.14159 * dn * dn) * 0.25;
  c += W.key * nl * (dif + f0 * min(sp, 30.0));
  return c;
}
