// The other opening: every part of every shop in one loose group over the horizon, which
// the pointer can push, and which sorts itself onto the five boards as the page scrolls.
// Built with `npm run build:group`; the ordinary build leaves this file and the solver out.
// Here are the group's shape, how it settles, and when each part leaves it. hero.js draws it.
import { Raycaster } from 'three';
import { World } from './physics.js';
import { PARTS, BOARDS } from './partspec.js';

// What each part collides as: spheres in its own space, [x, y, z, radius].
function row(w, h) {
  const r = h * 0.5, n = Math.max(1, Math.round((w / h) * 1.1)), out = [];
  for (let i = 0; i < n; i++) out.push([((n === 1 ? 0.5 : i / (n - 1)) - 0.5) * (w - h), 0, 0, r]);
  return out;
}
const one = (r) => [[0, 0, 0, r]];
const SHAPE = {
  bow: () => [[-0.8, 0.1, 0, 0.55], [0.8, 0.1, 0, 0.55], [0, -0.5, 0, 0.4]],
  needle: (p) => row(p.w, 0.36),
  leaf: (p) => row(p.w - 0.2, p.h - 0.2),
  flip: () => one(0.72),
  lens: () => one(0.72),
  star: () => one(0.62),
  box: (p) => (p.w / p.h > 1.5 ? row(p.w, p.h) : one(Math.max(p.w, p.h) * 0.52)),
};

// Small repeatable random numbers, so the group always lands the same way.
function rng(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tilt(rx, ry, rz) {
  const c1 = Math.cos(rx / 2), s1 = Math.sin(rx / 2);
  const c2 = Math.cos(ry / 2), s2 = Math.sin(ry / 2);
  const c3 = Math.cos(rz / 2), s3 = Math.sin(rz / 2);
  return [
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 + s1 * s2 * c3,
    c1 * c2 * c3 - s1 * s2 * s3,
  ];
}

export const outBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

// It is drawn a little under full size, so it has air around it, and smaller again on a
// tall screen, or when the sky has less room than it `needs`. `at` brings the middle of
// its outline to the middle of the sky.
const LOOSE = {
  wide: { scale: 0.86, needs: [13.4, 6.3], at: [-0.88, 0] },
  tall: { scale: 0.74, needs: [9.4, 10.4], at: [-0.19, -0.14] },
};

export class Group {
  constructor(hero) {
    const { parts } = hero;
    this.hero = hero;
    this.world = new World();
    this.started = false;
    this.scale = 1; this.x = 0; this.y = 0;
    const rand = rng(7);
    const bodies = {};
    for (const spec of PARTS) {
      const rest = tilt((rand() - 0.5) * 0.9, (rand() - 0.5) * 1.1, rand() - 0.5);
      const b = this.world.add({ name: spec.name, spheres: SHAPE[spec.kind](spec), rest, seed: rand(), seed2: rand() });
      const a = rand() * Math.PI * 2, d = 0.25 + rand() * 0.9;
      b.p[0] = Math.cos(a) * d * 1.5;
      b.p[1] = Math.sin(a) * d * 0.8;
      b.p[2] = (rand() - 0.5) * 0.8;
      b.q = tilt((rand() - 0.5) * 3, (rand() - 0.5) * 3, (rand() - 0.5) * 3);
      b.sync();
      bodies[spec.name] = b;
    }
    // they leave shop by shop, each shop's top row first
    const shops = BOARDS.map((b) => b.name);
    const key = ({ spec }) => shops.indexOf(spec.group) * 10 - spec.slot[1] + spec.slot[0] * 0.22;
    [...parts].sort((a, b) => key(a) - key(b)).forEach((part, rank) => {
      part.body = bodies[part.name];
      part.delay = (rank / (parts.length - 1)) * 0.42;
    });
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.world.burst(1);
  }

  // a point of the hero in the solver's units
  inside(x, y) { return [(x - this.x) / this.scale, (y - this.y) / this.scale]; }
  // a point of the screen, the same way
  under(px, py) {
    const { W, H, k, root } = this.hero;
    return this.inside((px - W / 2) * k - root.position.x, -(py - H / 2) * k - root.position.y);
  }

  // One frame: pw x ph is the room it has, x and y where the pointer is, in the hero's units.
  update(dt, f, pw, ph, x, y) {
    const { pull, bounds, pointer: P } = this.world;
    const { tall } = this.hero, { needs, at, scale: full } = tall ? LOOSE.tall : LOOSE.wide;
    const scale = this.scale = Math.min(full, pw / needs[0], ph / needs[1]);
    this.x = at[0] * scale; this.y = at[1] * scale;
    const [px, py] = this.inside(x, y);
    const clamp = (v) => Math.max(-22, Math.min(22, v));
    const on = f.pointer.inside && f.A < 0.6 && f.grow >= 1;
    const pushing = on && P.on && dt > 0;
    P.vx = pushing ? clamp((px - P.x) / dt) : 0;
    P.vy = pushing ? clamp((py - P.y) / dt) : 0;
    P.x = px; P.y = py; P.on = on;
    pull[0] = tall ? 4.5 : 0.95; pull[1] = tall ? 1.1 : 3.4; pull[2] = 22;
    bounds[0] = Math.max(2, pw / 2 / scale - 2.2);
    bounds[1] = Math.max(1.6, ph / 2 / scale - 1.6);
    if (this.started) this.world.advance(dt);
  }

  // Where a part lies in the group, written into a position and a turn.
  at(part, position, turn) {
    const { p, q } = part.body, { scale } = this;
    position.set(p[0] * scale + this.x, p[1] * scale + this.y, p[2] * scale);
    turn.set(q[0], q[1], q[2], q[3]);
  }

  // A press on Shiva's switch turns it over; a press beside it sends a knock through the group.
  press(px, py) {
    const { hero } = this;
    if (this.onSwitch(px, py)) hero.setToggle(!hero.toggled); else this.world.shock(...this.under(px, py), 1);
  }
  onSwitch(px, py) {
    const { hero } = this, { W, H, toggle, camera } = hero;
    const ray = this.ray || (this.ray = new Raycaster());
    ray.layers.enableAll();
    toggle.obj.updateWorldMatrix(true, true);
    ray.setFromCamera({ x: (px / W) * 2 - 1, y: 1 - (py / H) * 2 }, camera);
    return ray.intersectObject(toggle.obj, true).length > 0;
  }
}
