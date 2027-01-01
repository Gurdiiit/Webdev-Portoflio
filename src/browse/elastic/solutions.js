// Solutions, as nine words that share the screen. At first they are nine problems, in the
// words an owner uses. Scroll, or press one, and it gets the room: the problem comes in and
// plays, then the word is squashed flat and springs back as the thing that fixes it. Fixed
// words keep the dawn, so the page turns from white to morning as it is read.
import { SOLUTIONS, SOLUTIONS_PAGE as T, got, project, talkTo } from '../content.js';
import { after, FEEL } from '../springs.js';
import { letters, make, esc, $, $$, springy, remember, isPhone } from '../kit.js';
import { toss } from '../talk.js';
import { shell } from '../shell.js';
import { handed } from '../carry.js';
import { puppet } from '../parts/kit.js';
import { sample, warm } from '../samples/index.js';
import { visit } from '../samples/visit.js';
import { stack } from './stack.js';
import { go, land, fall } from './go.js';
import './elastic.css';
import './solutions.css';

const landing = land(), page = $('#page');
page.innerHTML = `
  <section class="intro"><h1>${T.title}</h1><p>${T.line}</p></section>
  <section class="wrap"><div class="stage"></div></section>
  <p class="first">${T.first}</p>
  <section class="after"><p>${T.other.title} ${T.other.text}</p><a class="gel" href="${talkTo({ need: 'other' })}">${T.other.link}</a></section>`;
const talk = shell({ list: true, go: (it, a, e) => go(it, a, e, { talk }) });

const say = (s) => make(`<div class="say say--sol" style="--tint:${s.tint}">
  <div class="swap"><h2 class="swap__a">${esc(s.pain)}</h2><h2 class="swap__b">${esc(s.line)}</h2></div>
  ${s.result ? `<p class="say__result">${esc(s.result)}</p>` : ''}
  <ul>${s.gets.map((g) => `<li>${got(g)}</li>`).join('')}</ul>
  <div class="say__end"><button class="gel add" type="button" aria-pressed="false">${T.add}</button><button class="gel undo is-dawn" type="button">${T.fix}</button>${s.proof.length ? `<p>${T.like} ${s.proof.slice(0, 2).map((id) => `<a href="/work/${id}/">${esc(project(id).client)}</a>`).join(' ')}</p>` : ''}</div>
</div>`);
const rows = SOLUTIONS.map((s) => {
  const g = T.groups.find((q) => q.id === s.group), first = SOLUTIONS.find((q) => q.group === s.group) === s;
  return { id: s.id, word: s.before, label: `${s.name}. ${s.pain}`, win: make(`<div class="win win--sol" style="--tint:${s.tint}"></div>`), say: say(s), head: first ? make(`<p class="hd"><b>${esc(g.name)}</b> ${esc(g.line)}</p>`) : null };
});

const S = stack({ wrap: $('.wrap'), stage: $('.stage'), rows, talk, lit: false, step: 0.72, onFocus: focus });

// ---------- one problem and its fix ----------
const GEL = { deep: 0.13, wide: 0.05 };
const units = SOLUTIONS.map((s, r) => {
  const box = rows[r].say, u = { s, r, fixed: false, smp: null, off: null, a: puppet($('.swap__a', box)), b: puppet($('.swap__b', box), { sy: 0, o: 0 }), items: $$('li, .say__result', box).map((e) => puppet(e, { y: 8, sy: 0.1, o: 0 })), end: puppet($('.say__end', box), { y: 14, o: 0 }), add: $('.add', box), undo: $('.undo', box) };
  u.tap = springy(u.undo, GEL); springy(u.add, GEL);
  // while it is broken the keys stand right under the problem; the list pushes them down later
  u.lift = () => { const e = $('.say__end', box), w = $('.swap', box); return w.offsetTop + w.offsetHeight - e.offsetTop + parseFloat(getComputedStyle(box).rowGap || 0); };
  u.undo.addEventListener('click', () => (u.fixed ? hurt(u) : fix(u)));
  u.add.addEventListener('click', () => {
    const on = !talk.has(s.id); if (on) toss(u.add, talk, s.id); else talk.give(s.id);
    u.add.setAttribute('aria-pressed', on); u.add.textContent = on ? T.added : T.add; visit.list($$('.add[aria-pressed="true"]').length); after(0.9, () => S.place());
  });
  S.rows[r].press = () => (u.fixed ? hurt(u) : fix(u));
  return u;
});
function fix(u) {
  if (u.fixed) return; u.fixed = true; if (u.off) u.off();
  S.say(u.r, u.s.after); after(0.07, () => S.rows[u.r].glow.go(1));
  if (u.smp) { u.smp.fix(); after(0.95, () => u.fixed && S.focus === u.r && u.smp.demo(0)); }
  u.a.to({ sy: 0, o: 0 }, { response: 0.16, damp: 1 }); after(0.09, () => u.b.set({ sy: 0.05, o: 1 }).to({ sy: 1 }, 'pop'));
  u.items.forEach((p, i) => after(0.2 + i * 0.045, () => u.fixed && p.to({ y: 0, sy: 1, o: 1 }, 'pop')));
  after(0.17, () => u.fixed && u.end.to({ y: 0, o: 1 }, { response: 0.46, damp: 0.6 })); keys(u);
}
function hurt(u) {
  u.fixed = false; S.say(u.r, u.s.before); S.rows[u.r].glow.go(0); if (u.smp) u.smp.undo();
  u.b.to({ sy: 0, o: 0 }, { response: 0.16, damp: 1 }); after(0.09, () => u.a.set({ sy: 0.05, o: 1 }).to({ sy: 1 }, 'pop'));
  u.items.forEach((p) => p.to({ y: 8, sy: 0.1, o: 0 }, { response: 0.2, damp: 1 })); u.end.to({ y: u.lift(), o: 1 }, { response: 0.46, damp: 0.7 }); keys(u);
}
// one bright key at a time: the fix while it is broken, the list once it works
function keys(u) { u.undo.textContent = u.fixed ? T.undo : T.fix; u.undo.classList.toggle('is-dawn', !u.fixed); u.add.classList.toggle('gel--main', u.fixed); }

let on = -1;
function focus(r) {
  if (on >= 0 && units[on].smp) { units[on].smp.hold(); if (units[on].off) units[on].off(); }
  on = r; const u = units[r]; talk.say(u ? u.s.talk : '', u ? { need: u.s.id } : null); after(0.5, () => S.place());
  if (location.hash) remember(u ? u.s.id : ''); // opened by a link to one of them: the address goes along. Otherwise the place on the page says enough
  if (!u) return; visit.read(u.s.id);
  if (units[r + 1]) warm(units[r + 1].s.id);
  if (!u.smp) sample(rows[r].win, u.s.id, { skin: 'elastic' }).then((o) => { if (u.smp) return o.stop(); u.smp = o; if (u.fixed) o.fix(true); });
  if (u.fixed) return;
  // it shows the problem, then presses its own key
  after(0.3, () => !u.fixed && u.end.set({ y: u.lift() + 14, o: 0 }).to({ y: u.lift(), o: 1 }, 'pop'));
  u.off = after(1.05, () => { u.tap.go(1, FEEL.press); u.off = after(0.11, () => { u.off = null; u.tap.go(0, FEEL.release); if (on === r) fix(u); }); });
}
springy($('.after .gel'), GEL);
// past the nine the lime button is about nothing in particular again
new IntersectionObserver(([e]) => { const u = units[on]; if (e.isIntersecting) talk.say('', null); else if (u) talk.say(u.s.talk, { need: u.s.id }); }, { rootMargin: '0px 0px -30% 0px' }).observe($('.first'));
letters(() => {
  talk.update(); S.size(); warm('store'); S.rest(4);
  if (landing) { fall(landing); S.begin(0.07, 0.035); } else S.begin();
  if (handed?.lime) talk.enter(handed.lime); else after(1.15, S.drip);
  const f = SOLUTIONS.findIndex((s) => `#${s.id}` === location.hash); if (f >= 0) after(0.5, () => S.go(f)); }, () => { talk.update(); S.size(); });
addEventListener('hashchange', () => { const n = SOLUTIONS.findIndex((s) => `#${s.id}` === location.hash); if (n >= 0) S.go(n); });
window.__sol = { S, units, fix, hurt, isPhone, FEEL, show: (i) => S.go(i) };
