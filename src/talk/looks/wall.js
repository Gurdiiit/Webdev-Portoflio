// The scene for "Both sides": a wall of small metal discs, each dark on one side and light
// on the other, with the first light of the day behind it. The discs turn over to draw what
// is being asked for, and spell the visitor's business name while they type it. Touching the
// wall turns the discs under the finger.
import { when } from '../options.js';
import { months } from '../place.js';
import { dawn, discs } from './discs.js';
import { setName, word } from './letters.js';

const COLS = 72, ROWS = 44;

/* ---------- the pictures: painted dot by dot ---------- */
const dots = (put) => {
  const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
  const frame = (x, y, w, h, c) => { box(x + 1, y, w - 2, 1, c); box(x + 1, y + h - 1, w - 2, 1, c); box(x, y + 1, 1, h - 2, c); box(x + w - 1, y + 1, 1, h - 2, c); };
  const disc = (cx, cy, r, c) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) put(cx + i, cy + j, typeof c === 'function' ? c(i, j) : c); };
  const text = (t, x, y, c, size = 5, by = 1) => { const cols = word(t, size); cols?.forEach((bits, i) => { for (let j = 0; j < size; j++) if ((bits >> j) & 1) box(x + i * by, y + j * by, by, by, c); }); return (cols?.length || 0) * by; };
  return { box, frame, disc, text };
};
const mid = (t, size = 5) => Math.round((COLS - (word(t, size)?.length || 0)) / 2);
const called = (b) => b.business.trim() || b.name.trim(); // their business, or themselves until it has a name
// a thing that is sold, drawn for its trade
const things = {
  fashion: ['.##..##.', '########', '########', '.######.', '.######.', '.######.', '.######.', '.######.'],
  food: ['..####..', '.######.', '########', '........', '########', '........', '########', '.######.'],
  home: ['.#....#.', '.######.', '.######.', '.#....#.', '########', '########', '#......#', '#......#'],
  beauty: ['...##...', '..####..', '...##...', '.######.', '.######.', '.######.', '.######.', '.######.'],
  supply: ['.#.##.#.', '########', '.##..##.', '###..###', '###..###', '.##..##.', '########', '.#.##.#.'],
  services: ['..####..', '..#..#..', '########', '########', '###..###', '########', '########', '########'],
  property: ['...##...', '..####..', '.######.', '########', '.######.', '.##..##.', '.##..##.', '.##..##.'],
  teach: ['...##...', '.######.', '########', '.######.', '.#.##.##', '.######.', '..####..', '........'],
  another: ['...##...', '.######.', '########', '#.####.#', '#..##..#', '#..##..#', '.#.##.#.', '...##...'],
};
const thing = (p, b, x, y, c) => (things[b.trade] || things.another).forEach((row, j) => [...row].forEach((k, i) => { if (k === '#') p.box(x + i, y + j, 1, 1, typeof c === 'number' ? c : c[j]); }));
// what a customer of each trade would type into a search
const searches = { fashion: 'SILK SAREE', food: 'SWEET BOX', home: 'OAK TABLE', beauty: 'FACE SERUM', supply: 'BALL VALVE', services: 'AD AGENCY', property: '3 BHK FLAT', teach: 'MATHS CLASS', another: 'NEAR ME' };
const lists = (p, names) => names.forEach((n, i) => {
  const x = 3 + i * 23;
  p.text(n, x, 20, 2);
  [[1, 3, 0][i], [2, 1, 2][i], i === 1 ? 5 : 0].forEach((c, j) => { if (!c) return; const y = 27 + j * 6; p.box(x, y, 20, 5, c); p.disc(x + 3, y + 2, 1, 0); p.box(x + 7, y + 1, 10, 1, 0); p.box(x + 7, y + 3, 6, 1, 0); });
});

const pictures = {
  store(p, b) {
    p.box(3, 21, 18, 21, dawnBox(21, 21)); thing(p, b, 8, 27, 1);
    p.box(24, 22, 34, 1, 1); p.box(24, 25, 22, 1, 2);
    [1, 3, 4, 6].forEach((c, i) => p.disc(25 + i * 6, 30, 1, c));
    p.frame(24, 33, 45, 9, 2); p.text('ADD TO CART', 26, 35, 1);
  },
  landing(p, b) {
    // three ways in, one page, one button
    [['AD', 3], ['DM', 4], ['QR', 5]].forEach(([t, c], i) => { p.text(t, 3, 21 + i * 8, c); for (let x = 14; x < 25; x += 2) p.box(x, 23 + i * 8, 1, 1, c); });
    p.frame(26, 19, 43, 25, 2); p.box(29, 22, 30, 1, 1); p.box(29, 24, 19, 1, 2); p.box(29, 26, 37, 8, dawnBox(26, 8));
    p.text({ campaign: 'GET IT', launch: 'JOIN IN' }[b.kind.landing] || 'BUY NOW', 29, 36, 1); p.box(29, 42, 27, 1, 3);
  },
  website(p, b) {
    p.box(3, 20, 38, 12, dawnBox(20, 12)); p.box(6, 24, 18, 1, 1); p.box(6, 27, 12, 1, 1);
    if (b.kind.website === 'personal') { p.disc(33, 24, 2, 1); p.box(29, 28, 9, 4, 1); } else thing(p, b, 30, 22, 1);
    p.box(44, 21, 25, 1, 1); p.box(44, 24, 20, 1, 2); p.box(44, 28, 14, 4, 1); p.box(46, 29, 10, 1, 0);
    p.box(3, 35, 20, 7, 2); p.box(26, 35, 20, 7, 3); p.box(49, 35, 20, 7, 2);
  },
  dashboard(p, b) {
    if (b.kind.dashboard === 'tracker') return lists(p, ['TO DO', 'DOING', 'DONE']);
    const bars = [7, 10, 8, 12, 9, 14, 11, 16, 13, 20];
    bars.forEach((h, i) => { for (let j = 0; j < h; j++) p.box(3 + i * 4, 41 - j, 3, 1, i === 9 ? 1 : dawn[Math.min(7, Math.floor(((41 - j - 20) / 22) * 8))]); });
    [['ORDERS', 1], ['SALES', 3], ['STOCK', 6]].forEach(([t, c], i) => { p.text(t, 47, 20 + i * 8, 2); p.box(47, 26 + i * 8, 22, 1, 0); p.box(47, 26 + i * 8, [20, 13, 17][i], 1, c); });
  },
  systems(p, b) { lists(p, { crm: ['NEW', 'TALK', 'WON'], erp: ['ORDER', 'STOCK', 'PAID'], hrms: ['TEAM', 'LEAVE', 'PAY'] }[b.kind.systems] || ['NEW', 'TALK', 'WON']); },
  automation(p, b) {
    p.box(12, 30, 48, 1, 2);
    [[4, 'IN'], [27, b.kind.automation === 'ai' ? 'AI' : 'DO'], [50, 'OUT']].forEach(([x, t], i) => { p.box(x, 23, 18, 15, i === 1 ? dawnBox(23, 15) : 1); p.text(t, x + (i === 1 ? 6 : i ? 4 : 6), 28, i === 1 ? 1 : 0); });
    [[24, 3], [47, 4]].forEach(([x, c]) => p.disc(x, 30, 1, c));
  },
  // what people type, and the visitor's own name as the first answer
  seo(p, b) {
    const words = searches[b.trade] || searches.another, name = called(b) && word(called(b), 5) ? called(b) : 'YOUR NAME';
    p.frame(3, 20, 66, 9, 2); p.disc(8, 24, 2, 1); p.box(7, 23, 3, 3, 0); p.box(10, 26, 1, 1, 1); p.box(11, 27, 1, 1, 1);
    p.text(words, 15, 22, 1); p.box(17 + word(words, 5).length, 22, 1, 5, 3);
    let fit = name; while (word(fit, 5).length > 58) fit = fit.slice(0, -1).trim();
    p.box(3, 31, 4, 7, 3); p.text(fit, 10, 31, 1); p.box(10, 37, 46, 1, 3);
    p.box(3, 40, 4, 1, 2); p.box(10, 40, 40, 1, 2); p.box(3, 42, 4, 1, 2); p.box(10, 42, 28, 1, 2);
  },
  // the way from the first load to a paid order, with nothing in between that stops it
  speed(p) {
    for (let x = 6; x < 66; x++) p.box(x, 27, 1, 2, across(x));
    [6, 21, 36, 51].forEach((x) => { p.disc(x, 27, 3, 0); p.disc(x, 27, 2, across(x)); });
    p.disc(64, 27, 5, 1); [[61, 27], [62, 28], [63, 29], [64, 28], [65, 27], [66, 26], [67, 25]].forEach(([x, y]) => p.box(x, y, 1, 2, 0));
    p.text('FIRST LOAD', 3, 36, 2); p.text('PAID', 54, 36, 1);
  },
  // who comes in at the top, and who is left at the foot
  conversion(p) {
    [['VISIT', 44, 6], ['LOOK', 32, 5], ['CART', 21, 4], ['PAID', 13, 3]].forEach(([t, w, c], i) => { const y = 20 + i * 6; p.text(t, 3, y, i === 3 ? 1 : 2); p.box(25, y, w, 4, c); });
  },
  other(p) { p.text('LET\'S', mid("LET'S", 7), 22, 1, 7); p.text('TALK', mid('TALK', 7), 32, 3, 7); },
  // nothing chosen yet: the sun, just over the edge of the world
  none(p) {
    p.disc(36, 38, 14, (i, j) => (j > 0 ? 0 : [6, 5, 5, 4, 4, 3, 3, 3][Math.min(7, Math.floor(((j + 14) / 14) * 8))]));
    p.box(3, 38, 66, 1, 1); p.box(12, 40, 48, 1, 2); p.box(24, 42, 24, 1, 2);
    for (const [x, y] of [[36, 20], [21, 24], [51, 24], [14, 32], [58, 32]]) p.box(x, y, 1, 1, 3);
  },
};
const across = (x) => [6, 5, 5, 4, 4, 3, 3][Math.max(0, Math.min(6, Math.floor((x / COLS) * 7)))];
function dawnBox(top, high) { return (x, y) => dawn[Math.max(0, Math.min(7, Math.floor(((y - top) / high) * 8)))]; }

export function wall(root, brief) {
  root.classList.add('tk-wall');
  let sent = false;
  const board = discs(root, { shape: () => [COLS, ROWS], plan });

  /* ---------- what the wall should say now ---------- */
  function plan(want) {
    const put = (x, y, c) => { if (x >= 0 && x < COLS && y >= 0 && y < ROWS) want[y * COLS + x] = typeof c === 'function' ? c(x, y) : c; }, p = dots(put), b = brief.all;
    if (sent) { p.disc(36, 27, 15, (i, j) => dawn[Math.max(0, Math.min(7, Math.floor(((j + 15) / 24) * 8)))]); p.box(3, 37, 66, 7, 0); p.box(3, 37, 66, 1, 1); p.text('GOOD MORNING', mid('GOOD MORNING'), 39, 1); return; }
    const need = b.need.at(-1), name = called(b) || (need ? 'YOUR NAME' : ''), tone = called(b) ? 1 : 2;
    const set = name && setName(name, 66, 16);
    let end = 0; // how far to the right the name goes
    if (set) {
      end = 3 + Math.max(...set.lines.map((l) => l.length)) * set.by;
      const high = set.lines.length * set.tall * set.by + (set.lines.length - 1) * 2;
      set.lines.forEach((line, k) => line.forEach((bits, i) => { for (let j = 0; j < set.tall; j++) if ((bits >> j) & 1) p.box(3 + i * set.by, Math.round((19 - high) / 2) + k * (set.tall + 2) + j * set.by, set.by, set.by, tone); }));
    } else if (name) { painted(name, put, tone); end = COLS; }
    (pictures[need] || pictures.none)(p, b);
    // the month it should be ready, in the corner of the picture
    const at = when.choices.find((c) => c.id === b.when);
    if (need && at?.months) { const m = months([at.months[0], at.months[0]]).slice(0, 3).toUpperCase(), w = word(m, 5).length; if (end < COLS - w - 5) p.text(m, COLS - w - 3, 2, 3); }
  }
  // A name in letters the small alphabets do not have is painted from the visitor's own fonts.
  function painted(name, put, tone) {
    const c = document.createElement('canvas'); c.width = 66; c.height = 17;
    const g = c.getContext('2d', { willReadFrequently: true });
    let size = 15; do { g.font = `700 ${size}px system-ui, sans-serif`; size -= 1; } while (g.measureText(name).width > 66 && size > 8);
    g.textBaseline = 'middle'; g.fillText(name, 0, 9);
    const d = g.getImageData(0, 0, 66, 17).data;
    for (let i = 0; i < 66 * 17; i++) if (d[i * 4 + 3] > 120) put(3 + (i % 66), 1 + Math.floor(i / 66), tone);
  }

  const off = brief.on((key) => {
    if (key === '*') board.still = sent = false;
    if (key === 'business' || (key === 'name' && !brief.get('business').trim())) board.look([0, 8], 420); // letters follow the typing at once
    else if (['need', 'kind', 'trade', 'when', '*'].includes(key)) board.look(key === 'need' ? [36, ROWS] : [COLS, 0], 120);
    else if (['matters', 'today', 'size', 'budget', 'reply'].includes(key)) board.ripple([COLS / 2, ROWS]);
  });

  return {
    sent() { board.still = sent = true; board.look([36, ROWS], 60); },
    gone() { off(); board.gone(); root.classList.remove('tk-wall'); },
  };
}
