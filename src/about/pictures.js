// What the wall shows. Every kind of work has a front, which a customer sees, and a back, which
// is what makes it work. A picture gets the pen and the seconds since it was turned up, and says
// whether it is still moving. The lime disc is the same customer all the way down the page.
import { dawn, ease, photos, PHOTOS, COAL, DIM, INK, LIME, PAPER, ROSE, SAND, SOFT } from './pen.js';

const VIOLET = '#927cff', PEACH = '#ffc68c', BLUE = '#6282ff';
const lit = (n) => (i) => dawn((i + 0.5) / n);
const drop = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x < 0.62 ? (x / 0.62) ** 2 : 1 - 0.22 * (1 - ((x - 0.81) / 0.19) ** 2); };
const go = (t, stops) => { // follow a path: [seconds, x, y]
  let a = stops[0];
  for (const b of stops) { if (t < b[0]) { const x = ease(t, a[0], b[0]); return [a[1] + (b[1] - a[1]) * x, a[2] + (b[2] - a[2]) * x]; } a = b; }
  return [a[1], a[2]];
};

// ---------------------------------------------------------------- who: the portrait, and everything behind it
export const me = {
  front(p) {
    const { cols, rows, side, free } = p, s = side ? Math.max(Math.min((cols - 22) / 122, rows / 146) * 152, rows * 0.98) : Math.min(Math.max(cols * 1.218, rows * 1.284), rows * 1.36); // down to the chin at least
    const x = free - 0.484 * s, y = side ? rows - s * 0.985 : 0;
    p.c.drawImage(photos, ...PHOTOS.me, Math.round(x), Math.round(y), Math.round(s), Math.round(s));
  },
  back(p) {
    const list = p.big ? ['SHOPIFY STORES', 'LANDING PAGES', 'COMPANY WEBSITES', 'CART + CHECKOUT', 'SEARCH + FILTERS', 'SPEED', 'SEO', 'TRACKING', 'DASHBOARDS', 'TASK TRACKERS', 'CRM ERP HRMS', 'AUTOMATION + AI'] : ['STORES', 'WEBSITES', 'CHECKOUT', 'SPEED + SEO', 'TRACKING', 'DASHBOARDS', 'CRM ERP HRMS', 'AUTOMATION'];
    p.list(list, p.big ? 6.4 : 8, (line, y, h, i) => p.say(line, 0, y, 73, h, dawn(1 - i / (list.length - 1)), { k: 1 }));
  },
};

// ---------------------------------------------------------------- five rival stores, and what they all leave out
const WALLS = ['#5c5678', '#46627a', '#745462', '#4f6d60', '#70644f'];
const note = (p, x, y, up) => { if (up < 0.02) return; p.box(x, y + 10 * (1 - up), 9, 10 * up, INK); for (let i = 0; i < 3; i++) if (up > 0.5 + i * 0.16) p.box(x + 1.5, y + 2 + i * 2.6, i === 2 ? 4 : 6, 1, '#7d849b'); };
export const gap = {
  front(p, t) {
    p.box(-20, 57, 120, 1, DIM);
    for (let i = 0; i < 5; i++) {
      const x = 0.5 + i * 14.6, at = 1.1 + (4 - i) * 0.72;
      p.box(x, 24, 12.6, 33, WALLS[i]);
      for (let s = 0; s < 6; s++) p.box(x - 0.6 + s * 2.3, 21, 2.3, 6, s % 2 ? ROSE : INK);
      p.box(x + 1.3, 30, 10, 13, PAPER); p.say('%', x + 1.3, 30, 10, 13, '#e2433f');
      p.box(x + 4, 46.5, 4.6, 10.5, COAL);
      note(p, x + 1.8, 6, ease(t, at + 0.34, at + 0.6));
    }
    const path = [[0.9, 80, 54.2]]; for (let i = 4; i >= 0; i--) { const at = 1.1 + (4 - i) * 0.72, x = 6.8 + i * 14.6; path.push([at + 0.2, x, 54.2], [at + 0.46, x, 54.2]); }
    p.me(...go(t, path));
    return t < 5;
  },
  back(p, t) {
    [['DISCOUNTS', ROSE], ['CLAIMS', PEACH], [p.big ? "THE MAKER'S STORY" : 'THE STORY', SOFT]].forEach(([name, color], r) => {
      const y = 0.5 + r * 22; p.say(name, 0, y, 73, 9, r === 2 ? INK : color, { k: 1 });
      for (let i = 0; i < 5; i++) { if (t < 0.7 + r * 0.35 + i * 0.07) continue; p.dot(4 + i * 14, y + 14.4, 3.7, r === 2 ? DIM : color, r === 2 ? 2.6 : 0); }
    });
    if (t > 1.9) p.me(4, 58.9 - 62 * (1 - drop(t, 1.9, 2.8)));
    return t < 2.9;
  },
};

// ---------------------------------------------------------------- the look: the product, and the kit made from it
export const LOOKS = { shampoo: '#f7eedd', frame: '#e6ebf4', dosa: null, tool: null, coasters: null };
let look = 'shampoo';
export const setLook = (name) => { look = name; };
const kits = {};
function coloursOf(name) { // the five colours that are really in the photo
  if (kits[name]) return kits[name];
  if (!photos.naturalWidth) return ['#888', '#777', '#666', '#555', '#444'];
  const [x, y, w, h] = PHOTOS[name], c = Object.assign(document.createElement('canvas'), { width: 24, height: 24 }).getContext('2d');
  c.drawImage(photos, x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8, 0, 0, 24, 24);
  const d = c.getImageData(0, 0, 24, 24).data, all = [];
  for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 700) all.push([d[i], d[i + 1], d[i + 2]]);
  all.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
  let mid = [0.05, 0.28, 0.5, 0.72, 0.95].map((f) => all[Math.floor(f * (all.length - 1))]);
  for (let n = 0; n < 8; n++) {
    const sum = mid.map(() => [0, 0, 0, 0]);
    for (const q of all) { let best = 0, far = 1e9; mid.forEach((m, i) => { const e = (m[0] - q[0]) ** 2 + (m[1] - q[1]) ** 2 + (m[2] - q[2]) ** 2; if (e < far) { far = e; best = i; } }); q.forEach((v, i) => { sum[best][i] += v; }); sum[best][3]++; }
    mid = mid.map((m, i) => (sum[i][3] ? sum[i].slice(0, 3).map((v) => v / sum[i][3]) : m));
  }
  const vivid = (m) => Math.max(...m) - Math.min(...m);
  const css = (m) => `rgb(${m.map(Math.round).join()})`;
  const main = [...mid].sort((a, b) => vivid(b) - vivid(a))[0];
  return (kits[name] = Object.assign(mid.map(css), { main: css(main), on: main[0] * 0.3 + main[1] * 0.6 + main[2] * 0.1 > 130 ? COAL : INK }));
}
export const feel = {
  front(p) {
    const ground = LOOKS[look], { c } = p;
    if (ground) {
      p.fill(ground); c.globalCompositeOperation = 'multiply';
      if (look === 'shampoo') p.photo(look, 4, -4, 64, 72); else p.photo(look, -3, 2, 78, 60);
      c.globalCompositeOperation = 'source-over';
    } else { const [sx, sy, sw, sh] = PHOTOS[look], s = Math.max(p.cols / sw, p.rows / sh), w = p.cols / s, h = p.rows / s; if (photos.naturalWidth) c.drawImage(photos, sx + (sw - w) / 2, sy + (sh - h) / 2, w, h, 0, 0, p.cols, p.rows); }
  },
  back(p, t) {
    const k = coloursOf(look);
    k.forEach((color, i) => { const up = ease(t, 0.7 + i * 0.1, 1.1 + i * 0.1); p.box(i * 14.7, 2 + 26 * (1 - up), 13, 26 * up, color, 3); });
    if (t > 1.2) p.say('Aa', 0, 35, 25, 18, INK, { max: 3 });
    if (t > 1.35) { p.box(31, 36, 41, 15, k.main, 7.5); p.say('BUY', 36, 38.5, 31, 10, k.on, { align: 'center', max: 2 }); }
    // how it moves: up quickly, a little too far, and back
    let was; for (let i = 0; i <= 30; i++) { const x = i / 30, y = 1 - Math.exp(-5 * x) * Math.cos(9 * x); if (t < 1.5 + x * 0.6) break; const at = [x * 72, 63 - y * 6]; if (was) p.line(...was, ...at, PEACH); was = at; }
    return t < 2.2;
  },
};

// ---------------------------------------------------------------- the cart: the drawer, and the code behind it
export const code = {
  front(p, t) {
    const { c } = p, open = ease(t, 0.95, 1.5), L = 80 - open * 56;
    p.fill(open > 0.5 ? '#8d8779' : PAPER);
    for (const [n, x, y] of [['frame3', -4, 2], ['tool', -4, 34], ['frame', 24, 2], ['dosa', 24, 34]]) p.photo(n, x, y, 24, 26, true);
    c.fillStyle = PAPER; c.fillRect(p.X(L), 0, p.cols, p.rows);
    ['shampoo', 'frame2', 'coasters'].forEach((n, i) => {
      const y = 1 + i * 14.4; if (t < 1.35 + i * 0.16) return;
      p.photo(n, L + 3, y, 12, 12, n === 'coasters'); p.box(L + 18, y + 2, 20 - i * 3, 2.4, COAL); p.box(L + 18, y + 6.6, 12, 2, '#aaa292');
      p.say(i === 1 && t > 2.4 ? '2' : '1', L + 40, y + 1, 7, 9, COAL, { k: 1 });
    });
    const on = t > 3; p.box(L + 3, 44.6, 30, 8, on ? VIOLET : SAND, 4); if (on) p.tick(L + 14, 46.2, 5, INK); else p.box(L + 8, 48, 16, 1.6, '#a39b8b');
    p.box(L + 3, 55, 43, 10, COAL, 5); p.say('PAY', L + 3, 55, 43, 10, INK, { align: 'center', k: 1 });
    p.me(...go(t, [[0.5, 84, 30], [1.6, 84, 30], [2.2, 70, 20], [2.5, 70, 20], [2.9, 60, 48], [3.3, 60, 48], [3.8, 60, 60]]));
    return t < 3.9;
  },
  back(p, t) {
    const list = p.big ? ['cart.add(item)', 'cart.stick(bar)', 'menu.open("hair")', 'search("oak desk")', 'filter(size, price)', 'compare(a, b, c)', 'coupon.apply(code)', 'wishlist.save(item)', 'kit.add(gift_box)', 'enquiry.send(form)', 'chat.answer(faq)'] : ['cart.add()', 'menu.open()', 'search()', 'compare()', 'coupon()', 'wishlist()', 'kits()'];
    let left = Math.floor((t - 0.75) * (p.big ? 95 : 42));
    p.list(list, p.big ? 7 : 9.2, (line, y, h, i) => {
      if (left <= 0) return;
      const open = line.indexOf('(');
      p.say(line, 0, y, 73, h, (n) => (n === open || n === line.length - 1 || line[n] === '.' ? VIOLET : n > open ? PEACH : INK), { k: 1, shown: left });
      left -= line.length;
      if (left > 0 && i === list.length - 1) p.box(p.end + 0.6, y + h / 2 - 4.5 / p.u, 3, 9 / p.u, LIME);
    });
    return left <= 0;
  },
};

// ---------------------------------------------------------------- the products: the full shelf, and the list behind it
export const fill = {
  front(p, t) {
    ['shampoo', 'frame', 'dosa', 'coasters', 'tool', 'frame3'].forEach((n, i) => {
      const x = (i % 3) * 24.6, y = 0.5 + Math.floor(i / 3) * 33, at = 1 + i * 0.24;
      if (t < at) { p.frame(x, y, 22.6, 30, DIM, 2); return; }
      p.box(x, y, 22.6, 30, PAPER, 2); p.photo(n, x + 1.5, y + 1.5, 19.6, 19.5, !/shampoo|frame/.test(n));
      if (t > at + 0.18) p.box(x + 2.5, y + 23, 14, 1.8, COAL);
      if (t > at + 0.3) p.box(x + 2.5, y + 26.2, 8, 1.6, '#aaa292');
    });
    if (t > 2.7) p.me(...go(t, [[2.7, 84, 50], [3.3, 42.5, 27]]));
    return t < 3.5;
  },
  back(p, t) {
    const list = ['IDLI', 'PONGAL', 'VADA', 'PLAIN DOSA', 'MASALA DOSA', 'GHEE ROAST', 'THALI'], h = 64 / list.length;
    list.forEach((line, i) => { const on = t > 1 + i * 0.2; p.say(line, 0, i * h, 66, h, on ? INK : DIM, { k: 1 }); if (on) p.tick(66.5, (i + 0.5) * h - 2.6, 5, PEACH); });
    return t < 2.4;
  },
};

// ---------------------------------------------------------------- speed: the page that keeps you waiting, and why this one doesn't
export const speed = {
  front(p, t) {
    const { c } = p;
    // the slow one: a header, a strip of the photo, and a ring that goes round
    p.fill('#d6d1c6'); p.box(0, 1, 20, 3, '#8c8677');
    const seen = Math.min(0.3, ease(t, 0.9, 1.1) * 0.1 + ease(t, 1.5, 1.7) * 0.1 + ease(t, 2.1, 2.3) * 0.1), a = p.Y(7);
    c.save(); c.beginPath(); c.rect(0, a, p.cols, Math.round((p.rows - a) * seen)); c.clip(); p.photo('drill', -10, 7, 92, 34, true); c.restore();
    if (t < 3.2) for (let i = 0; i < 8; i++) { const w = (i / 8) * 2 * Math.PI; p.dot(36 + Math.sin(w) * 8, 46 - Math.cos(w) * 8, 2, (Math.floor(t * 3.4) + 8 - i) % 8 < 2 ? '#4a463d' : '#bdb6a7'); }
    const R = Math.max(0, t - 3.2) * 260;
    if (R) {
      c.save(); c.beginPath(); c.arc(p.X(36), p.Y(70), R * p.u, 0, 7); c.clip();
      p.fill(PAPER); p.box(0, 1, 20, 3, COAL); p.box(56, 1, 16, 3, '#aaa292'); c.fillStyle = PAPER;
      p.photo('drill', -10, 7, 92, 34, true); p.box(0, 45, 44, 4, COAL); p.box(0, 51.5, 30, 2.4, '#aaa292'); p.box(0, 57, 34, 9, COAL, 4.5); p.say('BUY', 0, 57, 34, 9, INK, { align: 'center', k: 1 });
      c.restore();
    }
    // the customer waits, fidgets, leaves; then stays
    p.me(...go(t, [[0.9, 60, 58], [1.5, 60, 58], [1.65, 63, 58], [1.8, 60, 58], [2.3, 60, 58], [2.9, 90, 58], [3.5, 90, 61], [4.1, 27, 61.5]]));
    return t < 4.3;
  },
  back(p, t) {
    //          before          after            what
    const list = [[0, 9, 0, 7, INK], [6, 30, 5, 12, PEACH], [10, 44, 6, 12, PEACH], [16, 40, 7, 11, PEACH], [22, 30, 8, 9, VIOLET], [28, 34, 9, 8, VIOLET], [30, 40, 26, 26, BLUE], [34, 38, 30, 34, BLUE]];
    const f = ease(t, 2, 2.9), open = 71 - f * 49;
    list.forEach(([a, b, A, B, color], i) => { const show = ease(t, 0.7 + i * 0.07, 1.2 + i * 0.07), g = ease(t, 1.9 + i * 0.06, 2.6 + i * 0.06); p.box(a + (A - a) * g, 6 + i * 6, (b + (B - b) * g) * show, 4, color); });
    for (let y = 4; y < 54; y += 3) p.box(open, y, 0.9, 1.4, INK);
    p.me(open + 0.4, 2.6, 2.4);
    p.say('OPEN', Math.min(open - 1, 48), 55, 26, 9, INK, { k: 1 });
    return t < 3.2;
  },
};

// ---------------------------------------------------------------- the buy bar, and the carts people leave
const cart = (p, x, y, color) => { p.box(x, y, 2.6, 1.3, color); p.box(x + 1.4, y, 1.3, 7.5, color); p.box(x + 1.4, y + 2, 10, 5.5, color); p.dot(x + 3.8, y + 10, 1.35, color); p.dot(x + 9.6, y + 10, 1.35, color); };
export const buy = {
  front(p, t) {
    const X = 9, W = 40, s = 20 * ease(t, 1.1, 1.35) + 20 * ease(t, 1.75, 2) + 20 * ease(t, 2.4, 2.65), up = 1 - (1 - ease(t, 2.05, 2.4)) ** 2;
    p.box(X - 2, -30, W + 4, 96, '#3a4056', 5); p.box(X, -30, W, 93, PAPER, 3.5);
    const { c } = p; c.save(); c.beginPath(); c.rect(p.X(X), 0, p.X(X + W) - p.X(X), p.Y(63)); c.clip();
    p.photo('shampoo', X + 4, 2 - s, W - 8, 30); p.box(X + 4, 35 - s, 24, 2.6, COAL); p.box(X + 4, 40 - s, 15, 2, '#aaa292');
    p.box(X + 4, 46 - s, W - 8, 9, COAL, 4.5); p.say('BUY', X + 4, 46 - s, W - 8, 9, INK, { align: 'center', k: 1 });
    for (let i = 0; i < 9; i++) p.box(X + 4, 61 + i * 5 - s, i % 3 === 2 ? 18 : W - 8, 2, SAND);
    if (up > 0) { const y = 63 - 14 * up; p.box(X, y, W, 16, '#fff'); p.box(X, y, W, 0.7, SAND); p.photo('shampoo', X + 2, y + 2, 9, 10); p.box(X + 13, y + 2.5, 24, 9, COAL, 4.5); p.say('BUY', X + 13, y + 2.5, 24, 9, INK, { align: 'center', k: 1 }); }
    c.restore();
    // one tap away: search, coupons, WhatsApp
    [[2.7, 'q'], [2.85, '%'], [3, 'w']].forEach(([at, what], i) => {
      if (t < at) return; const y = 11 + i * 20, x = 62.5; p.dot(x, y, 8, what === 'w' ? '#2fbf5b' : '#2b3044');
      if (what === 'q') { p.dot(x - 0.8, y - 0.8, 3.4, INK, 2.2); p.line(x + 1.6, y + 1.6, x + 4, y + 4, INK, p.big ? 2 : 1); } else if (what === '%') p.say('%', x - 5, y - 5, 10, 10, INK, { align: 'center' }); else { p.dot(x, y - 0.3, 4.2, INK, 3); p.line(x - 3.6, y + 4, x - 2.4, y + 1.8, INK, p.big ? 2 : 1); }
    });
    p.me(...go(t, [[0.9, 29, 50.5], [1.1, 29, 50.5], [1.35, 29, 42], [1.75, 29, 50], [2, 29, 42], [2.4, 29, 50], [2.65, 29, 42], [3.2, 29, 42], [3.6, 43, 56]]));
    return t < 3.8;
  },
  back(p, t) {
    const left = [3, 8, 1, 6, 4, 0, 9]; let gone = 0;
    for (let i = 0; i < 10; i++) {
      const n = left.indexOf(i), f = n < 0 ? 0 : ease(t, 1.2 + n * 0.26, 1.42 + n * 0.26); if (f > 0.5) gone++;
      cart(p, 1 + (i % 5) * 14.6, 3 + Math.floor(i / 5) * 19 + f * 3, f > 0.5 ? DIM : INK);
    }
    p.say(`${gone} OF 10`, 0, 44, 73, 18, gone ? ROSE : INK, { max: 2 });
    p.me(...go(t, [[2.9, 36.4, -8], [3.3, 36.4, 1.4]]), 2.4);
    return t < 3.5;
  },
};

// ---------------------------------------------------------------- search: the question, and every page that can answer it
let shop = '';
export const setShop = (name) => { shop = name.toUpperCase(); };
export const found = {
  front(p, t) {
    const q = 'oak desk', typed = Math.max(0, Math.floor((t - 0.9) * 9));
    p.box(0, 1, 72, 15, INK, 7.5); p.dot(8, 8, 3.6, COAL, 2.3); p.line(10.4, 10.4, 13, 13, COAL, p.big ? 2 : 1);
    p.say(q, 17, 1, 52, 15, COAL, { k: 1, shown: typed });
    if (t < 2 && Math.floor(t * 4) % 2) p.box(typed ? p.end : 17, 4.5, 1, 8, COAL);
    const room = p.big ? 17 : 10, name = shop && shop.length <= room ? shop : 'YOUR STORE';
    [0, 1, 2].forEach((i) => {
      const y = 22 + i * 15; if (t < 2.1 + i * 0.14) return;
      if (i === 1) { if (t > 3.3) p.box(-2, y - 1.5, 76, 14.5, '#3a3560', 3); p.say(name, 0, y - 1, 73, 8, t > 3.3 ? INK : VIOLET, { k: 1 }); p.box(0, y + 9, 52, 2, SOFT); } else { p.box(0, y + 1, 30 + i * 5, 3, '#5b5f8a'); p.box(0, y + 6, 58, 2, DIM); p.box(0, y + 9.4, 44, 2, DIM); }
    });
    p.me(...go(t, [[2.6, 84, 60], [3.2, 64, 44]]));
    return t < 3.5;
  },
  back(p, t) {
    const page = (x, y, on) => { p.box(x - 3, y, 6, 9, on ? INK : DIM); if (on) { p.box(x - 1.8, y + 2, 3.6, 1, '#6d7590'); p.box(x - 1.8, y + 4.4, 3.6, 1, '#6d7590'); } };
    const first = 0.9, each = 0.21, n = (t - first) / each;
    for (let i = 0; i < 3; i++) { const x = 11 + i * 25, on = n > i * 3; p.line(36, 11, x, 20, on ? VIOLET : DIM); for (let j = 0; j < 3; j++) p.line(x, 33, x - 8 + j * 8, 45, n > i * 3 + j ? PEACH : DIM); }
    p.box(29, 0, 14, 12, INK, 2); p.box(32, 3, 8, 1.6, '#6d7590'); p.box(32, 6.4, 5, 1.6, '#6d7590');
    for (let i = 0; i < 3; i++) { const x = 11 + i * 25, on = n > i * 3 + 0.2; p.box(x - 7, 20, 14, 12, on ? VIOLET : DIM, 2); for (let j = 0; j < 3; j++) page(x - 8 + j * 8, 46, n > i * 3 + j + 0.5); }
    p.box(0, 60, 72 * Math.min(1, Math.max(0, n / 9)), 2, PEACH);
    p.me(...go(t, [[2.9, 36, -8], [3.3, 36, 42]]), 2.2);
    return t < 3.5;
  },
};

// ---------------------------------------------------------------- tracking: people on their way to the till, and the count
export const watch = {
  front(p, t) {
    const FIX = 4.2, short = ease(t, FIX, FIX + 0.3), floor = 50, FORM = 45, PACE = 11;
    p.box(-20, floor, 120, 1.2, DIM);
    // shelf, cart, form, till
    for (let j = 0; j < 2; j++) { p.box(1, 24 + j * 9, 13, 1.4, SOFT); for (let i = 0; i < 3; i++) p.box(2 + i * 4.2, 19 + j * 9, 2.8, 5, dawn((i + j * 1.4) / 4)); }
    cart(p, 20, 30, SOFT);
    const lines = Math.round(8 - short * 6), h = lines * 4 + 3, y = floor - 8.5 - h; p.box(38, y, 15, h, INK, 1.5); for (let i = 0; i < lines; i++) p.box(40, y + 2 + i * 4, 11, 2, short > 0.5 ? '#8fb8a0' : ROSE);
    p.box(60, 26, 12, 15.5, SOFT, 1.5); p.box(62, 28, 8, 4, COAL);
    // Everybody walks to the till. Those who meet the long form give up, until it is short.
    let paid = 0, last = 0;
    for (let i = 0; i < 6; i++) {
      const start = 36 - i * 12.5, me = i === 2, meets = 0.9 + (FORM - start) / PACE, walked = start + Math.max(0, t - 0.9) * PACE;
      let x = walked;
      if (meets < FIX) {
        if (me) x = t < meets ? walked : t < FIX + 0.4 ? FORM : FORM + (t - FIX - 0.4) * PACE;
        else if (t > meets + 0.35) { const d = t - meets - 0.35; if (d < 0.6) p.dot(FORM + d * 7, floor - 2.8 + 70 * d * d, 2.4, ROSE); continue; } else x = Math.min(walked, FORM);
      }
      if (x > 67) { paid++; continue; }
      last = 1; if (x > -4) p.dot(x, floor - 2.8, me ? 3 : 2.5, me ? LIME : INK);
    }
    for (let i = 0; i < paid; i++) p.box(60.5 + (i % 4) * 3, 22.4, 2, 2.4, PEACH);
    return !!last;
  },
  back(p, t) {
    const fix = ease(t, 2.5, 3.2);
    [['SEE', 43], ['ADD', 37], ['FORM', 31], ['PAID', 9 + fix * 17]].forEach(([name, n], i) => {
      const y = 1 + i * 16.4, w = n * ease(t, 0.8 + i * 0.13, 1.3 + i * 0.13), lost = i === 3 && t > 1.7;
      p.say(name, 0, y, 25, 12, INK, { k: 1 }); if (lost && fix < 1) p.frame(26 + w, y, 31 - n, 12, ROSE); p.box(26, y, w, 12, dawn(1 - i / 3.4));
      if (i === 3 && t > 1.3) p.me(26 + w - 2, y + 6);
    });
    return t < 3.4;
  },
};

// ---------------------------------------------------------------- opening day: the discs stand on edge and let the morning in
// In this picture a half see-through pixel is a disc that stands on edge.
export const open = {
  sky: true,
  front(p, t) {
    const { c, cols, rows } = p, big = p.big;
    c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(0, 0, cols, rows);
    const ground = p.Y(52); c.clearRect(0, ground, cols, rows);
    // the store, shut against the light
    const x = p.X(47), y = p.Y(36), w = p.X(68) - x; c.clearRect(x, y, w, ground - y); c.clearRect(x - 1, y, w + 2, p.n?.(3) || Math.round(3 * p.u));
    c.fillStyle = PEACH; for (let i = 0; i < 4; i++) c.fillRect(x + Math.round((i + 0.12) * (w / 4)), y, Math.round(w / 8), Math.round(4.6 * p.u));
    c.fillRect(p.X(49), p.Y(43), p.X(56) - p.X(49), p.Y(49) - p.Y(43)); c.fillRect(p.X(59.5), p.Y(43), p.X(64.5) - p.X(59.5), ground - p.Y(43));
    // the word stays flat, so the light goes round it
    const cut = c.fillStyle; c.save(); c.globalCompositeOperation = 'destination-out';
    p.say('OPEN', 0, big ? 6 : 7, 73, 22, '#000', { align: 'left', max: 6 });
    c.restore(); c.fillStyle = cut;
    if (t > 1.6) p.me(...go(t, [[1.6, -8, 49.4], [2.9, 62, 49.4]]));
    return t < 3.1;
  },
  back(p, t) {
    ['DOMAIN', 'HOSTING', 'CODE', 'WORDS', 'PHOTOS', 'PRICES'].forEach((line, i) => {
      const h = 64 / 6, on = t > 0.9 + i * 0.17; p.say(line, 0, i * h, 43, h, INK, { k: 1 }); if (on) p.say('YOURS', 43, i * h, 29.4, h, dawn(1 - i / 5), { k: 1, align: 'right' });
    });
    return t < 2.1;
  },
};

// ---------------------------------------------------------------- business software: the spreadsheet, and what replaces it
export const tools = {
  front(p, t) {
    if (t < 2.1) {
      p.fill('#eef1ee'); const { c } = p; c.fillStyle = '#2f7d57'; c.fillRect(0, 0, p.cols, p.Y(7));
      p.line(65, 1.4, 69, 5.4, INK); p.line(69, 1.4, 65, 5.4, INK);
      c.fillStyle = '#b9c2bd'; for (let x = 0; x <= 78; x += 13) c.fillRect(p.X(x - 3), p.Y(7), 1, p.rows); for (let y = 7; y < 78; y += 6) c.fillRect(0, p.Y(y), p.cols, 1);
      for (let r = 0; r < 11; r++) for (let k = 0; k < 6; k++) { const n = (r * 7 + k * 13 + r * k) % 11; if (n < 8) p.box(-1 + k * 13, 9 + r * 6, 4 + (n % 5) * 1.4, 2, n === 3 ? '#d5483f' : '#5d6761'); }
      p.me(...go(t, [[0.8, 30, 50], [1.4, 67, 3.6]]));
      return true;
    }
    const f = t - 2.1, up = (a) => ease(f, a, a + 0.45);
    // orders, stock, tasks, follow-ups
    for (let i = 0; i < 4; i++) { const x = i * 18.3, on = up(0.05 + i * 0.08); p.box(x, 0, 17, 15, '#2a3046', 2.5); p.box(x + 2.5, 3, 5, 5, dawn(i / 3.2), 1.5); p.box(x + 2.5, 11, 12 * on * [0.9, 0.6, 0.75, 0.5][i], 1.6, INK); }
    p.box(0, 18, 44, 46, '#232838', 2.5); [14, 20, 17, 25, 22, 31, 36].forEach((h, i) => { const g = h * up(0.3 + i * 0.07); p.box(3.4 + i * 5.6, 61 - g, 4, g, dawn(i / 6.5), 1); });
    p.box(47, 18, 25, 46, '#232838', 2.5); for (let i = 0; i < 5; i++) { const y = 22 + i * 8.4, on = f > 0.9 + i * 0.22; p.frame(50, y, 4.6, 4.6, on ? PEACH : SOFT, 0, on ? PEACH : '#232838'); p.box(57, y + 1.4, [12, 9, 11, 8, 10][i], 2, on ? '#565d78' : INK); }
    p.me(...go(t, [[2.1, 67, 3.6], [2.9, 67, 3.6], [3.3, 52.3, 24.3], [4.2, 52.3, 58]]), 2.2);
    return t < 4.3;
  },
  back(p, t) {
    ['ORDER', 'STOCK', 'BILL', 'REPLY'].forEach((name, i) => {
      const y = i * 17.2, on = t > 0.95 + i * 0.5, color = dawn(i / 3.2);
      if (i) p.box(23, y - 5, 1.4, 5, on ? color : DIM);
      if (on) p.box(0, y, 48, 12, color, 3); else p.frame(0, y, 48, 12, DIM, 3);
      p.say(name, 0, y, 48, 12, on ? COAL : SOFT, { align: 'center', k: 1 });
      if (t > 1.15 + i * 0.5) p.tick(58, y + 2, 8, INK);
    });
    const [x, y] = go(t, [[0.8, 23.7, -8], [0.95, 23.7, 0], [1.3, 23.7, 12], [1.45, 23.7, 17], [1.8, 23.7, 29], [1.95, 23.7, 34], [2.3, 23.7, 46], [2.45, 23.7, 51], [3, 53, 57.6]]); p.me(x, y, 2.2);
    return t < 3.1;
  },
};

// ---------------------------------------------------------------- the tools, row by row
const KIT = {
  all: ['REACT', 'PYTHON', 'LIQUID', 'SQL', 'THREE.JS', 'PLAYWRIGHT', 'DOCKER'],
  shopify: ['LIQUID', 'THEMES', 'SWATCHES', 'COMPARE', 'CART API', 'THEME CHECK'],
  wordpress: ['BLOCKS', 'MENUS', 'CATALOGUES', 'ENQUIRIES', 'WOOCOMMERCE'],
  front: ['JAVASCRIPT', 'TYPESCRIPT', 'REACT', 'VITE', 'GSAP', 'THREE.JS', 'CSS'],
  data: ['PYTHON', 'FASTAPI', 'REST', 'SQL', 'POSTGRESQL', 'SUPABASE', 'TANSTACK'],
  test: ['GIT', 'PLAYWRIGHT', 'PYTEST', 'AXE-CORE', 'ESLINT', 'DOCKER', 'CLOUD RUN'],
  market: ['COMPETITORS', 'TITLES', 'SITEMAPS', 'PREVIEWS', 'SPEED', 'EVENTS'],
};
let row = 'all';
export const setRow = (name) => { row = name || 'all'; };
export const kit = {
  front(p) { const list = KIT[row]; p.list(list, 9.2, (line, y, h, i) => p.say(line, 0, y, 73, h, dawn(1 - i / (list.length - 1)), { k: p.big ? 0 : 1, max: 2 })); },
};
kit.back = kit.front;

// ---------------------------------------------------------------- the visitor's own name
export const name = {
  front(p, t) {
    const all = shop || 'YOUR NAME HERE', words = all.split(' '), fits = p.big ? 15 : 12, wide = Math.max(6, Math.min(fits, Math.ceil(Math.sqrt(all.length * 2.4)))), lines = [];
    for (const w of words) for (let s = w; s; s = s.slice(fits)) { const part = s.slice(0, fits), last = lines[lines.length - 1]; if (last && last.length + 1 + part.length <= wide) lines[lines.length - 1] = `${last} ${part}`; else lines.push(part); }
    const n = Math.min(lines.length, 6), h = Math.min(20, 60 / n), longest = Math.max(...lines.map((l) => l.length)), y = 32 - (n * h) / 2;
    const k = Math.max(1, Math.min(4, Math.floor((71 * p.u + 1) / (longest * 6)), Math.floor((h * p.u) / 8.5)));
    lines.slice(0, n).forEach((line, i) => p.say(line, 0, y + i * h, 73, h, shop ? lit(line.length) : '#5a6180', { k }));
    // a place to type, and the customer on the way to the button
    if (Math.floor(t * 1.8) % 2 === 0) p.box(p.end, y + (n - 0.5) * h - (3.5 * k) / p.u, (k * 1.6) / p.u, (7 * k) / p.u, INK);
    const low = y + n * h + 2.5;
    if (t < 2.4) p.me(...go(t, p.big ? [[0.5, 64, -12], [1.2, 64, low], [2.2, -20, low]] : [[0.5, 64, -10], [1.2, 64, low], [1.8, 18, low], [2.3, 18, 92]]), 3); // round the words, and off towards it
    return true;
  },
};
name.back = name.front;
