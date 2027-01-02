import { BufferAttribute, BufferGeometry, Mesh, MeshBasicNodeMaterial } from 'three/webgpu';
import { Discard, Fn, If, attribute, cameraPosition, clamp, float, interleavedGradientNoise, length, max, screenCoordinate, sqrt, varying, vec2, vec3, vec4, abs } from 'three/tsl';
import { W } from './world.js';
import { bow, seaColor, seaFromBelow } from './shaders/sea.glsl';
import { waves } from './waves.js';
import { throughAir } from './shaders/air.glsl';

// A disc of water around the camera: rings close together at your feet and far apart at the
// horizon, so that every ring is about as tall on the screen as the next.
function disc(rings, around, near, far) {
  const pos = new Float32Array((rings + 1) * around * 2), idx = [];
  for (let i = 0; i <= rings; i++) {
    const r = i ? near * (far / near) ** ((i - 1) / (rings - 1)) : 0;
    for (let j = 0; j < around; j++) {
      const a = ((j + (i % 2) * 0.5) / around) * Math.PI * 2, k = (i * around + j) * 2;
      pos[k] = Math.cos(a) * r; pos[k + 1] = Math.sin(a) * r;
      if (i < rings) {
        const n = (j + 1) % around, a0 = i * around + j, a1 = i * around + n, b0 = a0 + around, b1 = a1 + around;
        if (i % 2) idx.push(a0, b1, b0, a0, a1, b1); else idx.push(a0, a1, b0, a1, b1, b0);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array((rings + 1) * around * 3), 3));
  g.setAttribute('at', new BufferAttribute(pos, 2));
  g.setIndex(idx);
  return g;
}

export function createSea({ rings = 230, around = 300 } = {}) {
  const m = new MeshBasicNodeMaterial({ side: 2 });
  const at = attribute('at', 'vec2');
  const xz = at.add(vec2(cameraPosition.x, cameraPosition.z));
  const place = Fn(() => {
    const r = length(at);
    const w = max(r.mul(0.032), 0.05);
    const h = waves(xz, w).x.add(bow(xz));
    return vec3(xz.x, h.mul(clamp(float(1).sub(r.div(900)), 0, 1)), xz.y);
  })();
  m.positionNode = place;
  const world = varying(place);
  m.colorNode = Fn(() => {
    Discard(W.dry.greaterThan(0.5).and(world.x.lessThan(-88)).and(world.x.greaterThan(-346)).and(abs(world.z).lessThan(80)));
    const v = world.sub(cameraPosition).toVar();
    const d = length(v).toVar();
    const slant = max(abs(v.y).div(d), 0.012);
    const w = d.mul(W.pixel).div(sqrt(slant)).mul(1.1).toVar();
    const wv = waves(world.xz, w).toVar();
    const e = float(0.6);
    const b0 = bow(world.xz);
    const gx = bow(world.xz.add(vec2(e, 0))).sub(b0).div(e), gz = bow(world.xz.add(vec2(0, e))).sub(b0).div(e);
    const all = vec4(wv.x, wv.y.add(gx), wv.z.add(gz), wv.w);
    const grain = interleavedGradientNoise(screenCoordinate.xy);
    const c = vec3(0).toVar();
    If(W.under.greaterThan(0.5), () => { c.assign(seaFromBelow(world, cameraPosition, all)); }).Else(() => { c.assign(seaColor(world, cameraPosition, all, w, grain)); });
    return vec4(throughAir(c, cameraPosition, world), 1);
  })();
  const mesh = new Mesh(disc(rings, around, 0.6, 14000), m);
  mesh.frustumCulled = false; mesh.renderOrder = -3;      // after everything that can stand in front of it
  return { mesh, material: m };
}
