// First load to checkout, on a long display made of the same discs. It plays the eight stops one
// after another: the name in large dots, and a small scene of what happens there. The row of dots at
// its foot fills up over the eight names below. Point at a name or press it, and it plays that one.
import { Wall } from '../wall/index.js';
import { clamp, mix } from '../lib/gl.js';
import { write, wide } from '../wall/dots.js';
import { PATH } from '../shared/words.js';
import { Pen, SCENES, CREAM, PEACH, lines } from './scenes.js';
import { Flat } from './flat.js';

const STAY = 3.7, DAWN = [[255, 168, 112], [255, 112, 128], [168, 104, 248], [92, 122, 250]];
export class Path {
  constructor({ wall, el, phone, mouse }) {
    const $ = (s) => el.querySelector(s); Object.assign(this, { el, phone, host: $('[data-ribbon]'), items: [...el.querySelectorAll('[data-path]')], line: [...el.querySelectorAll('[data-path-line] span')], at: 0, t: 0, tick: 0, lean: 0, hand: null });
    [this.nx, this.ny] = phone ? [78, 48] : [160, 46]; this.stay = STAY;
    if (wall) { const w = this.wall = new Wall(wall.canvas, { share: wall, phone, nx: this.nx, ny: this.ny }); Object.assign(w.cam, { w: this.nx - .5, fov: 26 }); Object.assign(w.look, { ring: .18, key: 1.1, punch: .95 }); this.blank = this.night(w.board()); w.show(this.blank); this.trail = this.dawn(w.board()); w.reveal = () => this.trail; }
    else { this.flat = new Flat(this.host, this.nx, this.ny); this.blank = this.flat.board(); }
    this.board = this.blank.slice(); this.pen = new Pen(this.board, this.nx, this.ny); this.says(0, true);
    this.items.forEach((li, i) => { const b = li.firstElementChild; b.addEventListener('click', () => this.go(i, true)); if (mouse) b.addEventListener('pointerenter', () => { if (i !== this.at) this.go(i, true); }); });
    // a mouse or a finger drawn across it turns the discs to their dawn side, and a press sends a ring through them
    const spot = (e) => { const r = this.host.getBoundingClientRect(); return [((e.clientX - r.left) / r.width - .5) * this.nx, (.5 - (e.clientY - r.top) / r.height) * this.ny]; };
    for (const k of ['pointerdown', 'pointermove']) this.host.addEventListener(k, (e) => { this.hand = spot(e); if (mouse) this.lean = this.hand[0] / this.nx * 2; }, { passive: true });
    for (const k of ['pointerleave', 'pointercancel']) this.host.addEventListener(k, () => { this.hand = this.was = null; this.lean = 0; });
    if (wall) this.host.addEventListener('click', (e) => this.wall.ring(...spot(e), { reach: phone ? 62 : 90, speed: phone ? 110 : 170 }));
  }
  night(b) { for (let o = 0; o < b.length; o += 4) { b[o] = 15; b[o + 1] = 16; b[o + 2] = 22; } return b; } // darker metal than in the opening, so the letters stand out
  dawn(b) { for (let i = 0, o = 0; o < b.length; i++, o += 4) { const k = ((i % this.nx) / this.nx * .8 + (i / this.nx | 0) / this.ny * .2) * 3, n = Math.min(2, k | 0); for (let c = 0; c < 3; c++) b[o + c] = mix(DAWN[n][c], DAWN[n + 1][c], k - n); b[o + 3] = 255; } return b; }
  measure(y) { const r = this.host.getBoundingClientRect(); this.top = r.top + y; this.high = r.height; }
  share(y, vh) { return clamp((Math.min(y + vh, this.top + this.high) - Math.max(y, this.top)) / this.high); }

  go(i, asked) { this.at = i; this.t = 0; this.asked = asked; this.anew = true; this.tick = 0; this.says(i); }
  says(i, still) {
    this.items.forEach((li, n) => { li.classList.toggle('is-on', n === i); li.classList.toggle('is-past', n < i); }); if (still) return;
    const [now, next] = this.face ? [this.line[1], this.line[0]] : this.line; next.innerHTML = `<b>${PATH[i][1]}.</b> ${PATH[i][2]}`; next.className = 'is-on is-get'; now.className = 'is-gone'; this.face = !this.face;
  }
  paint() {
    const { pen: p, board: b, nx, ny, phone } = this, [id, name] = PATH[this.at]; b.set(this.blank); p.at(0, 0);
    if (!phone) { const all = lines(name), y = all.length > 1 ? 4 : 13; all.forEach((l, i) => write(l, 6, y + i * 18, (x, q) => p.dot(x, q, CREAM), 2)); }
    SCENES[id](phone ? p.at((nx - 52) / 2, 3, 52, 36) : p.at(nx - 58, 4, 52, 36), this.t); p.at(0, 0);
    // the row at the foot: eight stretches, the one that plays is filling up
    const x0 = phone ? 4 : 6, all = nx - x0 * 2, one = all / 8; for (let x = 0; x < all; x++) { const s = x / one | 0, k = (x - s * one) / (one - 1.5); if (k > 1) continue; p.dot(x0 + x, ny - (phone ? 5 : 3), s < this.at ? CREAM : s === this.at && k <= this.t / this.stay ? PEACH : [58, 61, 78], s < this.at || (s === this.at && k <= this.t / this.stay) ? 255 : 120); }
  }
  // true while there is something to draw
  run(dt, seen) {
    if (seen > .3) { this.t += dt; if (this.t >= this.stay) this.go((this.at + 1) % PATH.length); }
    this.tick -= dt; const first = this.anew || !this.painted; if (this.tick <= 0 || first) {
      this.tick = .07; this.paint(); this.painted = true; this.anew = false;
      if (this.flat) this.flat.show(this.board); else this.wall.into(this.board, first ? { x: -this.nx * .6, y: 0, dir: [1, .4], speed: this.phone ? 150 : 250, jitter: .09 } : { x: this.phone ? 0 : this.nx * .3, y: 0, speed: 170, jitter: .07 });
    }
    const w = this.wall; if (!w) return false;
    if (this.hand) { const [x, y] = this.hand, q = this.was || this.hand, n = Math.min(14, Math.ceil(Math.hypot(x - q[0], y - q[1]) / 2)); for (let i = 1; i <= n; i++) w.touch(q[0] + (x - q[0]) * i / n, q[1] + (y - q[1]) * i / n, 3.6, .5); this.was = this.hand; }
    // the light behind it goes along with the stops, and the morning comes up a little with each
    const k = (this.at + Math.min(1, this.t / this.stay)) / 8, go = 1 - Math.exp(-dt * 2.2); this.sun = mix(this.sun ?? 0, k, go); w.sun = [mix(-.42, .42, this.sun), -.10, -1]; w.look.glow = mix(.7, 1.25, this.sun); w.cam.yaw = mix(w.cam.yaw, this.lean * -.045, 1 - Math.exp(-dt * 5));
    w.step(dt); return true;
  }
}
export { wide };
