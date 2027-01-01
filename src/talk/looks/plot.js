// The scene for "First light": an empty plot in a dark city, before dawn. Every answer
// brings a floor, let down by the crane; each thing asked for has its sign in a window, the
// business name stands on the roof, and the small lights in the street are visitors, some of
// whom come in and switch a light on. When the message has gone the sun comes up.
//
// Everything is boxes seen by one camera that never tilts, so fronts stay upright rectangles
// and can be drawn on like paper.
import { stage } from './stage.js';
import { art, trades } from '../art.js';

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
// the same city every time
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// before dawn, and after the sun is up
const NIGHT = { top: [9, 11, 16], mid: [24, 29, 46], low: [62, 69, 108], front: [21, 25, 37], side: [14, 17, 25], roof: [40, 47, 70], ground: [12, 14, 20], road: [8, 10, 14] };
const DAY = { top: [66, 72, 124], mid: [170, 126, 164], low: [255, 190, 146], front: [92, 72, 98], side: [70, 55, 82], roof: [255, 196, 158], ground: [120, 92, 108], road: [78, 62, 82] };
const WARM = [255, 218, 178], TAIL = [255, 128, 98];
// the floors: what they are made of, by night and by day
const WALLS = [[[37, 43, 62], [128, 104, 124]], [[29, 34, 50], [106, 86, 108]], [[84, 92, 148], [160, 146, 200]], [[42, 48, 68], [140, 112, 130]], [[176, 98, 76], [255, 164, 124]], [[33, 38, 55], [116, 94, 116]]];
const WIDE = [12.8, 11.4, 12.2, 10.4, 11.8, 10.8, 12.4, 10.0, 11.2], OFF = [0, 0.55, -0.45, 0.35, -0.6, 0.5, -0.1, 0.4, -0.3];
const REACH = 8.2; // how far over the roof the crane's arm is
const DEEP = 9, FLOOR = 1.42, SHOP = 2.9, MOST = 17.2, D = 60;

// The drawings from the keys, as shapes a canvas can fill and stroke.
const cache = {};
function shapes(name, from) {
  if (cache[name]) return cache[name];
  const out = [];
  for (const [, tag, attrs] of (from || '').matchAll(/<(path|rect|circle)([^>]*)\/>/g)) {
    const at = (k) => attrs.match(new RegExp(`(?:^|\\s)${k}="([^"]*)"`))?.[1], num = (k) => parseFloat(at(k)) || 0;
    const p = tag === 'path' ? new Path2D(at('d')) : new Path2D();
    if (tag === 'rect') p.roundRect(num('x'), num('y'), num('width'), num('height'), num('rx'));
    if (tag === 'circle') p.arc(num('cx'), num('cy'), num('r'), 0, 7);
    const c = at('class') || '';
    out.push({ p, solid: /\bf\b/.test(c), faint: /\bs\b/.test(c) });
  }
  return (cache[name] = out);
}

export function plot(root, brief) {
  root.classList.add('tk-plot');
  let W = 0, H = 0, k = 1, g = null, S = 9, horizon = 0; // S: pixels to a unit where the plot is
  let light = 0, sun = 0, eye = 9, tall = 1, zoom = 1.34, base1 = 9, still = null, drawn = '', time = 0, sent = false, crane = 1, hook = 0;
  const st = stage(root, {
    size(w, h, dpr) { W = w; H = h; k = dpr; g = st.ctx; base1 = Math.min(w / 40, h / 25.4); still = null; lens(); },
    frame,
  });
  const lens = () => { S = base1 * zoom; horizon = H * 0.865 - eye * S; };
  const px = (x, z) => W / 2 + (x * S * D) / (z + D), py = (y, z) => horizon - ((y - eye) * S * D) / (z + D);

  /* ---------- the city ---------- */
  const city = [], rnd = dice(41);
  for (const [z, deep, low, high] of [[250, 26, 26, 74], [176, 22, 22, 60], [122, 18, 17, 46], [84, 15, 13, 36], [56, 12, 10, 27], [34, 10, 7, 19], [17, 8, 5, 12], [1, 9, 4, 9.5]]) {
    const span = (30 * (z + D)) / D;
    for (let x = -span; x < span;) {
      const w = 5 + rnd() * 9 * (1 + z / 200), mid = x + w / 2, near = Math.min(1, Math.abs(mid) / (16 + z * 0.24));
      const thin = rnd() < 0.16;
      if (z > 20 || Math.abs(mid) > 11.5 + w / 2) city.push({ x: x + (thin ? w * 0.3 : 0), w: thin ? 1.6 + z / 90 : w, z, deep, h: (low + rnd() * (high - low)) * (0.34 + 0.66 * near) * (thin ? 1.7 : 1), seed: 1 + ((rnd() * 1e6) | 0) });
      x += w + 1.4 + rnd() * 2.6 * (1 + z / 120);
    }
  }
  const pal = () => { const t = smooth(light), o = {}; for (const n in NIGHT) o[n] = mix(NIGHT[n], DAY[n], t); return o; };
  const fog = (z) => 1 - Math.exp(-Math.max(0, z) / 88);

  // One box: its roof or its underside, the side that can be seen, and its front.
  function box(c, x, y, z, w, h, d, tone, haze, f) {
    const l = px(x, z), r = px(x + w, z), t = py(y + h, z), b = py(y, z), L = px(x, z + d), R = px(x + w, z + d), T = py(y + h, z + d), B = py(y, z + d);
    const paint = (col, pts) => { c.fillStyle = css(mix(col, haze, f)); c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); };
    if (T < t) paint(tone.roof, [l, t, r, t, R, T, L, T]); else if (B > b) paint(tone.side, [l, b, r, b, R, B, L, B]);
    if (L > l) paint(tone.side, [l, t, L, T, L, B, l, b]); else if (R < r) paint(tone.side, [r, t, R, T, R, B, r, b]);
    paint(tone.front, [l, t, r, t, r, b, l, b]);
    return { l, r, t, b, f };
  }

  // What stands still is drawn once and kept until the light or the camera has moved.
  function backdrop() {
    const key = `${light.toFixed(3)},${sun.toFixed(3)},${zoom.toFixed(3)},${W},${H}`;
    if (still && drawn === key) return;
    if (!still) { still = document.createElement('canvas'); still.width = st.canvas.width; still.height = st.canvas.height; }
    drawn = key;
    const c = still.getContext('2d'), p = pal(), ground = py(0, 1e5);
    c.setTransform(k, 0, 0, k, 0, 0);
    const sky = c.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, css(p.top)); sky.addColorStop(0.5, css(p.mid)); sky.addColorStop(1, css(p.low));
    c.fillStyle = sky; c.fillRect(0, 0, W, ground + 1);
    // the last stars
    const r = dice(7), dim = Math.max(0, 0.8 - light * 2.6);
    if (dim > 0) for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * ground * 0.7, s = 0.5 + r() * 0.7; c.fillStyle = css([222, 228, 255], dim * (0.3 + r() * 0.7)); c.fillRect(x, y, s, s); }
    // the light under the edge of the world, then the sun itself
    const sx = W * 0.7, sy = ground + S * 3.4 - sun * S * 9.6, warm = clamp(light * 1.5, 0, 1);
    const glow = c.createRadialGradient(sx, Math.min(sy, ground), 0, sx, Math.min(sy, ground), W * (0.3 + 0.36 * warm));
    glow.addColorStop(0, css([255, 176, 124], 0.12 + 0.62 * warm)); glow.addColorStop(0.45, css([255, 128, 104], 0.05 + 0.24 * warm)); glow.addColorStop(1, css([255, 128, 104], 0));
    c.fillStyle = glow; c.fillRect(0, 0, W, ground + 1);
    if (sun > 0) { c.fillStyle = css(mix([255, 150, 104], [255, 240, 220], smooth(sun))); c.beginPath(); c.arc(sx, sy, S * 2.9, 0, 7); c.fill(); }
    const floor = c.createLinearGradient(0, ground, 0, H);
    floor.addColorStop(0, css(p.low)); floor.addColorStop(0.16, css(mix(p.ground, p.low, 0.5))); floor.addColorStop(0.5, css(p.ground)); floor.addColorStop(1, css(mix(p.ground, p.road, 0.6)));
    c.fillStyle = floor; c.fillRect(0, ground, W, H - ground);
    let row = 1e9;
    for (const b of city) {
      if (b.z < row) { // mist lies between one row and the next
        if (row < 1e9) { const y = py(0, row), m = c.createLinearGradient(0, y - S * 6, 0, y); m.addColorStop(0, css(p.low, 0)); m.addColorStop(1, css(p.low, 0.16 + 0.2 * fog(row))); c.fillStyle = m; c.fillRect(0, y - S * 6, W, S * 6); }
        row = b.z;
      }
      const f = fog(b.z), at = box(c, b.x, 0, b.z, b.w, b.h, b.deep, p, p.low, f);
      if (b.z > 60) continue;
      const q = dice(b.seed), cw = S * 0.86, ch = S * 0.72, lit = (1 - f * 0.6) * (1 - light * 0.9);
      for (let y = at.t + ch * 0.9; y < at.b - ch; y += ch * 1.35) for (let x = at.l + cw * 0.7; x < at.r - cw; x += cw * 1.25) { const on = q(); if (on < 0.17) { c.fillStyle = css(on < 0.03 ? [186, 196, 255] : WARM, lit * (0.35 + on * 3)); c.fillRect(x, y, cw * 0.56, ch * 0.5); } }
    }
    // the street in front, and the edge of the pavement
    const near = py(0, -2.6), far = py(0, -13);
    c.fillStyle = css(p.road); c.fillRect(0, near, W, far - near);
    c.fillStyle = css(mix(p.road, p.roof, 0.42)); c.fillRect(0, near - 0.8, W, 0.8);
    c.fillStyle = css(mix(p.road, p.roof, 0.3)); const line = py(0, -7.4); for (let x = -30; x < 30; x += 2.6) c.fillRect(px(x, -7.4), line, S * 1.1, 0.9);
  }

  /* ---------- the visitors ---------- */
  const lanes = [{ z: -5.2, way: 1, col: WARM }, { z: -9.8, way: -1, col: TAIL }, { z: 13, way: -1, col: WARM }, { z: 28, way: 1, col: TAIL }];
  const cars = lanes.flatMap((lane, i) => Array.from({ length: [6, 6, 7, 9][i] }, () => ({ lane, x: -34 + rnd() * 68, v: (6 + rnd() * 5) * (i > 1 ? 0.8 : 1), y: 0.42, in: 0 })));
  function traffic(c, dt, front) {
    const dim = 1 - 0.75 * smooth(light * 1.1);
    for (const car of cars) {
      if (car.lane.z < 0 !== front) continue;
      const span = (28 * (car.lane.z + D)) / D;
      if (car.in > 0) { // it has turned in at the door
        car.in += dt * 1.9;
        if (car.in >= 1) { car.in = 0; car.x = -span * car.lane.way; visit(); continue; }
      } else {
        const was = car.x; car.x += car.v * car.lane.way * dt;
        if (car.x * car.lane.way > span) car.x = -span * car.lane.way;
        if (car.lane === lanes[0] && was < 0 && car.x >= 0 && floors.length && !sent && rnd() < 0.4) car.in = 0.001;
      }
      const z = car.lane.z * (1 - smooth(car.in)), x = px(car.x, z), y = py(car.y, z), s = (S * D) / (z + D), long = s * 1.25 * (1 - car.in * 0.8), high = Math.max(1, s * 0.2);
      c.fillStyle = css(car.lane.col, dim * (car.lane.z > 0 ? 0.55 : 0.95)); c.fillRect(x - (car.lane.way > 0 ? long : 0), y, long, high);
      c.fillStyle = css(car.lane.col, dim * 0.16); c.fillRect(x - (car.lane.way > 0 ? long * 3 : 0), y, long * 3, high);
    }
  }
  // a visitor who came in switches on the first dark window
  function visit() { for (const f of floors) { const i = f.lit.findIndex((v, n) => !f.want[n]); if (i >= 0) { f.want[i] = 1; return; } } }

  /* ---------- the building ---------- */
  const floors = [];
  let count = 0;
  const answers = () => {
    const b = brief.all, out = b.need.map((id) => `need:${id}`);
    if (Object.values(b.kind).some(Boolean)) out.push('kind');
    for (const key of ['business', 'trade', 'today', 'size', 'site', 'when', 'name', 'reply', 'note']) if (String(b[key]).trim()) out.push(key);
    if (b.need.includes('other') && b.problem.trim()) out.push('problem');
    if (b.matters.length) out.push('matters');
    if (b.budget !== '') out.push('budget');
    return out;
  };
  const make = (key) => {
    const n = count++, shop = key.startsWith('need:'), many = shop ? 5 : [9, 1, 7, 5, 9, 6][n % 6], start = n % 3;
    return { key, shop: shop && key.slice(5), n, h: shop ? SHOP : FLOOR, w: WIDE[n % WIDE.length], o: OFF[n % OFF.length], wall: WALLS[n % WALLS.length], many, lit: new Array(many).fill(0), want: new Array(many).fill(0).map((_, i) => (shop || many < 2 || (i + start) % 4 ? 1 : 0)), y: 0, v: 0, x: 0, q: 0, qv: 0, on: -1, out: 0, held: 0 };
  };
  const base = (i) => { let y = 0; for (let n = 0; n < i; n++) y += floors[n].out ? 0 : floors[n].h; return y; };
  const top = () => base(floors.length);
  function check(now) {
    const list = answers();
    for (const f of floors) if (!f.out && !list.includes(f.key)) f.out = 0.001;
    let late = 0;
    for (const key of list) {
      if (floors.some((f) => f.key === key && !f.out)) continue;
      const f = make(key), at = top();
      floors.push(f);
      if (now) { f.y = at; f.on = 9; f.lit = f.want.slice(); } else { f.y = at + REACH - 1.6 - f.h; f.x = 13 + late * 9; f.held = 1; late++; }
    }
    st.wake();
  }

  function build(c, dt) {
    const p = pal(), t = smooth(light);
    let rest = 0;
    for (let i = 0; i < floors.length; i++) {
      const f = floors[i];
      if (f.out) { f.out += dt * 3.4; if (f.out >= 1) { floors.splice(i, 1); i--; continue; } }
      else {
        const to = rest; rest += f.h;
        // it runs in along the crane's arm, comes down on the hook, and gives a little as it lands
        if (f.held && f.x > 0) { f.x -= Math.max(9, f.x * 13) * dt; if (f.x < 0) f.x = 0; }
        if (f.held && f.x > 2.4) f.y = Math.max(f.y, to + REACH - 1.6 - f.h);
        else if (f.y > to || f.v) {
          f.v -= 110 * dt; f.y += f.v * dt;
          if (f.y <= to) { const hit = -f.v; f.y = to; f.v = 0; if (f.on < 0 || hit > 4) { for (let n = i; n >= 0; n--) floors[n].qv -= Math.min(7, hit * 0.42) * 0.72 ** (i - n); } if (f.on < 0) f.on = 0; f.held = 0; f.x = 0; }
        } else f.y = to;
      }
      f.qv += (-520 * f.q - 25 * f.qv) * dt; f.q += f.qv * dt;
      if (f.on >= 0) f.on += dt;
      for (let n = 0; n < f.many; n++) if (f.on > n * 0.034) f.lit[n] += ((f.want[n] ? 1 : 0) - f.lit[n]) * Math.min(1, dt * 16);
    }
    // the more floors there are the lower each one is, so the roof always stays in the picture
    const need = Math.min(1, MOST / Math.max(1, rest)); tall += (need - tall) * Math.min(1, dt * 9);
    let sink = 0;
    for (const f of floors) {
      const slide = f.out ? smooth(f.out) * 22 : 0, give = clamp(f.q, -0.12, 0.08), h = f.h * tall * (1 + give), w = f.w * (1 - give * 0.4);
      const x = f.o - w / 2 + slide + f.x, y = f.y * tall + sink; sink += f.h * tall * give;
      c.globalAlpha = 1 - f.out;
      const wall = mix(f.wall[0], f.wall[1], t), tone = { front: wall, side: mix(wall, p.side, 0.62), roof: mix(wall, p.roof, 0.5) };
      const at = box(c, x, y, 0, w, h, DEEP, tone, p.low, 0), fw = at.r - at.l, fh = at.b - at.t;
      c.fillStyle = css(mix(wall, [255, 255, 255], 0.16)); c.fillRect(at.l, at.t, fw, 0.8);
      c.fillStyle = css([0, 0, 0], 0.22); c.fillRect(at.l, at.b - 1, fw, 1);
      const pane = (u, v, a, b, on) => { c.fillStyle = css(mix(mix([13, 16, 24], wall, 0.3 * t), WARM, on)); c.fillRect(at.l + fw * u, at.t + fh * v, fw * a, fh * b); };
      if (f.shop) shop(c, f, at, fw, fh, pane, wall);
      else if (f.many === 1) { pane(0.06, 0.26, 0.88, 0.46, f.lit[0] * 0.92); c.fillStyle = css(wall); for (let n = 1; n < 12; n++) c.fillRect(at.l + fw * (0.06 + (0.88 * n) / 12), at.t + fh * 0.26, 0.9, fh * 0.46); }
      else { const cell = 0.88 / f.many; for (let n = 0; n < f.many; n++) pane(0.06 + n * cell + cell * 0.14, 0.24, cell * 0.72, 0.5, f.lit[n] * (n % 2 ? 0.95 : 0.8)); }
      c.globalAlpha = 1;
    }
    return { rest, roof: (floors.length ? Math.max(0, ...floors.map((f) => (f.out || f.on < 0 ? 0 : f.y + f.h))) : 0) * tall + sink };
  }
  // the floor of one thing that was asked for: its sign in the window, and a door
  function shop(c, f, at, fw, fh, pane) {
    pane(0.04, 0.14, 0.92, 0.72, Math.max(f.lit[0], f.lit[1]) * 0.94);
    const draw = shapes(f.shop, art[f.shop]), s = (fh * 0.52) / 36, on = Math.max(0.12, f.lit[0]);
    c.save(); c.translate(at.l + fw * 0.09, at.t + fh * 0.24); c.scale(s, s); c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = c.fillStyle = css([34, 26, 32], on); for (const d of draw) { if (d.solid) c.fill(d.p); else { if (d.faint) { c.globalAlpha *= 0.2; c.fill(d.p); c.globalAlpha /= 0.2; } c.stroke(d.p); } } c.restore();
    c.fillStyle = css([34, 26, 32], on * 0.78); for (const [u, v, a] of [[0.44, 0.3, 0.2], [0.44, 0.47, 0.13]]) c.fillRect(at.l + fw * u, at.t + fh * v, fw * a, Math.max(1, fh * 0.055));
    c.fillStyle = css([40, 32, 40], on * 0.9); c.fillRect(at.l + fw * 0.745, at.t + fh * 0.32, fw * 0.075, fh * 0.54); c.fillRect(at.l + fw * 0.835, at.t + fh * 0.32, fw * 0.075, fh * 0.54);
  }

  // the name on the roof, in lights, with the sign of the trade before it
  let typed = 0, name = null, stands = 0;
  function sign(c, roof, dt) {
    // it makes room for a floor that is on its way, and comes down standing on it
    const next = floors.find((f) => f.held && !f.out && f.x < 7), to = next ? (next.y + next.h) * tall : roof;
    stands = to > stands ? stands + (to - stands) * Math.min(1, dt * 17) : next ? to : Math.max(to, stands - dt * 60);
    const y = stands;
    const b = brief.all, text = b.business.trim() || b.name.trim(), show = text || 'Your name';
    if (name !== show) { name = show; typed = 1; }
    typed = Math.max(0, typed - dt * 3.2);
    const high = S * 2.05, s = Math.min(1, (S * 17) / measure(c, show, high)), size = high * s, icon = b.trade && trades[b.trade], pad = icon ? size * 1.5 : 0;
    const wide = c.measureText(show).width + pad, x = W / 2 - wide / 2, foot = py(Math.max(y, 0), 2), line = foot - S * (floors.length ? 0.7 : 1.5);
    c.strokeStyle = css(mix([120, 130, 170], [84, 62, 80], smooth(light)), 0.8); c.lineWidth = 1; c.beginPath();
    c.moveTo(x - 4, line); c.lineTo(x + wide + 4, line); for (const u of [0.1, 0.5, 0.9]) { c.moveTo(x + wide * u, line); c.lineTo(x + wide * u, foot + 1); } c.stroke();
    // by day the sign's own lights are out, and it stands dark against the sky
    const out = smooth(clamp((light - 0.5) / 0.18, 0, 1)), glow = text ? 1 : 0.34, col = mix(mix([255, 238, 220], [255, 255, 255], typed), [56, 30, 48], out);
    c.fillStyle = css(col, glow); c.fillText(show, x + pad, line - size * 0.14);
    if (icon) { c.save(); c.translate(x, line - size * 1.04); c.scale((size * 1.18) / 48, (size * 1.18) / 48); c.lineWidth = 3.4; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = css(col, glow); for (const d of shapes(`t-${b.trade}`, icon)) c.stroke(d.p); c.restore(); }
  }
  function measure(c, text, size) { c.font = `650 ${size}px "DL Wide", "Mona Sans", system-ui, sans-serif`; const w = c.measureText(text).width; if (w > S * 17) c.font = `650 ${(size * S * 17) / w}px "DL Wide", "Mona Sans", system-ui, sans-serif`; return w; }

  /* ---------- the crane ---------- */
  let arm1 = 0; // the arm rises after the roof, not with it
  const reach = (y) => arm1 || y + REACH;
  function lift(c, y, dt) {
    arm1 = arm1 ? arm1 + (y + REACH - arm1) * Math.min(1, dt * 6) : y + REACH;
    const up = smooth(crane); if (up <= 0.01) return;
    const col = mix([136, 146, 190], [92, 70, 90], smooth(light)), x = px(9.6, 5), foot = py(0, 5), head = foot + (py(reach(y), 5) - foot) * up, w = S * 0.52;
    c.strokeStyle = css(col, 0.85); c.lineWidth = 1; c.beginPath();
    c.moveTo(x - w, foot); c.lineTo(x - w, head); c.moveTo(x + w, foot); c.lineTo(x + w, head);
    for (let a = foot, n = 0; a > head + w * 2; a -= w * 2, n++) { c.moveTo(x + (n % 2 ? w : -w), a); c.lineTo(x + (n % 2 ? -w : w), a - w * 2); }
    const far = px(-3.4, 5), back = px(14.2, 5), arm = head + S * 0.5;
    c.moveTo(back, head); c.lineTo(far, head); c.moveTo(back, arm); c.lineTo(far + S * 0.7, arm); c.lineTo(far, head);
    for (let a = far + S * 0.7, n = 0; a < back; a += S * 0.8, n++) { c.moveTo(a, n % 2 ? head : arm); c.lineTo(Math.min(back, a + S * 0.8), n % 2 ? arm : head); }
    c.moveTo(x, head - S * 1.7); c.lineTo(far + S * 4, head); c.moveTo(x, head - S * 1.7); c.lineTo(back - S, head); c.moveTo(x, head - S * 1.7); c.lineTo(x, head);
    c.stroke();
    c.fillStyle = css(col, 0.95); c.fillRect(back - S * 1.8, arm, S * 1.5, S * 0.9);
    // the hook follows the floor it is letting down, then goes back up
    const held = floors.find((f) => f.held), to = held ? held.y * tall + held.h * tall : y + REACH - 1.3; hook += (to - hook) * Math.min(1, dt * (held ? 60 : 7));
    const hx = px(held ? held.x + held.o : 0, 5), hy = Math.max(arm + 2, py(hook, 5)); c.strokeStyle = css(col, 0.9); c.beginPath(); c.moveTo(hx, arm); c.lineTo(hx, hy); if (held) { const e = S * 3.4; c.moveTo(hx, hy - S * 1.1); c.lineTo(hx - e, hy); c.moveTo(hx, hy - S * 1.1); c.lineTo(hx + e, hy); } c.stroke();
    c.fillStyle = css(TAIL, 0.35 + 0.65 * (Math.sin(time * 3.4) > 0 ? 1 : 0)); c.fillRect(x - 1.2, head - S * 1.7 - 2.4, 2.4, 2.4);
  }
  // the plot while nothing stands on it: a dotted line round it and four posts
  function empty(c) {
    const a = 1 - Math.min(1, floors.length); if (!a) return;
    c.strokeStyle = css([154, 163, 191], 0.7); c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath();
    c.moveTo(px(-6.6, 0), py(0, 0)); c.lineTo(px(6.6, 0), py(0, 0)); c.lineTo(px(6.6, DEEP), py(0, DEEP)); c.lineTo(px(-6.6, DEEP), py(0, DEEP)); c.closePath(); c.stroke(); c.setLineDash([]);
    c.fillStyle = css(WARM); for (const [x, z] of [[-6.6, 0], [6.6, 0], [6.6, DEEP], [-6.6, DEEP]]) c.fillRect(px(x, z) - 1, py(0.9, z), 2, py(0, z) - py(0.9, z));
  }

  function frame(dt) {
    time += dt;
    const steps = Math.min(0.4, floors.length * 0.034), to = sent ? 1 : steps;
    light += (to - light) * Math.min(1, dt * (sent ? 1.5 : 2.6)); if (Math.abs(to - light) < 0.0015) light = to;
    const s = sent && light > 0.42 ? 1 : 0; sun += (s - sun) * Math.min(1, dt * 1.5); if (Math.abs(s - sun) < 0.002) sun = s;
    crane += ((sent ? 0 : 1) - crane) * Math.min(1, dt * 3.2);
    // the camera stands back as the building grows
    const far = 1.34 - 0.34 * smooth(top() / (MOST * 0.86)); zoom += (far - zoom) * Math.min(1, dt * 2.2); if (Math.abs(far - zoom) < 0.0008) zoom = far;
    lens();
    backdrop();
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(still, 0, 0); g.setTransform(k, 0, 0, k, 0, 0);
    traffic(g, dt, false);
    empty(g);
    // two short steps rather than one long one, so a landing is the same on a slow phone
    const roof = build(g, dt).roof;
    lift(g, roof, dt); sign(g, roof, dt);
    traffic(g, dt, true);
    return true;
  }

  check(true); stands = top() * Math.min(1, MOST / Math.max(1, top())); light = Math.min(0.4, floors.length * 0.034); zoom = 1.34 - 0.34 * smooth(top() / (MOST * 0.86)); lens();
  const off = brief.on(() => { sent = false; check(false); });
  return { sent() { sent = true; st.wake(); }, gone() { off(); st.gone(); root.classList.remove('tk-plot'); } };
}
