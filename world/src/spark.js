// Where his hammer meets the plate: a blink of light and a handful of sparks. It is all there is to see before the first lamp.
import { AdditiveBlending, BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, Vector3 } from 'three/webgpu';
import { Fn, attribute, cameraPosition, cross, exp, float, fract, length, max, mix, normalize, smoothstep, step, uniform, varying, vec3, vec4 } from 'three/tsl';
import { W } from './world.js';

export function createSpark(seat, yaw) {
  const N = 44, age = uniform(9), seed = uniform(0), bright = uniform(1), at = new Vector3(0.66, 0.575, 0.205).applyAxisAngle(new Vector3(0, 1, 0), yaw).add(seat), away = new Vector3(-1, 0, 0).applyAxisAngle(new Vector3(0, 1, 0), yaw);
  W.sparkAt.value.copy(at).addScaledVector(away, 0.10);
  const g = new InstancedBufferGeometry(), r = new Float32Array(N * 4); let s = 3; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < N * 4; i++) r[i] = rnd();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('r', new InstancedBufferAttribute(r, 4)); g.instanceCount = N;
  const P = attribute('position', 'vec3'), R = attribute('r', 'vec4'), h = (k) => fract(R.x.mul(k).add(R.y.mul(3.7)).add(seed.mul(k * 1.7)));
  // out from the plate, a little up, then down
  const out = vec3(away.x, away.y, away.z), side = vec3(-away.z, 0, away.x), way = out.mul(h(5.1).mul(0.9).add(0.15)).add(side.mul(h(9.7).sub(0.5).mul(2.2))).add(vec3(0, h(13.3).sub(0.34).mul(1.9), 0)), speed = h(17.9).mul(3.4).add(1.1), life = h(23.1).mul(0.42).add(0.16);
  const fly = (t) => vec3(at.x, at.y, at.z).add(way.mul(speed).mul(t)).add(vec3(0, t.mul(t).mul(-4.9), 0));
  const t0 = age, t1 = max(age.sub(0.022), 0), a = fly(t1), b = fly(t0), p = mix(a, b, P.y), eye = p.sub(cameraPosition), wide = normalize(cross(b.sub(a).add(vec3(0, 1e-4, 0)), eye)), thin = max(length(eye).mul(W.pixel).mul(0.75), 0.0026);
  const m = new MeshBasicNodeMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, side: 2 });
  m.positionNode = p.add(wide.mul(P.x).mul(thin).mul(step(age, life)));
  const vy = varying(P.y), vk = varying(smoothstep(life, 0, age));
  m.colorNode = Fn(() => vec4(mix(vec3(1, 0.42, 0.14), vec3(1, 0.86, 0.62), vk).mul(vy).mul(vk).mul(bright).mul(9), 1))();
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 12; mesh.visible = false;
  let t = 9;
  return {
    mesh, at,
    hit: () => { t = 0; seed.value = Math.random(); },
    // gain: how much darker than usual the picture is developed, so that the sparks are not
    update: (dt, gain, on) => { t += dt; age.value = t; bright.value = gain; mesh.visible = on && t < 0.7; W.spark.value = on ? Math.exp(-t * 15) * gain : 0; return W.spark.value; },
  };
}
