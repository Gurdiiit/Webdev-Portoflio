// Puts the world together.
import { createStage } from './stage.js';
import { createSea } from './sea.js';
import { createSky } from './sky.js';
import { createSun } from './sun.js';
import { createPier } from './pier.js';
import { createCity } from './city.js';
import { createDock } from './dock.js';
import { createBoy } from './boy.js';
import { createRope } from './rope.js';
import { createPour } from './pour.js';
import { createBurst } from './burst.js';
import { loadPaint } from './paint.js';
import { loadSky } from './skytex.js';
import { createUnder } from './under.js';
import { createDrops } from './drops.js';
import { createVeil } from './veil.js';
import { createSpark } from './spark.js';
import { createBirds } from './birds.js';
import { createFilm } from './film.js';

const q = new URLSearchParams(location.search);
export async function build(canvas, sound = null) {
  const [stage, boy] = await Promise.all([createStage(canvas, { webgl: q.has('gl') }), createBoy(), loadPaint(), loadSky()]);
  const parts = { sun: createSun(), sea: createSea(), sky: createSky(), pier: createPier(), boy, rope: createRope(), city: createCity(), dock: createDock() };
  Object.assign(parts, { pour: createPour(parts.dock.side), burst: createBurst(), under: createUnder(), drops: createDrops(), veil: createVeil(), birds: createBirds(), spark: createSpark(parts.dock.seat, parts.dock.yaw) });
  const all = [parts.spark.mesh, parts.birds.mesh, parts.pour.group, parts.burst.group, parts.under.group, parts.drops.group, parts.veil.group, parts.sky.mesh, parts.sun.group, parts.sea.mesh, parts.pier.group, parts.boy.root, parts.rope.mesh, parts.city.group, parts.dock.group];
  // solid things first, sea and sky last: what is hidden is never worked out
  all.forEach((a) => a.traverse((o) => { if (o.isMesh && !o.material.transparent && o.renderOrder === 0) o.renderOrder = -8; }));
  stage.scene.add(...all);
  const film = createFilm({ parts, sound, camera: stage.camera, look: stage.look });
  // everything is drawn once, very small, before the door opens: then nothing has to be made ready in the middle of a shot
  const warm = () => { film.update(1 / 60); all.forEach((o) => { o.visible = true; }); stage.size(96, 54, 1); parts.city.drawMirror(stage.renderer); stage.draw(); film.reset(); };
  return { stage, film, parts, warm };
}
