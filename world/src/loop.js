// Draws the film as fast as the screen wants it, and finds out how many pixels this computer can afford.
const MOST = 3.7e6, FIRST = 2.1e6, LEAST = 0.42e6;
export function start({ stage, film, parts, still }) {
  let w = 0, h = 0, want = FIRST, roof = MOST, last = 0, n = 0, slow = 0, sum = 0, since = 0, hold = 60, k = 0;
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), full = w * h * dpr * dpr, r = Math.min(dpr, Math.sqrt(Math.min(want, full) / (w * h)));
    const [a, b, c] = stage.now(); if (a !== w || b !== h || Math.abs(c - r) > 0.01) stage.size(w, h, r); hold = 24; sum = n = 0;
  };
  const measure = () => { w = Math.max(320, innerWidth); h = Math.max(200, innerHeight); fit(); };
  addEventListener('resize', measure); measure();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const ms = last ? now - last : 16.7; last = now;
    film.update(Math.min(ms, 60) / 1000);
    const b = film.S.beat, sky = b === 'rise' || b === 'morning' ? 3 : 40;
    if (parts.city.group.visible && k++ % sky === 0) parts.city.drawMirror(stage.renderer);
    stage.draw(); still?.();
    // ---- too slow: fewer pixels. Easily fast enough for a while: a few more
    if (hold > 0) { hold--; return; }
    if (ms > 250) return;
    sum += ms; n++; since += ms;
    if (n < 30) return;
    const avg = sum / n; sum = n = 0;
    if (avg > 19.5 && want > LEAST) { slow++; if (slow > 1 || avg > 26) { roof = Math.min(roof, want * 0.98); want = Math.max(LEAST, want * Math.max(0.5, Math.min(0.86, 17 / avg))); slow = 0; since = 0; fit(); } }
    else { slow = 0; if (since > 4000 && want * 1.2 < roof && avg < 17.4) { want *= 1.2; since = 0; fit(); } }
  };
  requestAnimationFrame(frame);
  return { get pixels() { return want; } };
}
