// The three marks as numbers. All sit in a box 12 wide and 16 high whose big curve is a circle
// of radius 8 around (4, 8); paths are written ten times larger. The still files use the same.
const n = (v) => +(v * 10).toFixed(2);
const at = (x, y) => `${n(x)} ${n(y)}`;

// where a line through (4, y) climbing at `slope` leaves the big curve
export function exit(y, slope) {
  const b = y - 8, a = 1 + slope * slope;
  const t = (b * slope + Math.sqrt(Math.max(0, (b * slope) ** 2 - a * (b * b - 64)))) / a;
  return [4 + t, y - slope * t];
}

// a solid D and the street of light through it: level to x = 4, then climbing
export function line({ y = 10, gap = 1, low = 0.75, high = 0.92 } = {}) {
  const [x1, y1] = exit(y, high), [x2, y2] = exit(y + gap, low);
  return {
    top: `M0 0H40A80 80 0 0 1 ${at(x1, y1)}L${at(4, y)}H0Z`,
    under: `M0 ${n(y + gap)}H40L${at(x2, y2)}A80 80 0 0 1 40 160H0Z`,
    street: `M0 ${n(y)}H40L${at(x1, y1)}A80 80 0 0 1 ${at(x2, y2)}L${at(4, y + gap)}H0Z`,
  };
}

// one smooth face over a grid of discs
export const DISCS = [6, 6, 5, 4].flatMap((count, row) => Array.from({ length: count }, (_, i) => [i * 2 + 1, 9 + row * 2]));
export const FACE = `M0 0H40A80 80 0 0 1 ${at(4 + Math.sqrt(64 - 0.12 ** 2), 7.88)}H0Z`;

// two soft shapes: a pill `wide` across, and a bowl whose hollow side starts at `from`
export function soft({ wide = 3, x = 0, horn = 1.2, bite = 16, from = 5.5 } = {}) {
  const c = from - bite, d = 4 - c, r = Math.max(horn, 1e-3);
  const hx = ((bite + r) ** 2 - (8 - r) ** 2 - c * c + 16) / (2 * d), dy = Math.sqrt(Math.max(0, (8 - r) ** 2 - (hx - 4) ** 2)), hy = 8 - dy;
  const o = [4 + ((hx - 4) / (8 - r)) * 8, 8 + ((hy - 8) / (8 - r)) * 8], q = [c + ((hx - c) / (bite + r)) * bite, 8 + ((hy - 8) / (bite + r)) * bite];
  const h = wide / 2, m = (p) => at(p[0], 16 - p[1]);
  return {
    pill: `M${at(x, h)}A${n(h)} ${n(h)} 0 0 1 ${at(x + wide, h)}V${n(16 - h)}A${n(h)} ${n(h)} 0 0 1 ${at(x, 16 - h)}Z`,
    bowl: `M${at(...o)}A80 80 0 0 1 ${m(o)}A${n(r)} ${n(r)} 0 0 1 ${m(q)}A${n(bite)} ${n(bite)} 0 0 0 ${at(...q)}A${n(r)} ${n(r)} 0 0 1 ${at(...o)}Z`,
  };
}

// how far a disc is along the dawn: peach, rose, violet, blue
export const DAWN = ['#ffc9a0', '#ffab98', '#f79bb8', '#cf9be6', '#a3a6fb', '#8fb8ff'];
export const along = (x, y) => (x / 12) * 0.62 + ((y - 8) / 8) * 0.5;
export function dawn(t) {
  const v = Math.max(0, Math.min(0.9999, t)) * (DAWN.length - 1), i = Math.floor(v), f = v - i;
  const c = (s, k) => parseInt(s.slice(k, k + 2), 16);
  return `rgb(${[1, 3, 5].map((k) => Math.round(c(DAWN[i], k) + (c(DAWN[i + 1], k) - c(DAWN[i], k)) * f)).join(' ')})`;
}
