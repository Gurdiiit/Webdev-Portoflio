// The Elements page at work: puts elements up as they come near, the tray at the foot of the
// screen, the search, the store filter, the store tabs, the edge to drag, and the addresses.
import { raise, lower, isUp, inUse, howMany } from './stage.js';
import { surplus } from './near.js';
import { Spring } from '../spring.js';
import { WORDS } from './markup.js';

const wide = matchMedia('(min-width: 1000px)');
const byId = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- putting elements up and taking them down ----------
   Near the screen they are up, far from it they are down. A phone runs out of memory long
   before it runs out of page, so there is also a limit to how many stand at once. */
export function keepNear(stages) {
  const shown = new Set(); // on the screen, or just about to be
  let was = scrollY, way = 1;
  const off = (s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2 - innerHeight / 2; };
  const trim = () => {
    if (scrollY !== was) { way = scrollY > was ? 1 : -1; was = scrollY; }
    const most = wide.matches ? 16 : 7;
    if (howMany() <= most) return;
    for (const { s } of surplus(stages.filter(isUp).map((s) => ({ s, off: off(s), shown: shown.has(s), used: inUse(s) })), most, way)) lower(s);
  };
  const on = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { shown.add(e.target); raise(e.target); } else shown.delete(e.target); trim(); }, { rootMargin: '12% 0px' });
  const near = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) raise(e.target); trim(); }, { rootMargin: '45% 0px' });
  const far = new IntersectionObserver((list) => { for (const e of list) if (!e.isIntersecting && !inUse(e.target)) lower(e.target); }, { rootMargin: '120% 0px' });
  for (const s of stages) { on.observe(s); near.observe(s); far.observe(s); }
  // coming back from another tab on a phone, whatever is on the screen is put up again
  document.addEventListener('visibilitychange', () => { if (!document.hidden) for (const s of stages) if (shown.has(s)) raise(s); });
}

/* ---------- words and stages come up as they are scrolled to ---------- */
function arrive(blocks) {
  if (calm.matches) return;
  const seen = new IntersectionObserver((list) => {
    let order = 0;
    for (const e of list) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      e.target.style.setProperty('--after', `${Math.min(order++, 6) * 45}ms`);
      e.target.classList.replace('is-below', 'is-in');
    }
  }, { rootMargin: '0px 0px -4% 0px' });
  // what is on the screen already stays as it is
  for (const b of blocks) if (b.getBoundingClientRect().top > innerHeight) { b.classList.add('is-below'); seen.observe(b); }
}

/* ---------- one store at a time, where a version needs the whole width ---------- */
function tabs(page) {
  page.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) turnTo(b.closest('.lb-job'), b.dataset.tab);
  });
}
// `atOnce`: without the turn. While a store is being picked the board before it is already hidden,
// and until the turn was over its place on the page would have no height.
export function turnTo(job, store, atOnce) {
  const next = job.querySelector(`.lb-piece[data-store="${store}"]`), now = job.querySelector('.lb-piece[data-on]');
  if (!next || next === now) return;
  for (const b of job.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed', b.dataset.tab === store);
  const swap = () => { now?.removeAttribute('data-on'); next.setAttribute('data-on', ''); raise(next.querySelector('.lb-stage')); };
  const solo = now && getComputedStyle(next).display === 'none';
  if (!solo || atOnce || calm.matches) { swap(); return; }
  // the board turns over: away on its edge, and back with the next store on it
  const a = now.querySelector('.lb-stage'), b = next.querySelector('.lb-stage');
  b.style.width = a.style.width; b.style.setProperty('--w', a.style.getPropertyValue('--w'));
  a.animate([{ transform: 'perspective(1800px) rotateX(0)' }, { transform: 'perspective(1800px) rotateX(-78deg)', opacity: 0.35 }], { duration: 150, easing: 'cubic-bezier(.5,0,1,.6)' }).finished.then(() => {
    swap();
    const s = new Spring('turn', 78);
    let last = performance.now();
    const step = (t) => { s.step((t - last) / 1000, 0); last = t; b.style.transform = s.still ? '' : `perspective(1800px) rotateX(${s.x.toFixed(2)}deg)`; if (!s.still) requestAnimationFrame(step); };
    b.style.transform = 'perspective(1800px) rotateX(78deg)';
    requestAnimationFrame(step);
  });
}

/* ---------- the edge of a wide stage: drag it, and the element fits itself to a phone ---------- */
const PHONE = 390;
function edges(jobs) {
  for (const job of jobs) for (const piece of job.querySelectorAll('.lb-piece')) {
    const stage = piece.querySelector('.lb-stage'), b = document.createElement('button');
    b.type = 'button'; b.className = 'lb-edge';
    b.setAttribute('role', 'slider'); b.setAttribute('aria-label', 'Width of the screen'); b.setAttribute('aria-valuemin', 340);
    b.innerHTML = `<span>${WORDS.drag}</span>`;
    piece.append(b);
    const full = () => piece.clientWidth;
    const tell = (w, f) => { b.setAttribute('aria-valuemax', f); b.setAttribute('aria-valuenow', w); b.setAttribute('aria-valuetext', w === f ? 'Computer' : `${w} pixels`); };
    const set = (w) => {
      const f = full(), x = Math.round(Math.min(f, Math.max(340, w)));
      const whole = x > f - 24;
      stage.style.width = whole ? '' : `${x}px`;
      piece.style.setProperty('--at', `${whole ? f : x}px`);
      piece.classList.toggle('is-narrow', !whole && x < 750);
      b.firstChild.textContent = whole ? WORDS.drag : `${x} px${x < 500 ? ', phone' : x < 1000 ? ', tablet' : ''}`;
      tell(whole ? f : x, f);
    };
    const glide = (to) => {
      const s = new Spring('land', stage.offsetWidth);
      let last = performance.now();
      const step = (t) => { s.step((t - last) / 1000, to); last = t; set(s.x); if (!s.still) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    tell(innerWidth, innerWidth); // the exact width comes with the first move, so nothing is measured here
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId);
      const x0 = e.clientX, w0 = stage.offsetWidth;
      let moved = false;
      const go = (m) => { if (Math.abs(m.clientX - x0) > 3) moved = true; if (moved) set(w0 + (m.clientX - x0)); };
      const up = () => {
        b.removeEventListener('pointermove', go); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
        // a press by itself goes straight to phone width and back
        if (!moved) glide(w0 < full() - 24 ? full() : PHONE);
        else if (Math.abs(stage.offsetWidth - PHONE) < 34) glide(PHONE);
      };
      b.addEventListener('pointermove', go); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
    b.addEventListener('keydown', (e) => {
      const by = { ArrowLeft: -40, ArrowRight: 40, PageDown: -200, PageUp: 200 }[e.key];
      if (by) { e.preventDefault(); set(stage.offsetWidth + by); }
      if (e.key === 'Home') { e.preventDefault(); glide(PHONE); }
      if (e.key === 'End' || e.key === 'Escape') { e.preventDefault(); glide(full()); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); glide(stage.offsetWidth < full() - 24 ? full() : PHONE); }
    });
    addEventListener('resize', () => { if (!stage.style.width) piece.style.setProperty('--at', `${full()}px`); else set(Math.min(stage.offsetWidth, full())); }, { passive: true });
  }
}

/* ---------- the page ---------- */
// A look listens in with `onOnly(store)`, when one project is picked ('' for all), and with
// `onHere(group)`, when another group is being read.
export function elementsPage({ page = document.querySelector('[data-elements]'), onOnly = () => {}, onHere = () => {} } = {}) {
  if (!page) return;
  const jobs = [...page.querySelectorAll('.lb-job')], groups = [...page.querySelectorAll('.lb-group')], pieces = [...page.querySelectorAll('.lb-piece')];
  const tray = document.querySelector('[data-tray]'), panel = tray.querySelector('[data-panel]'), field = tray.querySelector('input');
  const said = document.querySelector('[data-said]');
  const say = (text) => { said.textContent = text; said.classList.remove('is-on'); void said.offsetWidth; said.classList.add('is-on'); clearTimeout(say.t); say.t = setTimeout(() => said.classList.remove('is-on'), 1900); };

  keepNear(pieces.map((p) => p.querySelector('.lb-stage')));
  arrive([...page.querySelectorAll('.lb-say, .lb-intro .lb-index, .lb-head, .lb-words, .lb-tabs, .lb-piece')]);
  tabs(page);
  edges(jobs.filter((j) => j.matches('.lb-job--wide')));

  /* which stores are shown */
  const url = () => new URL(location.href);
  function only(store, quiet) {
    const was = page.dataset.only || '';
    if (store === was) return;
    if (store) page.dataset.only = store; else delete page.dataset.only;
    for (const j of jobs) {
      let n = 0;
      for (const p of j.querySelectorAll('.lb-piece')) { p.hidden = Boolean(store) && p.dataset.store !== store; if (!p.hidden) n++; }
      j.hidden = !n;
      j.querySelector('.lb-row').dataset.n = n;
      if (n && j.querySelector('[data-tab]') && store) turnTo(j, store, true);
      const t = j.querySelector('.lb-tabs'); if (t) t.hidden = Boolean(store);
    }
    for (const g of groups) g.hidden = !g.querySelector('.lb-job:not([hidden])') && !(g.id === 'buttons' && !store);
    for (const b of document.querySelectorAll('[data-only]')) if (b.matches('button')) b.setAttribute('aria-pressed', b.dataset.only === store);
    for (const i of document.querySelectorAll('[data-count]')) { const n = jobs.filter((j) => !j.hidden && groupOf(j) === i.dataset.count).length; i.textContent = n; i.closest('li').hidden = !n; }
    for (const o of document.querySelectorAll('.lb-index')) o.style.setProperty('--rows', Math.ceil(o.querySelectorAll('li:not([hidden]) [data-count]').length / 2));
    if (!quiet) {
      const u = url(); if (store) u.searchParams.set('store', store); else u.searchParams.delete('store');
      history.replaceState(null, '', u);
      if (!calm.matches) page.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    look();
    onOnly(store);
  }
  const groupOf = (job) => job.closest('.lb-group')?.id ?? 'buttons';

  /* going to an element, or to one store's version of it */
  function go(hash, { smooth = true, note = true } = {}) {
    const [id, store] = decodeURIComponent(hash.replace(/^#/, '')).split('/');
    const at = id && byId(id);
    if (!at || !page.contains(at)) return false;
    if (at.hidden || at.closest('[hidden]')) only('');
    let p = null;
    if (store && at.matches('.lb-job')) {
      p = at.querySelector(`.lb-piece[data-store="${CSS.escape(store)}"]`);
      if (p) {
        turnTo(at, store);
        const row = p.parentElement;
        if (row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: p.offsetLeft - row.offsetLeft - parseFloat(getComputedStyle(row).paddingLeft), behavior: 'instant' });
      }
    }
    const head = (parseFloat(getComputedStyle(page).getPropertyValue('--head')) || 76) + 14, floor = innerHeight - 84;
    let top = at.getBoundingClientRect().top + scrollY - head;
    if (p) { // on a phone the fifth small frame would lie below the screen: then as far down as it takes
      const r = p.getBoundingClientRect(), y = r.top + scrollY;
      if (y + r.height / 2 - top > floor) top = Math.min(y - head, y + r.height - floor);
    }
    scrollTo({ top, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });
    if (note && at.matches('.lb-job')) { at.classList.remove('is-found'); void at.offsetWidth; at.classList.add('is-found'); }
    return true;
  }
  page.addEventListener('click', (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      const u = url(); u.search = ''; u.hash = copy.dataset.copy;
      history.replaceState(null, '', `#${copy.dataset.copy}`);
      navigator.clipboard?.writeText(u.href).then(() => say('Address copied'), () => say('The address is in the bar above'));
      return;
    }
    const b = e.target.closest('button[data-only]');
    if (b) only(b.dataset.only === page.dataset.only ? '' : b.dataset.only);
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-go]');
    if (!a) return;
    e.preventDefault();
    shut();
    history.replaceState(null, '', a.getAttribute('href'));
    go(a.getAttribute('href'));
  });
  addEventListener('hashchange', () => go(location.hash));

  /* the tray */
  const bar = tray.querySelector('.lb-bar'), now = tray.querySelector('[data-now]'), way = tray.querySelector('[data-way]');
  const found = tray.querySelector('[data-found]'), browse = tray.querySelector('[data-browse]'), list = found.querySelector('ol'), none = found.querySelector('p');
  const isOpen = () => !panel.hidden;
  function open(where) {
    panel.hidden = false;
    tray.classList.add('is-open'); tray.classList.remove('is-done');
    for (const b of bar.querySelectorAll('[data-open]')) b.setAttribute('aria-expanded', 'true');
    if (!calm.matches) {
      const s = new Spring('land', 0); let last = performance.now();
      const step = (t) => { s.step((t - last) / 1000, 1); last = t; panel.style.transform = s.still ? '' : `translateY(${((1 - s.x) * 26).toFixed(2)}px) scale(${(0.94 + 0.06 * s.x).toFixed(4)})`; panel.style.opacity = Math.min(1, s.x * 1.6); if (!s.still && isOpen()) requestAnimationFrame(step); else panel.style.transform = panel.style.opacity = ''; };
      panel.style.opacity = 0; requestAnimationFrame(step);
    }
    if (where === 'find' || wide.matches) field.focus({ preventScroll: true });
  }
  function shut(back) {
    if (!isOpen()) return;
    panel.hidden = true;
    tray.classList.remove('is-open');
    field.value = ''; search();
    for (const b of bar.querySelectorAll('[data-open]')) b.setAttribute('aria-expanded', 'false');
    if (back) bar.querySelector('[data-open]').focus({ preventScroll: true });
    look();
  }
  tray.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) return isOpen() ? shut() : open(b.dataset.open);
    if (e.target.closest('[data-shut]')) return shut(true);
    const s = e.target.closest('button[data-only]');
    if (s) { const top = page.querySelector('.lb-group:not([hidden])'); only(s.dataset.only); shut(); if (scrollY > innerHeight && top) go(`#${page.querySelector('.lb-group:not([hidden])').id}`, { note: false, smooth: false }); }
  });
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !tray.contains(e.target)) shut(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { shut(true); return; }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.composedPath()[0]?.tagName || '');
    if (e.key === '/' && !typing && !isOpen()) { e.preventDefault(); open('find'); }
  });

  /* search: every word has to be somewhere in the name, its other names or its stores */
  const book = jobs.map((j) => ({ id: j.id, name: j.querySelector('.lb-name').firstChild.data.trim(), does: j.querySelector('.lb-does').textContent, find: j.dataset.find }));
  function search() {
    const words = field.value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    found.hidden = !words.length; browse.hidden = Boolean(words.length);
    if (!words.length) return;
    const hits = book.map((b) => {
      let score = 0;
      for (const w of words) {
        if (b.name.toLowerCase().startsWith(w)) score += 6; else if (` ${b.name.toLowerCase()}`.includes(` ${w}`)) score += 4; else if (` ${b.find}`.includes(` ${w}`)) score += 3; else if (b.find.includes(w)) score += 1; else if (b.does.toLowerCase().includes(w)) score += 0.5; else return null;
      }
      return { ...b, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 7);
    list.replaceChildren(...hits.map((h) => {
      const li = document.createElement('li'), a = document.createElement('a'), n = document.createElement('b'), d = document.createElement('span');
      a.href = `#${h.id}`; a.dataset.go = h.id; n.textContent = h.name; d.textContent = h.does;
      a.append(n, d); li.append(a);
      return li;
    }));
    none.hidden = Boolean(hits.length);
  }
  field.addEventListener('input', search);
  field.addEventListener('keydown', (e) => {
    const links = [...list.querySelectorAll('a')];
    if (e.key === 'Enter') { e.preventDefault(); links[0]?.click(); }
    if (e.key === 'ArrowDown' && links.length) { e.preventDefault(); links[0].focus(); }
  });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const links = [...list.querySelectorAll('a')], i = links.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
    (i < 0 ? field : links[Math.min(i, links.length - 1)]).focus();
  });

  /* where on the page we are: the group's name in the tray, and the line of light that grows */
  // While a look's own opening or end is on the screen the tray has nothing to say, and stays away.
  const opening = page.querySelector('.lb-open'), last = page.querySelector('.lb-end');
  const idle = () => opening?.getBoundingClientRect().bottom > innerHeight * 0.66 || last?.getBoundingClientRect().top < innerHeight * 0.55;
  let due = false, name = '';
  function look() {
    due = false;
    tray.classList.toggle('is-done', !isOpen() && idle() && !tray.querySelector(':focus-visible'));
    const line = innerHeight * 0.42;
    let here = null;
    for (const g of groups) if (!g.hidden && g.getBoundingClientRect().top < line) here = g;
    const text = here ? here.dataset.group : groups.find((g) => !g.hidden)?.dataset.group ?? '';
    if (text !== name) {
      name = text;
      now.textContent = text;
      if (!calm.matches && here) now.animate([{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' });
      for (const a of document.querySelectorAll('a[data-go]')) a.classList.toggle('is-here', here !== null && a.dataset.go === here.id);
      for (const g of groups) g.classList.toggle('is-here', g === here);
      onHere(here?.id ?? '');
    }
    const far = document.documentElement.scrollHeight - innerHeight;
    way.style.setProperty('--p', far > 0 ? Math.min(1, scrollY / far).toFixed(4) : 0);
  }
  addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(look); } }, { passive: true });
  look();

  /* an address that names a store or an element */
  const start = url().searchParams.get('store');
  if (start && page.querySelector(`button[data-only="${CSS.escape(start)}"]`)) only(start, true);
  if (location.hash.length > 1) requestAnimationFrame(() => go(location.hash, { smooth: false }));

  return { only, go, open, shut };
}
