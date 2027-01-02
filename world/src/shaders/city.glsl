#import W from ../world.js
#import hash11, hash12, noise2, fbm2 from ./common.glsl

// One block of flats, mostly asleep. q = metres along the wall and up, size = its width and height
vec3 blockColor(vec3 p, vec3 n, vec2 q, vec2 size, float id, float w){
  float side = 1.0 - step(0.5, n.y);
  float h1 = hash11(id * 13.1);
  float day = 1.0 - W.stars;
  vec3 wall = mix(vec3(0.34, 0.31, 0.28), vec3(0.25, 0.28, 0.31), h1);
  // by day you see that every house was painted another colour
  vec3 fresh = mix(mix(vec3(0.74, 0.66, 0.53), vec3(0.74, 0.74, 0.71), step(0.36, h1)), mix(vec3(0.60, 0.37, 0.27), vec3(0.46, 0.60, 0.63), step(0.84, h1)), step(0.70, h1));
  wall = mix(wall, fresh, day * 0.9) * (0.6 + 0.6 * hash11(id * 5.7));
  // daylight and sky
  float up = clamp(p.y / 90.0, 0.0, 1.0);
  vec3 amb = mix(W.ambLow, W.amb, 0.35 + 0.65 * up * 0.6 + 0.3 * n.y);
  float reach = smoothstep(-8.0, 14.0, p.y - W.reach);
  float nl = clamp(dot(n, normalize(W.keyDir + vec3(0.0, 0.0, 1.15 * day))), 0.0, 1.0);      // the light comes round the corner a little, or the whole shore would stand in its own shade
  vec3 c = wall * (amb * 0.8 + W.key * nl * reach);
  // windows: a grid of 3.2 m. Far away it becomes its own average
  vec2 cell = vec2(3.1, 3.3);
  vec2 g = q / cell;
  vec2 i = floor(g);
  vec2 f = fract(g) - 0.5;
  float sharp = clamp(1.6 - w * 0.55, 0.0, 1.0);
  float pane = smoothstep(0.36, 0.28, abs(f.x)) * smoothstep(0.34, 0.26, abs(f.y));
  float awake = W.awake * (0.4 + 1.5 * hash11(id * 3.3));
  float h = hash12(i + floor(id * 971.0));
  float lit = step(1.0 - awake, h);
  float tone = hash12(i * 1.7 + 9.0 + floor(id * 331.0));
  vec3 lamp = mix(vec3(1.0, 0.66, 0.34), vec3(0.78, 0.90, 1.0), step(0.72, tone)) * (0.35 + 0.9 * hash12(i + 3.0 + floor(id * 77.0)));
  float in1 = step(1.0, i.y) * side;
  vec3 near = lamp * lit * pane;
  vec3 far = vec3(0.95, 0.70, 0.45) * awake * 0.34;
  c = mix(c, c * 0.45, pane * sharp * in1 * 0.8);
  c += mix(far, near, sharp) * in1 * W.windows;
  // glass catches the morning
  float flash = pow(clamp(hash11(id * 41.0 + floor(q.y / 9.9)) - 0.25, 0.0, 1.0), 2.0);
  c += W.key * reach * side * pane * sharp * nl * flash * 1.6 * day;
  // street light from below
  c += wall * vec3(1.0, 0.62, 0.30) * W.street * exp(-p.y / 7.0) * (0.4 + 0.8 * hash11(floor(p.x / 31.0)));
  return c * (1.0 - 0.40 * day);
}

vec3 hillColor(vec3 p, vec3 n){
  float t = fbm2(p.xz * 0.004);
  vec3 a = vec3(0.10, 0.12, 0.10) * (0.7 + 0.6 * t);
  float reach = smoothstep(-60.0, 90.0, p.y - W.reach * 1.5);
  return a * (W.amb * 0.9 + W.key * clamp(dot(n, W.keyDir), 0.0, 1.0) * reach);
}

// a landmark: stone by day; at night lamps in the ground light it from below. glow = how much a surface shines by itself, on = how awake it is
vec3 landColor(vec3 p, vec3 n0, vec3 tint, float glow, vec3 lamp, float on){
  vec3 eye = normalize(cameraPosition - p);
  vec3 n = n0 * sign(dot(n0, eye) + 0.0001);
  float day = 1.0 - W.stars;
  float reach = smoothstep(-8.0, 14.0, p.y - W.reach);
  float nl = clamp(dot(n, normalize(W.keyDir + vec3(0.0, 0.0, 1.15 * day))), 0.0, 1.0);
  vec3 stone = tint * (0.86 + 0.28 * hash11(floor(p.y * 0.31) * 7.1 + floor(p.x * 0.11)));
  vec3 c = stone * (mix(W.ambLow, W.amb, 0.55 + 0.35 * n.y) * 0.8 + W.key * nl * reach);
  c *= 1.0 - 0.72 * day * step(0.3, glow);             // openings are dark by day
  float up = exp(-max(p.y - 4.0, 0.0) / 62.0);
  float face = 0.35 + 0.65 * clamp(n.z * 0.8 + 0.2 - n.y * 0.35, 0.0, 1.0);
  c += stone * lamp * W.windows * on * (0.16 + 0.62 * up) * face;
  c += lamp * glow * W.windows * on * 1.15;
  return c * (1.0 - 0.40 * day);
}
