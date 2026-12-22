// A page for each project. It opens over the home page from the project's card:
// the card's window grows to fill the screen, then the page arrives. The address
// changes to #work-<id> (plain names, so hosts that only pass simple anchors keep the link), so Back closes it and a page can be linked to directly.
import gsap from 'gsap';
import './pages.css';
import { PROJECTS } from './projects.js';
import { ANALYSIS, PROCESS, READ_ON } from './analysis.js';
import { mountMini } from './sites/index.js';
import { img as siteImg } from './sites/kit.js';

const shots = import.meta.glob('./pages/img/*.webp', { eager: true, query: '?url', import: 'default' });
const shot = (id, name) => shots[`./pages/img/${id}-${name}.webp`];
const GROUND = { khadi: '#fbf8f2', tanjore: '#f5f5f4', shiva: '#0d2325', crsr: '#121719', woodizm: '#e9dfcb' };
const dark = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140; };
const two = (n) => String(n).padStart(2, '0');
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };

// the market review: what was there, the problems, the field, the numbers, and the method
const TAGS = { seen: 'Seen on a public page', source: 'Published figure', reading: 'Our reading' };
function research(p) {
  const r = ANALYSIS[p.id];
  if (!r) return '';
  return `
  <section class="pp__research">
    <div class="pp__rhead" data-in>
      <p class="label"><span>(r)</span> The research</p>
      <h2 class="pp__h">The market around it</h2>
      <p class="pp__before">${r.before}</p>
    </div>
    <div class="pp__pains">
      <p class="label" data-in><span>(r.1)</span> Pain points</p>
      <ol>${r.pains.map(([t, x, k], i) => `<li data-in><span class="pp__n">${two(i + 1)}</span><h3>${t}</h3><p>${x}</p><i class="pp__tag" data-k="${k}">${TAGS[k]}</i></li>`).join('')}</ol>
    </div>
    <div class="pp__field" data-in>
      <p class="label"><span>(r.2)</span> The field</p>
      <div class="pp__table" role="table" aria-label="Competitor analysis">
        <div class="pp__row pp__row--h" role="row"><span role="columnheader">Also in the field</span><span role="columnheader">Does well</span><span role="columnheader">Leaves room</span></div>
        ${r.rivals.map(([n, a, b]) => `<div class="pp__row" role="row"><b role="cell">${n}</b><span role="cell">${a}</span><span role="cell">${b}</span></div>`).join('')}
      </div>
      <p class="pp__note">Written after the build, from one reading of public pages and published reports on ${READ_ON}. It is not a full audit, and sites change.</p>
    </div>
    <div class="pp__market">
      ${r.market.map(([v, l, s, u]) => `<figure data-in><b>${v}</b><figcaption>${l}<a href="${u}" target="_blank" rel="noopener noreferrer">${s} · ${host(u)}</a></figcaption></figure>`).join('')}
      <div class="pp__angles" data-in><p class="label"><span>(r.3)</span> The angle</p><ul>${r.angles.map((a) => `<li>${a}</li>`).join('')}</ul></div>
    </div>
  </section>`;
}
const method = () => `
  <section class="pp__method">
    <div data-in><p class="label"><span>(m)</span> How a project runs</p><h2 class="pp__h">Six steps, each with a handover</h2></div>
    <ol>${PROCESS.map(([t, x, d], i) => `<li data-in><span class="pp__n">${two(i + 1)}</span><h3>${t}</h3><p>${x}</p><em>${d}</em></li>`).join('')}</ol>
  </section>`;

function render(p, index) {
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const [a, b, c, phone] = p.shots;
  const letters = 'abcdefghij';
  const fig = (s, cls, w, h) => `<figure class="shot ${cls}" data-in><img src="${shot(p.id, s[0])}" alt="${p.name}: ${s[1]}" width="${w}" height="${h}" loading="lazy" decoding="async"><figcaption class="label">${s[1]}</figcaption></figure>`;
  const sw = p.colours.slice(0, 4).map(([, h]) => `<i style="--c:${h}"></i>`).join('');
  return `
<article class="pp" data-material="${p.material}">
  <header class="pp__bar">
    <a class="pill pill--soft" href="#work" data-close><i class="dot"></i> All work</a>
    <p class="label"><span>${two(index + 1)}</span> of ${two(PROJECTS.length)}</p>
    <a class="pill pill--soft" href="#work-${next.id}">Next <i class="dot"></i></a>
  </header>
  <section class="pp__head">
    <p class="label" data-in><span>(${two(index + 1)})</span> Case study · ${p.kind}</p>
    <h1 data-in>${p.name}</h1>
    <h2 class="pp__headline" data-in>${p.headline || p.line}</h2>
    <dl class="pp__facts" data-in>
      ${p.client ? `<div><dt>Client</dt><dd>${p.client.place}</dd></div>` : ''}
      <div><dt>Role</dt><dd>${p.role}</dd></div>
      <div><dt>Platform</dt><dd>${p.kind}</dd></div>
      <div><dt>Status</dt><dd class="status">${p.status}</dd></div>
    </dl>
  </section>
  <section class="pp__stage" data-in>
    <div class="pp__frame">
      <span class="pp__top"><span>${two(index + 1)}</span><span>${p.line}</span></span>
      <div class="pp__window" data-live></div>
      <span class="pp__foot"><span class="card__swatch" aria-hidden="true">${sw}</span><span>Live miniature, built from the real parts</span></span>
    </div>
  </section>
  ${p.specs ? `<section class="pp__specs">${p.specs.map(([v, l]) => `<div data-in><b>${v}</b><span>${l}</span></div>`).join('')}</section>` : ''}
  <section class="pp__sections">
    ${(p.sections || [{ kicker: 'The problem', title: p.line, text: p.problem }]).map((x, i) => `
    <div class="pp__sec" data-in>
      <p class="label"><span>(${letters[i]})</span> ${x.kicker}</p>
      <h2>${x.title}</h2>
      <p>${x.text}</p>
    </div>`).join('')}
  </section>
  ${research(p)}
  ${p.stack ? `<section class="pp__stack" data-in><p class="label"><span>Stack</span></p><ul>${p.stack.map((t) => `<li>${t}</li>`).join('')}</ul></section>` : ''}
  <section class="pp__story">
    <div data-in><p class="label"><span>(e)</span> Inside the build</p><h2 class="pp__h">Every part, listed</h2></div>
    <ol class="pp__built" data-in>${p.built.map((t) => `<li>${t}</li>`).join('')}</ol>
  </section>
  <section class="pp__system">
    <div data-in><p class="label"><span>(f)</span> Colour</p>
      <ul class="pp__swatches">${p.colours.map(([n, h]) => `<li style="background:${h};color:${dark(h) ? '#fff' : '#111'}"><b>${n}</b><span>${h}</span></li>`).join('')}</ul>
      ${p.textures.length ? `<ul class="pp__tex">${p.textures.map((t) => `<li style="background-image:url(${siteImg(t)})"></li>`).join('')}</ul>` : ''}
    </div>
    <div data-in><p class="label"><span>(g)</span> Type</p>
      <ul class="pp__type">${p.type.map(([n, r, f, s]) => `<li><span style="font:${f}">${s}</span><small>${n}<br>${r}</small></li>`).join('')}</ul>
    </div>
  </section>
  <section class="pp__shots">
    <p class="label" data-in><span>(h)</span> The real pages</p>
    ${fig(a, 'shot--a', 1440, 900)}${fig(b, 'shot--b', 1440, 900)}${fig(c, 'shot--b', 1440, 900)}
    ${fig(phone, 'shot--phone', 390, 844)}
    <div class="pp__credit" data-in><p class="label"><span>(i)</span> Credit and status</p><p>${p.credit}</p></div>
  </section>
  ${method()}
  <a class="pp__next" href="#work-${next.id}" data-in><span class="label">Next project</span><strong>${next.name}</strong><em>${next.headline || next.line}</em><i class="pp__go">Open <i class="dot"></i></i></a>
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
    mini = mountMini(host.querySelector('[data-live]'), p.id);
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
