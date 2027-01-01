// The real contact page inside the preview: nothing is sent, and links to pages that are not in
// here say so instead of leading nowhere.
import { contact as page } from '../../../contact/page.js';

export function contact(look, name) {
  page(look, name, { delivery: { kind: 'preview' } });
  parent.postMessage({ talk: 'contact', look: look.name }, '*');

  const note = document.createElement('p'); let wait = 0;
  note.className = 'note'; note.setAttribute('role', 'status'); document.body.append(note);
  document.addEventListener('click', (e) => {
    const to = e.target.closest('a[href]')?.getAttribute('href');
    if (!to?.startsWith('/') || e.defaultPrevented) return;
    e.preventDefault();
    if (to === '/') { location.href = './index.html'; return; }
    note.textContent = 'Only the contact page and the short form are in this preview.';
    note.classList.add('is-there'); clearTimeout(wait); wait = setTimeout(() => note.classList.remove('is-there'), 3200);
  });
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
    .note { position: fixed; z-index: 60; left: 50%; bottom: 22px; width: max-content; max-width: min(30em, calc(100vw - 32px)); margin: 0; padding: 12px 18px; border-radius: 14px; background: #eef0f8; color: #14161d; font-size: 14.5px; line-height: 1.4; translate: -50% 24px; opacity: 0; visibility: hidden; transition: opacity .16s, translate .4s cubic-bezier(.3, 1.4, .5, 1), visibility 0s .2s; }
    .note.is-there { opacity: 1; visibility: visible; translate: -50% 0; transition-delay: 0s; }` }));
}
