// The dashboard's own page, by itself and in all three looks: a private preview, not a page of
// the site. The words are the ones the site's own page is to have.
//   npx vite --config tools/dashboard-page/vite.config.js         to work on it
//   npx vite build --config tools/dashboard-page/vite.config.js   into dist-dashboard
import '../../src/style.css';
import '../../src/sites/looks.css';
import { feel } from '../../src/spring.js';
import words from '../../src/sites/daybreak.words.js';
import { createTour } from '../../src/sites/tour.js';
import { createHours } from '../../src/sites/hours.js';
import { createBehind } from '../../src/sites/behind.js';
import * as pictures from '../../src/sites/daybreak.pictures.js';
import { createMorning } from '../../src/sites/morning.js';

const root = document.documentElement, looks = [...document.querySelectorAll('[data-look-is]')];
const GROUND = { 'first-light': '#0b0d12', 'both-sides': '#0d0e12', 'one-drop': '#14161d' };
const HAND = { 'first-light': 'heavy', 'both-sides': 'light', 'one-drop': 'soft' };
const wear = (look) => {
  root.dataset.look = look; feel(HAND[look]);
  document.querySelector('[name="theme-color"]').content = GROUND[look];
  looks.forEach((b) => { const on = b.dataset.lookIs === look; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
};
looks.forEach((b, i) => {
  b.addEventListener('click', () => { wear(b.dataset.lookIs); history.replaceState(null, '', `#${b.dataset.lookIs}`); });
  b.addEventListener('keydown', (e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { const n = looks[(i + by + 3) % 3]; n.click(); n.focus(); } });
});
const asked = () => { const look = location.hash.slice(1); wear(GROUND[look] ? look : 'first-light'); };
asked(); addEventListener('hashchange', asked);

createTour(document.querySelector('#tour'), words);
createHours(document.querySelector('#hours'), words.result);
createBehind(document.querySelector('#behind'), words.behind, { pictures });
createMorning(document.querySelector('#morning'), words.mornings);

// the one main button: it hops when something has been done, and says what it was
const talk = document.querySelector('#talk'), label = talk.querySelector('span'), note = talk.querySelector('p');
const hop = (say) => {
  label.textContent = say;
  talk.classList.remove('is-hop'); void talk.offsetWidth; talk.classList.add('is-hop');
};
document.addEventListener('tour-done', () => setTimeout(hop, 900, "Let's talk dashboards"));
document.addEventListener('morning-done', () => setTimeout(hop, 900, "Let's talk about yours"));
let quiet = 0;
talk.querySelector('button').addEventListener('click', () => {
  note.textContent = 'On the site this opens the form, with Dashboard already chosen.';
  talk.classList.add('is-told'); clearTimeout(quiet); quiet = setTimeout(() => talk.classList.remove('is-told'), 3600);
});

// what comes into sight for the first time rises to its place
const see = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); see.unobserve(en.target); } }), { threshold: 0.25 });
document.querySelectorAll('.saves h2, .saves li, #morning, .end').forEach((el) => see.observe(el));
