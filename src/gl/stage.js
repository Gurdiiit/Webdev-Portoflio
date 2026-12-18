// One renderer for the whole page: the hero scene clipped to its panel, boards in
// flight, then the work cards.
import * as THREE from 'three';
import { Hero } from './hero.js';
import { Cards } from './cards.js';

export { HERO_FONTS } from './parts.js';

const maskFragment = /* glsl */ `
precision highp float;
uniform vec2 uSize; uniform float uRadius;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * uSize;
  vec2 q = abs(p) - uSize * 0.5 + uRadius;
  float d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - uRadius;
  gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - smoothstep(-0.75, 0.75, d));
}`;

export function createStage({ canvas, items, assets }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const hero = new Hero(renderer, assets);
  const cards = new Cards(renderer, items);

  // Rounds the panel's corners by wiping what was drawn outside them.
  const maskUniforms = { uSize: { value: new THREE.Vector2(1, 1) }, uRadius: { value: 24 } };
  const maskMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      uniforms: maskUniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: maskFragment,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.ZeroFactor,
      blendDst: THREE.SrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.SrcAlphaFactor,
    }),
  );
  maskMesh.frustumCulled = false;
  const maskScene = new THREE.Scene();
  maskScene.add(maskMesh);

  let W = 1, H = 1;

  const stage = {
    renderer, hero, cards,
    setSize(w, h, dpr, panelWidth, tall) {
      W = w; H = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      hero.setSize(w, h, panelWidth, tall);
      cards.setSize(w, h);
    },
    // Build every shader program before the first visible frame.
    async warm(f) {
      hero.update(0, f);
      cards.update(0, f);
      for (const c of cards.cards) c.mesh.visible = true;
      const jobs = [];
      if (renderer.compileAsync) {
        jobs.push(renderer.compileAsync(hero.scene, hero.camera), renderer.compileAsync(cards.scene, cards.camera), renderer.compileAsync(maskScene, cards.camera));
      }
      await Promise.all(jobs).catch(() => {});
      for (const c of cards.cards) c.mesh.visible = false;
    },
    frame(dt, f, draw = true) {
      hero.update(dt, f);
      for (let i = 0; i < f.tiles.length; i++) if (f.tiles[i]) f.tiles[i].flip = hero.flips[i];
      cards.update(dt, f);
      if (!draw) return;
      renderer.clear();
      hero.render(f, () => {
        const p = f.panel;
        maskMesh.position.set(p.x + p.w / 2 - W / 2, H / 2 - (p.y + p.h / 2), 0);
        maskMesh.scale.set(p.w - 2, p.h - 2, 1);
        maskUniforms.uSize.value.set(p.w - 2, p.h - 2);
        maskUniforms.uRadius.value = Math.max(0, p.r - 1);
        renderer.render(maskScene, cards.camera);
      });
      cards.render();
    },
  };
  return stage;
}
