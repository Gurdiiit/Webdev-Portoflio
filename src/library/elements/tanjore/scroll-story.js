// A full-screen story, moved by whatever the visitor has at hand: the scroll, the play button, the
// bar under it, a chapter, or a finger across the picture. All of them turn the same number.
import gsap from 'gsap';
import { clamp, css, html, icon, pic } from '../../kit.js';
import store, { leaf } from './_store.js';
import { STORIES, storyCss } from './_story.js';

const LONG = 17, AHEAD = 42; // seconds the whole story takes by itself, and how much of it goes by as the stage crosses the window
const SHORT = { leaf: 'The leaf', flavours: 'Signatures', room: 'The place', grove: 'The grove' }; // on a phone
const play = icon('M8 5.5v13l10.5-6.5Z', 20), pause = icon('M8.5 6v12M15.5 6v12', 20, 2.4);
export default {
  store,
  css: storyCss + css`
.pick { position: absolute; z-index: 3; inset: 0 0 auto; height: 56px; display: flex; align-items: stretch; justify-content: space-between; padding: 0 30px; border-bottom: 1px solid #b98a7280; } .is-grove .pick { background: #1d3b2d; border-color: #8d8b6380; } .pick > img { align-self: center; width: 104px; height: auto; } .pick > div { display: flex; gap: 6px; }
.is-s { display: none; } .pick button { position: relative; padding: 0 14px; color: #f4e4d8; font-size: 13px; white-space: nowrap; } .pick button::after { content: ''; position: absolute; left: 14px; right: 14px; bottom: 11px; height: 1px; background: #ead4ad; transform: scaleX(0); transition: transform .35s var(--e); } .pick button:is(:hover, .is-over)::after { transform: scaleX(.35); } .pick [aria-pressed='true'] { color: #fff; } .pick [aria-pressed='true']::after { transform: none; } .pick button:focus-visible { outline-color: #fff; outline-offset: -6px; }
.sc { position: absolute; inset: 56px 0 86px; overflow: hidden; container: scene / size; cursor: grab; -webkit-user-select: none; user-select: none; } .sc:active { cursor: grabbing; }
.cap { position: absolute; z-index: 3; left: 30px; bottom: 102px; display: flex; gap: 10px; align-items: center; padding: 7px 13px; background: var(--page); font-size: 13px; line-height: 1.4; box-shadow: 0 3px 12px #141b1414; pointer-events: none; } .cap b { font-weight: 500; font-variant-numeric: tabular-nums; }
.end { position: absolute; z-index: 2; left: 57%; top: 27%; width: 35%; } .end h4 { font-size: min(4.4cqw, 50px); line-height: 1.02; } .end p { max-width: 34ch; margin: 18px 0 22px; font-size: 15px; } .is-room .end { color: #f7efdf; } .is-room .end em { color: #e7b694; }
.run { position: absolute; z-index: 3; inset: auto 0 0; height: 86px; display: flex; align-items: center; gap: 30px; padding: 0 36px 0 30px; border-top: 1px solid var(--line); background: var(--page); } .go-play { display: flex; align-items: center; gap: 10px; min-width: 158px; height: 48px; font-size: 13.5px; font-weight: 500; white-space: nowrap; } .go-play .i { flex: none; padding: 12px; width: 44px; height: 44px; border-radius: 50%; color: var(--pale); background: var(--red); transition: transform .4s var(--e); } .go-play:is(:hover, .is-over) .i { transform: scale(1.07); } .go-play:is(:active, .is-down) .i { transform: scale(.92); transition-duration: .08s; }
.bar { position: relative; flex: 1; height: 54px; --p: 0; } .bar input { -webkit-appearance: none; appearance: none; position: absolute; z-index: 1; left: -9px; top: 0; width: calc(100% + 18px); height: 30px; margin: 0; background: none; cursor: pointer; }
.bar input::-webkit-slider-runnable-track { height: 30px; } .bar input::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; margin-top: 6px; border: 0; border-radius: 50%; background: var(--red); box-shadow: 0 0 0 4px var(--page), 0 0 0 5px var(--red); } .bar input::-moz-range-track { height: 30px; } .bar input::-moz-range-thumb { width: 18px; height: 18px; border: 0; border-radius: 50%; background: var(--red); box-shadow: 0 0 0 4px var(--page), 0 0 0 5px var(--red); }
.bar::before, .bar::after { content: ''; position: absolute; left: 0; top: 14px; width: 100%; height: 2px; background: var(--line); } .bar::after { background: var(--red); transform-origin: 0 50%; transform: scaleX(var(--p)); }
.bar button { position: absolute; z-index: 2; left: var(--at); top: 26px; height: 28px; padding: 0 6px 0 0; color: var(--muted); font-size: 12.5px; white-space: nowrap; transition: color .25s; } .bar button::before { content: ''; position: absolute; left: 0; top: -14px; width: 1px; height: 9px; background: var(--field); } .bar button:is(:hover, .is-over) { color: var(--ink); } .bar button[aria-current] { color: var(--red); font-weight: 600; }
@container stage (max-width: 749px) {
  .pick { height: 50px; padding: 0 8px; } .pick > img { display: none; } .pick > div { flex: 1; justify-content: space-between; gap: 0; } .pick button { padding: 0 9px; font-size: 12.5px; } .pick button::after { left: 9px; right: 9px; bottom: 9px; } .pick .is-l { display: none; } .pick .is-s { display: inline; }
  .sc { inset: 50px 0 112px; } .cap { left: 12px; right: auto; bottom: 122px; padding: 6px 10px; font-size: 12px; } .end { left: 7%; top: auto; bottom: 46px; width: 86%; } .end h4 { font-size: 32px; } .end p { margin: 8px 0 12px; font-size: 13px; }
  .run { height: 112px; flex-direction: column; align-items: stretch; gap: 0; padding: 4px 20px 0; } .go-play { height: 48px; } .go-play .i { width: 38px; height: 38px; padding: 9px; } .bar { flex: none; } .bar button { font-size: 11.5px; }
}`,
  html: html`<nav class="pick terra" aria-label="Stories"><img src="${pic('tanjore-wordmark')}" alt="Tanjore"><div role="group" aria-label="Stories">${Object.entries(STORIES).map(([id, s]) => `<button data-story="${id}" aria-pressed="false"><span class="is-l">${s.name}</span><span class="is-s">${SHORT[id]}</span></button>`).join('')}</div></nav>
<div class="sc"><div class="on"></div><div class="end"><h4 class="serif"></h4><p></p>${leaf('', 'data-end')}</div></div>
<p class="cap" aria-hidden="true"><b></b><span></span></p>
<div class="run"><button class="go-play"><span class="face"></span><span class="word"></span></button><div class="bar"><input type="range" min="0" max="1000" value="0" aria-label="Where the story is"></div></div>`,
  start(c) {
    const sc = c.$('.sc'), on = c.$('.on'), end = c.$('.end'), bar = c.$('.bar'), range = c.$('input'), room = c.$('.all'), run = c.$('.go-play');
    let id = '', p = 0, act = -1, film = false, line = null, was = null, gone = null; // gone: a chapter on its way
    const paint = (to) => {
      p = clamp(to, 0, 100); line.time(p); range.value = Math.round(p * 10); bar.style.setProperty('--p', p / 100);
      const s = STORIES[id], n = Math.max(0, s.marks.findLastIndex(([at]) => p >= at - 0.1));
      end.inert = p < s.last;
      if (n === act) return;
      act = n; c.$('.cap b').textContent = `${n + 1} / 4`; c.$('.cap span').textContent = s.marks[n][2];
      bar.querySelectorAll('button').forEach((b, i) => b.toggleAttribute('aria-current', i === n && p >= s.marks[i][0] - 0.1));
    };
    const say = () => { run.children[0].innerHTML = film ? pause : play; run.children[1].textContent = film ? 'Pause' : p > 98 ? 'Play it again' : 'Play the story'; };
    const roll = (yes) => { gone?.(); gone = null; if (yes && p > 98) paint(0); film = yes; say(); };
    const build = (at) => {
      const s = STORIES[id], W = sc.offsetWidth, H = sc.offsetHeight, q = (w) => [...on.querySelectorAll(w)], set = (w, v) => gsap.set(typeof w === 'string' ? q(w) : w, v);
      line?.kill(); on.innerHTML = s.html(); act = -1;
      gsap.set(end, { autoAlpha: 0, y: 40 });
      line = gsap.timeline({ paused: true }); line.to({ a: 0 }, { a: 1, duration: 100, ease: 'none' }, 0);
      s.move(line, q, { vw: (n) => (n / 100) * W, vh: (n) => (n / 100) * H, m: W < 750, set });
      line.to(end, { autoAlpha: 1, y: 0, duration: 100 - s.last - 5, ease: 'power3.out' }, s.last - 1);
      paint(at);
    };
    const tell = (next, at = 0) => {
      if (next === id) return;
      id = next; const s = STORIES[id];
      room.classList.toggle('is-room', id === 'room'); room.classList.toggle('is-grove', id === 'grove'); c.$$('[data-story]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.story === id));
      end.children[0].innerHTML = s.end[0]; end.children[1].textContent = s.end[1]; end.querySelector('.leaf > span:not(.leaf-in)').textContent = s.end[2];
      bar.querySelectorAll('button').forEach((b) => b.remove()); bar.insertAdjacentHTML('beforeend', s.marks.map(([m, n], i) => `<button data-mark="${i}" style="--at:${m}%">${n}</button>`).join(''));
      build(at);
    };
    let w0 = 0; c.size((w) => { if (w0 && id) build(p); w0 = w; });
    tell('leaf', c.calm ? STORIES.leaf.start : 0); say();
    // the visitor's own scrolling carries the story on, and back again
    c.travel((t) => { if (was !== null && !c.calm) paint(p + (t - was) * AHEAD); was = t; });
    c.frame((dt) => { if (!film) return; paint(p + (dt / LONG) * 100); if (p >= 100) roll(false); });
    const to = (at) => { roll(false); if (c.calm) paint(at); else gone = c.glide([1.3, 0], p, at, paint, () => { gone = null; }); };
    c.press('[data-story]', (b) => { tell(b.dataset.story, c.calm ? STORIES[b.dataset.story].start : 0); roll(!c.calm); });
    c.press('[data-mark]', (b) => to(STORIES[id].marks[+b.dataset.mark][0]));
    c.press('.go-play', () => roll(!film));
    c.press('[data-end]', () => c.note(`Goes to “${STORIES[id].end[2].toLowerCase()}”`));
    c.on(range, 'input', () => { roll(false); paint(range.value / 10); });
    let from = 0; c.drag(sc, { start(e) { if (e.target.closest('button')) return false; from = p; }, move(m) { if (film) roll(false); paint(from - (m.x / sc.offsetWidth) * 60); } });
    c.demo(async (d) => { await d.tap('.go-play'); await d.wait(LONG * 1000 * (1 - p / 100) + 300); });
  },
};
