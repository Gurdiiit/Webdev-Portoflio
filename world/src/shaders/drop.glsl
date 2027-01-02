#import W from ../world.js
#import hash11, noise2 from ./common.glsl
#import skyBase, ballAir from ./air.glsl
#import hullFar from ./hull.glsl

// What lies in the direction r from the place p: the sun with its plates, the sky, the city's lights, the dark sea
// and the sun's path on it. Used for everything that is seen through a drop.
vec3 around(vec3 p, vec3 r, float blur){
  vec3 q = vec3(r.x, abs(r.y), r.z);
  float sea = smoothstep(0.004, -0.004, r.y);
  vec3 c = mix(skyBase(r), skyBase(q) * 0.35 + W.seaDeep, sea);
  float shore = exp(-pow(r.y / 0.008, 2.0)) * smoothstep(0.1, -0.2, r.z + 0.35 * abs(r.x));
  c += vec3(1.0, 0.68, 0.36) * shore * W.street * 1.3;
  vec3 oc = p - W.sun;
  oc.y = mix(oc.y, p.y - W.sun.y, sea);
  float b = dot(oc, q);
  float h = sqrt(max(dot(oc, oc) - b * b, 0.0));
  float near1 = max(-b, 1.0);
  float wide = near1 * blur;
  float hit = smoothstep(60.0 + wide, 60.0 - wide, h) * step(b, 0.0);
  float t = -b - sqrt(max(3600.0 - h * h, 0.0));
  vec3 d = normalize(oc + q * max(t, 0.0));
  vec3 hull = hullFar(d, max(wide * 1.5, 0.17), clamp(-dot(d, q), 0.0, 1.0)) + vec3(0.020, 0.022, 0.026) * W.glow;
  c = mix(c, hull * mix(1.0, 0.55, sea), hit);
  return c + ballAir(p, q, mix(2600.0, max(t, 0.0), hit)) * mix(1.0, 0.6, sea);
}

// a blob of water: uv on it (-1 to 1, 1 = its edge), the directions right and up at that place, and the way of the eye
vec3 dropColor(vec3 p, vec2 uv, vec3 right, vec3 up, vec3 view, float blur){
  float s = clamp(length(uv), 0.0001, 0.999);
  vec3 side = (right * uv.x + up * uv.y) / s;
  // the ray is bent towards the middle going in and again going out
  float bend = 2.0 * (asin(s) - asin(s / 1.333));
  vec3 thro = normalize(view * cos(bend) - side * sin(bend));
  float c = sqrt(1.0 - s * s);
  vec3 n = normalize(side * s - view * c);
  float fr = 0.02 + 0.98 * pow(1.0 - c, 5.0);
  float rim = smoothstep(0.72, 0.99, s);
  // it gathers the light like a burning glass
  vec3 col = around(p, thro, blur + 0.10 * s * s * s) * (1.0 - fr) * (1.0 - 0.55 * rim) * (1.0 + 3.2 * (1.0 - s * s) * (1.0 - s * s));
  col += around(p, reflect(view, n), blur + 0.05) * fr;
  return col;
}
