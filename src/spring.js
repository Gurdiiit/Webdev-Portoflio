// The site's springs, in one place. Everything that bounces takes one of these by name, so
// the whole site has one hand. A spring is written the way it is felt: how many seconds it
// takes to feel done, and how far it swings past (0 = not at all, 1 = for ever).
//   tap     a press, and a chip or switch changing
//   pop     something small coming up: a menu, a label, a chip
//   land    a tile or card reaching its place
//   turn    a tile turning over
//   travel  one thing crossing the screen
export const SPRINGS = {
  tap: [0.2, 0.3],
  pop: [0.32, 0.3],
  land: [0.42, 0.3],
  turn: [0.46, 0.2],
  travel: [0.55, 0.2],
};

const STEP = 1 / 120; // the longest slice of time worked out at once, so it is steady at any frame rate

export class Spring {
  constructor(kind, x = 0) { this.kind(kind); this.x = x; this.v = 0; this.goal = x; }
  kind(name) {
    const [seconds, bounce] = SPRINGS[name];
    const w = (2 * Math.PI) / seconds;
    this.k = w * w;                // how hard it pulls
    this.c = 2 * (1 - bounce) * w; // how fast it calms down
    return this;
  }
  // A new goal keeps the speed it had, so it can be turned round half way without a jolt.
  step(dt, goal = this.goal) {
    this.goal = goal;
    for (let left = Math.min(dt, 0.1); left > 1e-6; left -= STEP) {
      const h = Math.min(STEP, left);
      this.v += ((goal - this.x) * this.k - this.v * this.c) * h;
      this.x += this.v * h;
    }
    if (Math.abs(goal - this.x) < 5e-4 && Math.abs(this.v) < 5e-3) { this.x = goal; this.v = 0; }
    return this.x;
  }
  set(x) { this.x = this.goal = x; this.v = 0; return this; }
  get still() { return this.x === this.goal && this.v === 0; }
}

// Squash and stretch: longer one way means thinner the other, so it keeps its bulk.
// `s` is how much longer: 0.06 is 6% longer, -0.06 is 6% shorter.
export const squash = (s) => [1 / (1 + s), 1 + s];
