#import W from ../world.js
#import hash12, hash22, noise2, fbm2 from ./common.glsl

vec3 skyBase(vec3 rd){
  float y = clamp(rd.y, 0.0, 1.0);
  float e = clamp(dot(rd.xz, W.east) * 0.5 + 0.5, 0.0, 1.0);
  vec3 high = mix(W.skyMid, W.skyTop, 1.0 - exp(-y * 2.6));
  vec3 low = mix(W.skyLow, W.skyEast, pow(e, W.eastTight));
  return mix(low, high, 1.0 - exp(-y * W.lowThin));
}

// what the air between ro and ro + rd * len sends to the eye when the ball shines into it
vec3 ballAir(vec3 ro, vec3 rd, float len){
  vec3 oc = ro - W.sun;
  float b = dot(oc, rd);
  float h = sqrt(max(dot(oc, oc) - b * b, 3000.0));
  float a0 = atan(b / h);
  float a1 = atan((b + len) / h);
  float far = exp(-(h - 54.77) * 0.016);
  return W.halo * W.glow * max(a1 - a0, 0.0) * (54.77 / h) * (0.25 + 0.75 * far);
}

// what the water between the eye and the distance len adds and takes
vec3 waterGlow(vec3 eye, vec3 rd, float len){
  vec3 deep = mix(vec3(0.0006, 0.0028, 0.0072), vec3(0.004, 0.018, 0.036), clamp(rd.y * 0.5 + 0.5, 0.0, 1.0));
  vec3 oc = eye - W.sun;
  float b = dot(oc, rd);
  float h = sqrt(max(dot(oc, oc) - b * b, 3200.0));
  float a = atan((b + min(len, 160.0)) / h) - atan(b / h);
  float near1 = exp(-(h - 56.57) * 0.026);
  vec3 tone = vec3(0.034, 0.050, 0.066) * near1 * near1 + vec3(0.002, 0.024, 0.076) * near1 + vec3(0.0002, 0.0032, 0.0150);
  return deep * (1.0 - exp(-len * 0.03)) + W.ball * W.glow * tone * max(a, 0.0) * (56.57 / h);
}
vec3 throughWater(vec3 c, vec3 eye, vec3 p){
  vec3 v = p - eye;
  float len = length(v);
  return c * exp(-len * vec3(0.0175, 0.0098, 0.0066)) + waterGlow(eye, v / len, len);
}

// a surface colour seen from the camera: haze over distance, and the ball's glow in the air in front of it
vec3 throughAir(vec3 c, vec3 eye, vec3 p){
  if (W.under > 0.5) { return throughWater(c, eye, p); }
  vec3 v = p - eye;
  float len = length(v);
  vec3 rd = v / len;
  float f = 1.0 - exp(-len * W.haze);
  vec3 hz = skyBase(normalize(vec3(rd.x, 0.03, rd.z)));
  vec3 lamps = W.mist * W.lampSum * 0.0052 * (1.0 - exp(-len / 260.0));
  return mix(c, hz, f) + ballAir(eye, rd, len) + lamps;
}

float starField(vec3 rd){
  vec2 uv = vec2(atan(rd.z, rd.x), asin(clamp(rd.y, -1.0, 1.0))) * 46.0;
  vec2 i = floor(uv);
  vec2 h = hash22(i);
  float m = hash12(i + 71.3);
  vec2 q = (uv - i - 0.15 - 0.7 * h) * vec2(cos(asin(clamp(rd.y, -1.0, 1.0))), 1.0) / 46.0;
  float r = max(W.pixel * 0.75, 0.00042);
  float mag = pow(m, 11.0) * 1.5;
  float tw = 0.75 + 0.25 * sin(W.real * (2.0 + 5.0 * h.x) + h.y * 40.0);
  return mag * tw * exp(-dot(q, q) / (r * r)) * smoothstep(0.02, 0.2, rd.y);
}

float cloudAt(vec3 rd){
  if (rd.y < 0.01) { return 0.0; }
  vec2 q = rd.xz / (max(rd.y, 0.0) + 0.13);
  q = vec2(q.x * 0.82 + q.y * 0.57, (q.y * 0.82 - q.x * 0.57) * 2.6) * 0.62 + vec2(W.real * 0.0016, 0.0);
  float a = fbm2(q + 1.6 * vec2(noise2(q * 0.7 + 3.0), noise2(q * 0.7 + 8.0)));
  float b = fbm2(q * vec2(1.3, 3.1) + 7.0);
  return smoothstep(0.46, 0.86, a * 0.72 + b * 0.36) * smoothstep(0.015, 0.16, rd.y) * (1.0 - 0.55 * smoothstep(0.35, 0.9, rd.y));
}

vec3 skyColor(vec3 rd){
  if (W.under > 0.5) { return waterGlow(cameraPosition, rd, 400.0); }
  vec3 c = skyBase(rd);
  float cl = cloudAt(rd);
  c += vec3(0.75, 0.87, 1.0) * starField(rd) * W.stars * (1.0 - cl);
  float to = clamp(dot(rd, W.keyDir) * 0.5 + 0.5, 0.0, 1.0);
  c = mix(c, c * 0.86 + W.cloud * (0.35 + 0.65 * to * to) , cl * 0.72);
  c += W.mist * W.lampSum * 0.0052 * exp(-max(rd.y, 0.0) * 5.0);
  return c + ballAir(cameraPosition, rd, 2600.0);
}
