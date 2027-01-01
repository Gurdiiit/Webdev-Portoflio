// What stands round every page, wired once: the hand its springs have, the header with its menus and
// the moving logo, presses, the lime button with the form that opens out of it, and the way to the
// other pages. A page's own script calls head() before it makes anything with a spring.
import { feel } from '../spring.js';
import { createPress } from '../press.js';
import { createPanel, createScreen } from '../panel.js';
import { createTalk } from '../talk-button.js';
import { menu, daybreakLabel } from '../v2/shared/menu.js';
import { headerLogo } from '../v2/shared/logo.js';
import { setup } from '../talk/index.js';
import { handed } from '../browse/carry.js';
import { ways } from './ways.js';
import '../talk-looks.css';

const root = document.documentElement, { site, hand } = root.dataset;
const LOGO = { 'first-light': 'breaking-line', 'both-sides': 'smooth-over-dots', 'one-drop': 'two-soft-shapes' };
const FORM = { 'first-light': () => import('../talk/looks/first-light.js'), 'both-sides': () => import('../talk/looks/both-sides.js'), 'one-drop': () => import('../talk/looks/one-drop.js') };
const FILM = new URLSearchParams(location.search).has('film'); // a test holds the time

/** what the page before left up, if the visitor came from one: see src/browse/carry.js */
export { handed };
/** A page that is opened by a visitor already on the site stands at once; only the first one of a visit takes its time. */
export const arriving = !!handed;

/**
 * talk    a button the page has made already; options for createTalk(); or false, for the contact page
 * from    () => how far down the page the header begins to leave on the way down
 * stays   () => true while it keeps its place all the same
 * solid   () => from how far down it has a ground of its own
 * moved   (away) told when the header leaves or comes back
 */
export function head({ talk = {}, from = () => innerHeight * 0.6, stays = () => false, solid = () => 40, moved = () => {} } = {}) {
  feel(hand); createPress();
  const top = document.querySelector('[data-top]'), sheet = document.getElementById('sheet');
  // what lies under the header is as good as gone: the button leaves its place before that gets there
  if (talk && !talk.el) talk = createTalk({ words: 'Let’s talk', href: '/contact/', header: () => top.offsetHeight, ...talk });
  if (talk) setup({ look: FORM[site], button: talk });
  // is-near lets the wide menu's pictures be fetched. The menu sets it when a pointer comes close; here
  // it is also set when the menu opens without one, as it does for someone who says "click Solutions".
  const panel = createPanel(top, { talk: talk || undefined }), menus = menu(top, { onOpen(now, was) { root.classList.add('is-near'); panel.show(now, was); } });
  createScreen(top, sheet, { talk: talk || undefined });
  daybreakLabel(document.querySelector('.foot [data-now]'));
  // the logo draws itself once in a visit; on the next page it is simply there
  const logo = headerLogo(top.querySelector('.logo'), LOGO[site], { still: FILM || arriving });
  root.classList.add('is-dressed');

  // It goes out of the way on the way down and comes back as soon as the visitor turns round.
  let last = scrollY, away = false;
  const scrolled = (e) => {
    const y = Math.max(0, scrollY); if (e && Math.abs(y - last) < 6) return;
    const gone = y > last && y > from() && !stays();
    top.classList.toggle('is-away', gone); top.classList.toggle('is-solid', y > solid()); last = y;
    if (gone !== away) moved(away = gone);
  };
  addEventListener('scroll', scrolled, { passive: true }); scrolled();

  // the lime button is where it was on the page before, and goes on from there to its place on this one
  if (talk && handed?.lime) talk.enter(handed.lime);
  ways({ talk: talk || null });
  return { top, talk, menus, logo };
}
