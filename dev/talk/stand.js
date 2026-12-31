// ?look=first-light|both-sides|one-drop, ?way=preview|apps|web3forms|post
import { setup, openTalk, prepare } from '../../src/talk/index.js';
import { createTalk } from '../../src/talk-button.js';
import { feel } from '../../src/spring.js';
import '../../src/talk-looks.css';

const q = new URLSearchParams(location.search), name = q.get('look');
const looks = import.meta.glob('../../src/talk/looks/{first-light,both-sides,one-drop}.js');
const pages = import.meta.glob('../../src/talk/looks/*.page.js');
if (name) document.documentElement.dataset.look = name;
const delivery = { kind: q.get('way') || 'preview', key: q.get('key') || undefined };
if (name) feel({ 'first-light': 'heavy', 'both-sides': 'light', 'one-drop': 'soft' }[name]);
for (const a of document.querySelectorAll('[data-stay]')) a.search = location.search;

const page = document.querySelector('[data-talk-page]'), nav = document.querySelector('.s-nav');
let button = null;
if (page) {
  const [{ contactPage }, look] = await Promise.all([import('../../src/talk/page.js'), name ? pages[`../../src/talk/looks/${name}.page.js`]() : {}]);
  window.talk = contactPage(page, { ...look.default, delivery });
  window.brief = window.talk.brief;
} else {
  button = createTalk({ href: '/contact/' });
  button.el.classList.add('s-talk'); setTimeout(() => button.enter(), 60);
  setup({ look: name ? looks[`../../src/talk/looks/${name}.js`] : undefined, delivery, button });
  prepare().then((form) => { window.brief = form.brief; });
}

let last = 0;
addEventListener('scroll', () => {
  const y = Math.max(0, scrollY), away = y > 120 && y > last;
  if (Math.abs(y - last) < 6) return;
  last = y;
  nav.classList.toggle('is-off', away);
  page?.style.setProperty('--tk-head', away ? '0px' : '');
}, { passive: true });
Object.assign(window, { openTalk, button });
document.documentElement.classList.add('is-set');
