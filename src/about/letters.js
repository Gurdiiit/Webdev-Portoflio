// Giant words that give when something lands on them. Every letter stands on its own spring: it
// is pressed flat, comes back taller than it was, and its neighbours feel it a moment later.
// The heading itself is never touched. While it moves, loose copies of its letters stand exactly
// over it, and they go again once everything is still.
const W = (2 * Math.PI) / 0.5, K = W * W, C = 2 * 0.2 * W;
const TALL = /[A-Zbdfhiklt'?!0-9]/;
// where a letter of Onest starts and stands, as shares of its line
const CAP = 0.206, LOW = 0.347;

export class Letters {
  constructor(el) { this.el = el; this.list = null; }
  open() {
    if (this.list) return;
    const { el } = this, box = el.getBoundingClientRect(), range = document.createRange(), over = document.createElement('span');
    over.className = 'loose'; over.setAttribute('aria-hidden', 'true');
    this.list = [];
    for (const node of [...el.childNodes]) {
      if (node.nodeType !== 3) continue;
      for (let i = 0; i < node.length; i++) {
        if (!node.data[i].trim()) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const b = range.getBoundingClientRect(), s = document.createElement('span');
        s.textContent = node.data[i]; s.style.left = `${b.left - box.left}px`; s.style.top = `${b.top - box.top}px`; s.style.lineHeight = `${b.height}px`;
        this.list.push({ s, ch: node.data[i], x: b.left - box.left + b.width / 2, y: b.top - box.top, w: b.width, h: b.height, q: 0, v: 0, at: 0, push: 0 });
        over.append(s);
      }
    }
    this.over = over; el.append(over); el.classList.add('is-loose');
  }
  close() {
    if (!this.list) return;
    this.over.remove(); this.el.classList.remove('is-loose'); this.list = this.over = null;
  }
  /** Where something could land on the first line, as near to x as there is a letter. */
  land(x) {
    this.open();
    const box = this.el.getBoundingClientRect(), top = Math.min(...this.list.map((l) => l.y));
    let best = null, far = 1e9;
    for (const l of this.list) {
      const d = Math.abs(box.left + l.x - x) + (l.w < l.h * 0.26 ? 60 : 0);
      if (l.y < top + 4 && d < far) { far = d; best = { x: box.left + l.x, y: box.top + l.y + l.h * (TALL.test(l.ch) ? CAP : LOW) }; }
    }
    return best;
  }
  /** Something lands at x, y on the screen. Negative power pushes from below. */
  hit(x, y, power = 1, reach = 0.8) {
    this.open();
    const box = this.el.getBoundingClientRect();
    for (const l of this.list) {
      const d = Math.hypot(box.left + l.x - x, (box.top + l.y + l.h * 0.3 - y) * 1.2) / l.h;
      l.at = Math.min(0.32, d * 0.07); l.push = power * 9.5 * Math.exp(-((d / reach) ** 2)) + power * 1.2 * Math.exp(-d / 2);
    }
  }
  /** The light has come up to y, counted from the top of the heading: letters inside it change colour. */
  dawn(y, ink) {
    let all = true;
    for (const l of this.list || []) {
      const lit = l.y + l.h * 0.56 > y; all &&= lit;
      if (lit !== !!l.lit) { l.lit = lit; l.s.style.webkitTextFillColor = lit ? ink : ''; }
    }
    return all;
  }
  step(dt) {
    if (!this.list) return;
    let busy = false;
    for (const l of this.list) {
      if (l.push) { l.at -= dt; if (l.at <= 0) { l.v += l.push; l.push = 0; } busy = true; }
      for (let i = 0; i < 2; i++) { l.v += ((-K * l.q - C * l.v) * dt) / 2; l.q += (l.v * dt) / 2; }
      if (Math.abs(l.q) < 0.002 && Math.abs(l.v) < 0.05) { if (l.q) { l.q = l.v = 0; l.s.style.transform = ''; } continue; }
      busy = true;
      const q = Math.max(-0.34, Math.min(0.62, l.q));
      l.s.style.transform = `scale(${(1 + q * 0.32).toFixed(3)},${(1 - q * 0.86).toFixed(3)})`;
    }
    if (!busy && !this.waiting) this.close();
  }
}
