#import W from ../world.js
#import hash11, hash12, noise2, noise3, fbm2 from ./common.glsl
#import skyBase, ballAir from ./air.glsl
#import hullFar from ./hull.glsl
#import folds, torn from ./splash.glsl
#import lattice from ./dock.glsl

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

// the gate behind the water, as a bent ray finds it
vec3 gateSeen(vec3 p, vec3 d){
  float t = (-91.4 - p.x) / max(d.x, 0.04);
  vec3 q = p + d * max(t, 0.0);
  float rib = smoothstep(0.25, 0.55, abs(fract((q.y + 49.4) / 6.9 + 0.5) - 0.5) * 6.9) * smoothstep(0.2, 0.45, abs(fract(q.z / 8.4 + 0.5) - 0.5) * 8.4);
  vec3 wall = vec3(0.17, 0.185, 0.19) * (0.6 + 0.6 * noise2(q.zy * vec2(0.9, 0.12))) * mix(0.35, 1.0, rib);
  vec3 c = wall * (lattice(q, vec3(-1.0, 0.0, 0.0)) * 2.7 + W.amb * 1.1 + W.key * 0.50);
  return mix(c, skyBase(d), smoothstep(6.0, 6.8, q.y));
}

// everything in the dock as a bent ray finds it: the ball with its lines of light, the walls it lights, the floor, the night
vec3 dockSeen(vec3 p, vec3 d, float blur){
  if (d.x > 0.02) { return gateSeen(p, d); }
  vec3 oc = p - W.sun;
  float b = dot(oc, d);
  float h = sqrt(max(dot(oc, oc) - b * b, 0.0));
  float wide = max(-b * blur, 0.05);
  float hit = smoothstep(60.0 + wide, 60.0 - wide, h) * step(b, 0.0);
  float tw = (70.0 * sign(d.z) - p.z) / (d.z + 0.0001 * sign(d.z));
  float tf = (-50.0 - p.y) / min(d.y, -0.0001);
  float low = step(d.y, -0.0002) * step(tf, tw);
  vec3 q = p + d * mix(tw, tf, low);
  vec3 nw = mix(vec3(0.0, 0.0, -sign(d.z)), vec3(0.0, 1.0, 0.0), low);
  vec3 c = vec3(0.17, 0.17, 0.165) * (lattice(q, nw) + W.amb * 0.9 + W.key * 0.25);
  c = mix(c, skyBase(d), (1.0 - low) * smoothstep(3.0, 7.0, q.y));
  if (hit > 0.002) {
    float t = -b - sqrt(max(3600.0 - h * h, 0.0));
    vec3 e = normalize(oc + d * max(t, 0.0));
    c = mix(c, hullFar(e, max(wide * 1.5, 0.17), clamp(-dot(e, d), 0.0, 1.0)) + vec3(0.010, 0.011, 0.013) * W.glow, hit);
  }
  return c + ballAir(p, d, 140.0) * 0.6;
}

// where the water of one sheet is. y = height of the slit, t = seconds it has flown, way = (to the side, strength, number)
vec3 jetPlace(float y, float u, vec3 way, float T){
  float tongue = noise2(vec2(y * 0.17 + way.z * 71.0, way.z * 9.0));
  float finger = noise2(vec2(y * 0.95 + way.z * 37.0, way.z * 5.0 + 3.0));
  float hair = noise2(vec2(y * 3.1 + way.z * 17.0, way.z * 3.0 + 7.0));
  float t = u * max(T - 0.34 * pow(1.0 - tongue, 1.6), 0.0);
  float v = jetSpeed(y) * way.y * (0.42 + 0.80 * tongue + (0.45 * finger * finger + 0.07 * hair) * u);
  float fan = way.x * (0.75 + 0.5 * tongue) + (finger - 0.5) * 0.42 + (hair - 0.5) * 0.05 * u;
  return vec3(-90.9 - cos(fan) * v * t, y + ((finger - 0.5) * 7.0 + (tongue - 0.4) * 9.0) * t - 4.9 * t * t, sin(fan) * v * t);
}

// Clear water under pressure, torn open: the lantern light on the gate behind it is bent in every fold, and the ball is
// mirrored in it. q = place on the sheet in metres, s = metres flown, head = 1 at the very first water
vec4 jetColor(vec3 p, vec3 n0, vec3 au, vec3 av, vec2 q, float s, float head, vec3 eye){
  float h = torn(q);
  float need = 0.16 + 0.021 * min(s, 15.0) + 0.30 * smoothstep(0.84, 1.0, head);
  float a = smoothstep(need, need + clamp(fwidth(h) * 1.6, 0.006, 0.08), h);
  float in1 = clamp((h - need) / 0.075, 0.0, 1.0);
  float rim = 1.0 - in1;
  float k = folds(q);
  vec2 g = vec2(folds(q + vec2(0.04, 0.0)) - k, folds(q + vec2(0.0, 0.06)) - k) * vec2(25.0, 16.7);
  vec2 e = vec2(torn(q + vec2(0.03, 0.0)) - h, torn(q + vec2(0.0, 0.05)) - h) * vec2(33.0, 20.0);
  e = e / (length(e) + 0.15);
  vec3 tu = normalize(au);
  vec3 tv = normalize(av);
  vec3 rd = normalize(p - eye);
  float rod = sin(in1 * 3.14159) * rim;
  vec3 fold = tv * g.x + tu * g.y;
  vec3 edge = (tv * e.x + tu * e.y) * cos(in1 * 3.14159) * step(in1, 0.999);
  vec3 n = normalize(n0 * (-sign(dot(n0, rd))) - fold * 0.30 - edge * 1.1);
  vec3 through = normalize(rd - fold * 0.055 - edge * 0.38);
  vec3 L = normalize(W.sun - p);
  vec3 r = reflect(rd, n);
  float fr = 0.15 + 0.85 * pow(1.0 - clamp(-dot(rd, n), 0.0, 1.0), 4.0);
  // as soft as the picture is coarse, so that thin lines of light never break up into dots
  vec2 step1 = fwidth(q);
  float foot = step1.x + step1.y;
  vec3 c = dockSeen(p, through, clamp(0.002 + 0.006 * rim + foot * (0.06 + 0.5 * rim), 0.0, 0.03)) * mix(0.92, 0.78, rim) + dockSeen(p, r, clamp(0.018 + foot * 0.6, 0.0, 0.08)) * fr * 1.4;
  float beaten = fbm2(q * vec2(2.2, 1.0) + 3.0) * 0.75 + 0.25 * fbm2(q * vec2(9.0, 4.0));
  float fizz = noise2(q * vec2(46.0, 26.0)) * 0.5 + noise2(q * vec2(110.0, 60.0)) * 0.5;
  float w = smoothstep(0.72, 0.98, beaten + 0.16 * smoothstep(0.9, 0.0, s) + 0.16 * smoothstep(0.7, 1.0, head) + 0.16 * rod + 0.24 * (fizz - 0.5)) * 0.94;
  vec3 lamp = mix(W.ball, vec3(1.0, 0.95, 0.88), 0.35) * W.glow;
  c = mix(c, vec3(0.88, 0.92, 0.94) * (lamp * (0.25 + 0.85 * abs(dot(n, L))) * (0.6 + 0.8 * fizz) + W.amb * 0.5), w);
  // it glows a little where it is thick, lit from behind
  c += lamp * mix(vec3(0.34, 0.62, 0.66), vec3(0.86, 0.96, 0.84), smoothstep(0.55, 1.15, k)) * (0.03 + 0.22 * pow(clamp(dot(rd, L), 0.0, 1.0), 4.0)) * (0.25 + 0.75 * in1) * smoothstep(0.3, 1.05, k);
  float sp = clamp(dot(r, L), 0.0, 1.0);
  c += W.core * W.glow * (pow(sp, 90.0) * 0.55 + pow(sp, 14.0) * 0.07);
  return vec4(c, a);
}

// a drop in the dock: in it stands the whole place upside down, the ball too
vec3 dropInDock(vec3 p, vec2 uv, vec3 right, vec3 up, vec3 view, float blur){
  float s = clamp(length(uv), 0.0001, 0.999);
  vec3 side = (right * uv.x + up * uv.y) / s;
  float bend = 2.0 * (asin(s) - asin(s / 1.333));
  vec3 thro = normalize(view * cos(bend) - side * sin(bend));
  float c = sqrt(1.0 - s * s);
  vec3 n = normalize(side * s - view * c);
  float fr = 0.03 + 0.97 * pow(1.0 - c, 5.0);
  float rim = smoothstep(0.72, 0.99, s);
  vec3 r = reflect(view, n);
  vec3 L = normalize(W.sun - p);
  vec3 col = dockSeen(p, thro, blur + 0.10 * s * s * s) * (1.0 - 0.55 * rim) * (1.0 + 2.6 * (1.0 - s * s) * (1.0 - s * s));
  col = col * (1.0 - fr) + dockSeen(p, r, 0.05) * fr;
  float sp = clamp(dot(r, L), 0.0, 1.0);
  return col + W.core * W.glow * (pow(sp, 24.0) * 0.16 + pow(sp, 5.0) * 0.012);
}
