// Every solution has two sides: how it is now, and how it is once it is done. Each group has a
// board of discs that shows them. It goes through its three by itself; point at a name or press
// one and the board turns to that, press the board and it turns over from there, and a pointer
// that passes over it turns the discs below for a look at the other side.
//
// At rest a board is an ordinary picture. The discs only stand in front of it while they move.
import { Wall } from '../wall/index.js';
import { clamp } from '../lib/gl.js';
import { ready } from '../lib/ready.js';
import { SOLUTIONS } from '../shared/words.js';

const $ = (s, el) => el.querySelector(s), $$ = (s, el) => [...el.querySelectorAll(s)];
const SLOW = 2.1, LONG = 3.9, FIRST = .9; // how long the problem stands, how long what fixes it, and the wait before the first turn

class Board {
  constructor(all, el) {
    Object.assign(this, { all, el, host: $('[data-board]', el), rows: $$('.ask', el), tell: $$('[data-tell] span', el), at: 0, back: false, slot: 0, clock: FIRST, touched: false, pictures: null });
    this.ids = this.rows.map((r) => r.dataset.need); this.imgs = $$('img', this.host); this.say();
    this.rows.forEach((r, i) => {
      r.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); this.pick(i, true); });
      if (all.mouse) { let wait = 0; r.addEventListener('pointerenter', () => { wait = setTimeout(() => this.pick(i), 110); }); r.addEventListener('pointerleave', () => clearTimeout(wait)); }
    });
    this.host.addEventListener('click', (e) => { this.touched = true; this.then = 0; this.show(this.at, !this.back, this.spot(e)); });
    for (const k of ['pointerdown', 'pointermove']) this.host.addEventListener(k, (e) => { this.hand = this.spot(e); }, { passive: true }); for (const k of ['pointerleave', 'pointercancel']) this.host.addEventListener(k, () => { this.hand = this.was = null; });
  }
  get wall() { return this.all.wall; }
  near() { this.all.fetch(this); }
  run(dt, seen) { return this.all.step(dt, this, seen); }
  measure(y) { const r = this.host.getBoundingClientRect(); this.top = r.top + y; this.high = r.height; this.wide = r.width; }
  share(y, vh) { return clamp((Math.min(y + vh, this.top + this.high) - Math.max(y, this.top)) / this.high); }
  // from a pointer to a place on the board, in discs
  spot(e) { const { nx, ny } = this.all, r = this.host.getBoundingClientRect(); return [((e.clientX - r.left) / r.width - .5) * nx, (.5 - (e.clientY - r.top) / r.height) * ny]; }
  // where a wave starts when a name sets it off: at the edge of the board nearest to the name
  from(i) { const { nx, ny } = this.all, r = this.rows[i].getBoundingClientRect(), b = this.host.getBoundingClientRect(), x = ((r.left + 17 - b.left) / b.width - .5) * nx, y = (.5 - (r.top + r.height / 2 - b.top) / b.height) * ny; return [clamp(x, -nx / 2 - 2, nx / 2 + 2), clamp(y, -ny / 2 - 2, ny / 2 + 2)]; }

  pick(i, pressed) {
    const same = i === this.at; if (same && !pressed && this.touched) return; this.touched = true; this.all.onpick?.(this.ids[i]);
    if (same && pressed && !this.then) return this.show(i, !this.back, this.from(i));
    if (!same) this.show(i, false, this.from(i)); this.then = same && this.back ? 0 : 1.05;
  }
  show(at, back, from) { const slot = at * 2 + (back ? 1 : 0); if (slot === this.slot) return; this.at = at; this.back = back; this.slot = slot; this.say(); this.all.turn(this, from); }
  say() {
    this.rows.forEach((r, i) => { r.classList.toggle('is-on', i === this.at); r.classList.toggle('is-back', i === this.at && this.back); });
    const s = SOLUTIONS[this.ids[this.at]], [now, next] = this.face ? [this.tell[1], this.tell[0]] : this.tell; next.textContent = this.back ? s.get : s.pain; next.className = `is-on${this.back ? ' is-get' : ''}`; now.className = 'is-gone'; this.face = !this.face;
  }
  step(dt, seen) {
    if (this.then) { this.then = Math.max(0, this.then - dt); if (!this.then && !this.back) this.show(this.at, true, this.from(this.at)); return; }
    if (this.touched || seen < .62) return; this.clock -= dt; if (this.clock > 0) return;
    if (!this.back) { this.clock = LONG; this.show(this.at, true, this.from(this.at)); } else { this.clock = SLOW; const n = (this.at + 1) % 3; this.show(n, false, this.from(n)); }
  }
}

export class Sides {
  constructor({ wall, phone, mouse, onpick }) {
    Object.assign(this, { phone, mouse, onpick, nx: phone ? 32 : 48, ny: phone ? 20 : 30, live: false, has: null, fed: 0 });
    if (wall) { const w = this.wall = new Wall(wall.canvas, { share: wall, faces: true, phone, nx: this.nx, ny: this.ny }); Object.assign(w.cam, { w: this.nx, fov: 30 }); Object.assign(w.look, { see: 1, breath: 0, glow: 1.15 }); w.sun = [-.16, -.08, -1]; }
    this.boards = $$('[data-both]', document).map((el) => new Board(this, el));
  }
  measure(y) { for (const b of this.boards) b.measure(y); this.has = null; }
  // the pictures a board needs, fetched when it is about a screen away
  fetch(b) { if (b.pictures) return; b.pictures = b.imgs.map((i) => { i.loading = 'eager'; i.decode().then(() => { i.good = true; }, () => {}); return i; }); }
  // ...and handed to the discs one per frame, at the very size they are seen at
  feed(b) {
    const w = this.wall; if (this.has !== b) { this.has = b; this.fed = 0; this.live = false; this.stands = -1; const r = w.pace.ratio; w.pictures(6, Math.round(b.wide * r), Math.round(b.high * r)); }
    const i = b.imgs[this.fed], n = this.next; if (this.fed > 5 || !i.good) return;
    if (n?.of !== i) { const m = this.next = { of: i }; ready(i).then((p) => { if (this.next === m) m.is = p; else p.close?.(); }, () => {}); } else if (n.is) { w.picture(this.fed++, n.is); n.is.close?.(); this.next = null; }
  }
  lay(b) { const w = this.wall; w.at.fill(-1); w.job.fill(null); w.extra.fill(0); w.busy.fill(0); w.vel.fill(0); w.base.fill(0); w.ang.fill(0); w.went.fill(-9); w.size.fill(w.closed); w.sizeV.fill(0); w.sizeAt.fill(-1); w.sizeTo.fill(w.closed); w.show(w.face(b.slot)); w.packed = false; this.stands = b.slot; }
  turn(b, [x, y]) {
    b.imgs.forEach((i, n) => i.classList.toggle('is-on', n === b.slot)); const w = this.wall;
    if (!w || this.now !== b || this.has !== b || this.fed <= b.slot || this.fed <= this.stands) { this.stands = -1; return; }
    w.into(w.face(b.slot), { x, y, speed: this.phone ? 62 : 84, jitter: .07 }); this.stands = b.slot; this.live = true;
  }
  // `now`: the board the discs are in front of. True while there is something to draw.
  step(dt, b, seen) {
    const w = this.wall; this.now = b; if (w) { this.fetch(b); this.feed(b); if (this.fed > b.slot && this.stands !== b.slot) this.lay(b); } b.step(dt, seen); if (!w || this.fed < 2) return false;
    if (b.hand && this.fed > (b.slot ^ 1)) { const [x, y] = b.hand, q = b.was || b.hand, d = Math.hypot(x - q[0], y - q[1]); if (d > .05 || !b.was) { w.reveal = () => w.face(b.slot ^ 1); const n = Math.min(10, Math.ceil(d / 2) || 1); for (let i = 1; i <= n; i++) w.touch(q[0] + (x - q[0]) * i / n, q[1] + (y - q[1]) * i / n, 4.6, .32); this.live = true; } b.was = b.hand; }
    if (!this.live) return false; w.step(dt); if (w.close()) this.live = false; return true;
  }
}
