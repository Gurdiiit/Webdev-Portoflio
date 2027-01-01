// The end of the page: the drop comes back, falls on the last words and stays there. It is the
// hero's own canvas that is moved here, so there is never a second one.
import { Bed } from '../drop/bed.js';
import { Ball, shine } from './story.js';
import { Bounce } from '../lib/move.js';

export class Ending {
  constructor({ gel, section, canvas, space, lines, phone }) { Object.assign(this, { gel, section, space, phone, bed: new Bed(canvas, lines), sun: new Bounce(0, 1.2, .25), here: false }); const kept = gel.pieces; gel.pieces = []; this.ball = new Ball(gel, 60); this.pieces = gel.pieces; gel.pieces = kept; }
  measure() {
    const { bed, ball, phone, lines = bed.lines } = this, A = this.section.getBoundingClientRect(), r = this.space.getBoundingClientRect(), n = lines.length, gap = phone ? 9 : 14, flat = phone ? 6 : 11, h = r.height, high = (h - (n - 1) * gap) / (n + .55), tall = n * high + (n - 1) * gap, y = r.top - A.top, x = r.left - A.left;
    bed.stroke = { most: phone ? 32 : 66, level: .9 }; bed.measure({ x, y: y + h - tall, w: r.width, high, gap, flat, top: 0, tall: Math.ceil(y + h + 20), wide: innerWidth }); bed.canvas.style.width = `${innerWidth}px`;
    ball.R = phone ? 38 : Math.min(92, high * .5); ball.home = x + r.width * (phone ? .66 : .70); this.high = Math.ceil(y + h + 60); this.top = A.top + scrollY;
    this.sky = { x: ball.home, y: bed.base - n * flat - (n - 1) * gap * .35 + 2, w: r.width * (phone ? .95 : .62), h: h * 1.15, on: 0 }; // the horizon, as in the opening
  }
  // it falls once; whoever comes back finds it asleep
  step(dt, seen) {
    const { ball, bed, gel } = this;
    if (!this.done && seen > .42) { this.done = true; Object.assign(ball, { x: ball.home, y: -ball.R * 1.4, full: 1, size: 1 }); ball.fall(); ball.onhit = (n) => { if (n === 1) bed.stand(1, ball.x, 2100); }; }
    ball.step(dt, bed); bed.step(dt, ball.state === 'bed' && ball.deep > 0 ? { x: ball.x, reach: ball.R * 1.45, deep: ball.deep } : null); gel.time += dt;
    this.sun.goal = !this.done ? .34 * Math.min(1, seen * 2.4) : ball.state === 'bed' ? .60 : .85; this.sky.on = Math.max(0, this.sun.step(dt)); gel.dawn = this.sky;
  }
  draw() { this.ball.draw(); shine(this.ball, this.bed, this.gel); this.gel.draw(); }
}
