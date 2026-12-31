// Three designs in one frame. The switch keeps the place: whoever is on the contact page
// stays on the contact page when the design changes.
import { slideTo } from '../../../src/talk/motion.js';

const frame = document.querySelector('iframe'), track = document.querySelector('.track'), thumb = document.querySelector('.thumb'), all = [...track.querySelectorAll('input')];
let at = 'index';
const slide = (now) => { const i = all.findIndex((r) => r.checked), w = track.clientWidth / 3; slideTo(thumb, i * w + 3, (i + 1) * w - 3, { now }); };
addEventListener('message', (e) => {
  if (e.source !== frame.contentWindow || !e.data?.talk) return;
  at = e.data.talk === 'contact' ? 'contact' : 'index';
  frame.classList.remove('is-turning');
  // back and forward inside the frame move the switch too
  const now = all.find((r) => r.value === e.data.look); if (now && !now.checked) { now.checked = true; slide(); }
});
track.addEventListener('change', () => {
  const now = all.find((r) => r.checked);
  slide();
  frame.classList.add('is-turning');
  frame.title = now.parentElement.textContent.trim();
  setTimeout(() => { frame.src = `./${now.value}/${at}.html`; }, 160);
  setTimeout(() => frame.classList.remove('is-turning'), 1600); // never left dark
});
slide(true); addEventListener('resize', () => slide(true));
document.fonts?.ready.then(() => slide(true));
