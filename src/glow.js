// The glow study switch. The page is graphite with lime buttons; what is still open is
// the colour of the light. This lets Gurdit wear each one on the real page before
// choosing. Once he has chosen, this file and glow.css' other four go, and the chosen
// light becomes the page's own.
export const GLOWS = [
  {
    id: 'ultraviolet', name: 'Ultraviolet', kind: 'Violet into blue',
    glow: '#7b5cff', glow2: '#3f8cff',
    line: 'Violet light running into blue. The opposite of lime, so the buttons jump.',
    why: 'Violet sits across the colour wheel from lime, which makes the lime buttons the brightest thing on every screen. None of your five clients uses violet. Reflect lights its page this way, Railway\u2019s ground leans violet and Linear\u2019s accent is this family, so it is the most familiar SaaS glow. That is its strength and its risk.',
  },
  {
    id: 'cobalt', name: 'Cobalt', kind: 'Blue into cyan',
    glow: '#2f6dff', glow2: '#19c2ff',
    line: 'Cold blue light with a cyan edge. Clean, technical, calm.',
    why: 'Lime sits well on blue, and a blue-leaning dark ground is the one GitHub uses. It is nearer to Woodizm\u2019s resin blue and Shiva\u2019s teal than violet is, so it stands apart from your client work a little less.',
  },
  {
    id: 'moon', name: 'Moonlight', kind: 'White light',
    glow: '#cdd6ff', glow2: '#ffe1cc',
    line: 'Cool white light with a warm edge. Lime is the only colour on the page.',
    why: 'The newest dark sites I read (Linear, Resend, Huly) have moved from coloured glow to near-white light. It stays out of the way of your work and leaves lime as the single accent. It is the least like the glow you described.',
  },
  {
    id: 'magenta', name: 'Magenta', kind: 'Pink into violet',
    glow: '#ff3f9f', glow2: '#9a5cff',
    line: 'Hot pink light cooling into violet. The loudest of the five.',
    why: 'Pink is the one colour family none of your clients uses, and only 2 of the 104 reference sites I measured use it, so nobody else looks like this. With lime it is high-energy and closer to fashion than to software. It will divide people.',
  },
  {
    id: 'aurora', name: 'Aurora', kind: 'Teal into green',
    glow: '#12c9b0', glow2: '#5ee67a',
    line: 'Northern-lights teal running into green, a neighbour of the lime.',
    why: 'Teal and green sit beside lime, so the glow and the buttons read as one family, the way Supabase leans its whole page toward its green. The calmest of the five. The buttons stand out least here, and Khadi, Tanjore and Shiva already own green and teal.',
  },
];
const KEY = 'gs-glow';
const root = document.documentElement;

export function createStudy(onChange) {
  const el = document.createElement('aside');
  el.className = 'study';
  el.setAttribute('aria-label', 'Glow colour');
  el.innerHTML = `
    <div class="study__top">
      <p class="label">Glow colour</p>
      <button type="button" data-why aria-expanded="false">Why</button>
      <button type="button" data-fold aria-expanded="true">Hide</button>
    </div>
    <div class="study__row">${GLOWS.map((g) => `<button class="study__swatch" type="button" data-id="${g.id}" aria-pressed="false" title="${g.name}" aria-label="${g.name}" style="--a:${g.glow};--b:${g.glow2}"></button>`).join('')}</div>
    <p class="study__name"><strong></strong><span></span></p>
    <p class="study__line"></p>
    <p class="study__why"></p>`;
  const name = el.querySelector('.study__name strong'), kind = el.querySelector('.study__name span');
  const line = el.querySelector('.study__line'), why = el.querySelector('.study__why');
  const fold = el.querySelector('[data-fold]'), reason = el.querySelector('[data-why]');

  function set(id, save = true) {
    const index = Math.max(0, GLOWS.findIndex((x) => x.id === id));
    const g = GLOWS[index];
    root.dataset.glow = g.id;
    for (const b of el.querySelectorAll('.study__swatch')) b.setAttribute('aria-pressed', String(b.dataset.id === g.id));
    name.textContent = g.name;
    kind.textContent = `${index + 1} of ${GLOWS.length} · ${g.kind}`;
    line.textContent = g.line;
    why.textContent = g.why;
    if (save) { try { localStorage.setItem(KEY, g.id); } catch (e) { /* private mode */ } }
    if (onChange) onChange(g);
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
  set(root.dataset.glow || GLOWS[0].id, false);
  return { set, el, current: () => GLOWS.find((g) => g.id === root.dataset.glow) || GLOWS[0] };
}
