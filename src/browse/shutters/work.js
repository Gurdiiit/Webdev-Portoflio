// Work, on a street before opening time. Six windows and one empty one: light leaks out from
// under the shutters, they roll up in a wave, and the trade painted on each stays as its sign.
import { WORK, WORK_PAGE as T, SOLUTIONS, talkTo } from '../content.js';
import { Spring, drawing, after, clamp, ramp, FEEL } from '../springs.js';
import { make, esc, $, $$, watch, onWidth, filmIn, springy, isPhone, touch, brand } from '../kit.js';
import { shell } from '../shell.js';
import { shutter, wave } from './shutter.js';
import { sky } from './sky.js';
import './shutters.css';

const page = $('#page');
page.innerHTML = `
  <section class="top"><h1>${T.title}</h1><p>${T.line}</p></section>
  <nav class="street" aria-label="Projects">${WORK.map((w) => `
    <a class="stall" href="#${w.id}" style="--tint:${w.tint}" aria-label="${esc(w.trade)}: ${esc(w.client)}, ${esc(w.label)}">
      <span class="front"><span class="front__in" style="--at:${w.at}"><img src="${w.tall}" alt="" width="390" height="844" decoding="async"></span><span class="front__dim"></span></span>
      <span class="stall__name"><b>${esc(w.client)}</b><span>${esc(w.label)}</span></span><i class="spill"></i>
    </a>`).join('')}
    <a class="stall stall--yours" href="#yours" style="--tint:#ffb27a" aria-label="${T.yours.title}"><span class="front"></span><span class="stall__name"><b>${T.yours.title}</b></span></a>
  </nav>
  <div class="walk">${WORK.map((w) => `
    <article class="shop" id="${w.id}" style="--tint:${w.tint}">
      <div class="front"><div class="front__in"></div><div class="front__dim"></div></div>
      <div class="shop__ground"><div class="shop__say">
        <p class="shop__who"><b>${esc(w.client)}</b><span>${esc(w.label)}</span></p>
        <h2><span class="sr">${esc(w.trade)}. </span>${esc(w.line)}</h2>
        <div class="keys"><a class="key key--main" href="/work/${w.id}/">${T.open}</a><a class="key" href="${talkTo({ need: w.need, kind: w.needKind, from: w.id })}">${T.like}</a></div>
      </div></div>
    </article>`).join('')}
  </div>
  <section class="yours" id="yours" style="--tint:#ffb27a"><div class="yours__sun"></div>
    <h2>${T.yours.title}</h2>
    <div class="front"><div class="front__in yours__in"><h3>${T.yours.after}</h3><ul>${SOLUTIONS.map((s) => `<li><a class="key" href="${talkTo({ need: s.id })}">${esc(s.name)}</a></li>`).join('')}</ul></div><div class="front__dim"></div><input class="yours__field" type="text" maxlength="24" autocomplete="organization" autocapitalize="words" spellcheck="false" enterkeyhint="go" aria-label="${T.yours.field}"></div>
    <div class="yours__go"><p>${T.yours.hint}</p><button class="key" type="button" hidden>Open it</button></div>
  </section>
  <section class="after"><p>${T.end.text}</p><a href="./shutters-solutions.html">${T.end.link}</a></section>`;

const { talk } = shell('work');
sky();

// ---------- the street ----------
const stalls = $$('.stall').map((el, i) => {
  const s = shutter($('.front', el), { word: WORK[i] ? WORK[i].word : T.yours.word, onLight: (x) => el.style.setProperty('--open', x.toFixed(3)) });
  springy(el, { deep: 0.035, wide: 0.012 });
  if (!touch) { el.addEventListener('pointerenter', () => s.peek(16)); el.addEventListener('pointerleave', () => s.peek(0)); }
  el.addEventListener('click', (e) => { e.preventDefault(); go(el.getAttribute('href').slice(1)); });
  return { el, s };
});
const fitStalls = () => stalls.forEach(({ s }, i) => s.fit(i === 6 ? { max: isPhone() ? 58 : 150 } : { max: isPhone() ? 46 : 78 }));
document.fonts.ready.then(() => { fitStalls(); wave(stalls.slice(0, 6).map((o) => o.s)); after(1.1, () => stalls[6].s.leak(isPhone() ? 0.14 : 0.06)); });

// ---------- the walk ----------
const shops = $$('.shop').map((el, i) => {
  const w = WORK[i], inn = $('.front__in', el), film = filmIn(inn, w);
  const s = shutter($('.front', el), { word: w.trade, onLight: (x) => el.style.setProperty('--open', x.toFixed(3)) });
  $$('.key', el).forEach((k) => springy(k));
  let seen = false;
  watch(el, (e) => { if (e.isIntersecting && !seen) { seen = true; s.leak(0.03); after(0.16, () => s.open()); } }, { from: isPhone() ? 0.35 : 0.3 });
  watch(el, (e) => { if (e.isIntersecting) film.play(); else film.pause(); }, { from: 0.6 });
  return { el, s, film };
});
const fitShops = () => shops.forEach(({ s }) => s.fit({ max: isPhone() ? 40 : 76, pad: isPhone() ? 14 : 22 }));
document.fonts.ready.then(fitShops);
function go(id) { const el = document.getElementById(id), y = el.getBoundingClientRect().top + scrollY - (isPhone() ? 24 : Math.max(24, (innerHeight - el.offsetHeight) / 2)); scrollTo({ top: y, behavior: 'smooth' }); }

// ---------- theirs ----------
const y = $('.yours'), field = $('.yours__field'), hint = $('.yours__go p'), openIt = $('.yours__go .key');
const mine = shutter($('.front', y), { onLight: (x) => y.style.setProperty('--open', x.toFixed(3)) });
let name = '';
function paint(v) {
  const t = mine.text, old = [...name], now = [...v]; name = v;
  t.classList.toggle('is-blank', !v);
  if (!v) t.textContent = T.yours.word;
  else {
    t.textContent = '';
    now.forEach((c, i) => {
      const s = document.createElement('span'); s.textContent = c; t.append(s);
      if (c !== old[i]) new Spring(0, FEEL.release, (p) => { s.style.transform = p >= 0.999 && p <= 1.001 ? '' : `scale(${(1.5 - 0.5 * p).toFixed(3)},${(0.35 + 0.65 * p).toFixed(3)})`; }).go(1);
    });
  }
  mine.fit({ max: isPhone() ? 150 : 250, pad: isPhone() ? 16 : 28, base: 26 });
  openIt.hidden = v.trim().length < 2; hint.hidden = !openIt.hidden;
}
document.fonts.ready.then(() => { paint(brand.get()); field.value = name; });
field.addEventListener('input', () => { paint(field.value.replace(/\s+/g, ' ')); brand.set(name.trim()); });
field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); show(); } });
springy(openIt); openIt.addEventListener('click', show); $$('.yours__in .key').forEach((k) => springy(k));
function show() { if (name.trim().length < 2) return; field.blur(); field.style.pointerEvents = 'none'; y.classList.add('is-open'); mine.leak(0.03); after(0.22, () => mine.open()); hint.hidden = true; openIt.hidden = true; }
const sun = $('.yours__sun'), rise = new Spring(0, { response: 1.6, damp: 0.86 }, (x) => { sun.style.opacity = clamp(x * 0.95).toFixed(3); sun.style.transform = `translate3d(0,${((1 - x) * 34).toFixed(1)}%,0)`; });
rise.set(0); watch(y, (e) => { if (e.isIntersecting) rise.go(1); }, { from: 0.25 });

// ---------- the lime button follows what is on screen ----------
const now = new Set();
[...shops.map((o, i) => [o.el, WORK[i]])].forEach(([el, w]) => watch(el, (e) => { if (e.isIntersecting) { now.add(w); talk.say('', { need: w.need, kind: w.needKind, from: w.id }); } else { now.delete(w); if (!now.size) talk.say(''); } }, { from: 0.6 }));
onWidth(() => { fitStalls(); fitShops(); paint(name); });
window.__work = { stalls, shops, mine, go };
