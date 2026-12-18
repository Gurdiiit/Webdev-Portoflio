// The interface parts in the hero: what each one is, how big, what it collides as,
// and where it sits once the storefront is assembled.
// Sizes are in scene units. Store positions are in a 16 x 9 box (wide) or a
// 9 x 16 box (tall), measured from the middle.

export const COLORS = {
  white: '#f3f4f7',
  ink: '#16171d',
  violet: '#5b3df5',
  lime: '#d4ff3a',
  mist: '#dfe2ea',
};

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

function grid(w, h, nx, ny, r) {
  const out = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = nx === 1 ? 0 : (i / (nx - 1) - 0.5) * (w - 2 * r);
      const y = ny === 1 ? 0 : (j / (ny - 1) - 0.5) * (h - 2 * r);
      out.push([x, y, 0, r]);
    }
  }
  return out;
}

const pill = (name, w, h, d, color, wide, tall, extra = {}) => ({
  name, kind: 'pill', w, h, d, color, spheres: row(w, h), wide, tall, ...extra,
});

export const PARTS = [
  // Navigation row
  { name: 'avatar', kind: 'disc', r: 0.62, d: 0.5, color: 'violet', spheres: [[0, 0, 0, 0.62]],
    wide: [-7.15, 3.62, 0], tall: [-3.7, 7.15, 0] },
  pill('search', 5.4, 1.15, 0.55, 'white', [-3.55, 3.62, 0], [-1.35, 5.7, 0]),
  { name: 'toggle', kind: 'toggle', w: 2.4, h: 1.25, d: 0.6, color: 'ink', spheres: row(2.4, 1.25),
    wide: [4.15, 3.62, 0], tall: [1.15, 7.15, 0] },
  pill('cart', 2.4, 1.15, 0.6, 'ink', [6.6, 3.62, 0], [3.2, 7.15, 0]),

  // Banner and what sits on it
  { name: 'banner', kind: 'slab', w: 8.4, h: 3.2, d: 0.4, r: 0.42, color: 'ink',
    spheres: grid(8.4, 3.2, 5, 2, 0.85), mass: 9, wide: [-3.6, 1.15, 0], tall: [0, 3.3, 0] },
  pill('buy', 3.2, 1.15, 0.6, 'lime', [-5.95, 0.3, 0.55], [-2.35, 2.45, 0.55]),
  { name: 'cursor', kind: 'cursor', size: 1.5, d: 0.42, color: 'white', spheres: [[0, 0.1, 0, 0.6], [0.25, -0.45, 0, 0.4]],
    wide: [-4.2, -0.2, 1.15, -0.05], tall: [-0.6, 1.95, 1.15, -0.05] },
  { name: 'dot1', kind: 'ball', r: 0.2, color: 'white', spheres: [[0, 0, 0, 0.24]], wide: [-2.9, -0.78, 0], tall: [0.9, 1.3, 0] },
  { name: 'dot2', kind: 'ball', r: 0.2, color: 'violet', spheres: [[0, 0, 0, 0.24]], wide: [-2.45, -0.78, 0], tall: [1.35, 1.3, 0] },
  { name: 'dot3', kind: 'ball', r: 0.2, color: 'white', spheres: [[0, 0, 0, 0.24]], wide: [-2.0, -0.78, 0], tall: [1.8, 1.3, 0] },

  // Filters
  { name: 'check', kind: 'slab', w: 1.15, h: 1.15, d: 0.6, r: 0.3, color: 'violet', spheres: [[0, 0, 0, 0.62]],
    wide: [1.95, 2.15, 0], tall: [2.35, 5.7, 0] },
  { name: 'slider', kind: 'slider', w: 4.2, color: 'white', spheres: [[-1.6, 0, 0, 0.36], [-0.55, 0, 0, 0.36], [0.6, 0, 0, 0.46], [1.65, 0, 0, 0.36]],
    wide: [5.25, 2.15, 0], tall: [0, -5.55, 0] },
  { name: 'radio', kind: 'radio', r: 0.5, color: 'white', spheres: [[0, 0, 0, 0.62]],
    wide: [1.95, 0.8, 0], tall: [3.75, 5.7, 0] },
  pill('stepper', 3.0, 1.1, 0.55, 'white', [3.95, 0.8, 0], [0, -6.6, 0]),
  { name: 'percent', kind: 'percent', size: 1.5, color: 'lime', spheres: [[0, 0, 0, 0.8]],
    wide: [6.75, 0.8, 0], tall: [3.1, 3.55, 0.55] },

  // Product row
  { name: 'tileA', kind: 'tile', w: 3.6, h: 2.7, d: 0.36, r: 0.34, color: 'white', art: 0,
    spheres: grid(3.6, 2.7, 3, 2, 0.72), mass: 4, wide: [-6.0, -2.3, 0], tall: [-2.05, -0.65, 0] },
  { name: 'tileB', kind: 'tile', w: 3.6, h: 2.7, d: 0.36, r: 0.34, color: 'white', art: 1,
    spheres: grid(3.6, 2.7, 3, 2, 0.72), mass: 4, wide: [-2.1, -2.3, 0], tall: [2.05, -0.65, 0] },
  { name: 'tileC', kind: 'tile', w: 3.6, h: 2.7, d: 0.36, r: 0.34, color: 'white', art: 2,
    spheres: grid(3.6, 2.7, 3, 2, 0.72), mass: 4, wide: [1.8, -2.3, 0], tall: [-2.05, -3.65, 0] },
  { name: 'star', kind: 'star', r: 0.8, d: 0.46, color: 'lime', spheres: [[0, 0, 0, 0.72]],
    wide: [-4.4, -1.02, 0.5, 0.2], tall: [-0.45, 0.62, 0.5, 0.2] },
  { name: 'heart', kind: 'heart', size: 1.3, d: 0.46, color: 'violet', spheres: [[0, 0.05, 0, 0.66]],
    wide: [-0.5, -1.05, 0.5, -0.14], tall: [3.65, 0.62, 0.5, -0.14] },
  { name: 'tag', kind: 'tag', w: 2.6, h: 1.15, d: 0.34, color: 'white', spheres: row(2.6, 1.15),
    wide: [2.75, -0.98, 0.5, -0.12], tall: [-0.5, -2.4, 0.5, -0.12] },
  pill('add', 4.0, 1.2, 0.62, 'violet', [5.85, -1.75, 0], [2.2, -2.95, 0]),
  pill('enquire', 3.4, 1.15, 0.6, 'white', [5.55, -3.08, 0], [1.9, -4.3, 0]),

  // Floating tray
  pill('tray', 6.2, 1.05, 0.5, 'ink', [-2.1, -3.98, 0.85], [0, -7.45, 0.85]),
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
