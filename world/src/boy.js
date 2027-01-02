// Him. One skinned figure with nine clips, lit by the same lamps as everything else.
import { AnimationMixer, Group, LoopOnce, LoopRepeat, MeshBasicNodeMaterial, Vector3 } from 'three/webgpu';
import { Fn, cameraPosition, cameraWorldMatrix, dot, float, max, mix, normalMap, normalize, positionWorld, smoothstep, step, texture, uniform, uv, vec3, vec4, vertexColor } from 'three/tsl';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { W } from './world.js';
import { boyColor } from './shaders/boy.glsl';
import { throughAir } from './shaders/air.glsl';

export async function createBoy(base = './models/') {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const [gltf, info] = await Promise.all([loader.loadAsync(base + 'boy.glb'), fetch(base + 'boy.json').then((r) => r.json())]);
  const root = new Group(); root.add(gltf.scene);
  let mesh; gltf.scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
  mesh.frustumCulled = false; mesh.renderOrder = -9;
  const old = mesh.material, m = new MeshBasicNodeMaterial();
  const lamp = { at: uniform(new Vector3(0, 30, 0)), power: uniform(0) };   // the floodlight that hits him
  m.colorNode = Fn(() => {
    const c = vertexColor().toVar();
    const rm = texture(old.metalnessRoughnessMap ?? old.roughnessMap, uv());
    const nv = normalMap(texture(old.normalMap, uv()));
    const n = normalize(cameraWorldMatrix.mul(vec4(nv, 0)).xyz).toVar();
    const p = positionWorld, v = normalize(cameraPosition.sub(p)).toVar();
    const band = step(0.25, c.a).oneMinus(), skin = step(0.25, c.a).mul(step(0.75, c.a).oneMinus());
    const col = boyColor(p, n, v, c.rgb, rm.g, rm.b, band, skin, lamp.at, lamp.power);
    // the blink of his own hammer
    const to = W.sparkAt.sub(p), d2 = dot(to, to), nl = max(dot(n, to.div(d2.sqrt())), 0).mul(0.95).add(0.05);
    const lit = col.add(vec3(1, 0.74, 0.46).mul(W.spark).mul(c.rgb.add(0.03)).mul(nl).mul(float(1.0).div(d2.add(0.06))));
    return vec4(throughAir(lit, cameraPosition, p), 1);
  })();
  mesh.material = m;
  const mixer = new AnimationMixer(gltf.scene), clips = {};
  for (const c of gltf.animations) { const a = mixer.clipAction(c); clips[c.name] = a; a.setLoop(info.clips[c.name]?.loop === false ? LoopOnce : LoopRepeat); a.clampWhenFinished = true; }
  const bones = {}; gltf.scene.traverse((o) => { if (o.isBone) bones[o.name] = o; });

  // set the figure to one moment of one clip, or between two: pose('pull', 0.4) or pose('pull', .4, 'run', .1, .5)
  const pose = (a, ta, b, tb, k = 0) => {
    for (const [name, act] of Object.entries(clips)) {
      const on = name === a ? 1 - k : name === b ? k : 0;
      if (on > 0) { if (!act.isRunning()) act.play(); act.enabled = true; act.paused = false; act.setEffectiveWeight(on); act.time = Math.min((name === a ? ta : tb), act.getClip().duration - 1e-4); }
      else if (act.enabled) { act.stop(); act.enabled = false; }
    }
    mixer.update(0); root.updateMatrixWorld(true);
  };
  const at = (bone, along = 0, out = new Vector3()) => out.set(0, along, 0).applyMatrix4(bones[bone].matrixWorld);
  return { root, mesh, info, clips, bones, pose, at, lamp };
}
