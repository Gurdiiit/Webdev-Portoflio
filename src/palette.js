// The colour study switch. It lets Gurdit wear each researched palette on the real
// page before choosing one; once he has chosen, this file and palettes.css' other
// sets go, and the chosen set becomes the page's own.
export const PALETTES = [
  {
    id: 'blueprint', name: 'Blueprint', kind: 'One ink',
    swatch: ['#f1ede2', '#1a2bb0', '#2038e6'],
    line: 'Bone paper, with every word and button printed in one ultramarine.',
    why: 'Blue sits opposite cloth, clay and wood on the colour wheel, so every card looks warmer beside it. It is deeper and redder than the Woodizm resin blue, so the two never read as one colour. Haven Constructions sets blue type on warm white the same way.',
  },
  {
    id: 'stone', name: 'Stone', kind: 'Mid-tone ground',
    swatch: ['#d5d0c3', '#161512', '#ebe7dc'],
    line: 'A putty table for the samples to lie on, black ink, chalk white.',
    why: 'Only 13 of the 104 sites use a mid-tone ground, so it stands apart from the usual white or black. Light slabs and dark slabs both lift off it, which suits a page built on material samples.',
  },
  {
    id: 'gallery', name: 'Gallery', kind: 'Neutrals only',
    swatch: ['#f3f2ee', '#121211', '#fbfaf8'],
    line: 'Paper white and carbon. The only colour on the page is your work.',
    why: '66 of the 104 reference sites I measured open with no accent colour at all. Your five projects already bring green, haldi, terracotta, teal, gold, red, steel, walnut and resin blue, so the page stays out of their way.',
  },
  {
    id: 'rani', name: 'Rani', kind: 'One accent',
    swatch: ['#f3ede5', '#2b1031', '#d41369'],
    line: 'Bone, aubergine ink and rani pink on one thing per screen.',
    why: 'Pink is the only colour family none of your five clients uses, so on this page it can only mean you. It is also rare: 2 of the 104 sites use it. The boldest option, and the one most likely to divide people.',
  },
  {
    id: 'volt', name: 'Volt', kind: 'One accent',
    swatch: ['#ebeae3', '#191b15', '#d0fb30'],
    line: 'Bone and graphite, with one acid lime on the things you press.',
    why: 'The most energetic of the five. Lime falls in the one gap between your clients\u2019 haldi yellow and their greens. Lando Norris and Lusion both use a lime of this kind, so it reads as current, and it is the least yours.',
  },
];
const KEY = 'gs-palette';
const root = document.documentElement;

export function createStudy(onChange) {
  const el = document.createElement('aside');
  el.className = 'study';
  el.setAttribute('aria-label', 'Colour study');
  el.innerHTML = `
    <div class="study__top">
      <p class="label">Colour study</p>
      <button type="button" data-why aria-expanded="false">Why</button>
      <button type="button" data-fold aria-expanded="true">Hide</button>
    </div>
    <div class="study__row">${PALETTES.map((p) => `<button class="study__swatch" type="button" data-id="${p.id}" aria-pressed="false" title="${p.name}" aria-label="${p.name}" style="--a:${p.swatch[0]};--b:${p.swatch[1]};--c:${p.swatch[2]}"></button>`).join('')}</div>
    <p class="study__name"><strong></strong><span></span></p>
    <p class="study__line"></p>
    <p class="study__why"></p>`;
  const name = el.querySelector('.study__name strong'), kind = el.querySelector('.study__name span');
  const line = el.querySelector('.study__line'), why = el.querySelector('.study__why');
  const fold = el.querySelector('[data-fold]'), reason = el.querySelector('[data-why]');

  function set(id, save = true) {
    const index = Math.max(0, PALETTES.findIndex((x) => x.id === id));
    const p = PALETTES[index];
    root.dataset.palette = p.id;
    for (const b of el.querySelectorAll('.study__swatch')) b.setAttribute('aria-pressed', String(b.dataset.id === p.id));
    name.textContent = p.name;
    kind.textContent = `${index + 1} of ${PALETTES.length} · ${p.kind}`;
    line.textContent = p.line;
    why.textContent = p.why;
    if (save) { try { localStorage.setItem(KEY, p.id); } catch (e) { /* private mode */ } }
    if (onChange) onChange(p);
  }
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.study__swatch');
    if (b) set(b.dataset.id);
  });
  fold.addEventListener('click', () => {
    const folded = el.classList.toggle('is-folded');
    fold.textContent = folded ? 'Show' : 'Hide';
    fold.setAttribute('aria-expanded', String(!folded));
  });
  reason.addEventListener('click', () => {
    const open = el.classList.toggle('is-why');
    reason.textContent = open ? 'Less' : 'Why';
    reason.setAttribute('aria-expanded', String(open));
  });
  document.body.appendChild(el);
  set(root.dataset.palette || PALETTES[0].id, false);
  return { set, el };
}
