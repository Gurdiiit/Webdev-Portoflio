// How the page is dressed is this one line: first-light, both-sides or one-drop (.page.js).
// The colours and typefaces round the form (contact.css) go with it.
import look from '../src/talk/looks/first-light.page.js';
import { contactPage } from '../src/talk/page.js';

const main = document.querySelector('[data-talk-page]'), top = document.querySelector('.top');
contactPage(main, look);

// The header leaves on the way down and is back on the first scroll up, and the form is told.
let last = 0;
addEventListener('scroll', () => {
  const y = Math.max(0, scrollY), away = y > 120 && y > last;
  if (Math.abs(y - last) < 6) return;
  last = y;
  top.classList.toggle('is-away', away);
  main.style.setProperty('--tk-head', away ? '0px' : '');
}, { passive: true });
