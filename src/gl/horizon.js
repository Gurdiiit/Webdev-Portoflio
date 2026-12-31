// The horizon behind the hero: the page's one line of light, bowed like the edge of
// something large, with the light rising behind it and the dark of the body below.
// It is drawn first, so the parts float in front of it. The same line is a flat DOM
// element while the page loads and once it has become the header's edge (see .edge in
// style.css); the numbers here are matched to that element so the two can swap.
import * as THREE from 'three';

const fragment = /* glsl */ `
precision highp float;
uniform vec2 uRes;       // the canvas, in CSS pixels
uniform float uY;        // the line's height at the middle of the screen, from the top
uniform float uSag;      // how far it falls away to the sides
uniform float uHalf;     // half its lit length, as a share of the width
uniform float uLine;     // the line's strength
uniform float uHalo;     // the strength of its halo
uniform float uTip;      // 0 = a horizon that fades out to its ends, 1 = a measure with a point of light at each end
uniform float uBloom;    // the light behind it
uniform vec3 uBloomBox;  // that light's width, height and how far its middle sits under the line
uniform float uShade;    // the dark under the line
uniform float uShadeTo;  // how far down the dark reaches
varying vec2 vUv;

vec4 over(vec4 under, vec4 top) { return top + under * (1.0 - top.a); }
vec4 lit(vec3 rgb, float a) { return vec4(rgb * a, a); }

void main() {
  vec2 p = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  float t = (p.x - 0.5 * uRes.x) / (0.7 * uRes.x);
  float curve = uY + 1.9 * uSag * t * t;
  float slope = 3.8 * uSag * t / (0.7 * uRes.x);
  float d = (p.y - curve) / sqrt(1.0 + slope * slope);   // below the line is positive
  float below = smoothstep(-0.75, 0.75, d);

  vec3 cool = vec3(0.804, 0.839, 1.0), warm = vec3(1.0, 0.882, 0.8);

  // the light behind: a soft dome, seen only above the line
  vec2 c = vec2(0.5 * uRes.x, uY + uBloomBox.z);
  float r = length((p - c) / (0.5 * uBloomBox.xy));
  vec3 b0 = vec3(0.941, 0.953, 1.0);
  vec4 dome = r < 0.3 ? mix(vec4(b0, 1.0), vec4(cool, 0.62), r / 0.3)
            : r < 0.6 ? mix(vec4(cool, 0.62), vec4(warm, 0.2), (r - 0.3) / 0.3)
            : mix(vec4(warm, 0.2), vec4(warm, 0.0), clamp((r - 0.6) / 0.4, 0.0, 1.0));
  vec4 col = lit(dome.rgb, dome.a * uBloom * (1.0 - below));

  // the body under the line, darkest where it meets the light
  float fall = clamp(1.0 - (p.y - uY + 4.0) / uShadeTo, 0.0, 1.0);
  col = over(col, lit(vec3(0.047, 0.051, 0.063), 0.95 * uShade * fall * below));

  // the line: cool on the left, white in the middle, warm on the right
  float span = max(1.0, 2.0 * uHalf * uRes.x);
  float u = (p.x - (0.5 - uHalf) * uRes.x) / span;
  vec3 l0 = cool, l1 = vec3(1.0), l2 = warm;
  vec4 soft = u <= 0.0 || u >= 1.0 ? vec4(l0, 0.0)
            : u < 0.3 ? vec4(l0, 0.55 * u / 0.3)
            : u < 0.5 ? mix(vec4(l0, 0.55), vec4(l1, 1.0), (u - 0.3) / 0.2)
            : u < 0.7 ? mix(vec4(l1, 1.0), vec4(l2, 0.55), (u - 0.5) / 0.2)
            : vec4(l2, 0.55 * (1.0 - u) / 0.3);
  float inside = clamp(min(u, 1.0 - u) * span + 0.5, 0.0, 1.0);
  vec4 hard = u < 0.5 ? mix(vec4(l0, 0.6), vec4(l1, 1.0), clamp(u * 2.0, 0.0, 1.0))
                      : mix(vec4(l1, 1.0), vec4(l2, 0.6), clamp(u * 2.0 - 1.0, 0.0, 1.0));
  hard.a *= inside;
  vec4 g = mix(soft, hard, uTip);
  float halo = 0.4 * exp(-d * d / 106.0);
  col = over(col, lit(g.rgb, min(1.0, g.a * halo * uHalo)));
  float core = 1.0 - smoothstep(0.3, 1.3, abs(d));
  col = over(col, lit(g.rgb, g.a * core * uLine));

  // the two points of light at the ends of the measure
  float te = uHalf / 0.7;
  float ye = uY + 1.9 * uSag * te * te;
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1.0 : 1.0;
    float r2 = length(p - vec2((0.5 + side * uHalf) * uRes.x, ye));
    vec3 tint = i == 0 ? cool : warm;
    float near = max(r2 - 5.0, 0.0), far = max(r2 - 10.0, 0.0);
    float glow = max(exp(-near * near / 40.5), 0.3 * exp(-far * far / 200.0));
    col = over(col, lit(tint, glow * uTip * uLine));
    col = over(col, lit(vec3(1.0), (1.0 - smoothstep(2.5, 3.5, r2)) * uTip * uLine));
  }

  // a grain of noise keeps the soft light from banding
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  col.rgb = max(vec3(0.0), col.rgb + n / 255.0 * step(0.002, col.a));
  gl_FragColor = col;
}`;

export class Horizon {
  constructor(renderer) {
    this.renderer = renderer;
    this.uniforms = {
      uRes: { value: new THREE.Vector2(1, 1) },
      uY: { value: 0 }, uSag: { value: 0 }, uHalf: { value: 0.1 },
      uLine: { value: 0 }, uHalo: { value: 0 }, uTip: { value: 0 },
      uBloom: { value: 0 }, uBloomBox: { value: new THREE.Vector3(1, 1, 0) },
      uShade: { value: 0 }, uShadeTo: { value: 300 },
    };
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: fragment,
        depthTest: false,
        depthWrite: false,
        // it is the first thing drawn, and writes its own alpha
        blending: THREE.NoBlending,
      }),
    );
    this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.mesh);
    this.camera = new THREE.Camera();
  }

  setSize(w, h) { this.uniforms.uRes.value.set(w, h); }

  // h: { on, y, sag, half, line, halo, tip, bloom, bw, bh, by, shade, shadeTo }
  render(h) {
    if (!h || !h.on) return;
    const u = this.uniforms;
    u.uY.value = h.y; u.uSag.value = h.sag; u.uHalf.value = h.half;
    u.uLine.value = h.line; u.uHalo.value = h.halo; u.uTip.value = h.tip;
    u.uBloom.value = h.bloom; u.uBloomBox.value.set(h.bw, h.bh, h.by);
    u.uShade.value = h.shade; u.uShadeTo.value = h.shadeTo;
    this.renderer.render(this.scene, this.camera);
  }
}
