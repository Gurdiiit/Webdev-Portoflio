// The last question, written with nothing but light: the wall is shut and dark, and where the
// letters are its discs stand open and the morning comes through. The sign after it shows what it
// could be; pointing at one of the keys picks it. Around the pointer the discs lean open a little,
// as if one could look through.
import { Wall } from '../wall/index.js';
import { clamp, mix } from '../lib/gl.js';
import { write } from '../wall/dots.js';

const cut = (s) => s.split('|');
// a cart, a chart, a lens and a message: in the order of the four keys
const BIG = [
  cut('####................|.####...............|...##...............|...#################|...#################|....################|....###############.|....###############.|.....#############..|.....##.............|.....############...|.....############...|......##.....##.....|......##.....##.....'),
  cut('............####|............####|............####|............####|............####|......####..####|......####..####|......####..####|......####..####|####..####..####|####..####..####|####..####..####|####..####..####|####..####..####'),
  cut('...######......|..########.....|.###....###....|###......###...|##........##...|##........##...|##........##...|##........##...|###......###...|.###....####...|..###########..|...######.####.|...........####|............##.'),
  cut('..##############..|.################.|##..............##|##..............##|##.##...##...##.##|##.##...##...##.##|##..............##|##..............##|.################.|..##############..|....####..........|....###...........|....##............|....#.............'),
];
const SMALL = [cut('##.......|.########|.#.#.#.#.|.#######.|..#......|..######.|..#....#.'), cut('......##|......##|...##.##|...##.##|##.##.##|##.##.##|##.##.##'), cut('.###...|#...#..|#...#..|#...#..|.####..|....##.|.....##'), cut('.#######.|#.......#|#.#.#.#.#|#.......#|.#######.|..##.....|..#......')];
const LINES = ['What are we', 'building?'], OPEN = 1.40, REST = 2.6;

export class Ending {
  constructor({ wall, section, phone, mouse }) {
    Object.assign(this, { host: section, phone, head: section.querySelector('h2'), keys: [...section.querySelectorAll('.key')], icon: 0, clock: REST, hand: null, began: false }); this.point(0);
    this.keys.forEach((k, i) => { const on = () => this.pick(i); if (mouse) k.addEventListener('pointerenter', on); k.addEventListener('focus', on); k.addEventListener('pointerdown', on, { passive: true }); });
    section.classList.add('has-wall'); if (!wall) return; const w = this.wall = new Wall(wall.canvas, { share: wall, phone, nx: this.nx = phone ? 64 : 128, ny: this.ny = phone ? 64 : 72 });
    w.tilt = new Float32Array(w.N); this.letter = new Uint8Array(w.N); this.when = new Float32Array(w.N).fill(-1); this.lean = new Float32Array(w.N); this.near_ = []; const b = w.board(); for (let o = 0; o < b.length; o += 4) { b[o] = 21; b[o + 1] = 23; b[o + 2] = 31; } w.show(b);
    Object.assign(w.look, { ring: .04, glow: 1.5, key: .50, breath: .30, punch: .55 }); w.cam.fov = phone ? 40 : 46;
    const spot = (e) => { const r = section.getBoundingClientRect(); return [(e.clientX - r.left) / this.cell, (e.clientY - r.top) / this.cell]; };
    if (mouse) { section.addEventListener('pointermove', (e) => { this.hand = spot(e); }, { passive: true }); section.addEventListener('pointerleave', () => { this.hand = null; }); }
    section.addEventListener('click', (e) => { if (e.target.closest('a, button')) return; const [x, y] = spot(e); w.ring(x - this.nx / 2, this.ny / 2 - y, { reach: phone ? 46 : 74, speed: phone ? 80 : 120 }); }); // a press lets a ring of light through
  }
  measure(y) {
    const r = this.host.getBoundingClientRect(); this.top = r.top + y; this.high = r.height; if (!this.wall) return;
    this.cell = r.width / this.nx; this.host.style.setProperty('--cell', `${this.cell}px`); const h = this.head.getBoundingClientRect(); this.high = this.host.offsetHeight;
    this.at = [Math.round((h.left - r.left) / this.cell), Math.round((h.top - r.top) / this.cell)]; const c = this.wall.cam; c.w = this.nx; c.x = 0; c.y = this.ny / 2 - this.high / this.cell / 2; c.d = null; if (this.began) this.spell(true);
  }
  share(y, vh) { return clamp((Math.min(y + vh, this.top + this.high) - Math.max(y, this.top)) / vh); }
  point(i) { this.icon = i; this.keys.forEach((k, n) => k.classList.toggle('is-on', n === i)); }
  pick(i) { this.clock = 7; if (i === this.icon) return; this.point(i); if (this.began) this.spell(); }
  // which discs stand open: the two lines and the sign. What changes does so as a wave.
  spell(now) {
    const { nx, ny, phone, wall: w, letter, when } = this, k = phone ? 1 : 2, next = new Uint8Array(w.N), put = (x, y) => { if (x >= 0 && y >= 0 && x < nx && y < ny) next[y * nx + x] = 1; }, [x0, y0] = this.at, t = w.time;
    write(LINES[0], x0, y0, put, k); const y1 = y0 + (phone ? 11 : 20), x1 = x0 + write(LINES[1], x0, y1, put, k) + (phone ? 5 : 10);
    (phone ? SMALL : BIG)[this.icon]?.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') put(x1 + i, y1 + j); });
    for (let i = 0; i < w.N; i++) { if (next[i] === letter[i]) continue; const x = i % nx, y = i / nx | 0; letter[i] = next[i]; when[i] = now ? t : t + (this.spelt ? Math.abs(x - x1) + Math.abs(y - y1 - 7) * .6 : Math.hypot(x - x0, (y - y0) * 1.6)) / (phone ? 90 : 150) + w.r[i] * .10; }
    this.spelt = true;
  }
  run(dt, seen) {
    if (!this.began && seen > .42) { this.began = true; if (this.wall) this.spell(); }
    if (this.began) { this.clock -= dt; if (this.clock <= 0) { this.clock = REST; this.point((this.icon + 1) % 4); if (this.wall) this.spell(); } }
    const w = this.wall; if (!w) return false;
    const { when, letter, lean, nx, ny } = this, T = w.time, R = this.phone ? 0 : 7.5, was = this.near_; this.near_ = [];
    for (const i of was) { lean[i] = 0; w.busy[i] = 1; if (when[i] < 0) w.tilt[i] = letter[i] ? OPEN : 0; }
    if (this.hand && R) { const [hx, hy] = this.hand; for (let y = Math.max(0, hy - R | 0); y < Math.min(ny, hy + R); y++) for (let x = Math.max(0, hx - R | 0); x < Math.min(nx, hx + R); x++) { const d = Math.hypot(x + .5 - hx, y + .5 - hy) / R; if (d >= 1) continue; const i = y * nx + x; lean[i] = (1 - d * d) ** 2 * .95; w.busy[i] = 1; if (when[i] < 0) w.tilt[i] = letter[i] ? OPEN : lean[i]; this.near_.push(i); } }
    for (let i = 0; i < w.N; i++) if (when[i] >= 0 && T >= when[i]) { when[i] = -1; w.tilt[i] = letter[i] ? OPEN : lean[i]; w.busy[i] = 1; w.vel[i] += letter[i] ? 3 : -3; }
    // the sun comes up behind it as the page arrives
    this.up = mix(this.up ?? 0, seen, 1 - Math.exp(-dt * 1.6)); w.sun = [.06, mix(-.62, -.12, this.up), -1]; w.step(dt); return true;
  }
}
