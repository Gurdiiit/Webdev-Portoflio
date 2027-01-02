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

// a surface colour seen from the camera: haze over distance, and the ball's glow in the air in front of it
vec3 throughAir(vec3 c, vec3 eye, vec3 p){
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

vec3 skyColor(vec3 rd){
  vec3 c = skyBase(rd);
  c += vec3(0.75, 0.87, 1.0) * starField(rd) * W.stars;
  c += W.mist * W.lampSum * 0.0052 * exp(-max(rd.y, 0.0) * 5.0);
  return c + ballAir(cameraPosition, rd, 2600.0);
}
