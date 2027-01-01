// A board of small metal discs, each dark on one side and light on the other, with the first
// light of the day behind it. Say what every disc should show and the board turns them over,
// one after the other. The contact page's wall is one (wall.js), its ending another
// (contact/sunrise.js).
import { stage } from './stage.js';

const TAU = Math.PI * 2;
// what a disc can show: its dark side, metal in a few lights, and the colours of daybreak
const TONES = [
  ['#454a59', '#2b2e39', '#191b23'], // 0 the dark side
  ['#fffdf8', '#efe9e2', '#b9b2ad'], // 1 light metal
  ['#a2a5b5', '#7d8092', '#50525f'], // 2 light metal, further away
  ['#ffd7b8', '#fab389', '#b4714c'], // 3 peach
  ['#ffc0cc', '#f08ba6', '#a7506b'], // 4 rose
  ['#d3bdff', '#a987f2', '#6a4cae'], // 5 violet
  ['#b3c6ff', '#7f9cf5', '#4a62b4'], // 6 blue
];
const GLOW = [[127, 156, 245], [169, 135, 242], [240, 139, 166], [250, 179, 137]]; // behind the board, from the top down
export const dawn = [6, 6, 5, 5, 4, 4, 3, 3]; // from the top of a thing to its foot

// How a disc turns: quick, a little too far, and one flutter back. Worked out once.
const TURN = 0.44, STEPS = 64;
const angle = Array.from({ length: STEPS + 1 }, (_, i) => {
  const t = (i / STEPS) * TURN, w = 19.5, z = 0.62, d = w * Math.sqrt(1 - z * z);
  return i === STEPS ? Math.PI : Math.PI * (1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t)));
});

// `shape(width, height)` says how many discs there are, across and down: asked again when the
// size changes. `plan(want, across, down)` writes the tone of every disc into `want`, which
// comes all dark.
export function discs(root, { shape, plan }) {
  let COLS = 0, ROWS = 0, n = 0, face, next, t, wait, want, s = 0, x0 = 0, y0 = 0, sprites = null;
  const turning = new Set(), back = new Map(); // back: discs a finger has turned, and when they turn again

  const st = stage(root, {
    size(w, h, dpr) {
      const [c, r] = shape(w, h);
      if (c !== COLS || r !== ROWS) {
        COLS = c; ROWS = r; n = c * r; back.clear();
        face = new Uint8Array(n); next = new Uint8Array(n); want = new Uint8Array(n); t = new Float32Array(n).fill(-1); wait = new Float32Array(n);
        plan(want, COLS, ROWS); face.set(want);
      }
      s = Math.min((w * dpr) / COLS, (h * dpr) / ROWS); x0 = (w * dpr - s * COLS) / 2; y0 = (h * dpr - s * ROWS) / 2;
      sprites = TONES.map((tone) => sprite(tone, s));
      st.ctx.clearRect(0, 0, st.canvas.width, st.canvas.height);
      for (let i = 0; i < n; i++) { if (t[i] >= 0) { face[i] = next[i]; t[i] = -1; } draw(i); }
      turning.clear();
    },
    frame(dt) {
      for (const i of turning) {
        if (wait[i] > 0) { wait[i] -= dt; if (wait[i] > 0) continue; t[i] = 0; } else t[i] += dt;
        if (t[i] >= TURN) { t[i] = -1; face[i] = next[i]; turning.delete(i); }
        draw(i);
      }
      for (const [i, left] of back) { if (left - dt <= 0) { back.delete(i); turn(i, want[i], 0); } else back.set(i, left - dt); }
      return turning.size > 0 || back.size > 0;
    },
  });

  // One disc of one tone, flat on: metal, turned on a lathe, lit from above.
  function sprite([a, b, c], size) {
    const el = document.createElement('canvas'), g = el.getContext('2d'), r = size * 0.44, m = size / 2;
    el.width = el.height = Math.ceil(size);
    const f = g.createLinearGradient(0, m - r, 0, m + r);
    f.addColorStop(0, a); f.addColorStop(0.55, b); f.addColorStop(1, c);
    g.fillStyle = f; g.beginPath(); g.arc(m, m, r, 0, TAU); g.fill();
    if (size > 9) { g.strokeStyle = a; g.globalAlpha = 0.7; g.lineWidth = Math.max(0.6, size * 0.05); g.beginPath(); g.arc(m, m, r - g.lineWidth / 2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    return el;
  }
  function draw(i) {
    const g = st.ctx, cx = x0 + (i % COLS) * s, cy = y0 + Math.floor(i / COLS) * s;
    g.clearRect(cx - 0.5, cy - 0.5, s + 1, s + 1);
    if (t[i] < 0) { g.drawImage(sprites[face[i]], cx, cy, s, s); return; }
    const a = angle[Math.min(STEPS, Math.round((t[i] / TURN) * STEPS))], open = Math.abs(Math.sin(a)), flat = Math.abs(Math.cos(a));
    // edge on, a disc lets the light behind the board through
    const v = (Math.floor(i / COLS) / ROWS) * 3, k = Math.min(2, Math.floor(v)), q = v - k, c = GLOW[k].map((x, j) => Math.round(x + (GLOW[k + 1][j] - x) * q));
    g.fillStyle = `rgba(${c},${(open * 0.85).toFixed(3)})`; g.fillRect(cx, cy, s, s);
    const show = sprites[Math.cos(a) > 0 ? face[i] : next[i]], h = Math.max(s * 0.09, s * flat);
    g.drawImage(show, cx, cy + (s - h) / 2, s, h);
  }
  const turn = (i, tone, after) => {
    if (t[i] < 0 && !turning.has(i) && face[i] === tone) return;
    if (turning.has(i) && next[i] === tone) return;
    if (t[i] > TURN * 0.4) face[i] = next[i];
    next[i] = tone; t[i] = -1; wait[i] = after || 1e-4; turning.add(i);
  };

  // the finger, or the mouse, turns over what it passes
  const pass = (e) => {
    if (board.still || !n) return;
    const r = root.getBoundingClientRect(), k = st.canvas.width / r.width, x = ((e.clientX - r.left) * k - x0) / s, y = ((e.clientY - r.top) * k - y0) / s;
    for (let j = Math.max(0, Math.floor(y - 3)); j <= Math.min(ROWS - 1, y + 3); j++) for (let i = Math.max(0, Math.floor(x - 3)); i <= Math.min(COLS - 1, x + 3); i++) {
      const at = j * COLS + i, d = Math.hypot(i + 0.5 - x, j + 0.5 - y);
      if (d > 2.6 || back.has(at) || turning.has(at)) continue;
      turn(at, want[at] ? 0 : dawn[Math.min(7, Math.floor((j / ROWS) * 8))], d * 0.02);
      back.set(at, 0.62 + d * 0.05);
    }
    st.wake();
  };
  root.addEventListener('pointermove', pass);
  root.addEventListener('pointerdown', pass);

  const board = {
    still: false, // true: a finger turns nothing
    // The change runs over the board from where it began, disc by disc; `speed` is in discs a second.
    look(from, speed) {
      if (!n) return;
      want.fill(0); plan(want, COLS, ROWS);
      for (let i = 0; i < n; i++) {
        back.delete(i);
        turn(i, want[i], Math.hypot((i % COLS) - from[0], Math.floor(i / COLS) - from[1]) / speed + Math.random() * 0.03);
      }
      st.wake();
    },
    // An answer that changes nothing here still runs across it: every fifth disc turns, and turns back.
    ripple(from) {
      for (let i = 0; i < n; i++) {
        if ((i * 7 + Math.floor(i / COLS) * 3) % 5 || turning.has(i)) continue;
        const d = Math.hypot((i % COLS) - from[0], Math.floor(i / COLS) - from[1]);
        back.set(i, 0.26 + d / 150); turn(i, want[i] ? 0 : 5, d / 150);
      }
      st.wake();
    },
    gone() { st.gone(); root.removeEventListener('pointermove', pass); root.removeEventListener('pointerdown', pass); },
  };
  return board;
}
