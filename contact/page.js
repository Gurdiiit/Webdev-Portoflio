// Everything on a contact page that is not the form: the heading, and what the header and the links
// have to know about the form. The frame is the one every page has (src/site/head.js), without the
// travelling button. The form is src/talk/page.js.
import { arriving, head } from '../src/site/head.js';
import { contactPage } from '../src/talk/page.js';
import { useLink } from '../src/talk/brief.js';
import { heading } from './heading.js';

// `look` is one of src/talk/looks/*.page.js, `delivery` how a message leaves (src/talk/deliver.js)
export function contact(look, name, { delivery } = {}) {
  const main = document.querySelector('[data-talk-page]');
  // The form is told when the header leaves, so that what stands still in it moves up into the room. It
  // leaves sooner than elsewhere: a phone needs the room for the scene and the question under it.
  const { top, menus, logo } = head({ talk: false, from: () => 120, solid: () => 12, moved: (away) => main.style.setProperty('--tk-head', away ? '0px' : '') });
  logo.arrive();
  // page.css holds the heading back for a moment; if that is over, it is there and stays. For somebody
  // who comes from another page of the site it is there at once.
  const title = main.querySelector('.tk-intro__title'), fresh = !arriving && getComputedStyle(title).visibility === 'hidden';
  heading(title, name, fresh);

  const form = contactPage(main, { ...look, delivery });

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
