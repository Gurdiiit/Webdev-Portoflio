// The dashboard's own page, by itself and in all three looks: a private preview, not a page of
// the site. The words are the ones the site's own page is to have.
//   npx vite --config tools/dashboard-page/vite.config.js         to work on it
//   npx vite build --config tools/dashboard-page/vite.config.js   into dist-dashboard
import '../../src/style.css';
import '../../src/sites/looks.css';
import { feel } from '../../src/spring.js';
import { createTalk } from '../../src/talk-button.js';
import '../../src/talk-looks.css';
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
  document.dispatchEvent(new Event('looks-changed'));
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

// the one main button of the site (src/talk-button.js), dressed for each version by
// src/talk-looks.css. It hops when something has been done and says what it was, steps aside on a
// phone while the demo is in the visitor's hands, and lies down beside the last line. Here it
// only says where it would lead. A page of the site makes it once; this one makes it anew when
// it changes into another version, because a block and a disc are built differently.
const small = matchMedia('(max-width: 760px)'), hint = document.querySelector('#hint');
let talk;
const button = (after) => {
  if (talk) { talk.hold('away'); talk.el.remove(); }
  const mine = talk = createTalk({ href: '/contact/?need=dashboard' });
  setTimeout(() => { if (mine === talk) mine.enter(); }, after);
};
button(900);
document.addEventListener('looks-changed', () => button(240));
document.addEventListener('tour-hand', ({ detail: mine }) => talk.hold(mine && small.matches ? 'away' : ''));
document.addEventListener('tour-done', () => { talk.hold(''); setTimeout(() => talk.hop({ word: 'dashboards' }), 1100); });
document.addEventListener('morning-done', () => setTimeout(() => talk.hop({ word: 'about yours' }), 900));
let quiet = 0;
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-talk], [data-talk-dock]')) return;
  e.preventDefault();
  // over the button in its corner, under it where it lies in the page
  const r = talk.rect(), wide = document.documentElement.clientWidth, low = r.top > innerHeight * 0.8;
  hint.style.cssText = `left:${Math.max(16, Math.min(wide - 266, r.left + r.width - 250))}px;${low ? `bottom:${innerHeight - r.top + 12}` : `top:${r.top + r.height + 12}`}px`;
  hint.textContent = 'On the site this opens the form, with Dashboard already chosen.';
  hint.classList.add('is-told'); clearTimeout(quiet); quiet = setTimeout(() => hint.classList.remove('is-told'), 3600);
});
addEventListener('scroll', () => hint.classList.remove('is-told'), { passive: true });

// what comes into sight for the first time rises to its place
const see = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); see.unobserve(en.target); } }), { threshold: 0.25 });
document.querySelectorAll('.saves h2, .saves li, #morning, .end').forEach((el) => see.observe(el));
