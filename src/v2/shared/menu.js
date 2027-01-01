// How the menu behaves, in any look: a mouse resting on the word for 0.3 s opens it, and a press with
// it goes to the page, however soon it comes. A finger or the Enter key opens the menu first, and the
// next press goes. It closes half a second after the pointer has left, on Escape, or on a press
// outside. The words themselves are real links, so they work before this file arrives.
export function menu(top, { onOpen = () => {}, onItem = () => {} } = {}) {
  const items = [...top.querySelectorAll('[data-menu]')]; let open = null, wait = 0;
  // the menu's pictures are fetched when somebody comes near the header, not with the page (base.css)
  const near = () => { document.documentElement.classList.add('is-near'); removeEventListener('pointermove', close); }, close = (e) => { if (e.pointerType === 'mouse' && e.clientY < 220) near(); };
  addEventListener('pointermove', close, { passive: true });
  for (const e of ['pointerenter', 'focusin']) top.addEventListener(e, near, { once: true, passive: true });
  const set = (m) => {
    if (m === open) return; const was = open; open = m;
    for (const i of items) { const on = i === m; i.classList.toggle('is-open', on); i.querySelector('.top__link').setAttribute('aria-expanded', on); }
    top.classList.toggle('has-menu', !!m); top.classList.toggle('is-swap', !!(m && was)); onOpen(m, was);
  };
  const soon = (m, s) => { clearTimeout(wait); wait = setTimeout(() => set(m), s * 1000); };
  for (const m of items) {
    const word = m.querySelector('.top__link');
    word.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') soon(m, open ? .12 : .3); });
    m.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && open === m) clearTimeout(wait); });
    m.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') soon(null, .5); });
    // goes: this press leads to the page, also while the menu is shut (src/site/ways.js asks). On that page itself it opens the menu.
    const by = (e) => { word.goes = e.pointerType === 'mouse' && word.getAttribute('aria-current') !== 'page'; };
    word.addEventListener('pointerover', by); word.addEventListener('pointerdown', by); word.addEventListener('pointerleave', () => { word.goes = false; });
    word.addEventListener('click', (e) => { if (word.goes) clearTimeout(wait); else if (open !== m && !e.defaultPrevented) { e.preventDefault(); clearTimeout(wait); set(m); } });
    m.addEventListener('keydown', (e) => {
      const all = [word, ...m.querySelectorAll('.mm-panel a')], k = all.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (open !== m) set(m); requestAnimationFrame(() => all[Math.min(all.length - 1, k + 1)].focus()); }
      if (e.key === 'ArrowUp') { e.preventDefault(); all[Math.max(0, k - 1)].focus(); }
    });
    m.addEventListener('focusout', (e) => { if (open === m && e.relatedTarget && !m.contains(e.relatedTarget)) set(null); });
    // the picture follows the column, or the line, under the pointer
    for (const c of m.querySelectorAll('[data-shows]')) {
      const show = () => { for (const p of m.querySelectorAll('[data-pic]')) p.classList.toggle('is-on', p.dataset.pic.split(' ').includes(c.dataset.shows)); for (const a of m.querySelectorAll('.mm-item')) a.classList.toggle('is-lit', a.dataset.shows === c.dataset.shows); };
      c.addEventListener('pointerenter', show); c.addEventListener('focusin', show);
    }
    m.querySelector('.mm-panel')?.addEventListener('click', (e) => { if (e.target.closest('a') && !e.metaKey && !e.ctrlKey && !e.shiftKey) { clearTimeout(wait); set(null); } }); // it makes room for what was picked, also when that is on this page
    for (const a of m.querySelectorAll('.mm-item, .mm-job')) { a.addEventListener('pointerenter', () => onItem(a, true)); a.addEventListener('pointerleave', () => onItem(a, false)); }
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { const w = open.querySelector('.top__link'); set(null); w.focus(); } });
  addEventListener('pointerdown', (e) => { if (open && !open.contains(e.target)) set(null); });

  // on a phone: a full screen, three groups that open in place
  const burger = top.querySelector('.burger'), sheet = document.getElementById('sheet'), root = document.documentElement;
  let leaving = false; // the page behind it is being left: it stays up until something has closed over both
  const word = (on) => { burger.setAttribute('aria-expanded', on); top.classList.toggle('has-sheet', on); };
  const toggle = (on) => {
    word(on); root.classList.toggle('is-sheet', on);
    leaving = false; clearTimeout(sheet.wait);
    if (on) { sheet.hidden = false; void sheet.offsetWidth; sheet.classList.add('is-in'); } else { sheet.classList.remove('is-in'); sheet.wait = setTimeout(() => { sheet.hidden = true; }, 420); }
  };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { toggle(false); burger.focus(); } });
  const groups = [...sheet.querySelectorAll('.sheet__group')];
  for (const g of groups) g.querySelector('button').addEventListener('click', () => {
    const was = g.classList.contains('is-open');
    for (const o of groups) { const on = o === g && !was; o.classList.toggle('is-open', on); o.querySelector('button').setAttribute('aria-expanded', on); }
  });
  sheet.addEventListener('click', (e) => { if (e.target.closest('a') && !leaving) toggle(false); });
  return {
    set, get open() { return open; }, close: () => { set(null); toggle(false); },
    /** a link in one of the two was pressed and leads to another page: the phone's sheet goes with the page it lies on, so nobody sees that again */
    leave: () => { if (sheet.hidden) return set(null); leaving = true; word(false); },
  };
}

// "It's daybreak in Lisbon, 07:47." Always true. For about a tenth of the day no city of the list has its
// daybreak: then the line stays empty, and keeps its room, or the foot of the page would jump as one reaches it.
export async function daybreakLabel(el) {
  if (!el) return; el.hidden = false; el.textContent = '\u00a0'; // its line is kept free; it is worked out as the end of the page comes near, and only while it can be read
  let near = false, now = null; const write = () => { if (!near) return; const d = now(); el.textContent = d ? `It’s daybreak in ${d.city}, ${d.time}.` : '\u00a0'; };
  new IntersectionObserver(async ([e]) => { near = e.isIntersecting; if (!near) return; now ||= (await import('./daybreak-now.js')).daybreakNow; write(); }, { rootMargin: '700px 0px' }).observe(el.parentElement);
  setInterval(() => now && write(), 30000);
}
