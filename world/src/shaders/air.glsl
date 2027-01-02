#import W from ../world.js
#import hash12, hash22, noise2, fbm2 from ./common.glsl
#import cloudTex, milkyTex from ../skytex.js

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

// One ring of stars round the pole. The sky turns about the pole star, 28.6 degrees up in the north, as it stands over Delhi.
// de = angle from the pole, ra = angle round it, rows = rings in one radian, back = how many places behind this one to look for a star whose trail ends here
vec3 starAt(float de, float ra, float rows, float back, float rare, float size, float flare){
  float i = floor(de * rows);
  float mid = (i + 0.5) / rows;
  float n = floor(6.2831853 * sin(mid) * rows) + 1.0;
  float cw = 6.2831853 / n;
  float j0 = floor(ra / cw) - back;
  float j = j0 - n * floor(j0 / n);
  vec2 h = hash22(vec2(i, j) + rows);
  float m = hash12(vec2(j + 71.3, i * 1.7 + rows));
  float dd = de - (i + 0.15 + 0.7 * h.y) / rows;
  float da = ra - (j0 + 0.15 + 0.7 * h.x) * cw;
  da = (da - clamp(da, 0.0, W.trail)) * sin(mid);
  float mag = pow(m, rare);
  float r = max(W.pixel * 0.72, 0.00040) * size * (0.8 + 0.5 * mag);
  float q = (dd * dd + da * da) / (r * r);
  float beat = W.real * (1.6 + 5.0 * h.x) + h.y * 40.0;
  float tw = 0.72 + 0.28 * sin(beat) * sin(beat * 0.37 + 2.0);
  vec3 tone = mix(vec3(1.0, 0.80, 0.60), vec3(0.66, 0.80, 1.0), smoothstep(0.1, 0.62, hash12(vec2(j, i + 9.0))));
  tone *= 1.0 + 0.22 * vec3(sin(beat * 1.9), sin(beat * 1.9 + 2.1), sin(beat * 1.9 + 4.2)) * step(3.0, size + 1.5);
  return tone * mag * tw * flare * (exp(-q) + 0.020 * (size - 1.0) * exp(-sqrt(q) * 0.55));
}

vec3 starField(vec3 rd){
  float up = smoothstep(0.015, 0.16, rd.y);
  vec3 c = vec3(0.0);
  if (up > 0.0) {
    float de = acos(clamp(dot(rd, vec3(0.0, 0.47869, -0.87798)), -0.9999, 0.9999));
    float ra = atan(rd.y * 0.87798 + rd.z * 0.47869, rd.x) + 3.14159265 - W.real * 0.00022;
    // where the visitor points, the stars wake up
    float aim = 1.0 - dot(rd, W.point);
    float flare = 1.0 + W.pointed * 2.2 * exp(-aim * 260.0);
    c += starAt(de, ra, 52.0, 0.0, 9.0, 1.0, flare) * 1.5;
    c += starAt(de, ra, 13.0, 0.0, 4.2, 1.7, flare) * 2.6;
    if (W.trail > 0.001) {
      for (int k = 1; k < 9; k++) { c += starAt(de, ra, 52.0, float(k), 9.0, 1.0, 1.0) * 1.1; }
      c += starAt(de, ra, 13.0, 1.0, 3.4, 1.6, 1.0) * 2.0;
      c += starAt(de, ra, 13.0, 2.0, 3.4, 1.6, 1.0) * 2.0;
    }
    // the Milky Way leans over the city
    float la = asin(clamp(dot(rd, vec3(0.7431, 0.5150, 0.4274)), -1.0, 1.0));
    float lo = atan(dot(rd, vec3(0.0, 0.6387, -0.7695)), dot(rd, vec3(0.6692, -0.5718, -0.4746)));
    float mw = milkyTex(lo, la);
    c += mix(vec3(0.012, 0.030, 0.070), vec3(0.060, 0.074, 0.105), mw) * mw * mw * 1.3;
  }
  return c * up;
}

// a shooting star from a to b. a.w = when it began on the world's clock, b.w = how long it takes: when the world stands still, so does it
float meteor(vec3 rd, vec4 a, vec4 b){
  float age = (W.time - a.w) / max(b.w, 0.01);
  if (age < 0.0 || age > 1.9) { return 0.0; }
  vec3 n = normalize(cross(a.xyz, b.xyz));
  float off = dot(rd, n);
  if (abs(off) > 0.05) { return 0.0; }
  float u = atan(dot(rd, cross(n, a.xyz)), dot(rd, a.xyz)) / acos(clamp(dot(a.xyz, b.xyz), -1.0, 1.0));
  float head = 1.0 - pow(1.0 - clamp(age, 0.0, 1.0), 1.5);
  float tail = clamp((u - head + 0.62) / 0.62, 0.0, 1.0) * step(u, head) * smoothstep(-0.02, 0.10, u);
  float r = max(W.pixel * 0.8, 0.00045);
  float w = r * (0.5 + 1.1 * tail);
  float gone = exp(-max(age - 0.75, 0.0) * 5.0) * smoothstep(0.0, 0.12, age);
  float line = tail * tail * tail * (exp(-off * off / (w * w)) + 0.05 * exp(-abs(off) / (r * 7.0)));
  float q = (off * off + pow((u - head) * 0.4, 2.0) ) / (r * r);
  return (line * 2.6 + 3.0 * exp(-q * 0.28) * (1.0 - smoothstep(0.85, 1.1, age))) * gone;
}

// clouds in the colours of the hour: what they hide, and what they send. blur = radians that one sample covers
vec4 cloudLight(vec3 rd, float blur){
  vec4 t = cloudTex(rd, blur);
  float to = clamp(dot(rd, W.keyDir) * 0.5 + 0.5, 0.0, 1.0);
  vec3 c = W.cloudLow * (0.35 + 0.65 * t.z) + W.cloud * t.y * (0.65 + 0.6 * to * to);
  // by day the sky to the left of the sun stays clear down to the roofs: that is where the words stand
  float left = smoothstep(0.26, 0.50, W.east.y * rd.x - W.east.x * rd.z) * smoothstep(0.035, 0.11, rd.y) * (1.0 - W.stars);
  float low = W.cloudy + left * 1.1;
  float a = smoothstep(low, low + 0.55, t.x + 0.08);
  return vec4(c, a * W.cloudMost);
}

vec3 skyColor(vec3 rd){
  if (W.under > 0.5) { return waterGlow(cameraPosition, rd, 400.0); }
  vec3 c = skyBase(rd);
  vec3 wob = vec3(noise2(rd.xy * 190.0 + rd.z * 60.0) - 0.5, noise2(rd.yz * 190.0 + rd.x * 60.0) - 0.5, 0.0) * 0.0030;
  vec4 cl = cloudLight(normalize(rd + vec3(wob.x, wob.y, wob.x * 0.6)), W.pixel);
  if (W.stars > 0.01) {
    c += (starField(rd) + vec3(0.86, 0.94, 1.0) * (meteor(rd, W.metA0, W.metB0) + meteor(rd, W.metA1, W.metB1))) * W.stars * (1.0 - cl.w);
  }
  c = mix(c, cl.xyz, cl.w);
  c += W.mist * W.lampSum * 0.0052 * exp(-max(rd.y, 0.0) * 5.0);
  return c + ballAir(cameraPosition, rd, 2600.0);
}
