// One renderer for the whole page: the horizon, and the hero's parts and boards in front
// of it. The work cards are plain page elements now: a quiet frame around each mini site.
import * as THREE from 'three';
import { Hero } from './hero.js';
import { Horizon } from './horizon.js';

export { HERO_FONTS } from './parts.js';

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

  const horizon = new Horizon(renderer);

  const stage = {
    renderer, hero, horizon,
    // w x h is the canvas. layoutH is the height the page is laid out to, which on a
    // phone is a little less than the canvas (see the rulers in main.js).
    setSize(w, h, dpr, panelWidth, tall, layoutH = h, small = false) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      horizon.setSize(w, h);
      hero.setQuality(small);
      hero.setSize(w, h, panelWidth, tall, layoutH);
    },
    // Build every shader program before the first visible frame.
    async warm(f) {
      hero.update(0, f);
      const jobs = [];
      if (renderer.compileAsync) {
        jobs.push(renderer.compileAsync(hero.scene, hero.camera), renderer.compileAsync(horizon.scene, horizon.camera));
      }
      await Promise.all(jobs).catch(() => {});
      if (__GROUP__) {
        // all 22 parts appear at once: draw them now, unseen, so their textures and shadows
        // are ready while the line is still loading and nothing catches when they burst open
        hero.update(0, { ...f, grow: 1 });
        hero.render(f);
        renderer.clear();
      }
    },
    frame(dt, f, draw = true) {
      hero.update(dt, f);
      for (let i = 0; i < f.tiles.length; i++) if (f.tiles[i]) f.tiles[i].flip = hero.flips[i];
      const on = f.horizon.on || hero.shows(f);
      if (!draw || !on) return on;
      renderer.clear();
      horizon.render(f.horizon);
      hero.render(f);
      return true;
    },
  };
  return stage;
}
