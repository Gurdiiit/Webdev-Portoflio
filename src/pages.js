// A page for each project. It opens over the home page from the project's card:
// the card's window grows to fill the screen, then the page arrives. The address
// changes to #work-<id> (plain names, so hosts that only pass simple anchors keep the link), so Back closes it and a page can be linked to directly.
import gsap from 'gsap';
import './pages.css';
import { PROJECTS } from './projects.js';
import { mountMini } from './sites/index.js';
import { img as siteImg } from './sites/kit.js';

const shots = import.meta.glob('./pages/img/*.webp', { eager: true, query: '?url', import: 'default' });
const shot = (id, name) => shots[`./pages/img/${id}-${name}.webp`];
const GROUND = { khadi: '#fbf8f2', tanjore: '#f5f5f4', shiva: '#0d2325', crsr: '#f8fafb', woodizm: '#e9dfcb' };
const dark = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140; };
const two = (n) => String(n).padStart(2, '0');

function render(p, index) {
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const [a, b, c, phone] = p.shots;
  const fig = (s, cls, w, h) => `<figure class="shot ${cls}" data-in><img src="${shot(p.id, s[0])}" alt="${p.name}: ${s[1]}" width="${w}" height="${h}" loading="lazy" decoding="async"><figcaption class="label">${s[1]}</figcaption></figure>`;
  return `
<article class="pp" data-material="${p.material}">
  <header class="pp__bar">
    <a class="pill pill--soft" href="#work" data-close><i class="dot"></i> All work</a>
    <p class="label"><span>${two(index + 1)}</span> of ${two(PROJECTS.length)}</p>
    <a class="pill pill--ink" href="#work-${next.id}">Next <i class="dot"></i></a>
  </header>
  <section class="pp__head">
    <h1 data-in>${p.name}</h1>
    <p class="pp__line" data-in>${p.line}</p>
    <dl class="pp__facts" data-in>
      <div><dt>Role</dt><dd>${p.role}</dd></div>
      <div><dt>Platform</dt><dd>${p.kind}</dd></div>
      <div><dt>Status</dt><dd class="status">${p.status}</dd></div>
    </dl>
  </section>
  <section class="pp__stage" data-in>
    <div class="pp__slab"><div class="pp__window" data-live></div></div>
    <p class="pp__hint label"><span>Live</span> This is a working miniature built from the site's real parts. Press its buttons.</p>
  </section>
  <section class="pp__story">
    <div data-in><h2 class="label"><span>(a)</span> The problem</h2><p class="pp__big">${p.problem}</p></div>
    <div data-in><h2 class="label"><span>(b)</span> What the work shows</h2><ol class="pp__built">${p.built.map((t) => `<li>${t}</li>`).join('')}</ol></div>
  </section>
  <section class="pp__system">
    <div data-in><h2 class="label"><span>(c)</span> Colour</h2>
      <ul class="pp__swatches">${p.colours.map(([n, h]) => `<li style="background:${h};color:${dark(h) ? '#fff' : '#111'}"><b>${n}</b><span>${h}</span></li>`).join('')}</ul>
      ${p.textures.length ? `<ul class="pp__tex">${p.textures.map((t) => `<li style="background-image:url(${siteImg(t)})"></li>`).join('')}</ul>` : ''}
    </div>
    <div data-in><h2 class="label"><span>(d)</span> Type</h2>
      <ul class="pp__type">${p.type.map(([n, r, f, s]) => `<li><span style="font:${f}">${s}</span><small>${n}<br>${r}</small></li>`).join('')}</ul>
    </div>
  </section>
  <section class="pp__shots">
    <h2 class="label" data-in><span>(e)</span> The real pages</h2>
    ${fig(a, 'shot--a', 1440, 900)}${fig(b, 'shot--b', 1440, 900)}${fig(c, 'shot--b', 1440, 900)}
    ${fig(phone, 'shot--phone', 390, 844)}
    <div class="pp__credit" data-in><h2 class="label"><span>(f)</span> Credit and status</h2><p>${p.credit}</p></div>
  </section>
  <a class="pp__next" href="#work-${next.id}" data-in><span class="label">Next project</span><strong>${next.name}</strong><em>${next.line}</em></a>
</article>`;
}

export function createProjects({ host, windowRect, onToggle }) {
  const title = document.title;
  const veil = document.createElement('i');
  veil.className = 'project__veil';
  host.append(veil);
  let current = null, mini = null, tl = null;

  const clear = () => { if (mini) { mini.destroy(); mini = null; } host.querySelector('.pp')?.remove(); };
  const fill = (p) => {
    clear();
    host.insertAdjacentHTML('beforeend', render(p, PROJECTS.indexOf(p)));
    host.scrollTop = 0;
    host.querySelectorAll('[data-in]').forEach((el, i) => el.style.setProperty('--d', Math.min(i, 5)));
    mini = mountMini(host.querySelector('[data-live]'), p.id, { interactive: true });
    document.title = `${p.name} · ${title}`;
    host.querySelector('[data-close]').focus({ preventScroll: true });
  };

  function open(id) {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p || current === id) return;
    const first = !current;
    current = id;
    if (tl) tl.kill();
    gsap.killTweensOf(host);
    host.style.opacity = '';
    host.hidden = false;
    document.documentElement.classList.add('is-project');
    onToggle(true);
    const r = first ? windowRect(id) : null;
    const W = window.innerWidth, H = window.innerHeight;
    veil.style.background = GROUND[id];
    tl = gsap.timeline();
    if (r) {
      // from the card: its window grows to fill the screen
      host.classList.add('is-entering');
      tl.set(veil, { display: 'block', opacity: 1, left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: 10 })
        .to(veil, { left: 0, top: 0, width: W, height: H, borderRadius: 0, duration: 0.85, ease: 'expo.inOut' });
    } else {
      tl.set(veil, { display: 'block', left: 0, top: 0, width: W, height: H, borderRadius: 0, opacity: first ? 1 : 0 })
        .to(veil, { opacity: 1, duration: first ? 0 : 0.35, ease: 'power2.out' });
    }
    tl.add(() => { host.classList.remove('is-entering'); fill(p); })
      .to(veil, { opacity: 0, duration: 0.6, ease: 'power2.out' }, '+=0.08')
      .set(veil, { display: 'none' });
  }

  function close() {
    if (!current) return;
    current = null;
    if (tl) tl.kill();
    document.title = title;
    document.documentElement.classList.remove('is-project');
    onToggle(false);
    gsap.to(host, { opacity: 0, duration: 0.4, ease: 'power2.out', onComplete: () => { host.hidden = true; host.style.opacity = ''; host.classList.remove('is-entering'); gsap.set(veil, { display: 'none' }); clear(); } });
  }

  const route = () => {
    const m = location.hash.match(/^#work-([a-z]+)$/);
    if (m && PROJECTS.some((p) => p.id === m[1])) open(m[1]);
    else close();
  };
  // leaving by the page's own controls: the address goes back to the work list without a jump
  const leave = () => {
    if (!current) return;
    try { history.pushState(null, '', '#work'); close(); } catch (e) { location.hash = '#work'; }
  };
  window.addEventListener('hashchange', route);
  host.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) { e.preventDefault(); leave(); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current) leave(); });
  route();

  return { open, close, leave, get current() { return current; } };
}
