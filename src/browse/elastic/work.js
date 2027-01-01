// Work, as seven words that share the screen. Scroll, or press one, and it is given the room:
// it stretches first, then the project comes in and shoves it aside. Every feature is a key,
// and the word becomes the name of the feature before the window opens on it again.
import { WORK, WORK_PAGE as T, SOLUTIONS, talkTo } from '../content.js';
import { after } from '../springs.js';
import { letters, make, esc, $, $$, springy, isPhone, brand } from '../kit.js';
import { shell, ours } from '../shell.js';
import { onLinks, handed } from '../carry.js';
import { pane } from '../pane.js';
import { stack } from './stack.js';
import { go, landing, settle, fall } from './go.js';
import './elastic.css';

const page = $('#page');
page.innerHTML = `
  <section class="intro"><h1>${T.title}</h1><p>${T.line}</p></section>
  <section class="wrap"><div class="stage"></div></section>
  <section class="after"><p>${T.end.text}</p><a class="gel" href="./elastic-solutions.html">${T.end.link}</a></section>`;
const { talk } = shell('work');
onLinks(ours, (it, e, a) => go(it, a, { talk }));

// what else is in the site, and then what each piece of it does for the business
const lines = (w) => [`${T.also}: ${w.also.join(', ').toLowerCase().replace(/whatsapp/gi, 'WhatsApp')}.${w.note ? ` ${w.note}` : ''}`, ...w.built.map((f) => f.gain)];
const say = (w) => make(`<div class="say" style="--tint:${w.tint}">
  <div class="say__top"><h2><span class="sr">${esc(w.trade)}. </span>${esc(w.line)}</h2></div>
  <div class="say__keys" role="group" aria-label="${T.built}">${[{ name: T.site }, ...w.built].map((f, i) => `<button class="gel gel--key" type="button" aria-pressed="${!i}"><i></i><b>${esc(f.name)}</b></button>`).join('')}</div>
  <div class="say__gain">${lines(w).map((t) => `<p>${esc(t)}</p>`).join('')}</div>
  <div class="say__go"><span><b>${esc(w.client)}</b> ${esc(w.kind)}</span><a class="gel gel--main" href="/work/${w.id}/">${T.open}</a><a class="gel gel--like" href="${talkTo({ need: w.need, kind: w.needKind, from: w.id })}">${T.like}</a></div>
</div>`);
const yours = make(`<div class="say say--yours"><h2>${T.yours.after}</h2><ul>${SOLUTIONS.map((s) => `<li><a class="gel gel--key" href="${talkTo({ need: s.id })}"><b>${esc(s.short)}</b></a></li>`).join('')}</ul></div>`);
const rows = [...WORK.map((w) => ({ id: w.id, word: w.word, label: `${w.trade}: ${w.client}`, win: make(`<div class="win" style="--tint:${w.tint};--deep:${w.deep}"></div>`), say: say(w) })), { id: 'yours', word: T.yours.word, label: T.yours.title, say: yours }];

let on = -1;
const s = stack({ wrap: $('.wrap'), stage: $('.stage'), rows, talk, onFocus(r) {
  panes.forEach((p, i) => (i === r ? p.play() : p.rest()));
  if (WORK[r + 1]) panes[r + 1].warm();
  if (on >= 0 && WORK[on] && on !== r) s.say(on, WORK[on].word);
  on = r; const w = WORK[r];
  talk.say('', w ? { need: w.need, kind: w.needKind, from: w.id } : null);
  if (r === 6) field.hidden = false; else { field.hidden = true; field.blur(); }
} });

const panes = WORK.map((w, r) => {
  const box = rows[r].say, keys = $$('.gel--key', box), gains = $$('.say__gain p', box);
  const p = pane(rows[r].win, w, {
    change: (n, swap) => s.through(r, n ? w.built[n - 1].name : w.word, swap),
    onTurn(n, sec, theirs) {
      keys.forEach((k, j) => { const me = j === n; k.classList.toggle('is-on', me); k.classList.toggle('is-theirs', me && theirs); k.setAttribute('aria-pressed', me); if (me) k.style.setProperty('--sec', `${sec}s`); });
      gains.forEach((g, j) => g.classList.toggle('is-on', j === n));
    },
  });
  keys.forEach((k, n) => k.addEventListener('click', () => p.pick(n)));
  return p;
});
$$('.gel').forEach((g) => springy(g, { deep: 0.13, wide: 0.05 }));

// ---------- theirs: the last word is whatever they type ----------
const field = make(`<input class="yours__field" type="text" maxlength="18" autocomplete="organization" autocapitalize="characters" spellcheck="false" enterkeyhint="done" aria-label="${T.yours.field}" hidden>`);
s.rows[6].link.after(field);
const fit = () => { const l = s.rows[6].link; field.style.top = l.style.top; field.style.height = l.style.height; };
field.addEventListener('focus', fit);
field.addEventListener('input', () => { const v = field.value.trim(); brand.set(v); s.rows[6].text = ''; s.say(6, v || T.yours.word); });
field.addEventListener('keydown', (e) => { if (e.key === 'Enter') field.blur(); });
s.rows[6].press = () => { fit(); field.hidden = false; field.focus({ preventScroll: true }); };
if (brand.get()) { field.value = brand.get(); s.rows[6].text = brand.get().toUpperCase().replace(/[^A-Z0-9&\-'. ]/g, ''); }

letters(() => {
  talk.update(); s.size(); after(1.4, () => panes[0].warm()); s.rest(3.6);
  if (!landing) { s.begin(); after(1.05, s.drip); return; }
  if (handed.lime) talk.enter(handed.lime); else after(0.9, s.drip);
  const r = WORK.findIndex((w) => w.id === handed.id);
  if (r < 0) { fall(landing); s.begin(0.07, 0.04); } else { s.start(r); settle(landing, s.spot(r), () => s.land(r)); }
}, () => { talk.update(); s.size(); });
window.__work = { s, panes };
