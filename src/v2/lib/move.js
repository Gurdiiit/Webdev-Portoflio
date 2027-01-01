// How things move, in two kinds. Both can be told to go somewhere else at any moment.

// Goes where it is told without swinging past. `t` is about how many seconds it takes.
export class Ease {
  constructor(x, t = .8) { this.x = this.goal = x; this.v = 0; this.t = t; }
  step(dt, t = this.t) { const w = 5.6 / t; for (let l = dt; l > 1e-6; l -= 1 / 120) { const h = Math.min(1 / 120, l); this.v += ((this.goal - this.x) * w * w - this.v * 2 * w) * h; this.x += this.v * h; } return this.x; }
  set(x) { this.x = this.goal = x; this.v = 0; return this; }
}
// Does swing past, for things that are pressed or jump up.
export class Bounce {
  constructor(x, t = .3, b = .4) { this.x = this.goal = x; this.v = 0; this.kind(t, b); }
  kind(t, b) { const w = (2 * Math.PI) / t; this.k = w * w; this.c = 2 * (1 - b) * w; return this; }
  step(dt) { for (let l = dt; l > 1e-6; l -= 1 / 240) { const h = Math.min(1 / 240, l); this.v += ((this.goal - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; }
  set(x) { this.x = this.goal = x; this.v = 0; return this; }
}
