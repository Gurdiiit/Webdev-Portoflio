// The wide menu, moving. The page's own script says what is open; this says how it gets there.
// One sheet hangs under the header for all of its panels, so going from one word to the next
// keeps it where it is and only changes its length, while what is on it goes out one side and
// comes in from the other. A line of light runs along under the words.
//
//   const panel = createPanel(header, { talk });      (talk: the travelling button, if there is one)
//   panel.show(opened, before);      the menu that is open now, or null, and the one before it
//
//   <div data-menu> <a>Solutions</a> <div id="..."> <div> what is on the sheet </div> </div> </div>
//
// Every version has the same times, and its own hand (feel() in spring.js):
//   opening      the sheet is there in 0.06 s and as long as it will be in about 0.25 s; what is
//                on it can be read after 0.2 s
//   the next     what was there is gone in 0.08 s, the rest is one move
//   closing      0.16 s, and nothing bounces on the way out
// `come` is how each thing on the sheet arrives:
//   'rise'   a block comes up out of the ground (the hand 'heavy')
//   'turn'   a disc turns over ('light')
//   'swell'  a drop fills out ('soft')
//   or a function (thing, x) => styles, with x from 0 to 1 and a little past it
import { at, halt, hand, lasts, play, run, slide } from './spring.js';
import './panel.css';

const COME = {
  rise: (x) => `translateY(${((x - 1) * 16).toFixed(2)}px)`,
  turn: (x) => `perspective(700px) rotateX(${((1 - x) * -84).toFixed(2)}deg)`,
  swell: (x) => `translateY(${((x - 1) * 20).toFixed(2)}px) scale(${(0.86 + 0.14 * x).toFixed(4)})`,
};
const HANDS = { heavy: 'rise', light: 'turn', soft: 'swell' }, handed = () => HANDS[document.documentElement.dataset.hand] || 'rise';
// a block is flush with the ground first, then stands up on its side, by its own CSS
const stand = (el, face, delay) => {
  for (const f of el.matches(face) ? [el] : el.querySelectorAll(face)) {
    f.style.transition = 'none'; f.style.setProperty('--lift', '0px');
    setTimeout(() => { f.style.transition = ''; f.style.removeProperty('--lift'); }, (delay + 0.09 * hand.time) * 1000);
  }
};

// everything on the sheet that arrives by itself, in the menu all three versions share
const ITEMS = '.mm-col__name, .mm-col__line, .mm-item, .mm-job, .mm-pics, .mm-foot, .mm-lead > a, [data-item]';

export function createPanel(header, { talk, items = ITEMS, come = handed(), face = '.face' } = {}) {
  const sheet = document.createElement('div');
  sheet.className = 'panel'; sheet.setAttribute('aria-hidden', 'true');
  sheet.innerHTML = '<i class="panel__shade"></i><i class="panel__top"></i><i class="panel__mid"></i><i class="panel__foot"></i>';
  const mark = document.createElement('i'); mark.className = 'panel-mark'; mark.setAttribute('aria-hidden', 'true');
  header.prepend(sheet); header.append(mark);
  const [shade, , mid, foot] = sheet.children;
  const all = [...header.querySelectorAll('[data-menu]')], bodyOf = (m) => m.querySelector(':scope > [id]'), onIt = (m) => bodyOf(m).firstElementChild;
  const looks = typeof come === 'function' ? come : COME[come];
  let on = null, cap = 0;
  // the pictures on it are made ready as soon as the pointer comes near, or the first press waits for them.
  // A phone has a menu of its own and never shows these: there a touch on the header must not fetch them.
  const ready = () => {
    if (!all[0]?.offsetWidth) return;
    for (const e of ['pointerenter', 'focusin']) header.removeEventListener(e, ready);
    for (const i of header.querySelectorAll('[data-menu] img')) { i.loading = 'eager'; i.decode().catch(() => {}); }
  };
  for (const e of ['pointerenter', 'focusin']) header.addEventListener(e, ready);

  // A spring that is still on its way can be sent somewhere else with the speed it has.
  const live = (kind) => ({ kind, x: 0, to: 0, v: 0, since: -1e9 });
  const now = (s) => {
    const t = (performance.now() - s.since) / 1000;
    if (t >= lasts(s.kind)) return [s.to, 0];
    const x = at(s.kind, t, s.x, s.to, s.v);
    return [x, (at(s.kind, t + 0.001, s.x, s.to, s.v) - x) * 1000];
  };
  const send = (s, to, from) => { const [x, v] = from === undefined ? now(s) : [from, 0]; Object.assign(s, { x, v, to, since: performance.now() }); };
  const path = (s, t) => (t >= lasts(s.kind) ? s.to : at(s.kind, t, s.x, s.to, s.v));

  // One look at the page before anything on it is changed: after that nothing has to be measured.
  function look(m) {
    if (m.classList.contains('is-leaving')) { halt(onIt(m), 'opacity'); halt(onIt(m), 'translate'); m.classList.remove('is-leaving'); }
    const h = header.getBoundingClientRect(), box = onIt(m), b = box.getBoundingClientRect(), word = m.firstElementChild, w = word.getBoundingClientRect(), css = getComputedStyle(word);
    cap = foot.offsetHeight;
    return {
      left: b.left - h.left, width: b.width, top: bodyOf(m).offsetTop, high: box.offsetHeight, room: window.innerHeight - b.top - box.offsetHeight,
      was: on ? onIt(on).offsetHeight : 0, lit: getComputedStyle(mark).opacity, seen: getComputedStyle(sheet).opacity,
      word: [w.left - h.left + parseFloat(css.paddingLeft), w.right - h.left - parseFloat(css.paddingRight), w.top - h.top + w.height / 2 + parseFloat(css.fontSize) * 0.95],
      items: [...box.querySelectorAll(items)].map((el) => { const r = el.getBoundingClientRect(); return { el, x: (r.left - b.left) / b.width, end: (b.right - r.right) / b.width, y: (r.top - b.top) / b.height }; }),
    };
  }

  // ----- the sheet's length -----
  // What is on the sheet is cut off at its lower edge while that moves: the panel goes with the
  // edge, and what is in it goes back by as much, so it stands still and is only uncovered.
  const long = live('land');
  function stretch(to, from, panels) {
    send(long, to, from);
    const time = lasts(long.kind), n = Math.ceil(time * 60), h = Array.from({ length: n + 1 }, (_, i) => path(long, (i / n) * time));
    const go = (el, draw, after = draw(to)) => run(el, h.map((y) => ({ transform: draw(y) })), { duration: time * 1000 }, { transform: after });
    go(mid, (y) => `translateY(${cap}px) scaleY(${((y - cap * 2 + 1) / 100).toFixed(4)})`);
    go(foot, (y) => `translateY(${(y - cap).toFixed(2)}px)`);
    go(shade, (y) => `translateY(${(y - 76).toFixed(2)}px)`);
    for (const [m, high] of panels) {
      go(bodyOf(m), (y) => `translateY(${(y - high).toFixed(2)}px)`, '');
      go(onIt(m), (y) => `translateY(${(high - y).toFixed(2)}px)`, '');
    }
  }

  // ----- the light under the words: the end in front goes first -----
  const ends = [live('land'), live('land')];
  function shine([a, z, y], lit) {
    const fresh = !on, right = a > now(ends[0])[0];
    ends[0].kind = right ? 'travel' : 'pop'; ends[1].kind = right ? 'pop' : 'travel';
    send(ends[0], a, fresh ? (a + z) / 2 - 2 : undefined); send(ends[1], z, fresh ? (a + z) / 2 + 2 : undefined);
    const time = Math.max(lasts('travel'), lasts('pop')), n = Math.ceil(time * 60);
    const draw = (l, e) => ({ transform: `translateX(${((l + e) / 2).toFixed(2)}px) scaleX(${(Math.max(2, e - l) / 100).toFixed(4)})` });
    mark.style.top = `${y}px`;
    run(mark, Array.from({ length: n + 1 }, (_, i) => draw(path(ends[0], (i / n) * time), path(ends[1], (i / n) * time))), { duration: time * 1000 }, draw(a, z));
    if (fresh) fade(mark, 1, 90, 0, lit);
  }
  const fade = (el, to, ms, delay = 0, from = getComputedStyle(el).opacity) => run(el, [{ opacity: from }, { opacity: to }], { duration: ms, delay }, { opacity: String(to) });

  // ----- what is on it -----
  function arrive(list, dir) {
    for (const { el, x, end, y } of list) {
      // from the top down as the sheet comes down, or from the side the visitor is going to
      const late = dir ? (dir > 0 ? x : end) * 0.06 : y * 0.08 + x * 0.03;
      const delay = 0.045 + Math.max(0, late) * hand.time; // once the sheet, or what was there before, is out of the way
      play(el, 'pop', (x, t) => ({ ...(typeof come === 'function' ? looks(el, x) : { transform: `translateX(${((1 - x) * dir * 34).toFixed(2)}px) ${looks(dir && come === 'rise' ? 1 : x)}` }), opacity: Math.min(1, t / 0.11) }), { delay });
      if (come === 'rise') stand(el, face, delay);
    }
  }
  function depart(m, dir, ms) {
    m.classList.add('is-leaving');
    const box = onIt(m);
    run(box, [{ opacity: 1, translate: '0px 0px' }, { opacity: 0, translate: `${-dir * 18}px ${dir ? 0 : -8}px` }], { duration: ms, easing: dir ? 'ease-in' : 'linear' }, { opacity: '', translate: '' })
      .addEventListener('finish', () => m.classList.remove('is-leaving'));
  }

  function show(m, was) {
    if (m === on) return;
    if (m) {
      const s = look(m), half = !on && sheet.classList.contains('is-on'), dir = on ? Math.sign(all.indexOf(m) - all.indexOf(on)) : 0;
      Object.assign(sheet.style, { left: `${s.left}px`, width: `${s.width}px`, top: `${s.top}px` });
      sheet.classList.add('is-on');
      stretch(s.high, on || half ? undefined : s.high * 0.62, on ? [[on, s.was], [m, s.high]] : [[m, s.high]]);
      if (on) depart(on, dir, 80);
      else { fade(sheet, 1, 60, 0, half ? s.seen : 0); run(sheet, [{ transform: 'translateY(-6px)' }, { transform: 'translateY(0px)' }], { duration: 160, easing: 'ease-out' }); }
      arrive(s.items, dir);
      shine(s.word, s.lit);
      // "Let's talk" waits in its corner, or steps aside if the sheet reaches down to it
      aside(s.room > 100 ? 'corner' : 'away');
      on = m;
    } else {
      depart(on, 0, 80);
      fade(mark, 0, 110);
      aside('');
      run(sheet, [{ transform: 'translateY(0px)' }, { transform: 'translateY(-10px)' }], { duration: 160, easing: 'ease-in' });
      fade(sheet, 0, 110, 50).addEventListener('finish', () => { if (!on) sheet.classList.remove('is-on'); });
      on = null;
    }
  }
  // the button goes a frame later, so a slow machine does one thing at a time
  let place = '';
  const aside = (to) => { place = to; if (talk) requestAnimationFrame(() => { if (place === to) talk.hold(to, { who: 'menu' }); }); };
  return { show, sheet };
}

// On a phone the menu is a whole screen with groups that open in place. Nothing has to call
// this again: it sees the screen come up (`is-in`) and the groups being pressed. A group that
// opens is simply open, and everything under it slides to make room.
//   createScreen(header, document.getElementById('sheet'), { talk });
export function createScreen(header, screen, { talk, come = handed(), face = '.face', button = 'button[aria-expanded]', group = 'section', list = '.sheet__list', word = '.burger > :not([hidden])' } = {}) {
  // rows arrive as everything does in this version; the links in a group only rise (their list cuts off what swells past it) or turn over
  const rows = [...screen.firstElementChild.children], show = (el, y, delay, look = false) => {
    if (el.matches('li')) look = come === 'turn';
    play(el, 'pop', (x, t) => ({ ...(look && typeof come === 'function' ? come(el, x) : { transform: look ? COME[come](x) : `translateY(${((x - 1) * y).toFixed(2)}px)` }), opacity: Math.min(1, t / 0.11) }), { delay: delay * hand.time });
    if (look && come === 'rise') stand(el, face, delay * hand.time);
  };
  for (const l of screen.querySelectorAll(list)) l.style.transition = 'none';
  let up = false;
  new MutationObserver(() => {
    if (up === (up = screen.classList.contains('is-in'))) return;
    // first the ground, then what stands on it; and the other way round when it goes
    screen.style.transition = up ? 'opacity 70ms linear' : 'opacity 100ms linear 40ms';
    if (talk) talk.hold(up ? 'above' : '', { who: 'menu' });
    for (const w of header.querySelectorAll(word)) if (w.offsetWidth) show(w, up ? -11 : 11, 0);
    if (up) [...screen.querySelectorAll(`${button}, ${group}.is-open li, nav > *`)].forEach((el, i) => show(el, 20, 0.045 + Math.min(0.12, 0.016 * i), true));
    else run(screen.firstElementChild, [{ opacity: 1 }, { opacity: 0 }], { duration: 70 }, { opacity: '' });
  }).observe(screen, { attributes: true, attributeFilter: ['class'] });

  // before the page's own script hears of it: where everything is, and a last look at what goes
  screen.addEventListener('click', (e) => {
    const b = e.target.closest(button);
    if (!b) return;
    const s = screen.getBoundingClientRect(), open = rows.filter((r) => r.matches(`${group}.is-open`)).map((g) => [g, g.getBoundingClientRect()]);
    for (const [g, r] of open) {
      const ghost = g.cloneNode(true), was = [...g.querySelectorAll('li')].map((el) => getComputedStyle(el));
      ghost.querySelectorAll('li').forEach((el, i) => { el.style.opacity = was[i].opacity; el.style.transform = was[i].transform; });
      ghost.inert = true; ghost.removeAttribute('id'); ghost.querySelector(button).style.visibility = 'hidden';
      Object.assign(ghost.style, { position: 'absolute', zIndex: -1, margin: 0, left: `${r.left - s.left}px`, top: `${r.top - s.top + screen.scrollTop}px`, width: `${r.width}px`, transform: 'none' });
      screen.append(ghost);
      ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: 'both' }).finished.finally(() => ghost.remove());
    }
    const go = slide(rows);
    requestAnimationFrame(() => {
      go('land');
      rows.filter((r) => r.matches(`${group}.is-open`)).flatMap((r) => [...r.querySelectorAll('li')]).forEach((el, i) => show(el, 14, 0.03 + 0.022 * i));
    });
  }, true);
}
