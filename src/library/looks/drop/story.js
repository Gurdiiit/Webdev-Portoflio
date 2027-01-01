// What happens in the opening of One drop's Elements page. A drop of dawn light falls on the
// headline and wakes it. Its second landing splashes out the soft keys, one for each group and
// one for the search, and the lime button. Then everything can be pressed: a letter goes down under the finger and the
// drop hops over to it. Point at a key and the drop bursts into the elements of that group,
// which lie down on the letters as soft pictures. The pieces come from the home page's story.
import { Bed } from '../../../v2/drop/bed.js';
import { Ball, G, Play, Thing, shine } from '../../../v2/one-drop/story.js';
import { clamp } from '../../../v2/lib/gl.js';
import { Bounce, Ease } from '../../../v2/lib/move.js';

// The headline, with letters that go down like keys
export class Keyboard extends Bed {
  // the letter that is drawn at a place
  at(x, y) { for (const [b, top, foot] of this.drawn || []) if (x > b.x - 4 && x < b.x + b.w + 4 && y > top - 10 && y < foot + 10) return b; return null; }
  press(b) { if (b.up < .9) return false; b.up = .24; b.v -= this.high * 9; return true; }
  let_go(b) { if (b.up > .1 && b.up < .9) { b.up = 1; b.v += this.high * 7; } }
}

// The elements of a group as soft pictures, side by side on the letters, or on a phone two by two
class Show extends Play {
  start(list, room, from) {
    this.clear(); Object.assign(this, { t: 0, cues: [], room, from, firsts: 0 });
    const { w, h, narrow } = room, n = list.length, gap = narrow ? 8 : 14, across = narrow ? Math.min(2, n) : n, rows = Math.ceil(n / across), words = narrow ? 0 : 54;
    const side = Math.min((w - (across - 1) * gap) / across, (h - (rows - 1) * gap) / rows - words, narrow ? 168 : 320), high = side + words;
    const tiles = list.map((t, i) => { const r = Math.floor(i / across), c = i % across, many = Math.min(across, n - r * across); return this.day([(c - (many - 1) / 2) * (side + gap), -((rows - 1 - r) * (high + gap) + high / 2), side, high], t, 'bit--tile', { layer: 1 + (rows - r) * .1, feet: true, r: narrow ? 23 : 30, bev: narrow ? 8 : 11 }); });
    // a droplet lands at the foot of its place and the picture grows up from there
    for (const t of tiles) { const fly = t.fly.bind(t); t.fly = (at, how) => fly(at, { ...how, then: () => { t.now.y = t.goal.y; t.v.y = 0; } }); }
    this.enter(tiles.reverse(), 0, .055); from.each = 1 / Math.max(1, tiles.length);
  }
}

export class Opening {
  // tiles(id): the HTML of a group's pictures. order: the groups it shows by itself, in turn
  constructor({ gel, bed, bits, phone, keys, tiles, order }) {
    Object.assign(this, { gel, bed, phone, tiles, order, t: 0, cues: [], phase: 'load', seen: 0, id: null, turn: 0, touched: false, sun: new Bounce(0, 1.0, .30), sunX: new Ease(0, 1.1), told: 0 });
    this.ball = new Ball(gel, phone ? 40 : 64); this.show = new Show({ gel, bits, phone });
    this.keys = keys.map((el) => ({ el, id: el.dataset.go, thing: new Thing(this.show, { bev: 13 }, { layer: 2.5 }) }));
  }
  after(t, fn) { this.cues.push({ t: this.t + t, fn }); this.cues.sort((a, b) => a.t - b.t); }
  // places: { room, home, R, keys: [[x, y, w, h] or null for one that is not shown, ...] }
  measure(places) {
    const { ball, show } = this; this.places = places; ball.R = places.R; ball.home = places.home; this.room = places.room;
    this.keys.forEach((k, i) => {
      const at = places.keys[i], t = k.thing; if (!at) { k.off = true; t.on = 0; return; }
      const [x, y, w, h] = at; Object.assign(t.goal, { x: x + w / 2, y: y + h / 2, w: w / 2, h: h / 2, r: Math.min(h / 2, 30) }); if (t.air || !k.there) return;
      Object.assign(t.now, { x: t.goal.x, y: t.goal.y, r: t.goal.r }, k.off ? { w: t.goal.w * .5, h: t.goal.h * .5 } : { w: t.goal.w, h: t.goal.h }); t.on = 1; k.off = false;
    });
    if (show.things.length && this.phase === 'show') { show.start(this.list, this.room, ball); for (let i = 0; i < 90; i++) show.step(1 / 60); }
  }
  get spot() { const r = this.room; return [r.x + r.w / 2, r.floor - r.h * .6]; }

  /* ----- the opening: it grows at the upper edge while the page loads, and lets go */
  load(dt) {
    const { ball, bed } = this; this.seen = Math.min(1, this.seen + dt / .95); ball.hang(ball.home, 1 - (1 - this.seen) ** 2); if (this.seen < 1) return;
    this.phase = 'fall'; ball.fall(); ball.onhit = (n) => { if (n === 1) bed.stand(1, ball.x, 2100); if (n === 2) this.splash(); };
  }
  // the keys come out of the second landing, the nearest first, and with them the lime button
  splash() {
    const { ball } = this, from = { x: ball.x, y: ball.y + ball.half * .5 }, far = (k) => Math.hypot(k.thing.goal.x - ball.x, k.thing.goal.y - ball.y); ball.onhit = null; this.phase = 'idle';
    this.keys.filter((k) => !k.off).sort((a, b) => far(a) - far(b)).forEach((k, i) => k.thing.fly(from, { wait: i * .02, time: .40 + i * .02, then: () => { k.there = true; k.el.classList.add('is-there'); } }));
    this.onawake?.({ ...from, size: ball.R * .8 }); this.after(3.4, () => this.self());
  }
  // whoever comes from another page finds letters and keys in their place, and the drop lands on them
  arrive() {
    this.quick(); const { ball, room: r, sun } = this; ball.y = r.floor - r.h * .92; ball.vy = 620; ball.air = true; ball.hits = ball.calm = 0; sun.v = 2.4; this.after(2.2, () => this.self());
  }
  // whoever asked for no movement, or comes in by an address, finds it all in its place
  quick() {
    const { ball, bed } = this; this.phase = 'idle'; ball.hang(ball.home, 1); ball.fall(); ball.y = this.room.floor - this.room.h * .7; ball.x = ball.home; bed.stand(1); ball.onhit = null;
    for (const k of this.keys) if (!k.off) { k.there = true; k.thing.on = 1; Object.assign(k.thing.now, k.thing.goal); k.el.classList.add('is-there'); } for (let i = 0; i < 150; i++) this.step(1 / 60); this.onawake?.();
  }

  /* ----- a group: the drop jumps, bursts, and its elements come down on the letters */
  light(id) { for (const k of this.keys) { const on = k.id === id; k.on = on; Object.assign(k.thing.goal, { dawn: on ? 1 : 0, glow: on ? .36 : 0 }); k.el.classList.toggle('is-lit', on); } }
  self() { if (this.touched || !this.order.length) return; this.pick(this.order[this.turn++ % this.order.length], true); }
  pick(id, self = false) {
    if (this.phase === 'load' || this.phase === 'fall') return; if (!self) this.touched = true; if (this.id === id && /jump|show/.test(this.phase)) { this.cues = []; return; }
    const list = this.tiles(id), { ball, bed, show } = this; if (!list.length) return; this.cues = []; this.id = id; this.list = list; this.light(id); ball.to = null; ball.onhit = null; this.up();
    const go = () => { ball.burst(); show.start(this.list, this.room, ball); ball.parts = show.firsts; this.phase = 'show'; if (self) this.after(3.5, () => this.rest()); };
    if (this.phase === 'jump') return; // it is in the air: it comes down as the new one
    if (this.phase === 'show' && show.things.some((t) => t.on && !t.gone)) { ball.state = 'off'; ball.full = 0; show.pour(list, this.room, ball); return; }
    if (ball.state === 'bed') { this.phase = 'jump'; ball.jump(this.spot[1], go); ball.onleap = () => bed.stand(0, ball.x, 2600); }
    else { this.phase = 'jump'; bed.stand(0); show.gather(ball, .3); ball.full = 0; ball.hold(...this.spot); this.after(.4, go); }
  }
  // the pictures gather into the drop again, and it goes back to sleep
  rest() {
    if (!/show|jump/.test(this.phase)) return; const { ball, bed, show } = this; this.cues = []; this.phase = 'gather'; this.id = null; const n = show.gather(ball, .42); ball.full = 0; ball.hold(...this.spot);
    this.after(n ? .66 : .1, () => { ball.full = 1; ball.home = this.places.home; ball.fall(); ball.onhit = (k) => { if (k === 1) { bed.stand(1, ball.x, 2100); this.light(null); this.phase = 'idle'; } if (k === 2) { ball.onhit = null; this.after(this.touched ? 9 : 3.2, () => { this.touched = false; this.self(); }); } }; });
  }

  /* ----- hands */
  point(x) { if (this.phase === 'idle') this.ball.to = x; }
  // a letter goes down, and the drop hops over to it: higher the further it has to go, but never
  // out of sight at the top
  press(x, y) {
    const b = this.phase === 'idle' ? this.bed.at(x, y) : null; if (!b) return false; this.up(); if (!this.bed.press(b)) return false; this.held = b; this.hop(b.m); return true;
  }
  up() { if (this.held) this.bed.let_go(this.held); this.held = null; }
  hop(x) { const b = this.ball, far = Math.abs(x - b.x), most = Math.sqrt(2 * G * Math.max(70, b.y - b.R * .35)); b.to = x; b.vy = -Math.min(most, clamp(620 + far * .75, 660, 1240)); b.y -= 6; b.air = true; b.awake = 1; this.cues = []; this.after(7, () => { b.to = null; this.self(); }); }
  // a key of the keyboard: the same letter in the headline, or the drop hops where it is
  type(c) {
    if (this.phase !== 'idle') return; const mine = this.bed.letters.filter((b) => b.c === c && b.up > .9), b = mine.sort((a, z) => (a === this.typed) - (z === this.typed) || Math.abs(a.m - this.ball.x) - Math.abs(z.m - this.ball.x))[0];
    if (!b) return this.hop(this.ball.x); this.typed = b; this.bed.press(b); this.hop(b.m); this.after(.16, () => this.bed.let_go(b));
  }

  step(dt) {
    this.t += dt; const { ball, bed, show, gel } = this; while (this.cues.length && this.cues[0].t <= this.t) this.cues.shift().fn(); if (this.phase === 'load') this.load(dt);
    ball.step(dt, bed); bed.step(dt, ball.state === 'bed' && ball.deep > 0 ? { x: ball.x, reach: ball.R * 1.45, deep: ball.deep } : null); show.step(dt);
    for (const k of this.keys) if (!k.off) k.thing.step(dt); gel.time += dt; this.dawn(dt);
  }
  // the line the letters stand on is the horizon, as on the home page: a first light before the
  // drop falls, and a sunrise over the pressed key while its elements are shown
  dawn(dt) {
    const { sun, sunX, room: r, phase } = this, key = this.keys.find((k) => k.on), mid = r.x + r.w / 2, n = this.show.things.reduce((m, t) => m + (t.on && !t.gone ? 1 : 0), 0);
    sun.goal = ({ load: .42 * this.seen, fall: .62, jump: .55, show: 1, gather: .45, idle: .24 })[phase] || 0; if (n > this.told && phase === 'show') sun.v += 1; this.told = n; sun.step(dt);
    sunX.goal = phase === 'load' || phase === 'fall' ? this.ball.x : key ? mid + (key.thing.goal.x - mid) * .55 : mid; if (!sunX.x) sunX.set(sunX.goal); sunX.step(dt);
    this.gel.dawn = { x: sunX.x, y: r.floor + 5, w: r.w * (this.phone ? .95 : .62), h: r.h * (this.phone ? 1.2 : 1.1), on: Math.max(0, sun.x) };
  }
  draw() {
    const { ball, bed, show, gel, room: r } = this; ball.draw(); show.draw(); gel.sky = [r.x, r.floor - r.h, r.w, r.h];
    for (const k of this.keys) { const t = k.thing; if (k.off) { t.p.on = 0; continue; } t.draw(); if (k.there) { const { now, goal } = t, s = `translate(${(now.x - goal.x).toFixed(2)}px,${(now.y - goal.y).toFixed(2)}px) scale(${(now.w / goal.w).toFixed(4)},${(now.h / goal.h).toFixed(4)})`; if (s !== k.last) k.el.style.transform = k.last = s; } }
    shine(ball, bed, gel); gel.draw();
  }
}
