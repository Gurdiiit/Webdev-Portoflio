// Five tools from the catalogue with their listed facts. The inserts are drawn from their code:
// C is a rhombus of 80 degrees, S a square, T a triangle, W a trigon, A a parallelogram.
const turn = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const ring = (n, r, a = -90) => Array.from({ length: n }, (_, i) => { const t = ((a + (i * 360) / n) * Math.PI) / 180; return [r * Math.cos(t), r * Math.sin(t)]; });
const OUTLINE = {
  S: () => ring(4, 47, -45),
  T: () => ring(3, 50).map(([x, y]) => [x, y + 9]),
  W: () => ring(3, 45).flatMap(([x, y], i) => [[x, y], ring(3, 33, -30)[i]]).map(([x, y]) => [x, y + 5]),
  C: () => [[-30, 36], [18, 36], [30, -36], [-18, -36]].map(([x, y]) => turn(x * 1.05, y * 1.05, 0.12)),
  A: () => [[-25, 43], [15, 43], [25, -43], [-15, -43]].map(([x, y]) => turn(x, y, 0.2)),
};
const COAT = { gold: ['#fff1bd', '#d9a93c', '#7f5610'], black: ['#8b989f', '#3c474d', '#12181b'], bronze: ['#f6d2b4', '#b9794b', '#5d3317'] };
const path = (pts, k = 1, dy = 0) => `M${pts.map(([x, y]) => `${(x * k).toFixed(1)} ${(y * k + dy).toFixed(1)}`).join('L')}Z`;

let n = 0;
export const insert = (kind, coat, bore = '') => {
  const p = OUTLINE[kind](), [a, b, d] = COAT[coat], id = `in${(n += 1)}`;
  return `<svg class="ins" viewBox="-64 -62 128 128" aria-hidden="true"><defs><linearGradient id="${id}a" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="${a}"/><stop offset=".42" stop-color="${b}"/><stop offset=".62" stop-color="${a}"/><stop offset="1" stop-color="${d}"/></linearGradient><linearGradient id="${id}b" x1="1" y1="1" x2="0" y2="0"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient><radialGradient id="${id}c"><stop offset=".3" stop-color="#05080a"/><stop offset=".85" stop-color="#2c373d"/><stop offset="1" stop-color="#67757c"/></radialGradient></defs>
<ellipse cx="2" cy="55" rx="44" ry="6" fill="#1d292f" opacity=".16"/><g stroke-linejoin="round"><path d="${path(p, 1, 8)}" fill="${d}" stroke="${d}" stroke-width="9"/><path d="${path(p)}" fill="url(#${id}a)" stroke="url(#${id}a)" stroke-width="9"/><path d="${path(p, 0.82)}" fill="url(#${id}b)" stroke="url(#${id}b)" stroke-width="5"/><path d="${path(p, 0.66)}" fill="url(#${id}a)" stroke="url(#${id}a)" stroke-width="4"/></g>
<circle cy="${kind === 'T' ? 9 : kind === 'W' ? 5 : 0}" r="14.5" fill="${bore || a}"/><circle cy="${kind === 'T' ? 9 : kind === 'W' ? 5 : 0}" r="11.5" fill="url(#${id}c)"/></svg>`;
};

export const TOOLS = [
  { id: 'cnmg', brand: 'DESKAR', model: 'CNMG 120412 TM LF9018', family: 'Turning inserts', size: '120412', grade: 'LF9018', price: '₹287.00', art: () => insert('C', 'gold') },
  { id: 'tnmg', brand: 'DESKAR', model: 'TNMG 160408 LF3018', family: 'Turning inserts', size: '160408', grade: 'LF3018', price: '₹224.00', art: () => insert('T', 'black', '#d08a3c') },
  { id: 'wnmg', brand: 'DESKAR', model: 'WNMG 080404 TM LF9018', family: 'Turning inserts', size: '080404', grade: 'LF9018', price: 'On enquiry', art: () => insert('W', 'gold') },
  { id: 'spmg', brand: 'DESKAR', model: 'SPMG 060204 TG LF6018', family: 'Drilling inserts', size: '060204', grade: 'LF6018', price: '₹90.00', art: () => insert('S', 'black') },
  { id: 'apmt', brand: 'HADSTO', model: 'APMT 1135 FM HS5120', family: 'Milling inserts', size: '1135', grade: 'HS5120', price: '₹179.00', art: () => insert('A', 'bronze') },
];
