// The camera's back: renderer, lens, bloom and development.
import { HalfFloatType, PerspectiveCamera, RenderPipeline, Scene, Vector2, Vector3, WebGPURenderer, NoToneMapping } from 'three/webgpu';
import { Fn, If, Loop, interleavedGradientNoise, pass, screenCoordinate, screenUV, uniform, vec2, vec3, vec4, length, smoothstep, float, fract, max, mix } from 'three/tsl';
import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js';
import { W } from './world.js';
import { hash12 } from './shaders/common.glsl';
import { develop, grain, toScreen } from './shaders/grade.glsl';
import { foamTone, foamWipe, wetLens } from './shaders/post.glsl';

export async function createStage(canvas, { webgl = false, samples = 4 } = {}) {
  const renderer = new WebGPURenderer({ canvas, antialias: false, forceWebGL: webgl, powerPreference: 'high-performance' });
  renderer.toneMapping = NoToneMapping;
  await renderer.init();
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 16 / 9, 0.1, 40000);
  const look = {
    exposure: uniform(1), bloom: uniform(0.35), grain: uniform(0.022), black: uniform(0), vignette: uniform(0.25),
    wet: uniform(0), foam: uniform(0), zoom: uniform(0),     // water on the lens, foam over it, smear of a fast move
  };
  const heart = uniform(new Vector2(0.5, 0.5)), aspect = uniform(1.78), tmp = new Vector3();
  const p = pass(scene, camera, { samples, type: HalfFloatType });
  const image = p.getTextureNode();
  const glow = bloom(image, 1, 0.75, 1.0);
  glow.smoothWidth.value = 1.2;
  const pipeline = new RenderPipeline(renderer);
  pipeline.outputColorTransform = false;
  pipeline.outputNode = Fn(() => {
    const at = screenUV.toVar();
    If(look.wet.greaterThan(0.001), () => { at.assign(wetLens(at, look.wet, W.real, aspect)); });
    const c = vec3(0).toVar();
    If(look.zoom.greaterThan(0.002), () => {
      const k = interleavedGradientNoise(screenCoordinate.xy);
      Loop(9, ({ i }) => { c.addAssign(image.sample(at.sub(0.5).mul(float(1).sub(look.zoom.mul(float(i).add(k).div(9)))).add(0.5)).rgb); });
      c.divAssign(9);
    }).Else(() => { c.assign(image.sample(at).rgb); });
    c.addAssign(glow.sample(at).rgb.mul(look.bloom));
    // light through the gaps, seen on its way: the bright places drawn out from the middle of the ball
    If(W.shafts.greaterThan(0.002), () => {
      const k = hash12(screenCoordinate.xy.add(fract(W.real).mul(211))), way = at.sub(heart).toVar(), side = vec2(way.y.negate(), way.x).toVar(), sum = vec3(0).toVar();
      Loop(22, ({ i }) => {
        const u = float(i).add(k).div(22), s = image.sample(at.sub(way.mul(u.mul(0.42))).add(side.mul(fract(float(i).mul(0.618).add(k)).sub(0.5).mul(u).mul(0.11)))).rgb;
        sum.addAssign(max(s.sub(0.9), vec3(0)).min(6).mul(u.oneMinus()));
      });
      c.addAssign(sum.mul(vec3(1, 0.86, 0.66)).mul(W.shafts).mul(0.016));
    });
    If(look.foam.greaterThan(0.002), () => { c.assign(mix(c, foamTone(at, W.real, aspect), foamWipe(at, look.foam, W.real, aspect))); });
    c.assign(develop(c, look.exposure));
    const d = length(screenUV.sub(0.5));
    c.mulAssign(smoothstep(0.95, 0.35, d).mul(look.vignette).add(look.vignette.oneMinus()));
    c.mulAssign(look.black.oneMinus());
    return vec4(grain(toScreen(c), screenCoordinate.xy, W.real, look.grain), 1);
  })();
  let w = 0, h = 0, dpr = 1;
  const size = (nw, nh, nd = 1) => {
    w = nw; h = nh; dpr = nd;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const draw = () => {
    const t = Math.tan((camera.fov * Math.PI) / 360);
    W.pixel.value = (2 * t) / (h * dpr); aspect.value = w / h;
    tmp.copy(W.sun.value).project(camera); heart.value.set(tmp.x * 0.5 + 0.5, 0.5 - tmp.y * 0.5); if (tmp.z > 1) heart.value.set(1 - heart.value.x, 1 - heart.value.y);
    pipeline.render();
  };
  return { renderer, scene, camera, look, size, now: () => [w, h, dpr], draw, glow, kind: renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2' };
}
