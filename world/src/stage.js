// The camera's back: renderer, lens, bloom and development.
import { HalfFloatType, PerspectiveCamera, RenderPipeline, Scene, WebGPURenderer, NoToneMapping } from 'three/webgpu';
import { Fn, pass, screenCoordinate, screenUV, uniform, vec4, length, smoothstep } from 'three/tsl';
import { bloom } from 'three/examples/jsm/tsl/display/BloomNode.js';
import { W } from './world.js';
import { develop, grain, toScreen } from './shaders/grade.glsl';

export async function createStage(canvas, { webgl = false, samples = 4 } = {}) {
  const renderer = new WebGPURenderer({ canvas, antialias: false, forceWebGL: webgl, powerPreference: 'high-performance' });
  renderer.toneMapping = NoToneMapping;
  await renderer.init();
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 16 / 9, 0.1, 40000);
  const look = { exposure: uniform(1), bloom: uniform(0.35), grain: uniform(0.022), black: uniform(0), vignette: uniform(0.25) };
  const p = pass(scene, camera, { samples, type: HalfFloatType });
  const image = p.getTextureNode();
  const glow = bloom(image, 1, 0.75, 1.0);
  glow.smoothWidth.value = 1.2;
  const pipeline = new RenderPipeline(renderer);
  pipeline.outputColorTransform = false;
  pipeline.outputNode = Fn(() => {
    const c = image.rgb.add(glow.rgb.mul(look.bloom)).toVar();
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
    W.pixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / (h * dpr);
    pipeline.render();
  };
  return { renderer, scene, camera, look, size, draw, glow, kind: renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl2' };
}
