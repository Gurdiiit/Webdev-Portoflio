// The parts in the hero. Every one is a component Gurdit designed for a client site,
// rebuilt as a solid object: what it is, how big, what it collides as, which project
// it belongs to and where it sits on that project's board once the parts are sorted.
// Sizes are in scene units. Board positions are in a 16 x 9 box (wide) or a
// 9 x 16 box (tall), measured from the middle. A part's slot is measured from the
// middle of its board: [x, y, lift, turn, scale].

export const GROUPS = ['khadi', 'tanjore', 'shiva', 'crsr', 'woodizm'];

// One board per project, in the same material as its card further down the page.
export const BOARD = { w: 4.7, h: 3.525, d: 0.26, r: 0.3 };
export const BOARDS = [
  { name: 'khadi', wide: [-5.3, 2.08], tall: [-2.27, 3.75] },
  { name: 'tanjore', wide: [0, 2.08], tall: [2.27, 3.75] },
  { name: 'shiva', wide: [5.3, 2.08], tall: [-2.27, 0] },
  { name: 'crsr', wide: [-2.65, -2.08], tall: [2.27, 0] },
  { name: 'woodizm', wide: [2.65, -2.08], tall: [0, -3.75] },
];
export const TALL_BOARD_SCALE = 0.9;

// Spheres along the long axis of a pill.
function row(w, h, z = 0) {
  const r = h * 0.5;
  const n = Math.max(1, Math.round((w / h) * 1.1));
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    out.push([(t - 0.5) * (w - h), 0, z, r]);
  }
  return out;
}
const one = (r) => [[0, 0, 0, r]];
const box = (name, group, w, h, d, r, slot, extra = {}) => ({ name, group, kind: 'box', w, h, d, r, spheres: w / h > 1.5 ? row(w, h) : one(Math.max(w, h) * 0.52), slot, ...extra });

export const PARTS = [
  // Khadi India: stitched cloth
  box('kh-btn', 'khadi', 3.9, 1.2, 0.5, 0.38, [-0.3, -0.18, 0.3, 0, 0.68]),
  box('kh-add', 'khadi', 3.3, 1.05, 0.46, 0.33, [0.85, -1.16, 0.3, 0, 0.62]),
  box('kh-no', 'khadi', 1.3, 1.38, 0.46, 0.32, [1.58, 0.92, 0.3, 0.06, 0.62]),
  { name: 'kh-bow', group: 'khadi', kind: 'bow', size: 3.0, spheres: [[-0.8, 0.1, 0, 0.55], [0.8, 0.1, 0, 0.55], [0, -0.5, 0, 0.4]], slot: [-1.05, 0.78, 0.34, 0, 0.6] },
  { name: 'kh-needle', group: 'khadi', kind: 'needle', w: 3.2, spheres: row(3.2, 0.36), slot: [-0.95, -1.22, 0.3, 0.12, 0.52] },

  // Tanjore: leaf, terracotta, stone
  { name: 'tj-leaf', group: 'tanjore', kind: 'leaf', w: 4.5, h: 1.3, d: 0.4, spheres: row(4.3, 1.1), slot: [-0.25, 0.82, 0.3, -0.04, 0.7] },
  box('tj-terra', 'tanjore', 3.3, 1.0, 0.5, 0.5, [0.68, -0.3, 0.3, 0, 0.66]),
  box('tj-chip', 'tanjore', 1.75, 0.8, 0.4, 0.3, [-1.45, -0.3, 0.3, 0, 0.7]),
  box('tj-dock', 'tanjore', 3.4, 1.15, 0.5, 0.48, [0.6, -1.2, 0.3, 0, 0.62]),

  // Shiva Opticals: glass and gold
  box('sv-gold', 'shiva', 4.2, 1.1, 0.5, 0.38, [-0.5, 0.92, 0.3, 0, 0.66]),
  { name: 'sv-flip', group: 'shiva', kind: 'flip', w: 1.3, h: 1.3, d: 0.4, r: 0.38, spheres: one(0.72), slot: [1.62, 0.92, 0.3, 0, 0.66] },
  box('sv-chip', 'shiva', 2.6, 1.0, 0.44, 0.3, [-0.95, -0.14, 0.3, 0, 0.66]),
  { name: 'sv-lens', group: 'shiva', kind: 'lens', size: 1.45, d: 0.34, spheres: one(0.72), slot: [1.3, -0.16, 0.3, 0, 0.74] },
  box('sv-dock', 'shiva', 4.6, 1.35, 0.46, 0.44, [0, -1.14, 0.3, 0, 0.62]),

  // Chothu Ram Sant Ram: steel and construction red
  box('cr-logo', 'crsr', 1.5, 1.5, 0.5, 0.26, [-1.62, 0.9, 0.3, 0, 0.62]),
  box('cr-red', 'crsr', 4.0, 1.05, 0.5, 0.35, [0.55, 0.9, 0.3, 0, 0.66]),
  box('cr-add', 'crsr', 4.4, 1.0, 0.46, 0.3, [-0.3, -0.16, 0.3, 0, 0.68]),
  box('cr-dock', 'crsr', 3.1, 1.08, 0.5, 0.54, [0.95, -1.18, 0.3, 0, 0.62]),

  // Woodizm Studio: walnut, resin and paper
  box('wz-wood', 'woodizm', 4.5, 1.38, 0.5, 0.4, [-0.3, -1.0, 0.3, 0, 0.68]),
  box('wz-note', 'woodizm', 1.65, 1.65, 0.12, 0.04, [1.42, 0.62, 0.3, 0.1, 0.68], { bevel: 0.03 }),
  box('wz-pola', 'woodizm', 1.5, 1.86, 0.12, 0.04, [-1.42, 0.55, 0.3, -0.12, 0.64], { bevel: 0.03 }),
  { name: 'wz-star', group: 'woodizm', kind: 'star', size: 1.2, spheres: one(0.62), slot: [0.02, 0.72, 0.34, 0.2, 0.7] },
];

// Small repeatable random numbers.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Quaternion from small tilts, used as the pose a part settles toward in the pile.
export function tiltQuat(rx, ry, rz) {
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

// Fill a world with the parts, packed near the middle and ready to burst.
export function seedWorld(world, seed = 7) {
  const rand = rng(seed);
  const bodies = {};
  PARTS.forEach((part) => {
    const rest = tiltQuat((rand() - 0.5) * 0.9, (rand() - 0.5) * 1.1, (rand() - 0.5) * 1.0);
    const b = world.add({ name: part.name, spheres: part.spheres, mass: part.mass, rest, seed: rand(), seed2: rand() });
    const a = rand() * Math.PI * 2;
    const d = 0.25 + rand() * 0.9;
    b.p[0] = Math.cos(a) * d * 1.5;
    b.p[1] = Math.sin(a) * d * 0.8;
    b.p[2] = (rand() - 0.5) * 0.8;
    b.q = tiltQuat((rand() - 0.5) * 3, (rand() - 0.5) * 3, (rand() - 0.5) * 3);
    b.sync();
    bodies[part.name] = b;
  });
  return bodies;
}
