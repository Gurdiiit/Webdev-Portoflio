import { contactPage } from '../../../src/talk/page.js';

export function contact(look) {
  const main = document.querySelector('[data-talk-page]'), top = document.querySelector('.top');
  contactPage(main, { ...look, delivery: { kind: 'preview' } });
  parent.postMessage({ talk: 'contact', look: look.name }, '*');
  let last = 0;
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), away = y > 120 && y > last;
    if (Math.abs(y - last) < 6) return;
    last = y;
    top.classList.toggle('is-away', away);
    main.style.setProperty('--tk-head', away ? '0px' : '');
  }, { passive: true });
}
