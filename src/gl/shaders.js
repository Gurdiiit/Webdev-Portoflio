// Shaders for the work cards. One material per project, each with its own motion.
// Colours are authored in display space: the capture is converted once on sampling.

const common = /* glsl */ `
precision highp float;
uniform vec2 uSize;      // card size in px
uniform float uTime;
uniform float uHover;    // 0..1, eased
uniform float uIn;       // entrance 0..1
uniform float uHit;      // seconds since the card landed
uniform float uRadius;   // corner radius in px
uniform vec2 uMouse;     // pointer in card uv, eased
uniform vec2 uVel;       // pointer speed, card widths per second
uniform sampler2D uShot;
varying vec2 vUv;

float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return s;
}
vec3 shot(vec2 uv) { return pow(texture2D(uShot, uv).rgb, vec3(0.4545)); }
vec3 shotSoft(vec2 uv, float bias) { return pow(texture2D(uShot, uv, bias).rgb, vec3(0.4545)); }

// The capture sits in a 16:10 window in the middle of the card.
const vec2 INSET = vec2(0.80, 0.80 / 1.6);
vec2 insetHalf() { return vec2(INSET.x * uSize.x, INSET.y * uSize.x) * 0.5; }
vec2 insetUv(vec2 p) { vec2 h = insetHalf(); return p / (2.0 * h) + 0.5; }

float cardAlpha(vec2 p) {
  float d = sdBox(p, uSize * 0.5, uRadius);
  return 1.0 - smoothstep(-0.75, 0.75, d);
}
float ease(float t) { t = clamp(t, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
`;

export const plainVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// ---------- Khadi India: woven cloth ----------

const clothHeight = /* glsl */ `
float clothH(vec2 uv) {
  float asp = uSize.x / uSize.y;
  vec2 q = uv * vec2(asp, 1.0);
  float hang = 0.25 + 0.75 * pow(1.0 - uv.y, 1.3);
  float t = uTime;
  float h = sin(q.x * 5.5 + t * 1.2 + sin(q.y * 3.0 + t * 0.7) * 1.2) * 0.5
          + sin(q.x * 9.0 - t * 1.6 + q.y * 4.0) * 0.22
          + sin((q.x + q.y) * 3.2 + t * 0.9) * 0.35;
  h *= hang * (0.5 + 0.8 * uHover);
  vec2 m = uMouse * vec2(asp, 1.0);
  float d = distance(q, m);
  h += uHover * sin(d * 24.0 - t * 7.0) * exp(-d * 3.4) * (0.5 + min(length(uVel) * 2.5, 1.4));
  float dc = distance(q, vec2(0.5 * asp, 0.5));
  h += sin(dc * 15.0 - uHit * 9.0) * exp(-dc * 1.4) * exp(-uHit * 1.5) * 1.8;
  return h;
}
`;

export const clothVertex = /* glsl */ `
uniform vec2 uSize; uniform float uTime, uHover, uHit; uniform vec2 uMouse, uVel;
varying vec2 vUv;
${clothHeight}
void main() {
  vUv = uv;
  vec3 p = position;
  float e = 0.02;
  float h = clothH(uv);
  vec2 g = vec2(clothH(uv + vec2(e, 0.0)) - h, clothH(uv + vec2(0.0, e)) - h) / e;
  float loose = pow(1.0 - uv.y, 1.5);
  p.xy -= g * 0.0016 * (0.4 + loose);
  p.y -= loose * 0.006 * (1.0 + sin(uTime * 1.3 + uv.x * 6.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const clothFragment = /* glsl */ `
${common}
${clothHeight}
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float e = 0.004;
  float h = clothH(vUv);
  vec2 g = vec2(clothH(vUv + vec2(e, 0.0)) - h, clothH(vUv + vec2(0.0, e)) - h) / e;
  vec3 n = normalize(vec3(-g * 0.05, 1.0));
  vec3 L = normalize(vec3(-0.45, 0.6, 0.66));
  float diff = dot(n, L);

  // plain weave, one thread every few pixels, pulled along with the folds
  vec2 wp = (p + n.xy * 26.0) / 2.3;
  vec2 cell = floor(wp), f = fract(wp);
  float over = mod(cell.x + cell.y, 2.0);
  float thread = mix(sin(f.x * 3.14159), sin(f.y * 3.14159), over);
  float slub = noise(vec2(cell.y * 0.37, cell.x * 0.045)) * (1.0 - over) + noise(vec2(cell.x * 0.37, cell.y * 0.045)) * over;
  float weave = 0.9 + 0.1 * thread + (slub - 0.5) * 0.1;

  vec3 cloth = vec3(0.925, 0.885, 0.79);
  // selvedge: two woven bands near the left edge
  float bx = vUv.x * uSize.x + n.x * 20.0;
  float green = smoothstep(20.0, 22.0, bx) - smoothstep(34.0, 36.0, bx);
  float red = smoothstep(40.0, 41.5, bx) - smoothstep(45.0, 46.5, bx);
  cloth = mix(cloth, vec3(0.16, 0.36, 0.25), green * 0.9);
  cloth = mix(cloth, vec3(0.70, 0.13, 0.13), red * 0.9);

  // the capture is printed on the cloth, so it moves with it
  vec2 pp = p + n.xy * 26.0;
  vec2 suv = insetUv(pp);
  float sd = sdBox(pp, insetHalf(), 6.0) + (noise(pp * 0.4) - 0.5) * 2.0;
  float inkMask = 1.0 - smoothstep(-1.5, 1.5, sd);
  vec3 print = shot(clamp(suv, 0.0, 1.0));
  vec3 col = mix(cloth, print, inkMask * 0.96);

  col *= weave;
  col *= 0.8 + 0.32 * diff;
  col += pow(max(diff, 0.0), 14.0) * 0.05;
  // unroll from the top on entrance
  float roll = 1.0 - uIn;
  float cut = smoothstep(roll - 0.02, roll + 0.02, vUv.y + (noise(vec2(vUv.x * 30.0, 2.0)) - 0.5) * 0.01);
  float lip = smoothstep(0.12, 0.0, vUv.y - roll) * step(0.001, roll);
  col *= 1.0 - lip * 0.35;

  gl_FragColor = vec4(col, cardAlpha(p) * cut);
}
`;

// ---------- Tanjore: clay ----------

export const clayFragment = /* glsl */ `
${common}
uniform vec3 uTrail[8]; // x, y in px from the card centre, z = time of the press
float dents(vec2 p) {
  float h = 0.0;
  for (int i = 0; i < 8; i++) {
    vec3 d = uTrail[i];
    float age = uTime - d.z;
    float life = ease(1.0 - age / 5.5) * step(0.0, age);
    float push = ease(age / 0.12);
    float r = length(p - d.xy) / (0.075 * uSize.x);
    h += life * push * (-exp(-r * r) + 0.32 * exp(-(r - 1.3) * (r - 1.3) * 5.0));
  }
  return h;
}
float height(vec2 p) {
  float sd = sdBox(p, insetHalf() + 10.0, 14.0);
  float slab = (fbm(p * 0.011) - 0.5) * 0.5 + (noise(p * 0.22) - 0.5) * 0.045;
  float lipIn = smoothstep(18.0, 0.0, abs(sd)) * 0.22;      // a rolled lip around the tile
  return dents(p) * 1.15 + slab + lipIn;
}
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float e = 1.6;
  float h = height(p);
  vec3 n = normalize(vec3(-(height(p + vec2(e, 0.0)) - h) / e * 34.0, -(height(p + vec2(0.0, e)) - h) / e * 34.0, 1.0));
  vec3 L = normalize(vec3(-0.5, 0.62, 0.6));
  float diff = dot(n, L);

  float patchy = fbm(p * 0.006 + 4.0);
  vec3 clay = mix(vec3(0.66, 0.30, 0.19), vec3(0.80, 0.45, 0.30), patchy);
  clay *= 0.93 + 0.14 * noise(p * 0.9);
  clay = mix(clay, vec3(0.42, 0.17, 0.10), smoothstep(0.82, 0.9, noise(p * 0.13 + 9.0)) * 0.5);
  vec3 col = clay * (0.58 + 0.56 * diff);
  col += pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 18.0) * 0.07;
  col *= 1.0 + h * 0.35;

  // the capture is a glazed tile pressed into the slab
  vec2 hb = insetHalf();
  float sd = sdBox(p, hb, 9.0);
  float tile = 1.0 - smoothstep(-0.75, 0.75, sd);
  // presses reach the tile too: the picture bends and shades with them
  float dh = dents(p);
  vec2 dn = vec2(dents(p + vec2(3.0, 0.0)) - dh, dents(p + vec2(0.0, 3.0)) - dh) / 3.0;
  vec2 suv = insetUv(p + dn * 520.0);
  vec3 glaze = shot(clamp(suv, 0.0, 1.0));
  glaze *= 1.0 + dh * 0.22 - dot(dn, L.xy) * 9.0;
  glaze += pow(max(-dot(normalize(dn + 1e-5), L.xy), 0.0), 3.0) * length(dn) * 6.0;
  float inner = smoothstep(-16.0, 0.0, sd);                 // shade where the tile sits below the clay
  vec2 gd = vec2(sdBox(p + vec2(1.0, 0.0), hb, 9.0) - sd, sdBox(p + vec2(0.0, 1.0), hb, 9.0) - sd);
  glaze *= 1.0 - inner * (0.28 + 0.3 * max(dot(normalize(gd + 1e-4), -L.xy), 0.0));
  float sheen = exp(-pow((suv.x + suv.y * 0.6 - 0.55 - (uMouse.x - 0.5) * 0.5) * 3.2, 2.0));
  glaze += sheen * 0.07 * (0.4 + uHover);
  col = mix(col, glaze, tile);

  // entrance: the slab comes up out of the dark and settles
  col *= 0.35 + 0.65 * ease(uIn * 1.4);
  gl_FragColor = vec4(col, cardAlpha(p) * ease(uIn * 3.0));
}
`;

// ---------- Shiva Opticals: glass and a lens ----------

export const glassFragment = /* glsl */ `
${common}
vec2 coverUv(vec2 uv) {
  float rb = uSize.x / uSize.y;
  float s = rb / 1.6;                       // capture is 16:10, the card is narrower
  return vec2((uv.x - 0.5) * s + 0.5, uv.y);
}
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  vec2 suv = coverUv(vUv);

  // frosted, tinted pane
  vec2 jitter = (vec2(noise(p * 0.9), noise(p * 0.9 + 31.0)) - 0.5) * 0.006;
  vec3 far = shotSoft(suv + jitter, 4.5);
  vec3 tint = vec3(0.03, 0.17, 0.18);
  vec3 col = mix(far, tint, 0.36) * 0.9;
  float streak = sin((vUv.x * 1.3 + vUv.y) * 9.0 + (uMouse.x - 0.5) * 2.5);
  col += smoothstep(0.86, 1.0, streak) * 0.05;
  col += (noise(p * 1.7) - 0.5) * 0.016;

  // the lens
  vec2 lp = (uMouse - 0.5) * uSize;
  float R = 0.3 * uSize.y * (0.35 + 0.65 * ease(uIn * 1.2)) * (1.0 + 0.08 * uHover);
  vec2 dv = p - lp;
  float d = length(dv);
  float k = d / R;
  // soft shadow thrown by the lens
  col *= 1.0 - 0.35 * (1.0 - smoothstep(R * 0.96, R * 1.28, length(dv - vec2(8.0, -12.0))));
  if (k < 1.0) {
    vec2 dir = dv / R;
    float bulge = 1.0 - 0.34 * (1.0 - k * k);
    vec2 base = lp / uSize + 0.5;
    vec2 ca = dir * R / uSize * 0.016 * k * k;
    vec2 uvr = coverUv(base + dir * R / uSize * (bulge - 0.012));
    vec2 uvg = coverUv(base + dir * R / uSize * bulge);
    vec2 uvb = coverUv(base + dir * R / uSize * (bulge + 0.012));
    vec3 sharp = vec3(shot(uvr - ca).r, shot(uvg).g, shot(uvb + ca).b);
    sharp = mix(sharp, sharp * 1.06 + 0.015, 1.0);
    float rim = smoothstep(0.86, 1.0, k);
    sharp *= 1.0 - rim * 0.3;
    sharp += rim * 0.5 * pow(max(dot(normalize(dir + 1e-4), normalize(vec2(-0.6, 0.8))), 0.0), 3.0);
    sharp += exp(-dot(dir - vec2(-0.42, 0.5), dir - vec2(-0.42, 0.5)) * 26.0) * 0.32;
    float edge = 1.0 - smoothstep(R - 1.5, R, d);
    col = mix(col, sharp, edge);
  }
  // thin bright ring
  col += (1.0 - smoothstep(0.0, 1.6, abs(d - R))) * 0.35;

  col *= 0.25 + 0.75 * ease(uIn * 1.3);
  gl_FragColor = vec4(col, cardAlpha(p) * ease(uIn * 3.0));
}
`;

// ---------- Chothu Ram Sant Ram: brushed steel ----------

export const steelFragment = /* glsl */ `
${common}
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float fine = noise(vec2(p.x * 0.018, p.y * 2.1));
  float broad = noise(vec2(p.x * 0.005, p.y * 0.6 + 7.0));
  float brush = fine * 0.6 + broad * 0.4;
  vec3 col = mix(vec3(0.46, 0.49, 0.54), vec3(0.74, 0.77, 0.82), brush);
  col *= 0.7 + 0.3 * vUv.y;

  // a band of light that follows the pointer, stretched by the brushing
  float sweep = uMouse.x + (vUv.y - 0.5) * 0.22;
  float bx = vUv.x - sweep;
  float band = exp(-bx * bx * 34.0) * (0.55 + 0.6 * fine);
  float band2 = exp(-pow(bx + 0.34, 2.0) * 90.0) * 0.35 * (0.5 + 0.7 * broad);
  col += (band + band2) * vec3(0.95, 0.98, 1.0) * 0.5;

  // etched rule along the bottom edge
  float by = vUv.y * uSize.y;
  float px = vUv.x * uSize.x - 28.0;
  float tick = step(mod(px, 8.0), 1.0) * step(by, 22.0) * step(12.0, by);
  tick = max(tick, step(mod(px, 40.0), 1.2) * step(by, 30.0) * step(12.0, by));
  tick *= step(0.0, px) * step(px, uSize.x - 56.0);
  col = mix(col, col * 0.45, tick * 0.8);

  // red tab
  float tab = (1.0 - smoothstep(-0.5, 0.5, sdBox(p - vec2(-uSize.x * 0.5 + 44.0, uSize.y * 0.5 - 26.0), vec2(22.0, 5.0), 2.0)));
  col = mix(col, vec3(0.80, 0.13, 0.12), tab);

  // bolts
  vec2 hb = uSize * 0.5 - 24.0;
  vec2 bp = abs(p) - hb;
  float bd = length(bp);
  float bolt = 1.0 - smoothstep(7.0, 8.0, bd);
  vec2 bn = bp / 8.0;
  vec3 boltCol = vec3(0.62, 0.65, 0.70) * (0.75 + 0.5 * dot(bn, vec2(-0.6, 0.7))) + band * 0.3;
  boltCol *= 1.0 - 0.6 * (1.0 - smoothstep(0.6, 1.4, abs(bp.x + bp.y * 0.2)));
  col *= 1.0 - 0.3 * (1.0 - smoothstep(7.0, 12.0, length(bp - vec2(1.5, -2.5))));
  col = mix(col, boltCol, bolt);

  // the capture is a plate fixed to the sheet
  vec2 hbx = insetHalf();
  float sd = sdBox(p, hbx, 5.0);
  float shadow = 1.0 - smoothstep(-2.0, 22.0, sdBox(p - vec2(5.0, -9.0), hbx, 5.0));
  col *= 1.0 - shadow * 0.42;
  float plate = 1.0 - smoothstep(-0.75, 0.75, sd);
  vec3 img = shot(clamp(insetUv(p), 0.0, 1.0));
  img += band * 0.16 + band2 * 0.08;
  vec2 gd = vec2(sdBox(p + vec2(1.0, 0.0), hbx, 5.0) - sd, sdBox(p + vec2(0.0, 1.0), hbx, 5.0) - sd);
  float bevel = smoothstep(-3.0, 0.0, sd);
  img = mix(img, vec3(0.82, 0.85, 0.9) * (0.55 + 0.6 * dot(normalize(gd + 1e-4), vec2(-0.6, 0.75))), bevel * 0.85);
  col = mix(col, img, plate);

  gl_FragColor = vec4(col, cardAlpha(p) * ease(uIn * 2.5));
}
`;

// ---------- Woodizm Studio: poured resin on wood ----------

export const resinFragment = /* glsl */ `
${common}
uniform float uStir;
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  vec2 q = p / uSize.y;

  // walnut
  float grainWarp = fbm(q * vec2(1.4, 6.0) + 2.0);
  float ring = sin((q.y * 1.1 + grainWarp * 1.5 + q.x * 0.12) * 46.0);
  vec3 wood = mix(vec3(0.27, 0.15, 0.09), vec3(0.46, 0.27, 0.15), 0.5 + 0.5 * ring);
  wood *= 0.82 + 0.34 * fbm(q * vec2(60.0, 3.0));
  wood = mix(wood, vec3(0.16, 0.08, 0.05), smoothstep(0.93, 1.0, ring) * 0.4);

  // the river: a wavy diagonal channel
  float c = q.x * 0.62 + q.y + sin(q.x * 3.0 + 1.0) * 0.09 + (fbm(q * 2.4 + 3.0) - 0.5) * 0.3;
  float width = 0.25 + 0.04 * sin(q.x * 5.0);
  float bank = abs(c + 0.04) - width;
  // the pour runs along the channel on entrance
  float along = q.x - q.y * 0.5;
  float front = mix(-1.3, 1.4, ease(uIn)) + (noise(vec2(c * 8.0, 1.0)) - 0.5) * 0.12;
  float poured = smoothstep(front + 0.03, front - 0.03, along);
  float river = (1.0 - smoothstep(-0.008, 0.008, bank)) * poured;

  // resin colour: a slow flow, stirred around the pointer
  vec2 f = q * 2.3;
  float t = uTime * 0.07;
  vec2 mq = (uMouse - 0.5) * uSize / uSize.y;
  vec2 dm = q - mq;
  float sw = uStir * exp(-dot(dm, dm) * 10.0);
  f += vec2(-dm.y, dm.x) * sw * 4.0;
  vec2 w1 = vec2(fbm(f + vec2(t, -t * 0.7)), fbm(f + vec2(5.2 - t * 0.8, 1.3 + t)));
  float v = fbm(f + 2.4 * w1 + vec2(t * 1.5, 0.0));
  vec3 resin = mix(vec3(0.01, 0.14, 0.36), vec3(0.04, 0.50, 0.76), smoothstep(0.28, 0.7, v));
  float pearl = smoothstep(0.56, 0.8, fbm(f * 1.8 + 3.2 * w1 - t));
  resin = mix(resin, vec3(0.80, 0.94, 1.0), pearl * 0.85);
  // depth toward the banks and a glossy top coat
  resin *= 0.72 + 0.28 * smoothstep(0.0, -0.12, bank);
  float e = 0.01;
  float vx = fbm(f + 2.4 * w1 + vec2(t * 1.5 + e * 4.0, 0.0)) - v;
  float gloss = smoothstep(0.012, 0.03, vx) * 0.22;
  gloss += exp(-pow((q.x + q.y * 0.7 - (uMouse.x - 0.5) * 0.8) * 2.6, 2.0)) * 0.09;
  resin += gloss;

  vec3 col = mix(wood, resin, river);
  // meniscus: a bright line and a dark line where resin meets wood
  col += (1.0 - smoothstep(0.0, 0.012, abs(bank + 0.006))) * poured * 0.22;
  col *= 1.0 - (1.0 - smoothstep(0.0, 0.02, abs(bank - 0.01))) * poured * 0.3;
  // oiled finish on the wood
  col += (1.0 - river) * exp(-pow((q.x * 0.6 + q.y - 0.3 - (uMouse.y - 0.5) * 0.4) * 3.0, 2.0)) * 0.05;

  // the capture sits on top
  vec2 hb = insetHalf();
  float sd = sdBox(p, hb, 8.0);
  float shadow = 1.0 - smoothstep(-4.0, 30.0, sdBox(p - vec2(6.0, -12.0), hb, 8.0));
  col *= 1.0 - shadow * 0.5;
  float plate = 1.0 - smoothstep(-0.75, 0.75, sd);
  col = mix(col, shot(clamp(insetUv(p), 0.0, 1.0)), plate);

  gl_FragColor = vec4(col, cardAlpha(p) * ease(uIn * 4.0));
}
`;

// ---------- Pummy Wears: cut paper ----------

export const paperFragment = /* glsl */ `
${common}
float grain(vec2 p, float s) { return 0.95 + 0.07 * noise(p * 1.4 + s) + 0.03 * noise(vec2(p.x * 0.05 + s, p.y * 2.5)); }
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
float rough(vec2 p) { return (noise(p * 0.11) - 0.5) * 2.2; }

// lay one cut sheet over what is below, with its shadow
vec3 sheet(vec3 below, float sd, float sdShadow, vec3 colour, float lift) {
  float sh = 1.0 - smoothstep(-2.0, 10.0 + lift * 16.0, sdShadow);
  below *= 1.0 - sh * (0.16 + 0.12 * lift);
  float a = 1.0 - smoothstep(-0.75, 0.75, sd);
  float edge = smoothstep(-2.2, -0.2, sd);
  return mix(below, colour * (1.0 + edge * 0.05), a);
}

void main() {
  vec2 p = (vUv - 0.5) * uSize;
  float W = uSize.x, H = uSize.y;
  vec2 m = (uMouse - 0.5) * (0.25 + 0.75 * uHover);
  vec2 sway = vec2(sin(uTime * 0.6), cos(uTime * 0.5)) * 0.012;
  vec2 par = (m + sway) * 34.0;
  vec2 sdir = vec2(5.0, -8.0);

  // each sheet slides in from its own side
  float e1 = ease(uIn * 2.2), e2 = ease(uIn * 2.2 - 0.3), e3 = ease(uIn * 2.2 - 0.55), e4 = ease(uIn * 2.2 - 0.8), e5 = ease(uIn * 2.2 - 1.1);

  vec3 col = vec3(0.965, 0.93, 0.86) * grain(p, 0.0);

  // terracotta arch on the right
  vec2 o1 = par * 0.35 + vec2((1.0 - e1) * W, 0.0);
  vec2 a1 = p - o1 - vec2(W * 0.27, -H * 0.1);
  float arch = min(sdBox(a1 - vec2(0.0, -H * 0.2), vec2(W * 0.2, H * 0.36), 0.0), length(a1 - vec2(0.0, H * 0.16)) - W * 0.2) + rough(p);
  float archS = min(sdBox(a1 - sdir - vec2(0.0, -H * 0.2), vec2(W * 0.2, H * 0.36), 0.0), length(a1 - sdir - vec2(0.0, H * 0.16)) - W * 0.2);
  col = sheet(col, arch, archS, vec3(0.73, 0.33, 0.22) * grain(p, 3.0), 0.2);

  // teal hill, bottom left
  vec2 o2 = par * 0.6 + vec2(0.0, -(1.0 - e2) * H);
  vec2 a2 = p - o2 - vec2(-W * 0.3, -H * 0.72);
  float hill = length(a2 * vec2(0.72, 1.0)) - H * 0.52 + rough(p + 40.0);
  float hillS = length((a2 - sdir) * vec2(0.72, 1.0)) - H * 0.52;
  col = sheet(col, hill, hillS, vec3(0.13, 0.42, 0.42) * grain(p, 6.0), 0.35);

  // gold sun, top left
  vec2 o3 = par * 0.85 + vec2(-(1.0 - e3) * W * 0.6, (1.0 - e3) * H * 0.5);
  vec2 a3 = p - o3 - vec2(-W * 0.36, H * 0.3);
  float sun = length(a3) - H * 0.13 + rough(p + 80.0);
  col = sheet(col, sun, length(a3 - sdir) - H * 0.13, vec3(0.88, 0.66, 0.24) * grain(p, 9.0), 0.5);

  // a leaf strip, top right
  vec2 o4 = par * 1.05 + vec2((1.0 - e4) * W * 0.7, (1.0 - e4) * H * 0.4);
  vec2 a4 = rot(p - o4 - vec2(W * 0.4, H * 0.36), 0.6);
  float leaf = max(length(a4 - vec2(0.0, H * 0.1)) - H * 0.2, length(a4 + vec2(0.0, H * 0.1)) - H * 0.2) + rough(p + 120.0);
  vec2 a4s = rot(p - o4 - sdir - vec2(W * 0.4, H * 0.36), 0.6);
  float leafS = max(length(a4s - vec2(0.0, H * 0.1)) - H * 0.2, length(a4s + vec2(0.0, H * 0.1)) - H * 0.2);
  col = sheet(col, leaf, leafS, vec3(0.20, 0.50, 0.45) * grain(p, 12.0), 0.6);

  // the capture, pasted on top with a paper border
  vec2 o5 = par * 1.4 + vec2(0.0, -(1.0 - e5) * H * 1.2);
  float tilt = -0.035 + (1.0 - e5) * 0.2 + m.x * 0.03;
  vec2 a5 = rot(p - o5, tilt);
  vec2 hb = insetHalf();
  float frame = sdBox(a5, hb + 9.0, 3.0) + rough(p + 160.0) * 0.5;
  float frameS = sdBox(rot(p - o5 - sdir * 1.6, tilt), hb + 9.0, 3.0);
  col = sheet(col, frame, frameS, vec3(0.985, 0.975, 0.95) * grain(p, 15.0), 1.0);
  float pic = 1.0 - smoothstep(-0.75, 0.75, sdBox(a5, hb, 2.0));
  col = mix(col, shot(clamp(insetUv(a5), 0.0, 1.0)), pic);

  gl_FragColor = vec4(col, cardAlpha(p) * ease(uIn * 4.0));
}
`;
