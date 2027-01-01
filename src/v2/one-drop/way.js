// The way from the first load to the checkout: eight stones over a gap, and a line of small drops
// that want to get across. Those are the visitors. While a stone is narrow and crooked some of
// them fall beside it. The drop goes from stone to stone and puts each one right, wide, level and
// lit, and from then on nobody is lost there.
// On a computer it goes by itself once the way is in view; on a phone it keeps up with the thumb.
// It is the opening's own canvas that is moved here (see main.js).
import { clamp, mix, dice } from '../lib/gl.js';
import { G, Thing } from './story.js';

const CROWD = 15, EVERY = .44, SKEW = [.13, -.16, .10, -.12, .15, -.10, .14, -.13], LOW = [9, 15, 7, 13, 10, 16, 8, 12];

export class Way {
  constructor({ gel, section, stops, phone }) {
    Object.assign(this, { gel, section, phone, t: 0, next: 0, sent: 0, done: -1, want: -1, lost: 0, came: 0 }); this.list = [...stops.children]; this.dents = this.list.map((l) => l.querySelector('.dent')); this.rnd = dice(11);
    const kept = gel.pieces; gel.pieces = this.pieces = [];
    this.stones = this.dents.map((_, i) => Object.assign(new Thing({ gel, phone }, { bev: 9 }, { layer: 1 }), { i, on: 1, right: false }));
    this.crowd = Array.from({ length: CROWD }, () => ({ p: gel.piece({ ball: 1, dawn: 1, clear: .7, glow: .30, layer: 3, on: 0 }), state: 'free' }));
    this.drop = { p: gel.piece({ ball: 1, dawn: 1, clear: 1, glow: 1, layer: 4, on: 0 }), state: 'off', q: 0, vq: 0 };
    gel.pieces = kept;
  }

  // ----- where everything is, from the top of the section
  measure() {
    const A = this.section.getBoundingClientRect(), { phone } = this; this.top = A.top + scrollY; this.w = A.width; this.R = phone ? 15 : 25; this.r = phone ? 5.6 : 8.4;
    const at = this.dents.map((d) => { const r = d.getBoundingClientRect(); return [r.left - A.left + r.width / 2, r.top - A.top + r.height / 2, r.width / 2, r.height / 2]; }), last = at[at.length - 1]; this.high = Math.ceil(last[1] + (phone ? 110 : 120)); this.from = at[0][1]; this.rows = at.map(([, y]) => this.top + y);
    this.stones.forEach((s, i) => { const [x, y, w, h] = at[i]; s.full = { x, y, w, h, r: h, turn: 0 }; s.crooked = { x: x + (phone ? (i % 2 ? 5 : -5) : 0), y: y + LOW[i] * (phone ? .4 : 1), w: w * (phone ? .46 : .40), h: h * .84, r: h * .84, turn: SKEW[i] }; Object.assign(s.goal, s.right ? s.full : s.crooked, { bev: Math.min(9, h) }); Object.assign(s.now, s.goal); });
    this.sky = [0, this.from - 150, this.w, 190]; if (phone) this.sky = [0, this.from - 90, this.w, last[1] - this.from + 180];
  }

  // ----- a stone is put right
  mend(i, quiet) {
    const s = this.stones[i]; if (s.right) return; s.right = true; s.to({ ...s.full, dawn: 1, glow: .30 }, 'land'); if (!quiet) { s.push(0, this.phone ? 210 : 380); s.knock(this.phone ? 3 : 7); }
    this.list.forEach((l, j) => { l.classList.toggle('is-past', j < i); l.classList.toggle('is-now', j === i); }); this.done = i;
  }

  // ----- flights: everything here is thrown, and lands where it was aimed
  throw_(o, x1, y1, time) { const { x, y } = o; Object.assign(o, { x0: x, y0: y, x1, y1, time, u: 0, vx: (x1 - x) / time, vy: (y1 - y) / time - G * time / 2, air: true }); }
  fly(o, dt) { o.u += dt; const t = o.u; o.x = o.x0 + o.vx * t; o.y = o.y0 + o.vy * t + G * t * t / 2; o.speed = Math.hypot(o.vx, o.vy + G * t); o.fall = o.vy + G * t; return t >= o.time; }

  // one visitor: comes in, hops on, and is taken up by the last stone or falls into the gap
  send() {
    const c = this.crowd.find((c) => c.state === 'free'); if (!c) return; const a = this.stones[0].full, { phone } = this;
    Object.assign(c, { state: 'on', at: -1, x: phone ? -14 : a.x - a.w - 130, y: phone ? a.y - 26 : a.y - 96, r: this.r * mix(.82, 1.12, this.rnd()), size: 0, rest: 0, out: 1, fade: 1 }); this.aim(c);
  }
  aim(c) {
    const i = c.at + 1, s = this.stones[i], { phone } = this; c.to = i;
    // beside a crooked stone: every third one or so misses it
    c.miss = !s.right && this.rnd() < (i ? .36 : .18); const time = (phone ? (i ? .36 : .29) : .40) + this.rnd() * .02, g = s.now, side = phone ? (i % 2 ? 1 : -1) : -1;
    if (c.miss) this.throw_(c, phone ? g.x + side * (g.w + 16) : s.full.x + side * (s.full.w - 4), s.full.y + 4, time);
    else this.throw_(c, g.x + (this.rnd() - .5) * g.w * (phone ? .5 : .9), g.y - g.h - c.r * .8, time);
  }
  walk(c, dt) {
    c.size += (1 - c.size) * (1 - Math.exp(-dt / .05)); const s = this.stones[c.to];
    if (c.state === 'gone') { c.y += c.fall * dt; c.fall += G * dt; c.x += c.vx * .4 * dt; c.fade = clamp(1 - (c.y - c.gap) / (this.phone ? 34 : 52)); if (!c.fade) c.state = 'free'; return; }
    if (c.state === 'taken') { c.out = Math.max(0, c.out - dt / .12); const g = s.now; c.y += (g.y - c.y) * (1 - Math.exp(-dt / .05)); if (!c.out) c.state = 'free'; return; }
    if (c.air) {
      if (!this.fly(c, dt)) return; c.air = false;
      if (c.miss) { c.state = 'gone'; c.gap = c.y; this.lost++; return; }
      s.knock(this.phone ? .7 : 1.3); s.push(0, this.phone ? 26 : 46); c.at = c.to; c.rest = .075; c.squash = 1;
      if (c.at === this.stones.length - 1 && s.right) { c.state = 'taken'; this.came++; s.knock(this.phone ? 1.6 : 3.4); s.now.glow = .75; }
      return;
    }
    const g = s.now; c.y = g.y - g.h - c.r * .72; c.rest -= dt; if (c.rest <= 0) { if (c.at >= this.stones.length - 1) { c.state = 'gone'; c.gap = c.y; c.fall = -200; return; } this.aim(c); }
  }

  // the drop itself
  lead(dt) {
    const d = this.drop, { stones, phone, R } = this; if (d.state === 'off') { if (this.want < 0) return; const s = stones[0].full; Object.assign(d, { state: 'on', x: phone ? s.x + 30 : s.x - 20, y: phone ? s.y - 190 : s.y - 260, to: 0, at: -1, rest: 0, size: 1 }); this.throw_(d, s.x, s.y - s.h - R * .8, phone ? .34 : .40); }
    if (d.state === 'gone') { d.p.on = 0; return; }
    if (d.air) {
      if (this.fly(d, dt)) {
        d.air = false; if (d.to >= stones.length) { d.state = 'gone'; return; } d.at = d.to; d.vq -= 5.2; d.rest = phone ? .10 : .21; this.mend(d.at);
      }
    } else {
      const g = stones[d.at].now; d.y = g.y - g.h - R * (1 + d.q) * .84; d.x += (g.x - d.x) * (1 - Math.exp(-dt / .08)); d.rest -= dt;
      if (d.rest <= 0) {
        if (d.at < this.want) { const n = stones[d.at + 1].full; d.to = d.at + 1; this.throw_(d, n.x, n.y - n.h - R * .8, phone ? .36 : .44); d.vq += 3; }
        else if (!phone && d.at === stones.length - 1) { d.to = stones.length; this.throw_(d, this.w + R * 3, this.from + 30, .58); d.vq += 4; } // on to the last section
      }
    }
    d.vq += (((d.air ? clamp(d.speed / 5200, 0, .22) : -.10) - d.q) * 420 - d.vq * 11) * dt; d.q = clamp(d.q + d.vq * dt, -.46, .4);
  }

  // a finger or a pointer on one of the stops: its stone gives
  nudge(i) { const s = this.stones[i]; s.push(0, this.phone ? 120 : 210); s.knock(this.phone ? 2 : 4); }

  // `line`: how far down the page the reader is; `near`: 1 while the crowd is wanted, 0 where the last section begins
  step(dt, line, near = 1) {
    this.t += dt; const { stones, phone } = this; this.near = near; this.gel.time += dt;
    this.want = phone ? this.rows.reduce((m, y, i) => (y < line ? i : m), -1) : line > this.rows[0] ? stones.length - 1 : -1;
    if (phone && this.want >= 0 && this.done > this.want) this.list.forEach((l, j) => { l.classList.toggle('is-past', j < this.want); l.classList.toggle('is-now', j === this.want); });
    this.next -= dt; if (this.next <= 0 && near > .5 && line > this.rows[0] - (phone ? 60 : 190)) { this.next = EVERY * (.8 + this.rnd() * .4); this.send(); }
    for (const c of this.crowd) if (c.state !== 'free') this.walk(c, dt);
    this.lead(dt); for (const s of stones) s.settle(dt);
  }
  draw() {
    const { gel, near } = this; gel.sky = this.sky; for (const s of this.stones) s.draw();
    for (const c of this.crowd) {
      const { p } = c; if (c.state === 'free' || near < .02) { p.on = 0; continue; } const r = c.r * c.size * c.out * near, e = c.air ? clamp(c.speed / 2600, 0, .34) : 0, q = c.air || c.state !== 'on' ? 0 : .30 * Math.sin(Math.PI * clamp(c.rest / .075));
      p.on = c.state === 'gone' ? c.fade : 1; p.x = c.x; p.y = c.y; p.w = r * (1 + e + q * .6); p.h = r * (1 - e * .5 - q); p.turn = c.air ? Math.atan2(c.fall, c.vx) : 0; p.bev = r; p.glow = .30 * p.on; p.melt = c.state === 'taken' ? 8 : 0;
    }
    const d = this.drop, { p } = d; if (d.state === 'on') { const R = this.R; p.on = 1; p.x = d.x; p.y = d.y; p.h = R * (1 + d.q); p.w = R * (1 + d.q) ** -.55; p.bev = R; p.turn = d.air ? clamp(d.vx / 3800, -.3, .3) : 0; } else p.on = 0;
    gel.behind(this.blank ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }), 0, 0, 1, 1); gel.draw();
  }
}
