// The same boards of dots for a device that can't draw the wall: plain round dots on a small canvas.
// Only the dots that changed are drawn again.
export class Flat {
  constructor(host, nx, ny) { Object.assign(this, { nx, ny, size: 10, canvas: Object.assign(document.createElement('canvas'), { width: nx * 10, height: ny * 10, className: 'flat' }) }); host.append(this.canvas); this.g = this.canvas.getContext('2d'); this.was = new Uint8Array(nx * ny * 4).fill(1); this.show(this.board()); }
  board() { const b = new Uint8Array(this.nx * this.ny * 4); for (let i = 0; i < b.length; i += 4) { b[i] = 31; b[i + 1] = 33; b[i + 2] = 42; } return b; }
  show(b) {
    const { g, was, nx, size: s } = this;
    for (let i = 0, o = 0; o < b.length; i++, o += 4) {
      if (was[o] === b[o] && was[o + 1] === b[o + 1] && was[o + 2] === b[o + 2] && was[o + 3] === b[o + 3]) continue; const x = (i % nx) * s, y = (i / nx | 0) * s;
      g.fillStyle = '#0d0e12'; g.fillRect(x, y, s, s); g.fillStyle = `rgb(${b[o]},${b[o + 1]},${b[o + 2]})`; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * .43, 0, 7); g.fill();
    }
    was.set(b);
  }
}
