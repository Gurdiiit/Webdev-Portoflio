// One renderer for the whole page: the horizon, the hero's parts and boards in front of
// it, then the work cards.
import * as THREE from 'three';
import { Hero } from './hero.js';
import { Cards } from './cards.js';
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
  const cards = new Cards(renderer, items);

  const horizon = new Horizon(renderer);

  const stage = {
    renderer, hero, cards, horizon,
    // w x h is the canvas. layoutH is the height the page is laid out to, which on a
    // phone is a little less than the canvas (see the rulers in main.js).
    setSize(w, h, dpr, panelWidth, tall, layoutH = h, small = false) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      horizon.setSize(w, h);
      hero.setQuality(small);
      hero.setSize(w, h, panelWidth, tall, layoutH);
      cards.setSize(w, h);
    },
    // Build every shader program before the first visible frame.
    async warm(f) {
      hero.update(0, f);
      cards.update(0, f);
      for (const c of cards.cards) c.mesh.visible = true;
      const jobs = [];
      if (renderer.compileAsync) {
        jobs.push(renderer.compileAsync(hero.scene, hero.camera), renderer.compileAsync(cards.scene, cards.camera), renderer.compileAsync(horizon.scene, horizon.camera));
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
      horizon.render(f.horizon);
      hero.render(f);
      cards.render();
    },
  };
  return stage;
}
