// The six floodlights of the dock, as light on a surface.
import { Vector3 } from 'three/webgpu';
import { If, float, vec3 } from 'three/tsl';
import { W } from './world.js';
import { ballAO, bounce, flood, spill } from './shaders/dock.glsl';

const v = (...a) => new Vector3(...a);
// where each lamp hangs, what it looks at, half its opening in degrees, strength
export const LAMPS = [
  { at: v(-246, 33, 101), to: v(-211, 15, 54), half: 20, power: 2.3 },
  { at: v(-128, 42, 104), to: v(-214, 26, 45), half: 26, power: 3.4 },
  { at: v(-338, 46, 100), to: v(-252, 22, 40), half: 30, power: 3.6 },
  { at: v(-104, 30, -94), to: v(-215, -22, -40), half: 38, power: 4.2 },
  { at: v(-344, 52, -98), to: v(-240, 40, 0), half: 36, power: 4.6 },
  { at: v(-240, 109, 27), to: v(-238, 0, 44), half: 50, power: 5.0 },
].map((l) => ({ ...l, aim: l.to.clone().sub(l.at).normalize(), cone: Math.cos((l.half * Math.PI) / 180) }));

// own = true on the hull itself, where the slope of the plate already makes the shadow
export function floods(p, n, view, alb, rough, metal, { ao = float(1) } = {}) {
  const sum = vec3(0).toVar();
  If(W.lampSum.greaterThan(0.0005), () => {
    LAMPS.forEach((l, i) => {
      sum.addAssign(flood(p, n, view, alb, rough, metal, vec3(l.at.x, l.at.y, l.at.z), vec3(l.aim.x, l.aim.y, l.aim.z), float(l.cone), float(l.power).mul(W.lamp[i])));
    });
    sum.addAssign(alb.mul(bounce(p, n, W.lampSum)).mul(ao));
  });
  If(W.spill.greaterThan(0.0005), () => { sum.addAssign(spill(p, n, alb)); });
  return sum;
}
export { ballAO };
