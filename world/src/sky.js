import { BackSide, Mesh, MeshBasicNodeMaterial, SphereGeometry } from 'three/webgpu';
import { cameraPosition, normalize, positionLocal, varying, vec4, Fn } from 'three/tsl';
import { skyColor } from './shaders/air.glsl';

export function createSky() {
  const m = new MeshBasicNodeMaterial({ side: BackSide, depthWrite: false });
  m.positionNode = positionLocal.mul(15000).add(cameraPosition);
  const d = varying(positionLocal);
  m.colorNode = Fn(() => vec4(skyColor(normalize(d)), 1))();
  const mesh = new Mesh(new SphereGeometry(1, 48, 32), m);
  mesh.frustumCulled = false; mesh.renderOrder = -2;      // last of the solid things: only where nothing stands in front of it
  return { mesh };
}
