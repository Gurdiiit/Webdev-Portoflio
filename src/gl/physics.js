// A small rigid-body solver for the hero pile.
// Every part is a handful of spheres. Bodies are pulled to the middle, pushed by
// the pointer and held near a rest orientation so labels stay readable.
// Fixed time step and no randomness after setup, so a run can be repeated exactly.

const STEP = 1 / 120;

function rotate(q, x, y, z, out, o) {
  // v' = v + 2 * q.xyz x (q.xyz x v + q.w * v)
  const qx = q[0], qy = q[1], qz = q[2], qw = q[3];
  const tx = qy * z - qz * y + qw * x;
  const ty = qz * x - qx * z + qw * y;
  const tz = qx * y - qy * x + qw * z;
  out[o] = x + 2 * (qy * tz - qz * ty);
  out[o + 1] = y + 2 * (qz * tx - qx * tz);
  out[o + 2] = z + 2 * (qx * ty - qy * tx);
}

export class Body {
  constructor(def) {
    this.name = def.name;
    this.p = [0, 0, 0];
    this.v = [0, 0, 0];
    this.q = [0, 0, 0, 1];
    this.w = [0, 0, 0];
    this.rest = def.rest ? def.rest.slice() : [0, 0, 0, 1];
    this.seed = def.seed ?? 0.5;
    this.seed2 = def.seed2 ?? 0.5;
    const s = def.spheres; // [[x, y, z, r], ...] in the part's own space
    this.n = s.length;
    this.local = new Float32Array(this.n * 4);
    this.world = new Float32Array(this.n * 3);
    let bound = 0;
    let volume = 0;
    for (let i = 0; i < this.n; i++) {
      this.local.set(s[i], i * 4);
      bound = Math.max(bound, Math.hypot(s[i][0], s[i][1], s[i][2]) + s[i][3]);
      volume += s[i][3] ** 3;
    }
    this.bound = bound;
    const mass = def.mass || Math.max(0.4, volume);
    this.im = 1 / mass;
    this.ii = 1 / (0.4 * mass * bound * bound);
    this.sync();
  }

  sync() {
    for (let i = 0; i < this.n; i++) {
      const l = this.local;
      rotate(this.q, l[i * 4], l[i * 4 + 1], l[i * 4 + 2], this.world, i * 3);
      this.world[i * 3] += this.p[0];
      this.world[i * 3 + 1] += this.p[1];
      this.world[i * 3 + 2] += this.p[2];
    }
  }
}

export class World {
  constructor() {
    this.bodies = [];
    this.pull = [2.2, 5.0, 16]; // spring to the middle, per axis
    this.drag = 1.9;
    this.spin = 2.8; // angular drag
    this.upright = 9; // spring to the rest orientation
    this.swirl = 0.12;
    this.pointer = { x: 0, y: 0, z: 0.4, vx: 0, vy: 0, r: 1.7, on: false };
    this.bounds = [10, 5]; // half size of the area parts are kept in
    this.maxSpeed = 16;
    this.left = 0;
    this.time = 0;
  }

  add(def) {
    const b = new Body(def);
    this.bodies.push(b);
    return b;
  }

  // Advance by dt seconds of real time, in fixed steps.
  advance(dt) {
    this.left += Math.min(dt, 0.1);
    let n = 0;
    while (this.left >= STEP && n < 12) {
      this.step(STEP);
      this.left -= STEP;
      n++;
    }
    if (n === 12) this.left = 0;
  }

  // Throw every part outward from the middle.
  burst(power = 1) {
    for (const b of this.bodies) {
      const d = Math.hypot(b.p[0], b.p[1], b.p[2]) || 1;
      const k = (9 + 5 * b.seed) * power;
      b.v[0] += (b.p[0] / d) * k;
      b.v[1] += (b.p[1] / d) * k;
      b.v[2] += (b.p[2] / d) * k * 0.4;
      b.w[0] += (b.seed - 0.5) * 9 * power;
      b.w[1] += (b.seed2 - 0.5) * 9 * power;
      b.w[2] += (b.seed * b.seed2 - 0.25) * 9 * power;
    }
  }

  // A shock from a point: used for clicks.
  shock(x, y, power = 1) {
    for (const b of this.bodies) {
      const dx = b.p[0] - x, dy = b.p[1] - y;
      const d = Math.hypot(dx, dy) + 0.4;
      const k = (power * 26) / (1 + d * d * 0.35);
      b.v[0] += (dx / d) * k;
      b.v[1] += (dy / d) * k;
      b.v[2] += (b.seed - 0.3) * k * 0.5;
      b.w[0] += (b.seed2 - 0.5) * k * 0.6;
      b.w[1] += (b.seed - 0.5) * k * 0.6;
    }
  }

  step(dt) {
    const B = this.bodies;
    const pull = this.pull;
    const drag = Math.exp(-this.drag * dt);
    const spin = Math.exp(-this.spin * dt);
    this.time += dt;

    for (const b of B) {
      const p = b.p, v = b.v, w = b.w, q = b.q;
      // a slow drift so the pile never sits completely still
      const t = this.time;
      v[0] += (-pull[0] * p[0] - this.swirl * p[1] + Math.sin(t * 0.83 + b.seed * 21) * 0.42) * dt;
      v[1] += (-pull[1] * p[1] + this.swirl * p[0] + Math.cos(t * 0.67 + b.seed2 * 21) * 0.42) * dt;
      w[2] += Math.sin(t * 0.5 + b.seed * 9) * 0.16 * dt;
      v[2] += -pull[2] * p[2] * dt;
      // soft walls, so a hard push cannot send a part out of the panel for long
      const ox = Math.abs(p[0]) - this.bounds[0], oy = Math.abs(p[1]) - this.bounds[1];
      if (ox > 0) v[0] -= Math.sign(p[0]) * ox * 60 * dt;
      if (oy > 0) v[1] -= Math.sign(p[1]) * oy * 60 * dt;
      v[0] *= drag; v[1] *= drag; v[2] *= drag;
      const sp = Math.hypot(v[0], v[1], v[2]);
      if (sp > this.maxSpeed) { const c = this.maxSpeed / sp; v[0] *= c; v[1] *= c; v[2] *= c; }

      // Spring toward the rest orientation: error = rest * conj(q)
      const r = b.rest;
      let ex = r[3] * -q[0] + r[0] * q[3] + r[1] * -q[2] - r[2] * -q[1];
      let ey = r[3] * -q[1] - r[0] * -q[2] + r[1] * q[3] + r[2] * -q[0];
      let ez = r[3] * -q[2] + r[0] * -q[1] - r[1] * -q[0] + r[2] * q[3];
      const ew = r[3] * q[3] + r[0] * q[0] + r[1] * q[1] + r[2] * q[2];
      if (ew < 0) { ex = -ex; ey = -ey; ez = -ez; }
      const up = this.upright * 2 * dt;
      w[0] += ex * up; w[1] += ey * up; w[2] += ez * up;
      w[0] *= spin; w[1] *= spin; w[2] *= spin;

      p[0] += v[0] * dt; p[1] += v[1] * dt; p[2] += v[2] * dt;

      const hx = 0.5 * dt * w[0], hy = 0.5 * dt * w[1], hz = 0.5 * dt * w[2];
      const qx = q[0], qy = q[1], qz = q[2], qw = q[3];
      q[0] = qx + hx * qw + hy * qz - hz * qy;
      q[1] = qy - hx * qz + hy * qw + hz * qx;
      q[2] = qz + hx * qy - hy * qx + hz * qw;
      q[3] = qw - hx * qx - hy * qy - hz * qz;
      const l = 1 / Math.hypot(q[0], q[1], q[2], q[3]);
      q[0] *= l; q[1] *= l; q[2] *= l; q[3] *= l;
      b.sync();
    }

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < B.length; i++) {
        const a = B[i];
        for (let j = i + 1; j < B.length; j++) {
          const b = B[j];
          const dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1], dz = b.p[2] - a.p[2];
          const reach = a.bound + b.bound;
          if (dx * dx + dy * dy + dz * dz > reach * reach) continue;
          this.pair(a, b);
        }
      }
      if (this.pointer.on) for (const b of B) this.poke(b);
    }
  }

  pair(a, b) {
    const aw = a.world, bw = b.world, al = a.local, bl = b.local;
    for (let i = 0; i < a.n; i++) {
      const ax = aw[i * 3], ay = aw[i * 3 + 1], az = aw[i * 3 + 2], ar = al[i * 4 + 3];
      for (let j = 0; j < b.n; j++) {
        const nx0 = bw[j * 3] - ax, ny0 = bw[j * 3 + 1] - ay, nz0 = bw[j * 3 + 2] - az;
        const rr = ar + bl[j * 4 + 3];
        const d2 = nx0 * nx0 + ny0 * ny0 + nz0 * nz0;
        if (d2 >= rr * rr || d2 < 1e-9) continue;
        const d = Math.sqrt(d2);
        const nx = nx0 / d, ny = ny0 / d, nz = nz0 / d;
        const pen = rr - d;
        const cx = ax + nx * (ar - pen * 0.5), cy = ay + ny * (ar - pen * 0.5), cz = az + nz * (ar - pen * 0.5);
        this.contact(a, b, nx, ny, nz, pen, cx, cy, cz);
        a.sync();
        b.sync();
      }
    }
  }

  contact(a, b, nx, ny, nz, pen, cx, cy, cz) {
    const im = a.im + b.im;
    // Push apart, leaving a little slop so resting piles stay calm.
    const fix = (Math.max(pen - 0.01, 0) * 0.5) / im;
    a.p[0] -= nx * fix * a.im; a.p[1] -= ny * fix * a.im; a.p[2] -= nz * fix * a.im;
    b.p[0] += nx * fix * b.im; b.p[1] += ny * fix * b.im; b.p[2] += nz * fix * b.im;

    const rax = cx - a.p[0], ray = cy - a.p[1], raz = cz - a.p[2];
    const rbx = cx - b.p[0], rby = cy - b.p[1], rbz = cz - b.p[2];
    const vx = b.v[0] + b.w[1] * rbz - b.w[2] * rby - (a.v[0] + a.w[1] * raz - a.w[2] * ray);
    const vy = b.v[1] + b.w[2] * rbx - b.w[0] * rbz - (a.v[1] + a.w[2] * rax - a.w[0] * raz);
    const vz = b.v[2] + b.w[0] * rby - b.w[1] * rbx - (a.v[2] + a.w[0] * ray - a.w[1] * rax);
    const vn = vx * nx + vy * ny + vz * nz;
    if (vn >= 0) return;

    const acx = ray * nz - raz * ny, acy = raz * nx - rax * nz, acz = rax * ny - ray * nx;
    const bcx = rby * nz - rbz * ny, bcy = rbz * nx - rbx * nz, bcz = rbx * ny - rby * nx;
    const k = im + a.ii * (acx * acx + acy * acy + acz * acz) + b.ii * (bcx * bcx + bcy * bcy + bcz * bcz);
    const jn = (-(1 + 0.25) * vn) / k;

    // Friction along the sliding direction, capped by the normal impulse.
    let tx = vx - vn * nx, ty = vy - vn * ny, tz = vz - vn * nz;
    const tl = Math.hypot(tx, ty, tz);
    let jt = 0;
    if (tl > 1e-5) {
      tx /= tl; ty /= tl; tz /= tl;
      jt = Math.min(tl / k, 0.35 * jn);
    }
    const ix = nx * jn - tx * jt, iy = ny * jn - ty * jt, iz = nz * jn - tz * jt;

    a.v[0] -= ix * a.im; a.v[1] -= iy * a.im; a.v[2] -= iz * a.im;
    b.v[0] += ix * b.im; b.v[1] += iy * b.im; b.v[2] += iz * b.im;
    a.w[0] -= (ray * iz - raz * iy) * a.ii; a.w[1] -= (raz * ix - rax * iz) * a.ii; a.w[2] -= (rax * iy - ray * ix) * a.ii;
    b.w[0] += (rby * iz - rbz * iy) * b.ii; b.w[1] += (rbz * ix - rbx * iz) * b.ii; b.w[2] += (rbx * iy - rby * ix) * b.ii;
  }

  // The pointer is a heavy sphere that parts bounce off.
  poke(b) {
    const P = this.pointer;
    const bw = b.world, bl = b.local;
    for (let j = 0; j < b.n; j++) {
      const nx0 = bw[j * 3] - P.x, ny0 = bw[j * 3 + 1] - P.y, nz0 = bw[j * 3 + 2] - P.z;
      const rr = P.r + bl[j * 4 + 3];
      const d2 = nx0 * nx0 + ny0 * ny0 + nz0 * nz0;
      if (d2 >= rr * rr || d2 < 1e-9) continue;
      const d = Math.sqrt(d2);
      const nx = nx0 / d, ny = ny0 / d, nz = nz0 / d;
      const pen = rr - d;
      b.p[0] += nx * pen * 0.35; b.p[1] += ny * pen * 0.35; b.p[2] += nz * pen * 0.35;
      const cx = bw[j * 3] - nx * bl[j * 4 + 3], cy = bw[j * 3 + 1] - ny * bl[j * 4 + 3], cz = bw[j * 3 + 2] - nz * bl[j * 4 + 3];
      const rbx = cx - b.p[0], rby = cy - b.p[1], rbz = cz - b.p[2];
      const vx = b.v[0] + b.w[1] * rbz - b.w[2] * rby - P.vx;
      const vy = b.v[1] + b.w[2] * rbx - b.w[0] * rbz - P.vy;
      const vz = b.v[2] + b.w[0] * rby - b.w[1] * rbx;
      const vn = vx * nx + vy * ny + vz * nz;
      if (vn < 0) {
        const bcx = rby * nz - rbz * ny, bcy = rbz * nx - rbx * nz, bcz = rbx * ny - rby * nx;
        const k = b.im + b.ii * (bcx * bcx + bcy * bcy + bcz * bcz);
        const jn = (-(1 + 0.3) * vn) / k;
        b.v[0] += nx * jn * b.im; b.v[1] += ny * jn * b.im; b.v[2] += nz * jn * b.im;
        b.w[0] += (rby * nz - rbz * ny) * jn * b.ii;
        b.w[1] += (rbz * nx - rbx * nz) * jn * b.ii;
        b.w[2] += (rbx * ny - rby * nx) * jn * b.ii;
      }
      b.sync();
    }
  }
}
