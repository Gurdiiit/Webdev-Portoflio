// Chothu Ram Sant Ram: search by code, filters by specification, one enquiry for many tools.
import deskar from '../../sites/img/crsr-deskar.webp';

const glass = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.500 4.500"/></svg>'.replace(/4\.500/g, '4.5');
// the plain shapes cutting tools come in, for the rows that are not the one being looked for
const INSERT = [
  '<path d="M12 3 21 19H3Z"/><circle cx="12" cy="14" r="2.4"/>', '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="12" r="2.6"/>',
  '<path d="M12 2 20 12 12 22 4 12Z"/><circle cx="12" cy="12" r="2.4"/>', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/>',
  '<path d="M9 2h6v7l-2 3 2 3-2 3 2 4H9l2-4-2-3 2-3-2-3Z"/>', '<path d="M12 2 21 9 17.500 20h-11L3 9Z"/><circle cx="12" cy="12" r="2.4"/>'.replace('17.500', '17.5'),
];
const icon = (i) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">${INSERT[i % INSERT.length]}</svg>`;

const OTHERS = 5;
export const search = {
  html: `<div class="cr-find" data-find>${glass}<span><em data-q></em><i class="cr-caret"></i><u data-hint>Search name or SKU</u></span></div>
    <div class="cr-hit" data-hit><img src="${deskar}" alt=""><p><small>SKU <mark>0602</mark>04</small><b>DESKAR SPMG <mark>0602</mark>04</b><span>Carbide · 1 insert · LF6018</span></p><i class="cr-red" data-add>Add to enquiry</i></div>
    ${Array.from({ length: OTHERS }, (_, i) => `<div class="cr-row" data-row="${i}">${icon(i)}<p><i style="width:${[62, 48, 70, 54, 44][i]}%"></i><i style="width:${[34, 40, 28, 36, 30][i]}%"></i></p></div>`).join('')}`,
  ready(c) {
    // the row being looked for sits third in a plain list
    const top = 62, gap = 46;
    c.p('[data-hit]', { y: top + 2 * gap, sy: 1 });
    [0, 1, 3, 4, 5].forEach((slot, i) => c.p(`[data-row="${i}"]`, { y: top + slot * gap }));
  },
  async run(c) {
    const top = 62, gap = 46, left = [0, 1, 2, 3, 4];
    const drop = (i) => {
      const n = left.indexOf(i); if (n < 0) return; left.splice(n, 1);
      c.p(`[data-row="${i}"]`).to({ sy: 0, o: 0 }, { response: 0.26, damp: 1 });
      const above = left.filter((x) => x < 2);
      above.forEach((x, k) => c.p(`[data-row="${x}"]`).to({ y: top + k * gap }, 'pop'));
      c.p('[data-hit]').to({ y: top + above.length * gap }, 'pop');
      left.filter((x) => x > 1).forEach((x, k) => c.p(`[data-row="${x}"]`).to({ y: top + (above.length + 1 + k) * gap }, 'pop'));
    };
    await c.tap('[data-find]', () => { c.$('[data-find]').classList.add('is-on'); c.$('[data-hint]').style.opacity = 0; }, { t: 0.4, ox: 0.4 });
    const order = [[0], [3], [1, 4], [2]];
    await c.type('[data-q]', '0602', 0.24, (i) => order[i - 1].forEach(drop));
    c.away(); await c.wait(0.25);
    c.$('[data-hit]').classList.add('is-big'); c.p('[data-hit]').hit(-1.1); await c.wait(1);
    await c.tap('[data-add]', () => { c.$('[data-add]').textContent = 'In your enquiry'; }, { t: 0.45 });
    c.away(); await c.wait(1);
  },
};

const PICKS = [['Material', 'Carbide'], ['Size', '060204'], ['Grade', 'LF6018']];
const GRID = 15, KEEP = 3; // three rows of five where the window is as high as it is wide, two where it is not
export const filter = {
  html: `<div class="cr-panel">${PICKS.map(([n], i) => `<span class="cr-pick" data-pick="${i}"><small>${n}</small><b data-v="${i}">All</b></span>`).join('')}</div>
    ${Array.from({ length: GRID }, (_, i) => `<div class="cr-tile${i === KEEP ? ' is-it' : ''}" data-tile="${i}">${i === KEEP ? `<img src="${deskar}" alt="">` : icon(i)}</div>`).join('')}
    <p class="cr-name" data-name><b>DESKAR SPMG 060204 TG LF6018</b><span>The one that fits.</span></p>`,
  ready(c) {
    const rows = c.h > 300 ? 3 : 2, s = Math.min(1, (c.h - 84) / (68 * rows)); c.k = s; c.n = rows * 5;
    for (let i = c.n; i < GRID; i++) c.$(`[data-tile="${i}"]`).style.display = 'none';
    for (let i = 0; i < c.n; i++) c.p(`[data-tile="${i}"]`, { x: 14 + (i % 5) * 67.5, y: 74 + Math.floor(i / 5) * 70 * s, s });
    c.p('[data-name]', { o: 0, y: 14 });
  },
  async run(c) {
    const goes = [[0, 4, 6, 9, 11, 14], [1, 5, 8, 12], [2, 7, 10, 13]].map((l) => l.filter((i) => i < c.n)), s = c.k; let left = [...Array(c.n).keys()];
    for (let n = 0; n < 3; n++) {
      await c.tap(`[data-pick="${n}"]`, () => { c.$(`[data-pick="${n}"]`).classList.add('is-on'); c.say(`[data-v="${n}"]`, PICKS[n][1]); }, { t: 0.42 });
      goes[n].forEach((i) => c.p(`[data-tile="${i}"]`).to({ sx: 0, sy: 0, o: 0 }, { response: 0.28, damp: 1 }));
      left = left.filter((i) => !goes[n].includes(i));
      await c.wait(0.12);
      if (n < 2) left.forEach((i, k) => c.p(`[data-tile="${i}"]`).to({ x: 14 + (k % 5) * 67.5, y: 74 + Math.floor(k / 5) * 70 * s }, { response: 0.42 + k * 0.02, damp: 0.58 }));
      await c.wait(0.42);
    }
    c.p(`[data-tile="${KEEP}"]`).to({ x: 46, y: 74 + (c.h - 74 - 62) / 2 - 4, s: Math.min(1.9, (c.h - 90) / 62) }, 'stretch');
    c.p('[data-name]').to({ o: 1, y: 0 }, 'pop');
    c.away(); await c.wait(1.9);
  },
};

const LIST = [['DESKAR SPMG 060204', 1], ['Twist drill', 4], ['Milling insert', 0]];
export const tray = {
  html: `<div class="cr-list">${LIST.map(([n, ic], i) => `<div class="cr-tool" data-tool="${i}">${i ? icon(ic) : `<img src="${deskar}" alt="">`}<b>${n}</b><i data-plus="${i}">+</i></div>`).join('')}</div>
    <aside class="cr-tray" data-tray><small>Direct enquiry</small><h4>Selected tools.</h4>${LIST.map(([n], i) => `<p data-in="${i}"><b>${n}</b><span>${[10, 2, 6][i]}</span></p>`).join('')}<span class="cr-red" data-send>Send product enquiry</span></aside>`,
  ready(c) { LIST.forEach((_, i) => c.p(`[data-in="${i}"]`, { o: 0, x: -120, sy: 0.5 })); c.p('[data-send]', { sy: 1, o: 0.45 }); },
  async run(c) {
    for (let i = 0; i < 3; i++) {
      await c.tap(`[data-plus="${i}"]`, () => { c.$(`[data-tool="${i}"]`).classList.add('is-in'); c.$(`[data-plus="${i}"]`).textContent = '✓'; }, { t: i ? 0.3 : 0.45 });
      c.p(`[data-in="${i}"]`).to({ x: 0, o: 1, sy: 1 }, 'stretch'); c.p('[data-tray]').kick({ sx: 0.5 });
      await c.wait(0.16);
      if (!i) c.p('[data-send]').to({ o: 1 });
    }
    await c.wait(0.3);
    await c.tap('[data-send]', () => { c.$('[data-send]').textContent = 'Sent, all three'; }, { t: 0.5 });
    c.away(); await c.wait(1.5);
  },
};
