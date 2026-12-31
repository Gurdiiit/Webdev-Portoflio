// The end of the page: the drop comes back, falls on the last words and stays there. It is the
// hero's own canvas that is moved here, so there is never a second one.
import { Bed } from '../drop/bed.js';
import { Ball, shine } from './story.js';

export class Ending {
  constructor({ gel, section, canvas, space, lines, phone }) { Object.assign(this, { gel, section, space, phone, bed: new Bed(canvas, lines), here: false }); const kept = gel.pieces; gel.pieces = []; this.ball = new Ball(gel, 60); this.pieces = gel.pieces; gel.pieces = kept; }
  measure() {
    const { bed, ball, phone, lines = bed.lines } = this, A = this.section.getBoundingClientRect(), r = this.space.getBoundingClientRect(), n = lines.length, gap = phone ? 9 : 14, flat = phone ? 6 : 11, h = r.height, high = (h - (n - 1) * gap) / (n + .55), tall = n * high + (n - 1) * gap, y = r.top - A.top, x = r.left - A.left;
    bed.stroke = { most: phone ? 32 : 66, level: .9 }; bed.measure({ x, y: y + h - tall, w: r.width, high, gap, flat, top: 0, tall: Math.ceil(y + h + 20), wide: innerWidth }); bed.canvas.style.width = `${innerWidth}px`;
    ball.R = phone ? 38 : Math.min(92, high * .5); ball.home = x + r.width * (phone ? .66 : .70); this.high = Math.ceil(y + h + 60); this.top = A.top + scrollY;
  }
  // `on`: the page is near its end. It falls once; whoever comes back finds it asleep
  come(host) { if (this.here) return; this.here = true; this.kept = this.gel.pieces; this.gel.pieces = this.pieces; this.section.append(this.gel.canvas); this.gel.canvas.style.height = `${this.high}px`; this.gel.resize(); this.host = host; }
  leave(height) { if (!this.here) return; this.here = false; this.gel.pieces = this.kept; this.host.append(this.gel.canvas); this.gel.canvas.style.height = height; this.gel.resize(); }
  step(dt, seen) {
    const { ball, bed, gel } = this;
    if (!this.done && seen > .42) { this.done = true; Object.assign(ball, { x: ball.home, y: -ball.R * 1.4, full: 1, size: 1 }); ball.fall(); ball.onhit = (n) => { if (n === 1) bed.stand(1, ball.x, 2100); }; }
    ball.step(dt, bed); bed.step(dt, ball.state === 'bed' && ball.deep > 0 ? { x: ball.x, reach: ball.R * 1.45, deep: ball.deep } : null); gel.time += dt;
  }
  draw() { this.ball.draw(); shine(this.ball, this.bed, this.gel); this.gel.draw(); }
}
