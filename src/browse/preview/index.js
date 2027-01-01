// The way in to the designs: every page of every version as a picture, and a thin strip that
// steps from one version to the next while the page itself runs in a frame.
import '../kit.css';
import './index.css';

const shots = import.meta.glob('./img/*.webp', { query: '?url', import: 'default', eager: true });
const shot = (id, size) => shots[`./img/${id}-${size}.webp`];
const VERSIONS = [
  { id: 'shutters', name: 'First light', line: 'A street before opening time. Press a shutter and it rolls up on the work.' },
  { id: 'dots', name: 'Both sides', line: 'A wall of small discs. They turn over from what people see to what was built.' },
  { id: 'elastic', name: 'One drop', line: 'Words that stretch. The one you press makes room and the project plays inside it.' }];
const PAGES = [{ id: 'work', name: 'Work' }, { id: 'solutions', name: 'Solutions' }, { id: 'project', name: 'A project page' }].filter((p) => shot(`shutters-${p.id}`, 'wide'));

const page = document.getElementById('page');
page.innerHTML = `
  <header class="pv__top"><h1>Work and Solutions, three versions</h1><p>Press one to open it. Everything in it moves and can be used.</p></header>
  <div class="pv__grid" style="--pages:${PAGES.length}">${VERSIONS.map((v, i) => `
    <section class="pv__col" style="--n:${i}"><h2>${v.name}</h2><p>${v.line}</p>
      <div class="pv__cards">${PAGES.map((p) => `<a class="pv__card" href="#${v.id}-${p.id}"><picture><source media="(max-width: 899px)" srcset="${shot(`${v.id}-${p.id}`, 'tall')}"><img src="${shot(`${v.id}-${p.id}`, 'wide')}" alt="${v.name}, ${p.name}" decoding="async"></picture><b>${p.name}</b></a>`).join('')}</div>
    </section>`).join('')}
  </div>
  <div class="pv__view" hidden>
    <div class="pv__strip"><a href="#all">All</a><b></b><button type="button">Next version</button></div>
    <iframe title="The page" allow="fullscreen"></iframe>
  </div>`;

const view = page.querySelector('.pv__view'), frame = page.querySelector('iframe'), label = page.querySelector('.pv__strip b'), next = page.querySelector('.pv__strip button');
let open = null, y = 0;
const read = (h) => { const m = /^#?(shutters|dots|elastic)-(work|solutions|project)$/.exec(h); return m && { v: VERSIONS.findIndex((v) => v.id === m[1]), p: m[2] }; };
function name() { label.textContent = open ? `${VERSIONS[open.v].name}, ${PAGES.find((p) => p.id === open.p)?.name || ''}` : ''; }
function show(at, load = true) {
  if (!open && at) y = scrollY;
  open = at; name();
  view.hidden = !at; document.documentElement.classList.toggle('is-viewing', !!at);
  if (!at) { frame.removeAttribute('src'); scrollTo(0, y); return; }
  if (load) frame.src = `./${VERSIONS[at.v].id}-${at.p}.html${tail}`;
  tail = '';
}
let tail = '';
const route = () => { const at = read(location.hash); if (at && open && at.v === open.v && at.p === open.p) return; show(at); };
addEventListener('hashchange', route);
next.addEventListener('click', () => { const v = (open.v + 1) % VERSIONS.length; tail = open.at || ''; location.hash = `${VERSIONS[v].id}-${open.p}`; });
// The page inside tells which one it is, since a visitor can walk from Work to Solutions in there.
addEventListener('message', (e) => {
  if (e.source !== frame.contentWindow || typeof e.data?.page !== 'string') return;
  const at = read(e.data.page);
  if (!at || !open) return;
  open = { ...at, at: typeof e.data.at === 'string' ? `#${e.data.at.replace(/[^a-z-]/g, '')}` : '' };
  name();
  if (location.hash !== `#${e.data.page}`) history.replaceState(null, '', `#${e.data.page}`);
});
route();
