// Both sides, told. A product page made of discs. One part after another turns over and says
// what it does for the sale. Then somebody presses Add to cart: that disc drops through the
// wall, we go after it, and on the other side it is morning and the order lands.
import { clamp, mix, span, smooth } from '../lib/gl.js';

// goes where it is told without swinging past; `t` is about how many seconds it takes
export class Ease {
  constructor(x, t = .8) { this.x = this.goal = x; this.v = 0; this.t = t; }
  step(dt) { const w = 5.6 / this.t; for (let l = dt; l > 1e-6; l -= 1 / 120) { const h = Math.min(1 / 120, l); this.v += ((this.goal - this.x) * w * w - this.v * 2 * w) * h; this.x += this.v * h; } return this.x; }
  set(x) { this.x = this.goal = x; this.v = 0; return this; }
}
const PI = Math.PI;
// how far the wall has grown round its first disc after `t` seconds, and when it gets `d` discs far
const grown = (t) => t <= 0 ? 0 : 9 * t + 60 * t * t + 90 * t * t * t;
const arrives = (d) => { let a = 0, b = 3; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (grown(m) < d) a = m; else b = m; } return b; };
export const STOPS = ['rest', 'title', 'photo', 'shade', 'buy', 'press', 'order', 'tiles'];
// where the eye goes: the place on the page it looks at, how many discs fill the width, and from
// what angle (yaw above 0 stands to the right, pitch above 0 stands higher)
const EYE = {
  desk: {
    rest: { p: [127, 78], w: 238, yaw: .15, pitch: 0, fov: 34, t: 1.5 },
    title: { p: [58, 58], w: 122, yaw: -.58, pitch: -.10, fov: 48, t: 1.15 },
    photo: { p: [184, 62], w: 158, yaw: .46, pitch: .05, fov: 44, t: 1.25 },
    shade: { p: [68, 98], w: 142, yaw: -.36, pitch: .36, fov: 46, t: 1.2 },
    buy: { p: [142, 101], w: 262, yaw: .26, pitch: -.20, fov: 46, t: 1.1 },
    press: { p: [204, 121], w: 100, yaw: -.26, pitch: .20, fov: 44, t: 1.05 },
    order: { p: [128, 82], w: 268, yaw: PI + .24, pitch: -.05, fov: 40, t: 1.3 },
  },
  tall: {
    rest: { p: [42, 48], w: 80, yaw: .10, pitch: 0, fov: 50, t: 1.4 },
    title: { p: [42, 69], w: 86, yaw: -.40, pitch: -.06, fov: 58, t: 1.1 },
    photo: { p: [43, 103], w: 87, yaw: .36, pitch: .10, fov: 58, t: 1.1 },
    shade: { p: [42, 100], w: 86, yaw: -.30, pitch: .26, fov: 58, t: 1.1 },
    buy: { p: [42, 104], w: 92, yaw: .28, pitch: -.24, fov: 58, t: 1.0 },
    press: { p: [41, 128], w: 86, yaw: -.18, pitch: .22, fov: 56, t: 1.0 },
    order: { p: [42, 90], w: 90, yaw: PI + .20, pitch: -.04, fov: 52, t: 1.2 },
  },
};

export class Story {
  constructor(wall, boards, { phone }) {
    Object.assign(this, { wall, boards, phone, stop: 0, time: 0, since: 0, through: 0, queue: [] });
    this.cam = Object.fromEntries(['x', 'y', 'w', 'yaw', 'pitch', 'fov', 'sx', 'sy'].map((k) => [k, new Ease(0)]));
    this.lean = [new Ease(0, .7), new Ease(0, .7)];
    this.look = { ring: new Ease(0, .9), plain: new Ease(0, .5), sharp: new Ease(0, .4), key: new Ease(1, 1), glow: new Ease(.12, .8), punch: new Ease(0, .9) };
    this.stand(); this.opened = 0; this.free = null; this.up = 0; this.barsAt = 0; this.tiles = null; this.shore = null;
    wall.size.fill(0); wall.packed = false; wall.look.see = 2;
    const c = this.middle = this.closest(boards.at(...(phone ? [42, 88] : [176, 70]))); wall.size[c] = 1; // the one disc that loads the page
    wall.show(boards.still); wall.hide(boards.bare); wall.one = [wall.px(c), wall.py(c), .62, 0]; this.shown = 0; this.soon = [];
    // what the pointer finds behind whatever is showing
    wall.reveal = (i) => { const b = boards, g = wall.goal; return wall.same(g, b.bare, i) ? (this.shown ? b.page[0] : b.still) : b.backs; };
    this.place('rest', true);
  }
  closest([x, y]) { return this.wall.index(x, y); }

  // ---------------------------------------------------------------- the eye
  // On a phone the picture starts right below the words (`foot`, in pixels). Where the window is
  // short for its width the eye stands further back and looks further down, so that what happens at
  // the foot of the page stays clear of the button.
  stand(foot = 348) {
    const { w, h } = this.wall; this.eye = this.phone ? EYE.tall : EYE.desk; if (!this.phone) return; const eye = this.eye = { ...this.eye };
    for (const [id, k] of [['title', .3], ['photo', .55], ['shade', .8], ['buy', 1], ['press', 0], ['order', 1]]) { const e = eye[id], W = Math.max(e.w, 146 * w / h); eye[id] = { ...e, w: W, p: [e.p[0], e.p[1] + Math.max(0, 1.95 * e.w - W * h / w) / 2 * k] }; }
    eye.rest = { ...eye.rest, p: [42, clamp(39 - (foot + 14 - h / 2) * eye.rest.w / w, 28, 54)] };
  }
  place(id, now = false) {
    const e = this.eye[id], [x, y] = this.boards.at(...e.p), asp = this.wall.w / this.wall.h, k = this.cam;
    let w = e.w; if (!this.phone) { const need = { title: 62, photo: 92, shade: 58, buy: 84, press: 50, order: 158 }[id]; if (need) w = Math.max(w, need * asp); }
    for (const [n, v] of Object.entries({ x, y, w: Math.log(w), yaw: e.yaw, pitch: e.pitch, fov: e.fov, sx: 0, sy: 0 })) { k[n].t = e.t; if (now) k[n].set(v); else k[n].goal = v; }
  }
  // the opening: `load` 0 to 1 turns the one disc; then the wall builds itself round it
  open(load, dt) {
    const { wall: w, middle: m } = this; if (this.opened >= 1) return;
    this.turned = Math.min(load, (this.turned || 0) + dt / .55); const a = -PI / 2 * (1 - smooth(this.turned));
    w.ang[m] = a; w.vel[m] = 0; w.packed = false; this.look.glow.goal = .16 + .34 * this.turned;
    if (this.turned >= 1 && load >= 1) {
      this.opened = 1; this.go0 = this.time; const x = w.px(m), y = w.py(m); this.look.glow.goal = 1; this.look.ring.goal = 1;
      for (let i = 0; i < w.N; i++) if (i !== m) {
        const X = w.px(i), Y = w.py(i), pic = this.front(i, X, Y, this.time), mine = pic ? this.boards.still : this.boards.bare; w.dab(0, mine, i); w.dab(1, pic ? this.boards.bare : this.boards.still, i); for (let c = i * 4; c < i * 4 + 4; c++) w.goal[c] = mine[c];
        w.base[i] = -1; w.ang[i] = (-1 - (w.r[i] > .5 ? 1 : 0)) * PI; w.busy[i] = 1; w.at[i] = w.time + .10 + arrives(Math.hypot(X - x, Y - y)) + w.r[i] * .09; w.sizeAt[i] = w.at[i] - .02; w.sizeTo[i] = 1;
      }
      w.sizing = true; this.shoreAt = this.time + 2.2;
    }
  }
  // the short way in: the wall stands, and one quick wave turns the picture up
  stood() {
    const { wall: w, boards: b } = this, h = b.bare.slice(); this.opened = this.turned = 1; this.go0 = this.time - 9; w.one = null; w.size.fill(1); w.sizeTo.fill(1); w.sizeAt.fill(-1); w.show(b.bare); w.packed = false; this.look.glow.set(.7).goal = 1; this.look.ring.set(.7).goal = 1;
    for (let i = 0; i < w.N; i++) if (this.front(i, w.px(i), w.py(i), this.time)) for (let c = i * 4; c < i * 4 + 4; c++) h[c] = b.still[c]; const [x, y] = b.at(b.pw * .6, b.ph / 2); w.into(h, { x, y, speed: 430, jitter: .06 }); this.shoreAt = this.time + 1;
  }
  // at rest the wall is half turned: the picture on one side, bare metal on the other, and a
  // shoreline between them that never quite settles
  front(i, x, y, t) { const X0 = this.phone ? 0 : -4, s = this.phone ? this.boards.at(0, 53)[1] - y : x - X0, wide = this.phone ? 11 : 17, r = this.wall.r[i];
    const tide = Math.sin(t * .55 + (this.phone ? x : y) * .055) * (this.phone ? 2.5 : 5) + Math.sin(t * .31 - (this.phone ? x : y) * .021) * (this.phone ? 2 : 5); return s + tide > (r - .5) * 2 * wide; }
  tide() {
    const { wall: w, boards: b } = this; if (this.time < (this.shoreAt || 0)) return; const t = this.time;
    this.row = ((this.row || 0) + 7) % w.ny; // a few rows at a time, all of them four times a second
    for (let n = 0; n < Math.ceil(w.ny / 14); n++) { const j = (this.row + n * 13) % w.ny; for (let c = 0; c < w.nx; c++) { const i = j * w.nx + c; if (w.at[i] >= 0) continue; const want = this.front(i, w.px(i), w.py(i), t) ? b.still : b.bare; if (!w.same(want, w.goal, i)) { w.at[i] = w.time; w.job[i] = want; w.busy[i] = 1; for (let q = i * 4; q < i * 4 + 4; q++) w.goal[q] = want[q]; } } }
  }

  // ---------------------------------------------------------------- the steps
  // what the wall shows to the front at each step: the page, with one part of it turned over
  turnTo(s) {
    const { wall: w, boards: b } = this, was = this.came = this.shown, mid = (n) => { const [x, y, a, c] = b.L.steps[n].part; return b.at(x + a / 2, y + c / 2); }; this.shown = s; this.soon = [];
    if (s === 0) { const h = b.bare.slice(); for (let i = 0; i < w.N; i++) if (this.front(i, w.px(i), w.py(i), this.time)) for (let c = i * 4; c < i * 4 + 4; c++) h[c] = b.still[c]; const [x, y] = b.at(b.pw * .6, b.ph / 2); w.into(h, { x, y, speed: 240 }); this.shoreAt = this.time + 1.4; return; }
    if (was === 0) { // first the whole page as customers see it, then what is behind its first part
      const [x, y] = b.at(b.pw * (this.phone ? .5 : .66), b.ph * .5); w.into(b.page[0], { x, y, speed: 230, jitter: .12 }); this.soon.push([this.time + .90, () => this.turnOver(s, mid(s))]); return;
    }
    this.turnOver(s, s === 5 ? b.at(...b.L.center) : mid(Math.min(4, was)));
  }
  // the page scrolls and the buy bar stays: two pushes of the thumb, each one a wave from the bar up
  scrolls(first) { const b = this.boards; if (!b.down) return; const [x, y] = b.at(b.pw / 2, b.ph - 32), go = (i) => this.wall.into(b.down[i], { x, y, dir: [.12, 1], speed: this.phone ? 215 : 250, jitter: .09 }); if (!first) return go(1); go(0); this.soon.push([this.time + .95, () => go(1)]); }
  turnOver(s, [x, y]) { if (s === 4 && this.boards.down) return this.scrolls(this.came !== 5); this.wall.into(this.boards.page[s], { x, y, speed: s === 5 ? 170 : 210, jitter: .12 }); }

  step(dt, want) {
    const { wall: w, boards: b, look } = this; this.time += dt; this.since += dt;
    if (this.opened < 1) { this.eyeNow(dt); w.step(dt); return; }
    if (want !== this.stop) { const from = this.stop; this.stop = want; this.since = 0; this.moved?.(want, from); }
    const near = Math.min(want, 5); if (this.shown !== near && this.through <= 0) this.turnTo(near);
    const id = STOPS[want]; if (id === 'rest' && this.shown === 0) this.tide(); if (this.soon.length && this.time >= this.soon[0][0]) this.soon.shift()[1]();

    // ---- the one that goes through the wall
    const behind = want >= 6, hole = this.hole ??= this.closest(b.at(...b.L.center)), hx = w.px(hole), hy = w.py(hole);
    if (want >= 5 && !this.free && (want > 5 || this.since > .42)) { this.free = { t: 0 }; this.given = false; this.lime?.(false); w.gone = [Math.floor(hx), Math.floor(hy)]; w.drop = { x: hx, y: hy, run: 0, high: 1 }; }
    if (want < 5 && this.free && this.through <= 0) { this.free = null; w.gone = null; w.free.size = 0; this.lime?.(true); }
    if (w.drop.high > .002) { w.drop.run += dt * 46; w.drop.high *= Math.exp(-dt * 1.5); if (w.drop.high <= .002) w.drop.high = 0; }
    const was = this.through; this.through = clamp(was + (behind && this.free ? 1 : -1) * dt / (behind ? (this.phone ? 2.2 : 2.5) : 1.3));
    if (was <= 0 && this.through > 0) { this.bars = 0; this.landed = this.given = false; this.back = b.dash(0, 0); w.hide(this.back); } // the far side is laid out while nobody can see it
    if (!behind && this.through > 0 && !this.home) { this.home = true; this.given = false; this.lime?.(false); w.hide(b.page[5]); } if (behind || this.through <= 0) this.home = false;
    if (w.far !== !!this.over) { this.over = w.far; w.at.fill(-1); w.job.fill(null); w.show(w.far ? this.back : b.page[5]); this.shown = 5; } // whoever flew through has discs that were still turning: they show the right side too
    if (w.far && behind) { // the bars stand up, then the last one
      if (this.bars === 0) { this.bars = 1; w.into(this.back = b.dash(0, 1), { x: w.nx / 2, y: b.last.foot, dir: [.55, 1], speed: 130 }); }
      else if (this.bars === 1 && this.through >= 1 && this.landed) { this.bars = 2; this.rose = this.time; w.into(this.back = b.dash(b.last.tall, 1), { x: b.last.x, y: b.last.foot, speed: 96, jitter: .05 }); }
    }

    // ---- the pages
    if (id === 'tiles') this.lay6(dt); else if (this.laid) { this.laid = false; look.sharp.goal = look.plain.goal = 0; w.grow(1, { speed: 400 }); if (w.far) w.into(this.back = b.dash(b.last.tall, 1), { speed: 260 }); }
    this.eyeNow(dt); w.setCamera(); this.fly(dt, hx, hy); w.step(dt);
  }

  // ---- the lime disc: jumps off the button, turns over in the air, drops back through its own
  // hole, and leads the way: whatever the eye does behind the wall, it stays just ahead of it
  fly(dt, hx, hy) {
    const { wall: w, free: f, boards: b } = this; if (!f) { w.free.size = 0; return; } f.t += dt; const L = b.last, t = this.through;
    let at, a, big;
    if (t < .06) {
      const q = Math.min(1, f.t / .55), up = 1 - (1 - q) ** 2.4; at = [hx - up * 3, hy + up * (this.phone ? 7 : 9), up * 13 + Math.sin(this.time * 2.1) * .25]; a = q * PI * 2 + Math.sin(this.time * 1.3) * .35; big = mix(1, this.phone ? 6 : 8, up); f.from = [...at, a, big]; this.landed = false;
    } else {
      const p = span(t, .06, .30), [fx, fy, fz, fa, fb] = f.from || [hx, hy, 4, 0, 1], k = Math.min(1, p * 1.6); at = [mix(fx, hx, k), mix(fy, hy, k), mix(fz, -1, p * p)]; a = mix(fa % (2 * PI), 0, k); big = mix(fb, .92, smooth(span(t, .06, .22)));
      if (t > .30) {
        const { axes: { x, y, z }, eye: e } = w, s = smooth(span(t, .30, .42)), go = smooth(span(t, .60, .97)), far = mix(9, 17, smooth(span(t, .30, .48))) + 26 * smooth(span(t, .50, .78)), rx = mix(0, this.phone ? 1.6 : 4.6, s), ry = mix(0, 2.2, s) - 5 * smooth(span(t, .5, .8));
        const lead = [0, 1, 2].map((i) => e[i] + x[i] * rx + y[i] * ry - z[i] * far), end = [L.x, L.foot + 1.5, -1.2];
        at = at.map((v, i) => mix(mix(v, lead[i], s), end[i], go)); at[2] -= Math.sin(go * PI) * 14; a = (t - .30) * PI * 11; big = mix(.92, this.phone ? 3.4 : 5.2, s) * (1 - .3 * go); if (t >= 1 && !this.landed) this.landed = true;
        if (this.bars === 2) { // the last bar shoots up under it and throws it off, down into the corner
          const r = this.time - this.rose, top = L.foot + Math.min(L.tall, r * 96) + big * .5, q = span(r, L.tall / 96, L.tall / 96 + .5), to = this.corner?.(), goal = to && w.hit(to.x, to.y);
          at = [L.x, top, -1.5]; if (q > 0 && goal) { const v = q * q; at = [mix(L.x, goal[0], q), mix(top, goal[1], v) + Math.sin(q * PI) * 16, -1.5 - Math.sin(q * PI) * 9]; big = mix(big, to.size / (w.w / Math.exp(this.cam.w.x)) / .904, q); } a += q * PI * 4.3;
          if (q >= 1 && !this.given) { this.given = true; this.lime?.(true, goal ? { ...to, fall: 900 } : undefined); if (goal) w.drop = { x: goal[0], y: goal[1], run: 0, high: .8 }; } // it lands, a ring runs out through the wall, and the disc opens out into the button
        }
      }
    }
    Object.assign(w.free, { x: at[0], y: at[1], z: at[2], size: this.given ? 0 : big, n: [.18 * Math.sin(a * .5), Math.sin(a), Math.cos(a)], glow: 1 });
  }

  // ---- the eye goes after it: up to the hole, through, and round to look back
  eyeNow(dt) {
    const { wall: w, cam: c, look } = this, id = STOPS[this.stop];
    if (id === 'tiles') this.above(); else this.place(id);
    for (const k of Object.values(c)) k.step(dt); look.punch.goal = id === 'tiles' ? 0 : id === 'rest' ? .5 * this.opened : 1; for (const k in look) w.look[k] = look[k].step(dt);
    const e = this.lean.map((l) => l.step(dt)), calm = id === 'rest' ? 1 : id === 'tiles' ? 0 : .35, o = w.cam;
    let r = { x: c.x.x, y: c.y.x, w: Math.exp(c.w.x), yaw: c.yaw.x + (e[0] * .07 + Math.sin(this.time * .21) * .012) * calm, pitch: c.pitch.x - e[1] * .035 * calm, fov: c.fov.x, sx: c.sx.x, sy: c.sy.x, d: null, zAt: 0 };
    // the pull back from one disc to the wall
    if (this.opened < 1 || this.time - this.go0 < 2.6) { const q = this.opened < 1 ? 0 : smooth(clamp((this.time - this.go0) / 2.3)) ** .9, x = w.px(this.middle), y = w.py(this.middle), n = this.phone ? 2.5 : 5.2; r = { ...r, x: mix(x, r.x, q), y: mix(y, r.y, q), w: Math.exp(mix(Math.log(n), Math.log(r.w), q)), yaw: r.yaw * q + Math.sin(q * PI) * .5, pitch: r.pitch * q - Math.sin(q * PI) * .30 }; }
    const t = this.through; if (t > 0 && t < 1 && this.free) {
      const hx = w.px(this.hole), hy = w.py(this.hole), a = this.stop >= 6 ? this.eye.order : this.eye.order, press = this.eye.press, [px, py] = this.boards.at(...press.p), [ox, oy] = this.boards.at(...a.p);
      const s = (k) => Math.tan(k * PI / 360) * 2, asp = w.w / w.h, d0 = Math.max(press.w, this.phone ? 0 : 50 * asp) / s(press.fov) / asp, d1 = Math.max(a.w, this.phone ? 0 : 158 * asp) / s(a.fov) / asp;
      const from = [px + Math.sin(press.yaw) * Math.cos(press.pitch) * d0, py + Math.sin(press.pitch) * d0, Math.cos(press.yaw) * Math.cos(press.pitch) * d0], to = [ox + Math.sin(a.yaw) * Math.cos(a.pitch) * d1, oy + Math.sin(a.pitch) * d1, Math.cos(a.yaw) * Math.cos(a.pitch) * d1];
      // three stretches: in to the hole, out into the light, and back while turning round
      const A = span(t, 0, .36), B = span(t, .36, .50), C = span(t, .46, 1), in_ = A * A * (1.6 - .6 * A);
      let eye = [mix(from[0], hx, smooth(Math.min(1, A * 1.15))), mix(from[1], hy, smooth(Math.min(1, A * 1.15))), mix(from[2], .35, in_)]; if (t > .36) eye = [hx, hy, mix(.35, -9, B)]; if (t > .46) { const q = smooth(C), z9 = mix(.35, -9, span(.46, .36, .50)); eye = [mix(hx, to[0], q), mix(hy, to[1], q) + Math.sin(q * PI) * d1 * .05, mix(z9, to[2], 1 - (1 - C) ** 2.4)]; }
      const yaw = mix(press.yaw, 0, smooth(span(t, 0, .30))) + (a.yaw) * smooth(span(t, .42, .86)), pitch = mix(press.pitch, 0, smooth(span(t, 0, .30))) * (1 - span(t, .3, .5)) + a.pitch * smooth(span(t, .5, .9)), fov = mix(mix(press.fov, 74, smooth(span(t, .05, .4))), a.fov, smooth(span(t, .48, .98)));
      // written as a place to look at, a little way ahead
      const D = 10, z = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
      const edge = smooth(span(t, 0, .06)) * (1 - smooth(span(t, .94, 1)));
      Object.assign(o, r); w.setCamera(); const was = w.eye; const eye2 = eye.map((v, i) => mix(was[i], v, edge));
      const yaw2 = t < .5 ? mix(r.yaw > PI * .6 ? r.yaw - r.yaw : r.yaw, yaw, edge) : mix(r.yaw, yaw, edge), pitch2 = mix(r.pitch, pitch, edge), z2 = [Math.sin(yaw2) * Math.cos(pitch2), Math.sin(pitch2), Math.cos(yaw2) * Math.cos(pitch2)];
      r = { ...r, yaw: yaw2, pitch: pitch2, fov: mix(r.fov, fov, edge), d: D, x: eye2[0] - z2[0] * D, y: eye2[1] - z2[1] * D, zAt: eye2[2] - z2[2] * D };
    }
    Object.assign(o, r);
    // night in front, morning behind
    const near = 1 - smooth(span(Math.log(o.d && t > 0 && t < 1 ? 30 : o.w), Math.log(26), Math.log(150))); w.look.ring = look.ring.x * mix(.22, 1, near); if (w.one) { w.one[3] = this.opened < 1 ? 0 : grown(this.time - this.go0); if (w.one[3] > 1000) w.one = null; }
    const behind = smooth(span(t, .34, .5)); w.look.key = mix(1, .35, behind); w.look.glow = look.glow.x * mix(.92, 1.12, behind); w.look.breath = id === 'tiles' ? 1 - look.plain.x : 1;
  }

  // ---------------------------------------------------------------- the end: the discs close up into the pages
  get cell() { const { w, h, nx, ny } = this.wall; return Math.max(this.phone ? 5 : 6, Math.ceil(w / (nx - 4)), Math.ceil(h / (ny - 4))); } // how large a disc is here, so that the wall fills the window
  above() {
    const { wall: w, cam: c, cell } = this, W = w.w / cell; for (const [n, v] of Object.entries({ x: 0, y: 0, w: Math.log(W), yaw: PI, pitch: 0, fov: 34, sx: 0, sy: 0 })) { c[n].t = 1.15; c[n].goal = v; }
  }
  lay6() {
    const { wall: w, boards: b, look, cell } = this; if (!this.rects) return;
    if (!this.laid && this.since > .05 && this.through >= 1 && w.less) {
      this.laid = true; this.laidAt = this.time; const board = w.board();
      w.rects = Array.from({ length: 6 }, (_, i) => { const r = this.rects[i]; if (!r) return [1e6, 1e6, 1e6 + 1, 1e6 + 1]; const [x, y, a, c] = r; return [-(x + a - w.w / 2) / cell, (w.h / 2 - y - c) / cell, -(x - w.w / 2) / cell, (w.h / 2 - y) / cell]; });
      w.fits = this.rects.map(([, , a, c]) => { const k = a / c / 1.6; return k > 1 ? [1, 1 / k, 0, 0] : [k, 1, (1 - k) / 2, 0]; }); while (w.fits.length < 6) w.fits.push([1, 1, 0, 0]); // as the tile itself crops it
      this.rects.forEach((r, i) => { const q = w.rects[i], I = w.less[i], f = w.fits[i], x0 = Math.round(q[0] + w.nx / 2), x1 = Math.round(q[2] + w.nx / 2), y0 = Math.round(w.ny / 2 - q[3]), y1 = Math.round(w.ny / 2 - q[1]); w.lay(board, I, x0, y0, x1 - x0, y1 - y0, { flip: true, crop: [f[2] * I.width, 0, f[0] * I.width, f[1] * I.height] }); });
      w.into(this.back = board, { x: this.phone ? 0 : 40, y: 20, speed: 210, jitter: .14 });
      w.look.round = (this.round || 4) / cell;
    }
    if (this.laid) { const t = this.time - this.laidAt; if (t > .95 && !this.grown) { this.grown = true; } look.plain.goal = t > .62 ? 1 : 0; if (t > .80) { if (look.sharp.goal !== 1) { look.sharp.goal = 1; const R = w.rects; w.grow(1.62, { speed: 300, jitter: .1, pick: (i, x, y) => R.some((q) => x > q[0] - .5 && x < q[2] + .5 && y > q[1] - .5 && y < q[3] + .5) }); } } }
  }
  get settled() { return this.stop === 7 && this.laid && (this.given || !this.free) && this.time - this.laidAt > 1.5 && this.look.sharp.x > .992 && this.look.plain.x > .992 && Math.abs(this.cam.yaw.x - PI) < .0006 && Math.abs(this.cam.w.x - this.cam.w.goal) < .0006 && !this.wall.sizing; }
}
