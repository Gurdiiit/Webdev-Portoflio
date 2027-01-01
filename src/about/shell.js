// What an About page takes from the rest of the site, wired in one place: the header and its
// menu, the moving logo, the hand every spring has, presses, and the one lime button.
import { feel } from '../spring.js';
import { createPress } from '../press.js';
import { createTalk } from '../talk-button.js';
import { createPanel, createScreen } from '../panel.js';
import { menu, daybreakLabel } from '../v2/shared/menu.js';
import { headerLogo } from '../v2/shared/logo.js';
import '../talk-looks.css';

const LOOKS = { heavy: 'breaking-line', light: 'smooth-over-dots', soft: 'two-soft-shapes' };
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Call it before anything is made with a spring. `stays()` says when the header keeps its place on
// the way down, for a page that has something hanging under it.
export function shell(hand, stays = () => false) {
  feel(hand);
  createPress();
  const top = document.querySelector('[data-top]'), sheet = document.getElementById('sheet');
  // what lies under the header is as good as gone: the button leaves before it gets there
  const talk = createTalk({ words: 'Let’s talk', href: '/contact/', header: () => top.offsetHeight });
  // the menu's pictures are fetched when somebody comes near the header, not with the page
  const near = () => document.documentElement.classList.add('is-near');
  for (const e of ['pointerenter', 'touchstart', 'focusin']) top.addEventListener(e, near, { once: true, passive: true });
  menu(top, { onOpen: createPanel(top, { talk }).show });
  createScreen(top, sheet, { talk });
  daybreakLabel(document.querySelector('[data-now]'));
  headerLogo(top.querySelector('.logo'), LOOKS[hand]).arrive();
  document.documentElement.classList.add('is-dressed');

  // It goes out of the way on the way down and comes back as soon as the visitor turns round.
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - last) < 6) return;
    top.classList.toggle('is-away', y > last && y > innerHeight * 0.6 && !stays()); top.classList.toggle('is-solid', y > 40); last = y;
  }, { passive: true });

  // The button leaves while a phone's keyboard is up. With a mouse there is none, and at the end
  // of the page it stands beside the field it belongs to: there it stays.
  document.querySelectorAll('input[data-brand-field]').forEach((el) => { if (mouse || el.closest('[data-end]')) el.addEventListener('focusin', (e) => e.stopPropagation()); });
  return { talk, top };
}
