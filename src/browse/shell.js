// Header, foot and lime button, standing in for the ones each version of the site will bring.
import { make } from './kit.js';
import { talkButton } from './talk.js';
import { SOLUTIONS, talkTo } from './content.js';
import './kit.css';

const NAV = [['solutions', 'Solutions'], ['work', 'Work'], ['elements', 'Elements'], ['about', 'About']];
/** talk: false leaves the lime button to the page. */
export function shell(page, { talk = true } = {}) {
  const look = document.documentElement.dataset.look, mine = { work: 1, solutions: 1 };
  const to = (p) => (mine[p] ? `./${look}-${p}.html` : `/${p}/`);
  const here = (p) => (p === page || (page === 'project' && p === 'work') ? ' aria-current="page"' : '');
  const links = NAV.map(([p, name]) => `<a href="${to(p)}"${here(p)}>${name}</a>`).join('');
  document.body.prepend(make(`<header class="bar"><a class="bar__name" href="./index.html">Daybreak Labs</a><nav aria-label="Pages">${links}</nav></header>`));
  document.body.append(make(`<footer class="foot"><p>Daybreak Labs. Software, web development and marketing engineering.</p>
    <nav aria-label="More">${links}<a href="${talkTo()}">Contact</a><a href="https://www.linkedin.com/in/gurdit-s-444726118">LinkedIn</a><a href="https://github.com/Gurdiiit">GitHub</a><a href="/contact/#privacy">Privacy</a></nav></footer>`));
  if (page !== 'project') tell(`${look}-${page}`);
  return { talk: talk ? talkButton() : null };
}

// ---------- only while these pages stand alone ----------
const here = () => document.documentElement.dataset.look;
/** What a link on these pages leads to, if that is one of them: { page, href, id }. In the joined site these are plain addresses. */
export function ours(a) {
  const h = a.getAttribute('href') || '', p = h.match(/^\/work\/([\w-]+)\/$/); if (p) return { page: 'project', href: `./${here()}-project.html#${p[1]}`, id: p[1] };
  const m = h.match(/^\.\/\w+-(work|solutions)\.html(#[\w-]+)?$/); return m ? { page: m[1], href: h, id: '' } : null;
}
// The contact, Elements and About pages are other people's work and not here yet, so a press
// says what will open instead of ending on a missing page.
let note = null, gone = 0;
function say(text) {
  note ||= document.body.appendChild(make('<p class="soon" role="status"></p>'));
  note.textContent = text; note.classList.add('is-on');
  clearTimeout(gone); gone = setTimeout(() => note.classList.remove('is-on'), 3200);
}
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented) return;
  const h = a.getAttribute('href');
  if (h === './index.html' && parent !== window) { e.preventDefault(); return; }
  const it = ours(a); if (it?.page === 'project') { e.preventDefault(); location.href = it.href; return; }
  if (!/^\/(contact|elements|about)\//.test(h)) return;
  e.preventDefault();
  if (h === '/contact/#privacy') return say('Opens “Your details” on the contact page.');
  if (!h.startsWith('/contact/')) return say(`${a.textContent.trim()} is its own page and joins later.`);
  const need = (new URLSearchParams(h.split('?')[1]).get('need') || '').split(',').map((id) => SOLUTIONS.find((s) => s.id === id)?.name).filter(Boolean);
  say(need.length ? `Opens the contact form with ${need.map((n) => `“${n}”`).join(', ')} already chosen.` : 'Opens the contact form.');
});
/** The strip around a design in the chooser asks which page is open and on what. */
export function tell(page, at = '') { if (parent !== window) parent.postMessage({ page, at }, '*'); }
