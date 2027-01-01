// What the Elements page takes from the rest of version 2, wired in one place: the hand every
// spring has, the header with its menus, the moving logo, presses, and the one lime button.
import { feel } from '../../spring.js';
import { createPress } from '../../press.js';
import { createTalk } from '../../talk-button.js';
import '../../talk-looks.css';
import { createPanel, createScreen } from '../../panel.js';
import { menu, daybreakLabel } from '../../v2/shared/menu.js';
import { headerLogo } from '../../v2/shared/logo.js';
import { setup } from '../../talk/index.js';

const LOGO = { heavy: 'breaking-line', light: 'smooth-over-dots', soft: 'two-soft-shapes' };
const FORM = { heavy: () => import('../../talk/looks/first-light.js'), light: () => import('../../talk/looks/both-sides.js'), soft: () => import('../../talk/looks/one-drop.js') };
export const root = document.documentElement;
export const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phone = matchMedia('(max-width: 860px), (pointer: coarse) and (max-width: 1100px)').matches;
// `?film`: time stands still until a test asks for it (see paint.js)
export const FILM = new URLSearchParams(location.search).has('film');

// Call it before anything is made with a spring.
export function shell(hand) {
  feel(hand);
  createPress();
  const top = document.querySelector('[data-top]'), sheet = document.getElementById('sheet');
  const talk = createTalk();
  setup({ look: FORM[hand], button: talk }); // "Let's talk" opens the short contact form out of itself
  // the wide menu's pictures are fetched when somebody comes near the header, and never on a phone
  const nav = top.querySelector('.top__nav'), near = () => { if (nav.offsetWidth) root.classList.add('is-near'); }, panel = createPanel(top, { talk });
  for (const e of ['pointerover', 'touchstart', 'focusin']) top.addEventListener(e, near, { passive: true });
  menu(top, { onOpen(now, was) { near(); panel.show(now, was); } });
  createScreen(top, sheet, { talk });
  daybreakLabel(document.querySelector('.foot [data-now]'));
  const logo = headerLogo(top.querySelector('.logo'), LOGO[hand], { still: FILM });

  // the header goes out of the way on the way down and comes back when the visitor turns round
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - last) < 6) return;
    top.classList.toggle('is-away', y > last && y > innerHeight * 0.6);
    top.classList.toggle('is-solid', y > 40);
    last = y;
  }, { passive: true });
  top.classList.toggle('is-solid', scrollY > 40);

  // the page has opened: the logo and the button come in. `from` is what the button grows out of
  let awake = false;
  const wake = (from) => { if (awake) return; awake = true; root.classList.add('is-awake'); logo.arrive(); talk.enter(from); };
  // whoever goes straight down the page doesn't wait for an opening that is out of sight
  const past = () => { if (scrollY < innerHeight * 0.8) return; removeEventListener('scroll', past); wake(); };
  addEventListener('scroll', past, { passive: true });
  if (!FILM) setTimeout(() => wake(), 6000);
  return { top, talk, wake, get awake() { return awake; } };
}
