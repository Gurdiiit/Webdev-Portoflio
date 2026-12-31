// A page for each project, kept to one short read: what it is, the site playing, what was
// costing the business and the part that answers it, how it is made, and one step on.
// It opens the way everything here moves: the card's tile turns over and becomes the page,
// and turns back when it is closed. The address changes to #work-<id> (plain names, so
// hosts that only pass simple anchors keep the link), so Back closes it and a page can be
// linked to directly.
import gsap from 'gsap';
import './pages.css';
import { PROJECTS, READ_ON } from './projects.js';
import { light } from './light.js';
import { mountMini } from './sites/index.js';
import { ease, hand } from './spring.js';
import { img as siteImg } from './sites/kit.js';

const shots = import.meta.glob(['./pages/img/*-desktop-{product,catalogue}.webp', './pages/img/*-phone-home.webp'], { eager: true, query: '?url', import: 'default' });
const shot = (id, name) => shots[`./pages/img/${id}-${name}.webp`];
const two = (n) => String(n).padStart(2, '0');

function render(p, index) {
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const [page, phone] = p.shots;
  const fig = (s, cls, w, h) => `<figure class="shot ${cls}" data-in><img src="${shot(p.id, s[0])}" alt="${p.name}: ${s[1]}" width="${w}" height="${h}" loading="lazy" decoding="async"></figure>`;
  return `
<article class="pp" data-material="${p.material}">
  <header class="pp__bar">
    <a class="pill pill--soft" href="#work" data-close><i class="dot"></i> All work</a>
    <p class="label"><span>${two(index + 1)}</span> of ${two(PROJECTS.length)}</p>
    <a class="pill pill--soft" href="#work-${next.id}">Next <i class="dot"></i></a>
  </header>
  <section class="pp__head">
    <h1 data-in>${p.name}</h1>
    <h2 class="pp__headline" data-in>${p.headline}</h2>
    <ul class="pp__facts" data-in><li>${p.place}</li><li>${p.kind}</li><li class="status">${p.status}</li></ul>
  </section>
  <section class="pp__stage" data-in>
    <div class="pp__window" data-live></div>
  </section>
  <section class="pp__pairs" aria-label="Pain points and what answers them">
    <p class="pp__pair pp__pair--h label" data-in aria-hidden="true"><span>What was costing them</span><span>What I built for it</span></p>
    ${p.pairs.map(([pain, why, answer, how]) => `
    <div class="pp__pair" data-in>
      <div class="pp__pain"><h3>${pain}</h3><p>${why}</p></div>
      <div class="pp__answer"><h3>${answer}</h3><p>${how}</p></div>
    </div>`).join('')}
  </section>
  <section class="pp__craft">
    <p class="pp__made" data-in>${p.craft}</p>
    <p class="label pp__stack" data-in>${p.stack.slice(0, 5).map((s) => `<b>${s}</b>`).join(' ')}</p>
    <ul class="pp__strip" data-in aria-label="Colours and materials">
      ${p.textures.slice(0, 3).map((t) => `<li class="pp__tex" style="background-image:url(${siteImg(t)})"></li>`).join('')}
      ${p.colours.map(([n, h]) => `<li style="background:${h}" title="${n} ${h}"></li>`).join('')}
    </ul>
  </section>
  <section class="pp__shots">
    ${fig(page, 'shot--page', 1440, 900)}${fig(phone, 'shot--phone', 390, 844)}
  </section>
  <section class="pp__field">
    <p class="label" data-in>Others in the field, and the room they leave</p>
    <ul>${p.rivals.map(([n, room]) => `<li data-in><h3>${n}</h3><p>${room}</p></li>`).join('')}</ul>
    <p class="pp__credit" data-in>${p.credit} Notes on others in the field come from public pages read on ${READ_ON}, after the build.</p>
  </section>
  <a class="pp__next" href="#work-${next.id}" data-in><span class="label">Next project</span><strong>${next.name}</strong><i class="pp__go">Open <i class="dot"></i></i></a>
</article>`;
}

// `tileOf(id)` says where the project's tile is on the home page and what it looks like:
// { left, top, width, height, face, away(on) }, or nothing when it is out of sight.
export function createProjects({ host, tileOf, onToggle }) {
  const title = document.title;
  const tile = document.createElement('div');
  tile.className = 'turn';
  tile.setAttribute('aria-hidden', 'true');
  tile.innerHTML = '<div class="turn__face"></div><div class="turn__back"></div>';
  document.body.append(tile);
  const face = tile.firstChild;
  host.tabIndex = -1;
  let current = null, mini = null, tl = null, from = null, lights = null;

  const clear = () => {
    if (lights) { lights.disconnect(); lights = null; }
    if (mini) { mini.destroy(); mini = null; }
    host.querySelector('.pp')?.remove();
  };
  const fill = (p) => {
    clear();
    host.insertAdjacentHTML('beforeend', render(p, PROJECTS.indexOf(p)));
    host.setAttribute('aria-label', p.name);
    host.scrollTop = 0;
    mini = mountMini(host.querySelector('[data-live]'), p.id);
    lights = light(host.querySelectorAll('[data-in]'), host);
    document.title = `${p.name} · ${title}`;
    host.focus({ preventScroll: true });
  };
  // the tile, big enough to cover the window, in the middle of it
  const cover = (t) => ({
    x: window.innerWidth / 2 - (t.left + t.width / 2), y: window.innerHeight / 2 - (t.top + t.height / 2),
    scale: Math.max(window.innerWidth / t.width, window.innerHeight / t.height) * 1.04,
  });
  const lay = (t) => {
    face.replaceChildren(...(t.face ? [t.face] : []));
    gsap.set(tile, { display: 'block', left: t.left, top: t.top, width: t.width, height: t.height, transformPerspective: 2400 });
  };
  const rest = () => { gsap.set(tile, { display: 'none' }); face.replaceChildren(); if (from) { from.away(false); from = null; } };

  function open(id) {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p || current === id) return;
    const first = !current;
    current = id;
    if (tl) { tl.kill(); rest(); }
    gsap.killTweensOf(host);
    document.documentElement.classList.add('is-project');
    onToggle(true);
    tl = gsap.timeline();
    from = first ? tileOf(id) : null;
    if (from) {
      lay(from);
      from.away(true);
      tl.fromTo(tile, { x: 0, y: 0, scale: 1 }, { ...cover(from), ...ease('travel') }, 0)
        .fromTo(tile, { rotationX: 0 }, { rotationX: 180, ...ease('turn') }, 0.05)
        // it covers the window well before the springs are still, and the page starts there
        .add(() => { host.hidden = false; host.style.opacity = ''; fill(p); }, 0.36 * hand.time)
        .add(() => { tl.kill(); rest(); }, 0.36 * hand.time + 0.05);
    } else {
      // from another project, or straight from a link: the light goes down and comes up again
      host.hidden = false;
      tl.fromTo(host, { opacity: first ? 1 : 0.999 }, { opacity: first ? 1 : 0, duration: first ? 0 : 0.3, ease: 'power2.in' })
        .add(() => fill(p))
        .set(host, { opacity: 1 });
    }
  }

  function close() {
    if (!current) return;
    const id = current;
    current = null;
    if (tl) { tl.kill(); rest(); }
    document.title = title;
    document.documentElement.classList.remove('is-project');
    const t = !host.hidden && tileOf(id);
    const shut = () => { host.hidden = true; host.style.opacity = ''; clear(); };
    if (t) {
      from = t;
      lay(t);
      t.away(true);
      shut();
      tl = gsap.timeline({ onComplete: rest })
        .fromTo(tile, cover(t), { x: 0, y: 0, scale: 1, ...ease('travel') }, 0)
        .fromTo(tile, { rotationX: 180 }, { rotationX: 0, ...ease('turn') }, 0.03);
    } else tl = gsap.timeline().to(host, { opacity: 0, duration: 0.3, ease: 'power2.in', onComplete: shut });
    onToggle(false, id);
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

  return { open, close, leave, get current() { return current; }, get turning() { return tl; } };
}
