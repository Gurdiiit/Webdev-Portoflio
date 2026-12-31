import { setup, openTalk, brief } from '../../src/talk/index.js';
import { pressable } from '../../src/talk/motion.js';

const q = new URLSearchParams(location.search), name = q.get('look');
const looks = import.meta.glob('../../src/talk/looks/{first-light,both-sides,one-drop}.js');
const look = name ? (await looks[`../../src/talk/looks/${name}.js`]()).default : {};
if (name) document.documentElement.dataset.look = name;
const delivery = { kind: q.get('way') || 'preview', key: q.get('key') || undefined };
setup({ ...look, delivery });
for (const a of document.querySelectorAll('[data-stay]')) a.search = location.search;

const page = document.querySelector('[data-talk-page]'), nav = document.querySelector('.s-nav');
if (page) {
  const { contactPage } = await import('../../src/talk/page.js');
  window.talk = contactPage(page, brief, { ...look, delivery });
}
document.querySelectorAll('.s-talk').forEach((el) => pressable(el, look.moves));

let last = 0;
addEventListener('scroll', () => {
  const y = Math.max(0, scrollY), away = y > 120 && y > last;
  if (Math.abs(y - last) < 6) return;
  last = y;
  nav.classList.toggle('is-off', away);
  page?.style.setProperty('--tk-head', away ? '0px' : '');
}, { passive: true });
Object.assign(window, { openTalk, brief });
document.documentElement.classList.add('is-set');
