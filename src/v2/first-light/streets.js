// What the city does after the opening. Its one canvas goes along with the visitor: from the
// opening to the three plots of the Solutions section, and from there to the street of the last
// section, which builds itself up again with the sun behind it. Wherever it leaves while the
// place is still in view, its last picture stays behind. Loaded once the opening stands.
import { Plots, PITCH } from '../city/plots.js';
import { HOME } from '../city/index.js';
import { NINE } from '../city/nine.js';
import { Ease } from '../lib/move.js';
import { GROUPS, SOLUTIONS } from '../shared/words.js';
import { clamp, mix, smooth, span } from '../lib/gl.js';
import { steps } from '../../stride.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

export class Streets {
  constructor({ city, story, phone, mouse, stage, pictures }) {
    Object.assign(this, { city, story, phone, mouse, host: 'hero', canvas: city.canvas });
    this.hosts = { hero: stage, solve: $('[data-scene]'), end: $('[data-sky]') }; this.section = $('.solve'); this.end = $('.end');
    this.still = document.createElement('canvas'); this.still.className = 'still'; this.still.setAttribute('aria-hidden', 'true');
    this.plots = new Plots(city, { phone }); this.plots.paint(pictures);
    this.cards = $$('.ask', this.section); this.say = $('[data-say]'); this.at = GROUPS.map(() => 0); this.clock = 0; this.turn = 0; this.held = -1; this.seen = [false, false, false]; this.want = null; this.near = 0;
    this.day = { high: new Ease(-.10, 2.3), dawn: new Ease(.15, 1.9), gold: new Ease(0, 1.8), rise: 0, on: false, t: 0, pitch: new Ease(.30, 1.5), far: new Ease(11, 1.6), up: new Ease(3.4, 1.6) };
    if (mouse) this.point(); this.measure();
    this.hosts.end.parentNode.addEventListener('click', (e) => { // a press on the street: the ground gives, and a ring runs out through the houses
      if (this.host !== 'end' || e.target.closest('a, button')) return; const p = city.back && city.under(e.clientX, e.clientY - this.hosts.end.getBoundingClientRect().top, .35); if (p && Math.abs(p[0]) < 14 && Math.abs(p[2]) < 16) { city.push(p[0], p[2], 1.1, -5); city.ring(p[0], p[2]); }
    });
  }

  // ---------------------------------------------------------------- where everything is, read once and on a change of width
  measure() {
    const y = scrollY, box = (el) => { const b = el.getBoundingClientRect(); return [b.top + y, b.height, b.left, b.width]; };
    this.w = innerWidth; this.h = innerHeight; this.scene = box(this.hosts.solve); this.solve = box(this.section); this.last = box(this.end); this.sky = box(this.hosts.end); const dock = box($('.end__talk', this.end)); this.sunAt = (dock[0] + dock[1] * .62 - this.last[0]) / this.last[1]; // the sun comes up behind the button
    if (this.phone) { const top = this.section.offsetTop, rows = this.cards.map((c) => { const b = c.getBoundingClientRect(); return [b.top + y, b.height]; }); this.rows = rows; this.scene[0] = this.hosts.solve.offsetTop + top - (this.hosts.solve.offsetParent === this.section ? 0 : top); this.plots.frame({ px: (this.w - 20) / 7.9 * PITCH, one: this.near, mid: .56, turns: [.26, .16, -.26] }); }
    else { const cols = $$('.solve__col', this.section).map(box); this.plots.frame({ px: cols[1][2] - cols[0][2], mid: .60 }); }
    if (this.host !== 'hero') this.city.resize();
  }

  // ---------------------------------------------------------------- the canvas goes along
  go(to) {
    if (to === this.host) return; const { canvas, still, city } = this, from = this.hosts[this.host]; if (this.host === 'hero') this.onleave?.();
    if (this.host !== 'hero') { // leave the last picture there
      this.paint(0); still.width = canvas.width; still.height = canvas.height; still.getContext('2d').drawImage(canvas, 0, 0); from.append(still);
    }
    this.hosts[to].append(canvas); if (still.parentNode === this.hosts[to]) still.remove(); this.host = to; canvas.classList.toggle('is-off', to === 'hero' && document.documentElement.classList.contains('is-landed')); city.resize();
    if (to === 'end') { city.pages.forEach((p, i) => { p[0] = HOME[i][0]; p[1] = HOME[i][1]; p[2] = 1; p[3] = 0; }); city.duck.fill(1); city.keys.forEach((k) => { k[2] = k[3] = 0; }); city.field.fill(0); city.speed.fill(0); city.fresh = true; city.ball.on = 0; if (city.things) for (const n in city.things.out) city.things.out[n] = 0; }
    city.large = to === 'end' ? 2.1 : 1; city.deep = to === 'end' ? 1 : 0;
    if (to === 'hero') { this.story.step(1 / 60, this.story.stop); city.draw(); } else this.paint(0);
  }
  paint() { if (this.host === 'solve') this.plots.draw(); else if (this.host === 'end') this.city.draw(); }

  // ---------------------------------------------------------------- the three plots
  show(g, i, from = [0, 2.3]) {
    const ids = GROUPS[g].items; if (this.seen[g] && this.at[g] === i) return; this.at[g] = i; this.seen[g] = true; this.plots.plots[g].show(ids[i], from); this.turn = g;
    this.cards.forEach((c) => { const k = ids.indexOf(c.dataset.need); if (k >= 0) c.classList.toggle('is-lit', k === i); });
  }
  point() { // pointing at a card builds it, pressing a plot builds the next one
    const scene = this.hosts.solve, plot = (e) => { const b = scene.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / this.plots.px; return Math.abs(x) < 1.5 ? Math.round(x) + 1 : -1; };
    this.cards.forEach((c) => { const g = GROUPS.findIndex((q) => q.items.includes(c.dataset.need)), i = GROUPS[g].items.indexOf(c.dataset.need), on = () => { if (!this.seen[g]) return; this.held = g; this.clock = 0; this.show(g, i); this.plots.light(g); }; c.addEventListener('pointerenter', on); c.addEventListener('focus', on); c.addEventListener('pointerleave', () => { this.held = -1; this.clock = 0; }); });
    scene.addEventListener('pointermove', (e) => { const g = plot(e); scene.style.cursor = g < 0 ? '' : 'pointer'; if (g !== this.over) { this.over = g; if (g >= 0) { this.plots.light(g); this.clock = 0; } } this.plots.lean.goal = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });
    scene.addEventListener('pointerleave', () => { this.over = -1; });
    scene.addEventListener('click', (e) => { const g = plot(e); if (g < 0) return; const b = scene.getBoundingClientRect(), x = ((e.clientX - b.left - b.width / 2) / this.plots.px - g + 1) * PITCH; this.show(g, (this.at[g] + 1) % 3, [clamp(x, -3, 3), .4]); this.plots.light(g); this.clock = 0; });
  }
  walk(dt, y) { // the plots come up as they are reached; then, if nobody points at anything, one changes every few seconds
    const into = y + this.h - this.scene[0]; this.clock += dt;
    if (this.phone) {
      const line = y + this.scene[1] + 54; let best = 0, far = 1e9; this.rows.forEach(([t, h], i) => { const d = Math.abs(t + h / 2 - line); if (d < far) { far = d; best = i; } });
      if (into < this.scene[1] * .45) return; const g = Math.floor(best / 3), i = best % 3;
      if (this.want !== best) { this.want = best; this.clock = 0; } if (!this.seen[g] || (this.clock > .09 && (this.near !== g || this.at[g] !== i))) { this.near = g; this.plots.frame({ ...this.plots, px: this.plots.px, one: g }); this.show(g, i, [0, 2.3]); this.cards.forEach((c, k) => c.classList.toggle('is-lit', k === best)); this.say.textContent = SOLUTIONS[GROUPS[g].items[i]].get; this.plots.light(g); }
    } else {
      if (into > this.scene[1] * .55) for (const g of [0, 1, 2]) if (!this.seen[g] && this.clock > g * .16) { this.show(g, 0); this.plots.light(null); } if (!this.seen[0]) this.clock = 0;
      if (this.seen[2] && this.held < 0 && !(this.over >= 0) && this.clock > 4.6) { this.clock = 0; const g = (this.turn + 1) % 3; this.show(g, (this.at[g] + 1) % 3); this.plots.light(g); }
    }
    this.plots.plots.forEach((p, i) => { const on = this.seen[i] || this.phone; p.slab = (p.slab || 0) + ((on ? 1 : 0) - (p.slab || 0)) * (1 - Math.exp(-dt * 9)); });
  }

  // ---------------------------------------------------------------- the last street
  morning(dt, y, hand) {
    const d = this.day, { city } = this, seen = clamp((y + this.h - this.last[0]) / this.h, 0, 1.4), on = seen > (d.on ? .12 : .42); if (on !== d.on) { d.on = on; d.t = 0; }
    d.t += dt; d.rise = on ? Math.min(1.25, d.rise + dt / 1.7) : Math.max(0, d.rise - dt / .8); d.high.goal = on ? .066 : -.10; d.dawn.goal = on ? 1 : .15; d.gold.goal = on ? 1 : 0; d.pitch.goal = on ? .085 : .30; d.far.goal = on ? 8 : 11; d.up.goal = on ? 1.86 : 3.4;
    for (const k of ['high', 'dawn', 'gold', 'pitch', 'far', 'up']) d[k].step(dt);
    const el = d.high.x; city.sun = [0, Math.sin(el), -Math.cos(el)]; const be = .42, bt = .9 * d.gold.x; city.beam = [Math.sin(bt) * Math.cos(be), Math.sin(be), -Math.cos(bt) * Math.cos(be)]; city.bright = 1.1;
    const g = clamp(d.gold.x), wide = city.canvas.clientWidth / city.canvas.clientHeight, time = (this.time = (this.time || 0) + dt);
    Object.assign(city.cam, { at: [0, d.up.x, 1.5], yaw: Math.sin(time * .21) * .008 + this.plots.lean.x * .03, pitch: d.pitch.x, far: d.far.x + (wide < 1 ? .8 : 0), fov: wide < 1 ? 50 : 40, sx: 0, sy: 1 - 2 * this.sunAt - Math.tan(.085) / Math.tan(((wide < 1 ? 50 : 40) * Math.PI) / 360) - .06 });
    city.pages.forEach((p, i) => { p[3] = clamp(p[3] + (on && d.t > .7 + i * .12 ? dt / .9 : -dt / .5)); });
    Object.assign(city.look, { rise: d.rise, tall: 1, plain: 1, page: 0, exact: 0, day: 0, dawn: d.dawn.x, gold: g, windows: 1 - .8 * g, wet: mix(1, .75, g), cars: mix(1, .55, g), haze: mix(.0195, .0185, g), clear: mix(6, 11, g), night: 1, time: city.look.time + dt });
    if (hand && this.mouse && city.back && d.rise > .9) { const p = city.under(hand[0], hand[1] - this.sky[0] + y, .35); if (p && Math.abs(p[0]) < 12 && Math.abs(p[2]) < 14) city.push(p[0], p[2], .8, -dt * 9); this.plots.lean.goal = (hand[0] / this.w) * 2 - 1; this.plots.lean.step(dt); }
    city.step(dt);
  }

  // one frame; true while it has the canvas. `y` is the scroll.
  frame(dt, y, hand) {
    this.busy = false;
    const from = this.scene[0] - this.h * 1.25, endAt = this.last[0] - this.h, [st, sh] = this.scene;
    const leave = this.phone ? this.solve[0] + this.solve[1] - sh * .9 : st + sh - 2; // the plots are (nearly) out of view
    const to = y < from ? 'hero' : y > Math.max(endAt + this.h * .06, Math.min(leave, endAt + this.h * .55)) ? 'end' : 'solve';
    if (to !== this.host && this.plots.ready) this.go(to); if (this.host === 'hero') return false;
    if (this.host === 'solve') { const seen = y + this.h > st - 40 && y < leave + this.h * .2; if (!seen) return true; this.busy = true; steps(dt, (d) => { this.plots.step(d); this.walk(d, y); }); } else { this.busy = true; steps(dt, (d) => this.morning(d, y, hand)); }
    if (!this.blind) this.paint(); return true;
  }
}
export { NINE };
