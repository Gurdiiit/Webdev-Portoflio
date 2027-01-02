#import W from ../world.js
#import hash11, hash12, noise2, noise3, fbm2 from ./common.glsl
#import skyBase from ./air.glsl

// speed of water leaving a slit h metres under the sea
float jetSpeed(float y){ return sqrt(19.62 * max(1.0 - y, 0.5)); }

// water lit from behind the camera by the ball: n = normal, v = to the eye, thick = how much white is in it
vec3 waterLit(vec3 p, vec3 n, vec3 v, float white){
  vec3 L = normalize(W.sun - p);
  float d = length(W.sun - p);
  float s2 = min(3600.0 / (d * d), 0.9);
  float nl = clamp(dot(n, L), 0.0, 1.0);
  vec3 h = normalize(L + v);
  float sp = pow(clamp(dot(n, h), 0.0, 1.0), 60.0) * 3.0 + pow(clamp(dot(n, h), 0.0, 1.0), 12.0) * 0.35;
  float fr = 0.03 + 0.97 * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
  vec3 light = mix(W.ball, vec3(1.0, 0.95, 0.88), 0.45) * W.glow * pow(s2, 0.7) * 4.2;
  vec3 body = mix(vec3(0.020, 0.060, 0.064), vec3(0.84, 0.89, 0.90), white);
  return body * (light * (0.25 + 0.95 * nl) + W.amb * 0.35) + light * sp + skyBase(reflect(-v, n)) * fr * 0.8;
}

// the torn sheet: 1 where there is water, 0 in the holes. s = metres flown, y = where it left the gate
float sheetHole(vec2 q, float s){
  float a = noise2(vec2(q.x * 0.55, q.y * 0.30));
  float b = noise2(vec2(q.x * 1.9, q.y * 0.8) + 11.0);
  float c = noise2(vec2(q.x * 5.3, q.y * 2.3) + 37.0);
  return a * 0.45 + b * 0.35 + c * 0.2;
}
