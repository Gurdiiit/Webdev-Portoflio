#import W from ../world.js
#import hash11, hash12, noise2, fbm2 from ./common.glsl
#import skyBase, ballAir, waterGlow from ./air.glsl
#import hullFar from ./hull.glsl
#import cityMirror from ../city.js

float filledLow(){ return smoothstep(-0.9, -0.1, W.level); }

// How much the water steepens for wave number i (0 is 19 m long, each next one 0.73 as long)
float steep(float i){ return 0.022 + 0.062 * exp(-pow((i - 9.5) / 4.2, 2.0)); }

// Height and slope of the water. w = metres that one pixel covers: shorter waves are left out of
// the shape and come back as roughness. Returns height, slope x, slope z, left-out variance.
vec4 waves(vec2 p, float w){
  float len = 19.0;
  float h = 0.0;
  vec2 g = vec2(0.0);
  float miss = 0.0;
  vec2 q = p - W.drift;
  // wind is never even: patches of ruffled and of smooth water, and no wave runs quite straight
  float gust = noise2(q * vec2(0.011, 0.026) + W.time * 0.012) * 0.65 + noise2(q * vec2(0.037, 0.085) - W.time * 0.02) * 0.35;
  gust = 0.45 + 1.1 * smoothstep(0.2, 0.8, gust);
  q += 5.0 * (vec2(noise2(q * 0.045 + 4.0), noise2(q * 0.045 + 31.0)) - 0.5);
  for (int i = 0; i < 16; i++) {
    float fi = float(i);
    float an = 0.55 + 3.4 * (hash11(fi * 7.13 + 1.7) - 0.5) * (0.55 + fi * 0.05);
    vec2 d = vec2(cos(an), sin(an));
    float k = 6.2831853 / len;
    float s = W.chop * steep(fi) * mix(1.0, gust, smoothstep(2.0, 7.0, fi));
    float ph = dot(d, q) * k - W.time * sqrt(9.81 * k) + fi * 1.9;
    float e = exp(sin(ph) - 1.0);
    float f = 1.0 - smoothstep(0.2, 0.62, w / len);
    float sl = e * cos(ph) * s;
    h += f * (e - 0.42) * s / k;
    g += f * d * sl;
    miss += (1.0 - f * f) * s * s * 0.108;
    q += d * sl * len * 0.55 + vec2(d.y, -d.x) * len * 0.11 * sin(ph * 0.31 + fi);
    len *= 0.73;
  }
  return vec4(h, g, miss);
}

// radius of the ball where it stands in the water; nothing once it has left
float girth(){ return sqrt(max(3600.0 - W.sun.y * W.sun.y, 0.0)); }

// The water the ball pushes in front of it and the trough beside it, and the ring it leaves when it goes
float bow(vec2 p){
  vec2 q = p - W.sun.xz;
  float r = length(q);
  float out1 = max(r - girth(), 0.0);
  float front = q.x / max(r, 1.0);
  float v = clamp(W.speed / 6.0, 0.0, 1.4);
  float crest = exp(-out1 / 5.0) * smoothstep(-0.1, 1.0, front) * 2.1;
  float side = -exp(-out1 / 9.0) * exp(-pow(front * 2.2, 2.0)) * 0.8;
  float tail = exp(-out1 / 12.0) * smoothstep(0.3, 1.0, -front) * 0.7;
  float gone = W.sun.y - 14.0;
  float ring = exp(-pow((r - 60.0 - gone * 0.62) / 9.0, 2.0)) * 1.5 - exp(-pow((r - 38.0 - gone * 0.5) / 12.0, 2.0)) * 0.9;
  return (crest + side + tail) * v * v + ring * smoothstep(2.0, 30.0, gone) * (1.0 - smoothstep(60.0, 280.0, gone));
}

// white water, 0 to 1
float foam(vec2 p, float w){
  vec2 q = p - W.sun.xz;
  float r = length(q);
  float out1 = max(r - girth(), 0.0);
  float v = clamp(W.speed / 6.0, 0.0, 1.4);
  float front = q.x / max(r, 1.0);
  float gone = W.sun.y - 14.0;
  float a = (1.0 - smoothstep(30.0, 70.0, gone)) * exp(-out1 / (0.5 + 2.6 * v)) * (0.35 + 0.75 * v);
  a += v * exp(-out1 / 7.0) * smoothstep(0.1, 0.95, front) * 0.7 * (1.0 - smoothstep(4.0, 30.0, gone));
  a += 0.95 * smoothstep(64.0 + gone * 0.1, 46.0, r) * smoothstep(0.5, 12.0, gone) * (1.0 - smoothstep(40.0, 260.0, gone));
  float behind = -q.x;
  float lane = smoothstep(62.0, 40.0, abs(q.y) - behind * 0.04);
  a += v * lane * smoothstep(20.0, 60.0, behind) * exp(-behind / 140.0) * 0.62 * (1.0 - smoothstep(4.0, 60.0, gone));
  // along the breakwater
  float pier = max(abs(p.y - 80.0) - 5.4 - 1.3 * noise2(p * vec2(0.5, 0.0) + 3.0), 0.0);
  float along = smoothstep(-90.0, -80.0, p.x) * smoothstep(269.0, 262.0, p.x);
  float lap = 0.5 + 0.5 * sin(W.time * 1.1 + noise2(vec2(p.x * 0.11, 2.0)) * 9.0);
  a += along * exp(-pier / (0.35 + 0.5 * lap)) * (0.25 + 0.4 * lap);
  vec2 s = p - W.drift;
  float n = noise2(s * 1.7 + W.time * 0.2) * 0.5 + noise2(s * 4.1 - W.time * 0.25) * 0.3 + noise2(s * 9.3) * 0.2;
  float web = abs(noise2(s * 0.9 + W.time * 0.11) * 2.0 - 1.0);
  n = mix(n, 1.0 - web, 0.4);
  float soft = 0.10 + clamp(w * 0.35, 0.0, 0.5);
  return clamp(a, 0.0, 1.0) * smoothstep(1.0 - a - soft, 1.0 - a + soft, n) ;
}

// everything above the water as one ray from p sees it; blur = how wide the ray has become, in radians
vec3 above(vec3 p, vec3 r, float blur){
  vec3 c = skyBase(r);
  c = cityMirror(c, p, r, blur);
  vec3 oc = p - W.sun;
  float b = dot(oc, r);
  float h2 = dot(oc, oc) - b * b;
  float near = max(-b, 1.0);
  float wide = max(near * blur, 0.02);
  float h = sqrt(h2);
  float hit = smoothstep(60.0 + wide, 60.0 - wide, h) * step(b, 0.0);
  float t = -b - sqrt(max(3600.0 - h2, 0.0));
  vec3 d = normalize(oc + r * max(t, 0.0));
  float facing = clamp(-dot(d, r), 0.0, 1.0);
  c = mix(c, hullFar(d, wide * 1.6 / max(facing, 0.25), facing), hit);
  c += ballAir(p, r, mix(2600.0, max(t, 0.0), hit));
  // the breakwater stands between the near water and everything low behind it
  float tz = (85.0 - p.z) / min(r.z, -0.0001);
  float px = p.x + r.x * tz;
  float py = r.y * tz;
  float top = 1.5 + 1.1 * noise2(vec2(px * 0.55, 7.0)) + 0.5 * noise2(vec2(px * 1.7, 3.0));
  float pier = step(85.0, p.z) * smoothstep(-86.0, -84.0, px) * smoothstep(264.0, 262.0, px) * smoothstep(top + tz * blur + 0.1, top - tz * blur - 0.1, py);
  return mix(c, W.ambLow * 0.35, pier);
}

vec3 seaColor(vec3 p, vec3 eye, vec4 wv, float w, float grain){
  vec3 v = p - eye;
  float dist = length(v);
  vec3 rd = v / dist;
  vec2 g = wv.yz;
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  float sig = sqrt(wv.w + 0.00025);
  float c = clamp(-dot(rd, n), 0.0, 1.0);
  float fres = 0.02 + 0.98 * pow(1.0 - c, 5.0 * exp(-2.69 * sig)) / (1.0 + 22.7 * pow(sig, 1.5));

  vec2 dir = normalize(rd.xz);
  vec3 refl = vec3(0.0);
  float sum = 0.0;
  for (int i = 0; i < 5; i++) {
    float q = (float(i) - 2.0 + grain - 0.5) * 0.66;
    float wg = exp(-0.5 * q * q);
    vec2 sl = g + dir * q * sig + vec2(-dir.y, dir.x) * sig * 0.35 * sin(q * 5.0 + grain * 6.0);
    vec3 nn = normalize(vec3(-sl.x, 1.0, -sl.y));
    vec3 r = reflect(rd, nn);
    r = normalize(vec3(r.x, abs(r.y) + 0.003, r.z));
    refl += wg * above(p, r, 0.003 + sig * 0.28);
    sum += wg;
  }
  refl = refl / sum;

  // light inside the water
  vec3 t = refract(rd, n, 0.7519);
  vec3 q1 = p + t * 4.0;
  float away = max(length(q1 - W.sun) - 60.0, 0.0);
  float lit = filledLow();
  vec3 glow = W.seaLit * W.ball * W.glow * lit * (exp(-away * 0.085) * 0.34 + exp(-away * 0.022) * 0.05);
  vec3 under = W.seaDeep + W.amb * vec3(0.010, 0.022, 0.026) + glow;
  vec3 oc = p - W.sun;
  float b = dot(oc, t);
  float disc = b * b - dot(oc, oc) + 3600.0;
  float td = -b - sqrt(max(disc, 0.0));
  float seen = step(0.0, disc) * step(0.0, td);
  vec3 hd = normalize(oc + t * max(td, 0.0));
  vec3 hull = hullFar(hd, 0.35 + td * 0.14, 0.8) * exp(-max(td, 0.0) * vec3(0.20, 0.085, 0.10));
  under = mix(under, under * 0.6 + hull, seen * exp(-max(td, 0.0) * 0.06));

  vec3 col = mix(under, refl, clamp(fres, 0.0, 1.0));

  // foam takes the light of the ball and the sky
  float fo = foam(p.xz, w);
  vec3 L = W.sun + vec3(0.0, 10.0, 0.0) - p;
  float d2 = dot(L, L);
  float fe = min(3600.0 / d2, 1.0) * (0.35 + 0.65 * clamp(dot(normalize(L), n), 0.0, 1.0));
  vec3 fc = vec3(0.72, 0.78, 0.8) * (W.amb * 1.1 + W.ball * W.glow * lit * fe * 0.55 + W.key * clamp(W.keyDir.y, 0.0, 1.0));
  return mix(col, fc, fo * 0.85);
}


// the surface seen from below: a round window on the night, and around it a mirror of everything in the water
vec3 seaFromBelow(vec3 p, vec3 eye, vec4 wv){
  vec3 rd = normalize(p - eye);
  vec3 n = normalize(vec3(wv.y * 1.6, -1.0, wv.z * 1.6));
  float c = clamp(-dot(rd, n), 0.0, 1.0);
  vec3 t = refract(rd, n, 1.333);
  float out1 = step(0.01, dot(t, t));
  float fr = mix(1.0, 0.02 + 0.98 * pow(1.0 - c, 4.0), smoothstep(0.66, 0.74, c)) ;
  vec3 r = reflect(rd, n);
  vec3 oc = p - W.sun;
  float b = dot(oc, r);
  float h2 = dot(oc, oc) - b * b;
  float hit = smoothstep(61.5, 58.5, sqrt(h2)) * step(b, 0.0);
  float td = max(-b - sqrt(max(3600.0 - h2, 0.0)), 0.0);
  vec3 d = normalize(oc + r * td);
  vec3 mirror = mix(vec3(0.0), hullFar(d, 0.8 + td * (0.05 + 1.6 * sqrt(wv.w + 0.0006)), 0.7), hit) * exp(-td * vec3(0.0165, 0.0100, 0.0092)) + waterGlow(p, r, mix(300.0, td, hit));
  vec3 win = above(p + vec3(0.0, 0.3, 0.0), normalize(mix(vec3(0.0, 1.0, 0.0), t, out1)), 0.02) * 1.4;
  return mix(win, mirror, max(fr, 1.0 - out1));
}
