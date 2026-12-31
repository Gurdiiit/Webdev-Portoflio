// A small "Preview options" panel, fixed at the bottom right of the page, for
// trying three accent colours on the live page. It is a temporary study tool
// and is removed once the accent has been chosen.

const OPTIONS = [
  { id: 'lime', name: 'Lime', color: '#d2ff3a' },
  { id: 'soft', name: 'Soft lime', color: '#d9f58a' },
  { id: 'moon', name: 'Moon white', color: '#cdd6ff' },
];
const KEY = 'gs-accent';
const isId = (v) => OPTIONS.some((o) => o.id === v);

function startingAccent() {
  try {
    const q = new URLSearchParams(window.location.search).get('accent');
    if (isId(q)) return q;
  } catch (e) { /* no URL access */ }
  try {
    const s = window.localStorage.getItem(KEY);
    if (isId(s)) return s;
  } catch (e) { /* storage blocked */ }
  return 'lime';
}

function apply(id) {
  if (id === 'lime') delete document.documentElement.dataset.accent;
  else document.documentElement.dataset.accent = id;
  try { window.localStorage.setItem(KEY, id); } catch (e) { /* storage blocked */ }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

export function createStudy() {
  let current = startingAccent();
  apply(current);

  const aside = el('aside', 'study');
  aside.setAttribute('aria-label', 'Preview options');

  const top = el('div', 'study__top');
  const label = el('p', 'label', 'Preview options');
  const fold = el('button', '', 'Hide');
  fold.type = 'button';
  top.append(label, fold);

  const body = el('div');
  const name = el('p', 'study__name', 'Accent colour');
  const row = el('div', 'study__row');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Accent colour');
  body.append(name, row);

  const buttons = OPTIONS.map((o) => {
    const b = el('button');
    b.type = 'button';
    const dot = document.createElement('i');
    dot.style.setProperty('--c', o.color);
    b.append(dot, document.createTextNode(o.name));
    b.addEventListener('click', () => {
      current = o.id;
      apply(current);
      sync();
    });
    row.append(b);
    return b;
  });

  function sync() {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(OPTIONS[i].id === current)));
  }
  sync();

  function setFolded(folded) {
    aside.classList.toggle('is-folded', folded);
    fold.textContent = folded ? 'Options' : 'Hide';
  }
  fold.addEventListener('click', () => setFolded(!aside.classList.contains('is-folded')));
  // folded at the start, so the first screen holds only what matters
  setFolded(true);

  aside.append(top, body);
  document.body.append(aside);
  return aside;
}
