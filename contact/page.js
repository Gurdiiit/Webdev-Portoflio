// Everything on a contact page that is not the form: the hand its springs have, the logo, and
// the header with its menu, as on every other page. The form is src/talk/page.js.
import { feel } from '../src/spring.js';
import { createPanel, createScreen } from '../src/panel.js';
import { menu, daybreakLabel } from '../src/v2/shared/menu.js';
import { headerLogo } from '../src/v2/shared/logo.js';
import { contactPage } from '../src/talk/page.js';
import { useLink } from '../src/talk/brief.js';
import { heading } from './heading.js';

const HAND = { 'first-light': 'heavy', 'both-sides': 'light', 'one-drop': 'soft' };
const LOGO = { 'first-light': 'breaking-line', 'both-sides': 'smooth-over-dots', 'one-drop': 'two-soft-shapes' };

// `look` is one of src/talk/looks/*.page.js, `delivery` how a message leaves (src/talk/deliver.js)
export function contact(look, name, { delivery } = {}) {
  feel(HAND[name]);
  const main = document.querySelector('[data-talk-page]'), top = document.querySelector('[data-top]'), screen = document.getElementById('sheet');
  // the wide menu's pictures are fetched when somebody comes near the header, not with the page,
  // and never on a phone, which has a menu of its own
  const nav = top.querySelector('.top__nav'), near = () => { if (nav.offsetWidth) document.documentElement.classList.add('is-near'); };
  // (pointerover, not pointerenter: a pointer that was already resting there when the page came never enters)
  for (const e of ['pointerover', 'touchstart', 'focusin']) top.addEventListener(e, near, { passive: true });
  const panel = createPanel(top), menus = menu(top, { onOpen(now, was) { near(); panel.show(now, was); } });
  createScreen(top, screen);
  daybreakLabel(document.querySelector('[data-now]'));
  headerLogo(top.querySelector('.logo'), LOGO[name]).arrive();
  // page.css holds the heading back for a moment; if that is over, it is there and stays
  const title = main.querySelector('.tk-intro__title'), fresh = getComputedStyle(title).visibility === 'hidden';
  heading(title, name, fresh);
  document.documentElement.classList.add('is-dressed');

  const form = contactPage(main, { ...look, delivery });

  // The header leaves on the way down and is back on the first scroll up. The form is told, so
  // that what stands still in it moves up into the room.
  let last = scrollY;
  const scrolled = () => {
    const y = Math.max(0, scrollY), away = y > 120 && y > last;
    if (y && Math.abs(y - last) < 6) return;
    last = y;
    top.classList.toggle('is-away', away); top.classList.toggle('is-solid', y > 12);
    main.style.setProperty('--tk-head', away ? '0px' : '');
  };
  addEventListener('scroll', scrolled, { passive: true }); scrolled();

  // Links to this page do their work here: "Not sure which one?" in the menu gives that answer,
  // "Contact" and "Privacy" in the footer travel there.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    const to = new URL(a.href);
    if (to.pathname !== location.pathname || to.origin !== location.origin) return;
    if (to.hash) { const html = document.documentElement; html.style.scrollBehavior = 'smooth'; setTimeout(() => { html.style.scrollBehavior = ''; }, 900); return; }
    if (!to.search) return;
    e.preventDefault(); menus.close();
    useLink(form.brief, to.search);
    const ask = form.brief.get('need').includes('other') && main.querySelector('[data-slot="problem"]');
    (ask || main.querySelector('[data-group="need"]')).scrollIntoView({ block: ask ? 'center' : 'start', behavior: 'smooth' });
  });
  return { ...form, top };
}
