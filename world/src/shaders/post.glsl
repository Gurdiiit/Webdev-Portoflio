#import W from ../world.js
#import hash12, noise2, fbm2 from ./common.glsl

// water running down the lens: where the picture is really taken from
vec2 wetLens(vec2 uv, float wet, float t, float aspect){
  vec2 q = vec2(uv.x * aspect, uv.y);
  float a = noise2(vec2(q.x * 11.0 + 1.3 * noise2(vec2(q.y * 3.0, t)), q.y * 1.5 - t * 2.1));
  float b = noise2(vec2(q.x * 31.0 + 2.0 * noise2(vec2(q.y * 5.0, t + 7.0)), q.y * 3.0 - t * 3.8));
  vec2 o = vec2(a - 0.5, (b - 0.5) * 0.8) * 0.075 + vec2(b - 0.5, a - 0.5) * 0.045;
  return uv + o * wet * wet;
}

// bubbles and foam over the whole picture, 0 none, 1 nothing else. at = where it comes from (0 bottom, 1 everywhere)
float foamWipe(vec2 uv, float k, float t, float aspect){
  vec2 q = vec2(uv.x * aspect, uv.y) * 3.2;
  q += 0.7 * vec2(noise2(q * 1.3 + t * 1.7), noise2(q * 1.3 - t * 1.9));
  float n = noise2(q * 1.2 + vec2(0.0, t * 2.2)) * 0.5 + noise2(q * 3.1 + vec2(0.0, t * 3.9)) * 0.3 + noise2(q * 8.3 + vec2(0.0, t * 6.0)) * 0.2;
  return smoothstep(1.0 - k * 1.25 - 0.12, 1.0 - k * 1.25 + 0.12, n);
}
vec3 foamTone(vec2 uv, float t, float aspect){
  vec2 q = vec2(uv.x * aspect, uv.y);
  float n = fbm2(q * 7.0 + vec2(0.0, t * 5.0));
  return mix(W.ball, vec3(0.9, 0.97, 1.0), 0.6) * W.glow * (0.55 + 0.9 * n) * 1.25 + W.amb * 0.35;
}
