// What happens in One drop. A drop of dawn light falls on the headline and wakes it: the letters
// stand up and throw it, it comes down again and splashes the wishes out, and then it lies there
// asleep, on letters that give under it. Pick a wish and it jumps, bursts and lands as the thing
// you asked for. When that has been told it gathers again and goes back to sleep.
// Everything here falls with one gravity and lands on springs. Nothing knows how long it takes:
// a story is a list of moments, and between them things move by themselves.
import { clamp, mix } from '../lib/gl.js';
import { Bounce, Ease } from '../lib/move.js';
import { SCENES } from './scenes.js';

export const G = 3200; // how fast things fall, pixels per second, per second
const SLICE = 1 / 240;
const soft = (seconds, bounce) => { const w = (Math.PI * 2) / seconds; return [w * w, 2 * (1 - bounce) * w]; };
const HAND = { land: soft(.46, .42), pop: soft(.34, .5), slide: soft(.62, .22), calm: soft(.34, 0), slow: soft(1.05, .12), shake: soft(.12, .7) };
const SHAPE = ['x', 'y', 'w', 'h', 'r', 'turn'], TONE = ['dawn', 'light', 'clear', 'glow', 'ball', 'bev'];
const IDLE = .24; // how much of the dawn is left on the horizon while the letters stand
const FLYING = 8; // the layer of whatever is in the air

// ---------------------------------------------------------------- one soft thing
// It flies as a droplet and becomes what it is where it lands.
export class Thing {
  constructor(play, goal, { layer = 2, label = null, feet = false } = {}) {
    this.goal = { x: 0, y: 0, w: 10, h: 10, r: 20, turn: 0, dawn: 0, light: 0, clear: 0, glow: 0, ball: 0, bev: 12, ...goal };
    Object.assign(this, { play, layer, label, feet, now: { ...this.goal }, v: Object.fromEntries(SHAPE.map((k) => [k, 0])), hand: HAND.land, air: null, on: 0, age: 0, gone: false });
    this.p = play.gel.piece({ on: 0, layer });
  }
  // how big it is while it flies
  get drop() { const { w, h } = this.goal; return clamp(Math.sqrt(w * h) * .36, 7, this.play.phone ? 19 : 30); }
  // comes flying from a place or from another thing
  fly(from, { wait = 0, time, then } = {}) { this.air = { from, wait, time, then, t: 0 }; return this; }
  // leaves as a droplet and is taken up where it arrives
  leave(to, { wait = 0, time, then } = {}) { this.quiet(); this.air = { to, wait, time, then, t: 0, out: true }; return this; }
  to(goal, hand = 'slide') { Object.assign(this.goal, goal); this.hand = HAND[hand]; if (this.label && (goal.w || goal.h)) this.size(); return this; }
  // knocked: flatter and wider for a moment. `v` in pixels
  knock(v) { this.v.h -= v * 34; this.v.w += v * 26; return this; }
  push(vx, vy) { this.v.x += vx; this.v.y += vy; return this; }
  quiet() { if (this.label) this.label.classList.remove('is-on'); this.shown = false; }
  size() { const { w, h } = this.goal, s = this.label.style; s.width = `${(w * 2).toFixed(1)}px`; s.height = `${(h * 2).toFixed(1)}px`; }

  step(dt) {
    const { now, v, goal, air: a } = this;
    if (a) {
      a.t += dt; const t = a.t - a.wait; if (t < 0) { if (a.out) this.settle(dt); return; }
      if (!a.go) { // it sets off from wherever its beginning is now
        a.go = true; const f = a.out ? now : a.from.now || a.from, e = a.out ? a.to.now || a.to : goal; a.x = f.x; a.y = f.y; a.was = a.out ? { ...now } : { ...now, w: 3, h: 3, r: 3, ...f.was };
        const dx = e.x - a.x, dy = (this.feet && !a.out ? e.y + goal.h - this.drop * .8 : e.y) - a.y; a.time ||= clamp(.27 + Math.hypot(dx, dy) / 2300, .32, .9); a.vx = dx / a.time; a.vy = dy / a.time - G * a.time / 2; a.end = a.vy + G * a.time;
        if (!a.out) { this.on = 1; a.from.gave?.(this); }
      }
      if (t < a.time) {
        const vy = a.vy + G * t, k = clamp(t / .09), s = this.drop, e = clamp(Math.hypot(a.vx, vy) / 2700, 0, .5) * k;
        now.x = a.x + a.vx * t; now.y = a.y + a.vy * t + G * t * t / 2; now.w = mix(a.was.w, s * (1 + e), k); now.h = mix(a.was.h, s / (1 + e) ** .7, k); now.r = mix(a.was.r, s, k); now.bev = mix(a.was.bev, s, k); now.turn = k > .6 || a.was.w < 9 ? Math.atan2(vy, a.vx) : 0; const c = a.was.w < 9 ? 1 : clamp(k * 2 - 1);
        now.ball = c * k; now.dawn = mix(a.was.dawn, 1, c); now.light = mix(a.was.light, 0, c); now.clear = mix(a.was.clear, .8, c); now.glow = mix(a.was.glow, .5, c); this.high = true; return;
      }
      this.air = null; this.high = false; if (a.out) { this.gone = true; this.on = 0; a.to.took?.(this); a.then?.(); return; }
      const s = this.drop; now.x = goal.x; now.turn = goal.turn; now.w = s * 1.35; now.h = s * .62; now.y = this.feet ? goal.y + goal.h - now.h : goal.y; now.r = s; now.ball = .9;
      v.x = a.vx * .05; v.y = this.feet ? 0 : a.end * .10; v.w = goal.w * 5; v.h = 0; v.r = v.turn = 0; this.hand = HAND.land; this.age = 0; a.then?.();
    }
    this.settle(dt);
  }
  settle(dt) {
    const { now, v, goal, hand: [k, c] } = this, n = Math.max(1, Math.round(dt / SLICE)), h = dt / n; this.age += dt;
    for (let i = 0; i < n; i++) for (const s of SHAPE) { v[s] += ((goal[s] - now[s]) * k - v[s] * c) * h; now[s] += v[s] * h; }
    const e = 1 - Math.exp(-dt / .075), f = 1 - Math.exp(-dt / .03); for (const s of TONE) now[s] += (goal[s] - now[s]) * (s === 'ball' ? f : e);
    now.w = Math.max(1, now.w); now.h = Math.max(1, now.h); if (this.label && !this.shown && this.on && this.age > .09 && !this.mute && !this.air) { this.shown = true; this.label.classList.add('is-on'); }
  }
  draw() {
    const { p, now, goal } = this, y = this.feet && !this.high ? now.y + (goal.h - now.h) * (this.feet === true ? 1 : this.feet) : now.y;
    p.x = now.x; p.y = y; p.w = now.w; p.h = now.h; p.r = Math.min(now.r, now.w, now.h); p.bev = now.bev; p.turn = now.turn; p.dawn = now.dawn; p.light = now.light; p.clear = now.clear; p.glow = now.glow; p.ball = now.ball < .02 ? 0 : now.ball > .98 ? 1 : now.ball; p.on = this.on; p.layer = this.high ? FLYING : this.layer; p.melt = this.high ? 15 : goal.melt || 0;
    if (this.label && this.shown) { const sx = now.w / goal.w, sy = now.h / goal.h, k = `translate(${(now.x - now.w).toFixed(2)}px,${(y - now.h).toFixed(2)}px)${Math.abs(now.turn) > .002 ? ` translate(${now.w.toFixed(1)}px,${now.h.toFixed(1)}px) rotate(${now.turn.toFixed(4)}rad) translate(${(-now.w).toFixed(1)}px,${(-now.h).toFixed(1)}px)` : ''} scale(${sx.toFixed(4)},${sy.toFixed(4)})`; if (k !== this.last) this.label.style.transform = this.last = k; }
  }
  drop_() { this.play.gel.drop(this.p); this.label?.remove(); }
}

// ---------------------------------------------------------------- the drop itself
export class Ball {
  constructor(gel, R) {
    Object.assign(this, { R, x: 0, y: -999, vx: 0, vy: 0, q: 0, vq: 0, size: 0, full: 0, state: 'off', deep: 0, air: true, push: 0, home: 0, to: null, t: 0, hits: 0, calm: 0, awake: 0 });
    this.p = gel.piece({ ball: 1, dawn: 1, clear: 1, layer: FLYING, melt: 15, on: 0 }); this.lip = gel.piece({ ball: 1, dawn: 1, clear: 1, layer: FLYING, melt: 15, on: 0 });
  }
  get now() { return this; }
  get half() { return this.R * this.size * (1 + this.q); }
  // it grows at the upper edge of the page while the page loads
  hang(x, load) { Object.assign(this, { state: 'hang', x, load, full: 1, size: 1 }); }
  fall() { this.state = 'bed'; this.air = true; this.hits = 0; this.vy = 40; }
  hold(x, y) { this.spot = [x, y]; if (this.size < .05) { this.x = x; this.y = y; this.vx = this.vy = 0; } this.state = 'held'; }
  // it crouches, the letters go down under it, and off it goes to `y`
  jump(y, top) { this.crouch = .15; this.goingTo = y; this.top = top; this.awake = 1; }
  // it bursts: every droplet that leaves takes its share of it along
  burst() { this.parts = 0; this.left = 0; this.spot = [this.x, this.y]; this.state = 'held'; this.vx *= .3; this.vy = 0; }
  gave() { if (!this.parts) return; this.left++; this.vq += 2.2; this.full = Math.max(0, 1 - this.left / this.parts); if (this.left >= this.parts) this.parts = 0; }
  took() { this.full = Math.min(1, this.full + this.each); this.vq += 2.4; }
  step(dt, bed) {
    if (!(dt > 0)) return; // two frames can carry the same time
    const n = Math.max(1, Math.round(dt / SLICE)), h = dt / n; this.t += dt; if (this.state === 'off' && this.size < .01) return;
    for (let i = 0; i < n; i++) {
      this.size += (this.full - this.size) * (1 - Math.exp(-h / .06)); const R = this.R * this.size; let goal = 0;
      if (this.state === 'hang') { const l = this.load; this.y = mix(-R * 1.25, R * .42, l); goal = .06 + .16 * l; this.vx = this.vy = 0; }
      else if (this.state === 'held') { const [k, c] = HAND.slide; this.vx += ((this.spot[0] - this.x) * k - this.vx * c) * h; this.vy += ((this.spot[1] - this.y) * k - this.vy * c) * h; this.x += this.vx * h; this.y += this.vy * h; }
      else if (this.state === 'bed') {
        const top = bed.surface(this.x), pen = this.y + this.half - top, most = (bed.base - top) * .84; let F = 0;
        if (this.crouch > 0) { this.crouch -= h; this.push = 2.3; if (this.crouch <= 0) { this.push = 0; this.vy = -Math.sqrt(2 * G * Math.max(30, this.y - this.goingTo)); this.y -= pen * .35; this.leap = true; this.air = true; this.onleap?.(); } }
        if (this.leap) { if (this.vy >= -90) { this.leap = false; const f = this.top; this.top = null; f?.(); if (this.state !== 'bed') continue; } }
        else if (pen > 0) {
          if (this.air) { this.air = false; this.hits++; this.vq -= clamp(this.vy / 260, 0, 5); this.onhit?.(this.hits, this.vy); }
          F = Math.max(0, (G / (this.R * .95)) * pen + 3 * this.vy); if (pen > most) { const up = pen - most; this.y -= up; if (this.vy > 0) { this.vq -= clamp(this.vy / 170, 0, 7); this.vy *= -.12; } this.vy = Math.min(this.vy, -Math.min(1050, up / h * .5)); }
        } else if (pen < -3) this.air = true;
        const breath = this.calm > .6 ? .10 * Math.sin(this.t * 1.55) : 0; this.vy += (G * (1 + this.push + breath) - F) * h; this.y += this.vy * h; this.deep = this.leap ? 0 : Math.max(0, pen);
        const aim = this.to ?? this.home; this.vx += clamp((aim - this.x) * 34, -5200, 5200) * h - this.vx * 7.5 * h; this.x += this.vx * h;
        goal = this.air ? clamp(Math.abs(this.vy) / 3600, 0, .24) : -clamp(F / G * .055, 0, .26); this.calm = !this.air && Math.abs(this.vy) < 60 && Math.abs(this.vx) < 40 ? this.calm + h : 0;
      }
      this.vq += ((goal - this.q) * 420 - this.vq * 10) * h; this.q = clamp(this.q + this.vq * h, -.52, .5);
    }
    if (this.awake > 0 && this.state === 'bed' && !this.leap && this.calm > .8) this.awake = Math.max(0, this.awake - dt / 1.4);
    this.lit = (this.lit ?? 1) + ((this.state === 'bed' && this.calm > .5 && this.to === null ? .62 : 1) - (this.lit ?? 1)) * (1 - Math.exp(-dt / .5));
  }
  draw() {
    const { p, lip, size, R } = this, r = R * size; p.on = size > .03 ? 1 : 0; if (this.state === 'off' && size < .03) { lip.on = 0; return; }
    p.x = this.x; p.y = this.y; p.h = r * (1 + this.q); p.w = r * (1 + this.q) ** -.55; p.bev = r; p.turn = clamp(this.vx / 5200, -.34, .34) * (this.air ? -1 : .6); p.glow = this.lit * clamp(size * 1.2);
    // the lip of light it hangs from. It thins out as the drop lets go
    if (this.state === 'hang') { this.hung = 1; } else if (this.hung > 0) this.hung = Math.max(0, this.hung - .07);
    lip.on = this.hung > 0 ? 1 : 0; if (lip.on) { const l = this.load; lip.x = this.x; lip.y = -r * .42 - (1 - this.hung) * r; lip.w = r * mix(.7, 1.5, l) * mix(.6, 1, this.hung); lip.h = r * .5; lip.bev = r * .5; lip.melt = p.melt = r * .62; lip.glow = .5 * this.hung; } else p.melt = 15;
  }
}

// ---------------------------------------------------------------- a stage, and whoever is on it
// The scenes in scenes.js use this. Their measures are the same everywhere: from the middle of the
// floor, y upwards is negative, in units of the room they are played in.
export class Play {
  constructor({ gel, bits, phone }) { Object.assign(this, { gel, bits, phone, things: [], old: [], cues: [], t: 0, room: null, from: null }); }
  at(t, fn) { this.cues.push({ t, fn }); this.mixed = true; }
  at2(wait, fn) { this.at(this.t + wait, fn); }
  get narrow() { return this.room.narrow; }
  X(x) { return this.room.x + this.room.w / 2 + x * this.room.u; } Y(y) { return this.room.floor + y * this.room.u; }
  thing([x, y, w, h], look = {}, html = '', kind = '') {
    const u = this.room.u, { layer = 1, feet = false, ...o } = look; let label = null;
    if (html) { label = document.createElement('div'); label.className = `bit ${kind}${this.room.narrow ? ' is-narrow' : ''}`; label.innerHTML = html; label.style.setProperty('--t', `${(this.room.type * u).toFixed(2)}px`); this.bits.append(label); }
    const t = new Thing(this, { x: this.X(x), y: this.Y(y), w: w * u / 2, h: h * u / 2, ...o, r: (o.r ?? 18) * u, bev: Math.min(o.bev ?? 11, h / 2) * u, melt: (o.melt || 0) * u }, { layer, label, feet }); t.unit = u;
    if (label) t.size(); this.things.push(t); return t;
  }
  tray(at, html, kind = '') { return this.thing(at, { layer: 0, r: 26, bev: 15 }, html, kind); }
  day(at, html, kind = '', o = {}) { return this.thing(at, { light: 1, r: 18, bev: 10, ...o }, html, `bit--ink ${kind}`); }
  dark(at, html, kind = '', o = {}) { return this.thing(at, { r: 18, bev: 10, ...o }, html, kind); }
  dawn(at, html, kind = '', o = {}) { return this.thing(at, { dawn: 1, glow: .34, r: at[3] / 2, bev: Math.min(14, at[3] / 2), ...o }, html, `bit--warm ${kind}`); }
  ball(x, y, r, o = {}, html = '', kind = '') { return this.thing([x, y, r * 2, r * 2], { ball: 1, r, bev: r, layer: 3, dawn: 1, clear: .5, glow: .3, ...o }, html, `bit--mid ${kind}`); }
  // words that lie on something else, without a piece of their own
  words([x, y, w, h], html, kind = '') { const t = this.thing([x, y, w, h], { layer: 1 }, html, kind); t.p.w = 0; t.bare = true; return t; }
  // they land one after another. `from`: a thing, a place, or what the last scene left
  // They leave nearly together and arrive one by one: a burst, then a patter.
  enter(list, t = 0, gap = .05, from = null) { if (!from) this.firsts += list.filter((l) => !l.bare).length; list.forEach((thing, i) => { if (thing.bare) this.at(t + i * gap + .46, () => { thing.on = 1; thing.age = 0; }); else this.at(t + i * .018, () => { const f = from || this.from, a = f.now || f; thing.fly({ x: a.x, y: a.y, was: a.was, gave: (o) => f.gave?.(o) }, { time: clamp(.27 + Math.hypot(thing.goal.x - a.x, thing.goal.y - a.y) / 2300, .34, .9) + i * gap }); }); }); }
  // a drop falls on something and presses it
  tap(thing, t, fn, from = null) {
    this.at(t, () => { const u = this.room.u, g = thing.goal, d = this.ball(0, 0, 9, { layer: 5 }); d.goal.x = g.x + g.w * .32; d.goal.y = g.y - g.h * .3; const f = from || { x: d.goal.x + 40 * u, y: g.y - g.h - 150 * u }; d.fly(f, { time: .30, then: () => { d.gone = true; d.on = 0; thing.knock(7 * u); fn?.(); } }); });
  }
  // something new leaves `from` and lands on a pile
  send(from, thing, { time, then } = {}) { const g = from.goal; thing.fly({ x: g.x + g.w * .3, y: g.y }, { time, then }); return thing; }

  start(id, room, ball) { this.clear(); Object.assign(this, { t: 0, cues: [], room, from: ball, id, firsts: 0 }); SCENES[id].play(this); ball.each = 1 / Math.max(1, this.things.length); }
  // all of it turns back into droplets and flies to the drop
  gather(ball, time = .36) { this.cues = []; const all = this.things.filter((t) => { if (t.on && !t.gone && !t.bare) return true; t.quiet(); t.gone = true; return false; }); ball.each = 1 / Math.max(1, all.length); all.forEach((t, i) => t.leave(ball, { wait: i * Math.min(.018, .16 / all.length), time })); return all.length; }
  // the next scene comes straight out of what is on the stage now, wherever that is
  pour(id, room, ball) {
    const list = this.things.filter((t) => t.on && !t.gone && !t.bare).sort((a, b) => b.goal.w * b.goal.h - a.goal.w * a.goal.h).map(({ now }) => ({ x: now.x, y: now.y, was: { w: now.w, h: now.h, r: now.r, bev: now.bev, dawn: now.dawn, light: now.light, clear: now.clear, glow: now.glow } })); let i = 0;
    const from = { get now() { const p = list[i++ % list.length]; return i > list.length ? { x: p.x, y: p.y } : p; } }; this.start(id, room, ball); this.from = from; ball.each = 1 / Math.max(1, this.things.length); return list.length;
  }
  // all of it goes back into the card it came out of, while the next one is already on its way
  home(card, time = .40) {
    const all = this.things.filter((t) => t.on && !t.gone && !t.bare); for (const t of this.things) if (!all.includes(t)) t.drop_(); this.things = [];
    all.forEach((t, i) => t.leave(card, { wait: i * Math.min(.02, .16 / all.length), time })); this.old.push(...all);
  }
  clear() { for (const t of this.things) t.drop_(); this.things = []; }
  step(dt) {
    this.t += dt; for (;;) { if (this.mixed) { this.cues.sort((a, b) => a.t - b.t); this.mixed = false; } if (!this.cues.length || this.cues[0].t > this.t) break; this.cues.shift().fn(); }
    for (const t of this.things) if (!t.gone) t.step(dt);
    if (this.things.some((t) => t.gone)) this.things = this.things.filter((t) => { if (t.gone) t.drop_(); return !t.gone; });
    if (this.old.length) { for (const t of this.old) t.step(dt); this.old = this.old.filter((t) => { if (t.gone) t.drop_(); return !t.gone; }); }
  }
  draw() { for (const t of this.things) { t.draw(); if (t.bare) t.p.on = 0; } for (const t of this.old) t.draw(); }
}

// the drop lights the letters round it, and shows them bent through itself
const lens = Object.assign(document.createElement('canvas'), { width: 192, height: 192 }), pen = lens.getContext('2d');
export function shine(ball, bed, gel) {
  const lit = ball.state === 'off' ? 0 : ball.p.glow * ball.size, y = ball.y; bed.draw([ball.x, y, lit * .92]); if (!ball.p.on || y < -200) return;
  const P = ball.R * 3, r = bed.ratio; pen.clearRect(0, 0, 192, 192); pen.drawImage(bed.canvas, (ball.x - P / 2) * r, (y - P / 2 - bed.top) * r, P * r, P * r, 0, 0, 192, 192); gel.behind(lens, ball.x - P / 2, y - P / 2, P, P);
}

// ---------------------------------------------------------------- the whole of it
export class Story {
  constructor({ gel, bed, bits, phone, keys, asks = [] }) {
    Object.assign(this, { gel, bed, phone, t: 0, cues: [], phase: 'load', seen: 0, id: null, touched: false, turn: 0, down: false, sun: new Bounce(0, 1.0, .30), sunX: new Ease(0, 1.1), told: 0 });
    this.ball = new Ball(gel, phone ? 40 : 64); this.play = new Play({ gel, bits, phone });
    this.keys = keys.map((el) => ({ el, id: el.dataset.wish, thing: new Thing(this.play, { bev: 13 }, { layer: 2.5 }) }));
    // the cards in Solutions are gel as well. The one that is told on the stage is not in the list
    this.asks = asks.map((el) => ({ el, id: el.dataset.need, there: false, thing: new Thing(this.play, { bev: phone ? 12 : 16 }, { layer: 2.5 }) })); this.view = [0, 1e9];
  }
  after(t, fn) { this.cues.push({ t: this.t + t, fn }); this.cues.sort((a, b) => a.t - b.t); }
  // places: { hero: room, pick: room, keys: [[x, y, w, h], ...], home }
  measure(places) {
    const u0 = this.play.room?.u; this.places = places; this.ball.R = places.R; this.ball.home = places.home;
    this.keys.forEach((k, i) => { const [x, y, w, h] = places.keys[i]; Object.assign(k.thing.goal, { x: x + w / 2, y: y + h / 2, w: w / 2, h: h / 2, r: Math.min(h / 2, 30) }); if (!k.thing.air && k.there) Object.assign(k.thing.now, k.thing.goal, { dawn: k.thing.now.dawn, glow: k.thing.now.glow }); });
    this.deal(places.asks, true); if (u0 && this.id && this.play.things.length) this.replay();
  }
  // the cards make room for each other. places: [x, y, w, h], no width: that one is on the stage
  deal(places, quiet) {
    this.asks.forEach((k, i) => {
      const [x, y, w, h] = places[i], t = k.thing; if (!w) { k.there = false; t.on = 0; return; } const at = { x: x + w / 2, y: y + h / 2, w: w / 2, h: h / 2, r: Math.min(h / 2, this.phone ? 25 : 30) }; Object.assign(t.goal, at); t.hand = HAND.land;
      if (!k.there) { k.there = true; k.fresh = !quiet; t.on = quiet ? 1 : 0; t.age = 0; Object.assign(t.now, at, { dawn: 0, glow: 0 }); } else if (quiet) Object.assign(t.now, at);
    });
  }
  // the first droplet that comes home makes the card, every other one knocks it
  back(k) { const t = k.thing, { goal } = t; if (!t.on) { t.on = 1; t.age = 0; Object.assign(t.now, { x: goal.x, y: goal.y, w: goal.w * .24, h: goal.h * .5, dawn: .9, glow: .3 }); t.v.w = goal.w * 9; t.v.h = goal.h * 2; } else t.knock(-this.play.room.u * 2.4); }
  get room() { return this.places[this.down ? 'pick' : 'hero']; }
  get spot() { const r = this.places.hero; return [r.x + r.w * (this.phone ? .5 : .5), r.floor - r.h * .66]; }

  // ----- the opening
  open(load, dt) {
    if (this.phase !== 'load') return; this.seen = Math.min(load, this.seen + dt / .95); const k = this.seen, { ball, bed } = this; ball.hang(ball.home, 1 - (1 - k) ** 2);
    if (k >= 1) { this.phase = 'fall'; ball.fall(); ball.onhit = (n) => { if (n === 1) bed.stand(1, ball.x, 2100); if (n === 2) this.splash(); }; }
  }
  // the short way in: the letters stand, the keys are in their places, and the drop comes down once more
  stood() {
    const { ball, bed } = this; this.seen = 1; this.phase = 'idle'; this.sun.set(IDLE); bed.stand(1, ball.home, 1e5); for (let i = 0; i < 90; i++) bed.step(1 / 60, null);
    for (const k of this.keys) { const t = k.thing; k.there = true; k.el.classList.add('is-there'); t.air = null; t.on = 1; t.age = 0; Object.assign(t.now, t.goal); t.knock(-3); }
    Object.assign(ball, { x: ball.home, y: bed.surface(ball.home) - ball.R * 1.7, full: 1, size: 1 }); ball.fall(); ball.onhit = null; this.onawake?.({ x: 0, y: -1e5, size: 0 }); this.after(4.2, () => this.self());
  }
  // the wishes come out of the second landing, the nearest first, and with them the lime button
  splash() {
    const { ball } = this, from = { x: ball.x, y: ball.y + ball.half * .5 }; ball.onhit = null; this.phase = 'idle';
    [...this.keys].sort((a, b) => Math.hypot(a.thing.goal.x - ball.x, a.thing.goal.y - ball.y) - Math.hypot(b.thing.goal.x - ball.x, b.thing.goal.y - ball.y)).forEach((k, i) => { k.thing.fly(from, { wait: i * .022, time: .40 + i * .022, then: () => { k.there = true; k.el.classList.add('is-there'); } }); });
    this.onawake?.({ ...from, size: ball.R * .8 }); this.after(4.2, () => this.self());
  }

  // ----- wishes
  light(id) { for (const k of this.keys) { const on = k.id === id; k.on = on; Object.assign(k.thing.goal, { dawn: on ? 1 : 0, glow: on ? .36 : 0 }); k.el.classList.toggle('is-lit', on); } }
  // by itself it goes through them until somebody touches it
  self() { if (this.touched || this.down) return; const list = this.order || ['store', 'dashboard', 'website', 'systems', 'conversion', 'landing', 'automation']; this.pick(list[this.turn++ % list.length], true); }
  pick(id, self = false) {
    if (this.phase === 'load' || this.phase === 'fall') return; if (!self) this.touched = true; const { ball, bed, play } = this, was = this.asks.find((k) => k.id === this.id), card = this.asks.find((k) => k.id === id), from = card?.there ? { ...card.thing.now } : null; if (this.down && id === this.id) { this.replay(0); return; } this.cues = []; this.id = id; this.light(id); this.onpick?.(id, self); ball.to = null; ball.onhit = null;
    const go = () => { ball.burst(); play.start(id, this.room, ball); ball.parts = play.firsts; this.phase = 'scene'; this.after(SCENES[id].time + (self ? 1.5 : 4.5), () => (self || !this.down ? this.rest() : 0)); };
    if (this.down && from && was?.there) { // the card pours into the stage, and what was there goes home into its own
      this.phase = 'scene'; ball.state = 'off'; ball.full = 0; play.home({ now: was.thing.now, took: () => this.back(was) }); play.start(id, this.room, { now: { x: from.x, y: from.y, was: { w: from.w * .5, h: from.h * .6, r: from.r, bev: from.bev, dawn: 0, light: 0, clear: 0, glow: 0 } } }); return;
    }
    if (this.down) { this.phase = 'scene'; ball.state = 'off'; ball.full = 0; if (!play.pour(id, this.room, ball)) play.start(id, this.room, { x: this.room.x + this.room.w / 2, y: this.room.floor - this.room.h }); return; }
    if (ball.state === 'bed') { this.phase = 'jump'; ball.jump(this.spot[1] - ball.R * .2, go); ball.onleap = () => bed.stand(0, ball.x, 2600); }
    else { this.phase = 'jump'; bed.stand(0); play.gather(ball, .3); ball.full = 0; ball.hold(...this.spot); this.after(.4, go); }
  }
  replay(seconds = SCENES[this.id].time) { const { play, ball } = this; play.start(this.id, this.room, seconds ? ball : { x: this.room.x + this.room.w / 2, y: this.room.floor - this.room.h }); for (let i = 0; i < 60 * seconds; i++) play.step(1 / 60); }
  // back to sleep
  rest() {
    const { ball, bed, play } = this; this.cues = []; this.phase = 'gather'; const n = play.gather(ball, .42); ball.full = 0; ball.hold(...this.spot);
    this.after(n ? .68 : .1, () => { ball.full = 1; ball.home = this.places.home; ball.fall(); ball.onhit = (k) => { if (k === 1) bed.stand(1, ball.x, 2100); if (k === 2) { ball.onhit = null; this.phase = 'idle'; if (!this.touched) this.light(null); this.after(this.touched ? 1e9 : 3.6, () => this.self()); } }; });
  }
  // the page has been scrolled on: what is on the stage falls into the next section, and climbs back
  go(down) {
    if (down === this.down || this.phase === 'load' || this.phase === 'fall') return; this.down = down; const id = this.id || 'store';
    if (!down) { this.rest(); return; }
    // whatever lies on the stage falls down into the next section and is told again there
    const { ball, bed, play } = this, full = play.things.some((t) => t.on && !t.gone); this.cues = []; if (!this.id) { this.id = id; this.onpick?.(id, true); } this.light(id); ball.onhit = null; ball.to = null; ball.crouch = 0; ball.leap = false; ball.top = null; this.phase = 'scene';
    if (full) { ball.state = 'off'; ball.full = 0; play.pour(id, this.room, ball); } else { ball.vy = 0; ball.burst(); play.start(id, this.room, ball); ball.parts = play.firsts; }
    bed.stand(1, ball.x);
  }

  // ----- hands
  point(x) { if (this.phase === 'idle') this.ball.to = x; }
  poke(x) { if (this.phase !== 'idle') return; const b = this.ball; b.to = x; b.hop = 1; b.vy = -760; b.air = true; b.y -= 6; b.awake = 1; this.touchedAt = this.t; }

  step(dt) {
    this.t += dt; const { ball, bed, play, gel } = this; while (this.cues.length && this.cues[0].t <= this.t) this.cues.shift().fn();
    ball.step(dt, bed); bed.step(dt, ball.state === 'bed' && ball.deep > 0 ? { x: ball.x, reach: ball.R * 1.45, deep: ball.deep } : null); play.step(dt); this.dawn(dt);
    for (const k of this.keys) k.thing.step(dt); if (this.view[1] > this.places.pick.y) for (const k of this.asks) if (k.there) k.thing.step(dt); gel.time += dt;
  }
  // The line on which the letters lie is the horizon. Before the drop falls there is a first light on
  // it, and while a wish is told the sun comes up there, over the key that was pressed: a little more
  // with every thing that arrives. Once the letters stand the light is in them.
  dawn(dt) {
    const { sun, sunX, places: { hero } } = this, key = this.keys.find((k) => k.on), mid = hero.x + hero.w / 2, n = this.play.things.reduce((m, t) => m + (t.on && !t.gone ? 1 : 0), 0);
    sun.goal = this.down ? 0 : ({ load: .42 * this.seen, fall: .62, jump: .55, scene: 1, gather: .45, idle: IDLE })[this.phase] || 0; if (n > this.told && this.phase === 'scene') sun.v += 1.3; this.told = n; sun.step(dt);
    sunX.goal = (this.phase === 'load' || this.phase === 'fall' ? this.ball.x : key ? mid + (key.thing.goal.x - mid) * .55 : mid) || mid; if (!sunX.x) sunX.set(sunX.goal); sunX.step(dt);
    this.gel.dawn = { x: sunX.x, y: hero.floor + 5, w: hero.w * (this.phone ? .95 : .62), h: hero.h * (this.phone ? 1.2 : 1.1), on: Math.max(0, sun.x) };
  }
  draw() {
    const { ball, bed, play, gel } = this; ball.draw(); play.draw(); const r = this.play.room || this.places.hero; gel.sky = [r.x, r.floor - r.h, r.w, r.h];
    // what is not in the window is not drawn
    const [a, b] = this.view; for (const k of [...this.keys, ...this.asks]) {
      const t = k.thing, { now, goal } = t; t.draw(); if (!t.air && (now.y + now.h < a - 40 || now.y - now.h > b + 40)) t.p.on = 0;
      if (k.there) { const s = Math.abs(now.x - goal.x) + Math.abs(now.y - goal.y) + Math.abs(now.w - goal.w) + Math.abs(now.h - goal.h) < .12 ? '' : `translate(${(now.x - goal.x).toFixed(2)}px,${(now.y - goal.y).toFixed(2)}px) scale(${(now.w / goal.w).toFixed(4)},${(now.h / goal.h).toFixed(4)})`; if (s !== k.last) k.el.style.transform = k.last = s; if (k.fresh !== undefined) { const o = k.fresh && (!t.on || t.age < .12) ? '0' : ''; if (o !== k.seen) k.el.style.opacity = k.seen = o; } }
    }
    shine(ball, bed, gel); gel.draw();
  }
}
