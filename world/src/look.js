// For looking at one moment: window.look({ cam, at, fov, set, time }) draws it once.
import { RGBAFormat, RenderTarget, UnsignedByteType } from 'three/webgpu';
import { createStage } from './stage.js';
import { createSea } from './sea.js';
import { createSky } from './sky.js';
import { createSun } from './sun.js';
import { createPier } from './pier.js';
import { createCity } from './city.js';
import { createDock } from './dock.js';
import { createBoy } from './boy.js';
import { createRope } from './rope.js';
import { Vector3 } from 'three/webgpu';
import { W } from './world.js';

const q = new URLSearchParams(location.search);
const stage = await createStage(document.getElementById('c'), { webgl: q.has('gl'), samples: +(q.get('aa') ?? 4) });
const sun = createSun(), sea = createSea(), sky = createSky();
const pier = createPier(), boy = await createBoy(), rope = createRope(), city = createCity(), dock = createDock();
stage.scene.add(sky.mesh, sun.group, sea.mesh, pier.group, boy.root, rope.mesh, city.group, dock.group);
const parts = { sun: sun.group, sea: sea.mesh, sky: sky.mesh, pier: pier.group, boy: boy.root, rope: rope.mesh, city: city.group, dock: dock.group };

window.look = async ({ w = 960, h = 540, cam = [0, 6, 300], at = [-20, 30, 0], fov = 32, time = 10, set = {}, look = {}, hide = [], boyX = 60, clip = 'pull', clipT = 0.2, lamps = [0, 0, 0, 0, 0, 0], plank = false }) => {
  lamps.forEach((v, i) => { W.lamp[i].value = v; }); W.lampSum.value = lamps.reduce((a, b) => a + b, 0);
  stage.size(w, h, 1);
  stage.camera.position.set(...cam); stage.camera.fov = fov; stage.camera.lookAt(...at); stage.camera.updateProjectionMatrix();
  W.time.value = time; W.real.value = time;
  for (const [k, v] of Object.entries(set)) { const u = W[k]; if (typeof v === 'string') u.value.set(v); else if (Array.isArray(v)) u.value.set(...v); else u.value = v; }
  for (const [k, v] of Object.entries(look)) stage.look[k].value = v;
  for (const [k, o] of Object.entries(parts)) o.visible = !hide.includes(k);
  if (plank) { boy.root.position.copy(dock.seat); boy.root.rotation.y = dock.yaw; } else { boy.root.position.set(boyX, 2.2, 80); boy.root.rotation.y = 0; } boy.pose(clip, clipT); rope.mesh.visible = !plank;
  const S = W.sun.value, line = boy.info.bones.ropeLine[clip];
  if (line) {
    const near = line.map(([b, k]) => boy.at(b, k)), first = near[0];
    const dx = first.x - S.x, dz = first.z - S.z, l = Math.hypot(dx, dz), y = 5, rr = Math.sqrt(3600 - (y - S.y) ** 2);
    const eye = new Vector3(S.x + (dx / l) * rr, y, S.z + (dz / l) * rr), mid = [0.2, 0.4, 0.6, 0.8, 0.93].map((u) => eye.clone().lerp(first, u).add(new Vector3(0, -4 * 0.9 * u * (1 - u), 0)));
    const end = near.at(-1).clone().add(new Vector3(-0.05, -0.55, 0.02));
    rope.set([eye, ...mid, ...near, end], (u) => 0.0125 + 0.05 * (1 - u) ** 3, [...Array(220)].map((_, i) => (i < 60 ? (i / 60) * 0.42 : 0.42 + ((i - 60) / 159) * 0.58)));
  }
  ['foot_l', 'foot_r'].forEach(() => {});
  city.drawMirror(stage.renderer);
  const t0 = performance.now();
  const rt = new RenderTarget(w, h, { type: UnsignedByteType, format: RGBAFormat, depthBuffer: false });
  const shoot = async () => {
    stage.renderer.setRenderTarget(rt); stage.draw(); stage.renderer.setRenderTarget(null);
    return stage.renderer.readRenderTargetPixelsAsync(rt, 0, 0, w, h);
  };
  const px = await shoot(), stride = px.length / h;
  const ms = Math.round(performance.now() - t0);
  const copy = new OffscreenCanvas(w, h), im = new ImageData(w, h), flip = stage.kind === 'webgl2';
  for (let y = 0; y < h; y++) im.data.set(px.subarray((flip ? h - 1 - y : y) * stride, (flip ? h - 1 - y : y) * stride + w * 4), y * w * 4);
  for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
  copy.getContext('2d').putImageData(im, 0, 0); rt.dispose();
  const bytes = new Uint8Array(await (await copy.convertToBlob({ type: 'image/png' })).arrayBuffer());
  let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return { png: btoa(bin), ms, kind: stage.kind };
};
window.ready = true;
