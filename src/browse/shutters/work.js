// Work, on a street before opening time. Six shops and one empty one: light leaks out from
// under the shutters, they roll up in a wave, and the trade painted on each stays as its sign.
// Every feature is a key. Press one and the shutter drops with its name on it, then rolls up
// on that feature at work.
import { WORK, WORK_PAGE as T, SOLUTIONS, talkTo } from '../content.js';
import { Spring, after, FEEL } from '../springs.js';
import { esc, $, $$, watch, onWidth, springy, isPhone, touch, brand } from '../kit.js';
import { shell } from '../shell.js';
import { pane } from '../pane.js';
import { shutter, wave } from './shutter.js';
import { sky } from './sky.js';
import { block } from './block.js';
import './shutters.css';

const page = $('#page');
const feats = (w) => [{ name: T.site, gain: '' }, ...w.built];
page.innerHTML = `
  <section class="top"><h1>${T.title}</h1><p>${T.line}</p></section>
  <nav class="street" aria-label="Projects">${WORK.map((w) => `
    <a class="stall" href="#${w.id}" style="--tint:${w.tint}" aria-label="${esc(w.trade)}: ${esc(w.client)}">
      <span class="front"><span class="front__in" style="--at:${w.at}"><img src="${w.tall}" alt="" width="390" height="844" decoding="async"></span><span class="front__dim"></span></span>
      <span class="stall__name">${esc(w.client)}</span><i class="spill"></i>
    </a>`).join('')}
    <a class="stall stall--yours" href="#yours" style="--tint:#ffb27d" aria-label="${T.yours.title}"><span class="front"></span><span class="stall__name">${T.yours.title}</span></a>
  </nav>
  <div class="walk">${WORK.map((w) => `
    <article class="shop" id="${w.id}" style="--tint:${w.tint}">
      <div class="front"><div class="front__in"></div><div class="front__dim"></div></div>
      <div class="shop__ground"><div class="shop__say" data-talk-clear>
        <p class="shop__who"><b>${esc(w.client)}</b><span>${esc(w.kind)}</span></p>
        <h2><span class="sr">${esc(w.trade)}. </span>${esc(w.line)}</h2>
        <div class="feats" role="group" aria-label="${T.built}">${feats(w).map((f, i) => `<button class="feat" type="button" aria-pressed="${!i}"><span class="feat__in"><b>${esc(f.name)}</b>${f.gain ? `<span>${esc(f.gain)}</span>` : ''}<i></i></span></button>`).join('')}</div>
        <p class="shop__gain" aria-live="off"></p>
        <p class="shop__also">${T.also}: ${esc(w.also.join(', ').replace(/^(.)|, (.)/g, (m, a, b) => (a ? a.toLowerCase() : `, ${b.toLowerCase()}`)).replace(/whatsapp/g, 'WhatsApp').replace(/^an? /, ''))}.${w.note ? ` ${esc(w.note)}` : ''}</p>
        <div class="keys"><a class="key key--main" href="/work/${w.id}/"><span>${T.open}</span></a><a class="key" href="${talkTo({ need: w.need, kind: w.needKind, from: w.id })}"><span>${T.like}</span></a></div>
      </div></div>
    </article>`).join('')}
  </div>
  <section class="yours" id="yours" style="--tint:#ffb27d">
    <h2>${T.yours.title}</h2>
    <div class="front"><div class="front__in yours__in"><h3>${T.yours.after}</h3><ul>${SOLUTIONS.map((s) => `<li><a class="key" href="${talkTo({ need: s.id })}"><span>${esc(s.short)}</span></a></li>`).join('')}</ul></div><div class="front__dim"></div><input class="yours__field" type="text" maxlength="24" autocomplete="organization" autocapitalize="words" spellcheck="false" enterkeyhint="go" aria-label="${T.yours.field}"></div>
    <div class="yours__go"><p>${T.yours.hint}</p><button class="key" type="button" hidden><span>Open it</span></button></div>
  </section>
  <section class="after"><p>${T.end.text}</p><a href="./shutters-solutions.html">${T.end.link}</a></section>`;

const { talk } = shell('work');
const dawn = sky();
$$('.key').forEach(block);

// ---------- the street ----------
const stalls = $$('.stall').map((el, i) => {
  const s = shutter($('.front', el), { word: WORK[i] ? WORK[i].word : T.yours.word, onLight: (x) => el.style.setProperty('--open', x.toFixed(3)) });
  springy(el, { deep: 0.035, wide: 0.012 });
  if (!touch) { el.addEventListener('pointerenter', () => s.peek(16)); el.addEventListener('pointerleave', () => s.peek(0)); }
  el.addEventListener('click', (e) => { e.preventDefault(); go(el.getAttribute('href').slice(1)); });
  return { el, s };
});
const fitStalls = () => stalls.forEach(({ s }, i) => s.fit(i === 6 ? { max: isPhone() ? 54 : 132 } : { max: isPhone() ? 40 : 66 }));
document.fonts.ready.then(() => { fitStalls(); wave(stalls.slice(0, 6).map((o) => o.s)); after(1.1, () => stalls[6].s.leak(isPhone() ? 0.14 : 0.06));
  // the lime button slides out from under the shop that is still to come
  talk.update(); after(1.3, () => { const r = stalls[6].el.getBoundingClientRect(); talk.enter({ x: r.right - 70, y: Math.min(innerHeight - 90, r.bottom - 14), size: 30, fall: 520 }); });
});

// ---------- the walk ----------
const shops = $$('.shop').map((el, i) => {
  const w = WORK[i], gain = $('.shop__gain', el), keys = $$('.feat', el);
  const s = shutter($('.front', el), { word: w.trade, onLight: (x) => el.style.setProperty('--open', x.toFixed(3)) });
  const p = pane($('.front__in', el), w, {
    change: (n, swap) => s.through(n ? w.built[n - 1].name : w.trade, swap),
    onTurn(n, sec, theirs) {
      keys.forEach((k, j) => { const on = j === n; k.classList.toggle('is-on', on); k.classList.toggle('is-theirs', on && theirs); k.setAttribute('aria-pressed', on); if (on) k.style.setProperty('--sec', `${sec}s`); });
      gain.textContent = n ? w.built[n - 1].gain : `${w.trade}, the whole thing.`;
    },
  });
  keys.forEach((k, n) => { block(k); k.addEventListener('click', () => p.pick(n)); });
  let seen = false;
  watch(el, (e) => { if (e.isIntersecting) p.warm(); }, { from: 0, margin: '60% 0px' });
  watch($('.front', el), (e) => { if (e.isIntersecting && !seen) { seen = true; s.leak(0.03); after(0.16, () => s.open()); } }, { from: 0.45 });
  watch($('.front', el), (e) => { if (e.isIntersecting) p.play(); else p.rest(); }, { from: 0.6 });
  return { el, s, p };
});
const fitShops = () => shops.forEach(({ s }) => s.fit(isPhone() ? { max: 30, pad: 14, hold: 50 } : { max: 58, pad: 22, hold: 84 }));
document.fonts.ready.then(fitShops);
function go(id) { const el = document.getElementById(id), y = el.getBoundingClientRect().top + scrollY - (isPhone() ? 16 : Math.max(24, (innerHeight - el.offsetHeight) / 2)); scrollTo({ top: y, behavior: 'smooth' }); }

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
  mine.fit({ max: isPhone() ? 130 : 230, pad: isPhone() ? 16 : 28, base: 26 });
  openIt.hidden = v.trim().length < 2; hint.hidden = !openIt.hidden;
}
document.fonts.ready.then(() => { paint(brand.get()); field.value = name; });
field.addEventListener('input', () => { paint(field.value.replace(/\s+/g, ' ')); brand.set(name.trim()); });
field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); show(); } });
openIt.addEventListener('click', show);
function show() { if (name.trim().length < 2) return; field.blur(); field.style.pointerEvents = 'none'; y.classList.add('is-open'); mine.leak(0.03); after(0.22, () => mine.open()); dawn.rise(1); hint.hidden = true; openIt.hidden = true; }
watch(y, (e) => { if (!y.classList.contains('is-open')) dawn.rise(e.isIntersecting ? 0.42 : 0); }, { from: 0.3 });

// ---------- the lime button follows what is on screen ----------
const now = new Set();
shops.map((o, i) => [o.el, WORK[i]]).forEach(([el, w]) => watch(el, (e) => { if (e.isIntersecting) { now.add(w); talk.say('', { need: w.need, kind: w.needKind, from: w.id }); } else { now.delete(w); if (!now.size) talk.say(''); } }, { from: 0.6 }));
onWidth(() => { fitStalls(); fitShops(); paint(name); talk.update(); });
window.__work = { stalls, shops, mine, go };
