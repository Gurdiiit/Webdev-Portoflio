// The one person on the page: a named pointer that goes from job to job. Its place is a pair
// of springs, its name tag trails behind on two more, and it leans and stretches with speed.
import { Spring, squash, now } from './spring.js';
import { steps, stride } from '../stride.js';

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const all = new Set();
let last = 0, running = false; const far = stride();
function loop(t) {
  const dt = Math.max(0.001, far((t - last) / 1000));
  last = t;
  let busy = false;
  steps(dt, (d) => { busy = false; for (const h of all) busy = h.frame(d) || busy; });
  running = busy;
  if (busy) requestAnimationFrame(loop);
}
const wake = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } };

export class Hand {
  constructor(el, home) {
    this.el = el; this.home = home; // home: the box its position is measured in
    this.arrow = el.querySelector('svg'); this.tag = el.querySelector('b');
    this.x = new Spring('travel'); this.y = new Spring('travel');
    this.lx = new Spring('land'); this.ly = new Spring('land');
    this.side = new Spring('pop'); // 0: the name hangs to the right, 1: to the left
    this.hold = null; // a side to keep, whatever the room
    this.path = null; this.waiting = null; this.last = null;
    all.add(this);
  }
  // Where a point of an element is on the page: fx, fy from 0 to 1 across its box.
  spot(target, fx = 0.5, fy = 0.5) {
    const h = this.home.getBoundingClientRect(), r = target.getBoundingClientRect();
    return [r.left - h.left + r.width * fx, r.top - h.top + r.height * fy];
  }
  place(x, y) { for (const [s, v] of [[this.x, x], [this.y, y], [this.lx, x], [this.ly, y]]) s.set(v); this.side.set(this.lean()); this.show(); this.draw(); }
  // The name changes sides before it would leave the screen.
  lean() { this.w ||= this.tag.offsetWidth; return this.hold ?? (this.x.goal + this.w + 30 > innerWidth ? 1 : 0); }
  show(on = true) { this.el.classList.toggle('is-here', on); }
  go(target, fx, fy, kind = 'travel') {
    this.last = [target, fx, fy];
    const [x, y] = this.spot(target, fx, fy);
    this.path = null;
    if (now.fast) { this.place(x, y); return Promise.resolve(); }
    this.x.kind(kind).goal = x; this.y.kind(kind).goal = y;
    this.show(); wake();
    this.waiting?.();
    return new Promise((r) => { this.waiting = r; });
  }
  // Head for a point on the page and carry on without waiting.
  to(x, y, kind = 'travel') { this.path = null; this.last = null; this.x.kind(kind).goal = x; this.y.kind(kind).goal = y; this.show(); wake(); }
  // One flowing move past several things; `pass(i)` fires as it reaches each.
  sweep(spots, seconds, pass) {
    const points = spots.map(([el, fx, fy]) => this.spot(el, fx, fy));
    this.last = spots[spots.length - 1];
    if (now.fast) { points.forEach((_, i) => pass?.(i)); this.place(...points[points.length - 1]); return Promise.resolve(); }
    this.x.kind('land'); this.y.kind('land');
    this.show(); this.waiting?.(); wake();
    return new Promise((done) => { this.path = { points, seconds, pass, t: 0, next: 0, done }; });
  }
  // Keep pointing at the same thing after the page changes size.
  again() { if (this.last) this.place(...this.spot(...this.last)); }
  click() { return squash(this.arrow, 0.22, 'tap'); }
  follow() {
    const p = this.path, n = p.points.length - 1;
    const at = clamp(p.t / p.seconds, 0, 1), k = (at < 0.5 ? 2 * at * at : 1 - (2 - 2 * at) ** 2 / 2) * n;
    const i = Math.min(n - 1, Math.floor(k)), f = k - i, a = p.points[Math.max(0, i - 1)], b = p.points[i], c = p.points[i + 1], d = p.points[Math.min(n, i + 2)];
    // a smooth curve through the points, so corners are rounded
    const curve = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3);
    this.x.goal = curve(0); this.y.goal = curve(1);
    while (p.next <= n && (k >= p.next - 0.02)) {
      const [px, py] = p.points[p.next];
      if (Math.hypot(this.x.x - px, this.y.x - py) > 46 && p.t < p.seconds + 0.25) break;
      p.pass?.(p.next++);
    }
    if (p.next > n) { this.path = null; p.done(); }
  }
  frame(dt) {
    if (this.path) { this.path.t += dt; this.follow(); }
    this.x.step(dt); this.y.step(dt);
    if (this.waiting && !this.path && Math.hypot(this.x.goal - this.x.x, this.y.goal - this.y.x) < 5) { const w = this.waiting; this.waiting = null; w(); }
    this.lx.step(dt, this.x.x); this.ly.step(dt, this.y.x); this.side.step(dt, this.lean());
    this.draw();
    return !!this.path || !(this.x.still && this.y.still && this.side.still && Math.abs(this.lx.x - this.x.x) < 0.05 && Math.abs(this.ly.x - this.y.x) < 0.05);
  }
  draw() {
    const { x: { x, v: vx }, y: { x: y, v: vy } } = this;
    const s = Math.min(0.14, Math.hypot(vx, vy) / 13000), a = Math.atan2(vy, vx);
    this.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    this.arrow.style.transform = s > 0.002 ? `rotate(${a.toFixed(3)}rad) scale(${(1 + s).toFixed(4)}, ${(1 / (1 + s)).toFixed(4)}) rotate(${(-a).toFixed(3)}rad)` : '';
    const left = this.side.x * ((this.w || 60) + 26);
    this.tag.style.transform = `translate(${(clamp(this.lx.x - x, -26, 26) - left).toFixed(2)}px, ${clamp(this.ly.x - y, -20, 20).toFixed(2)}px) rotate(${clamp(vx * 0.007, -13, 13).toFixed(2)}deg)`;
  }
}
