// "Let's talk": the one lime button of the page, a single thing from the first screen to the
// last. It sits wherever the page keeps a place for it (a "dock"), lets go of that place when
// the visitor moves on, and crosses to the bottom right corner, where it waits under the
// thumb. Its words change with what is on screen. It knows nothing about the hero or the
// sections, so any page can use it:
//
//   <a data-talk-dock href="...">Let's talk</a>   a place for it. Written as an ordinary button,
//        so the page works without this script. It hides itself and keeps its room, and the
//        button leads where the place did for as long as it is there.
//        data-until="0.06"    leaves once this many screens have been scrolled (the first one)
//        data-pinned          the place is held still while the page scrolls (inside a pin);
//                             a place inside anything fixed to the window is found out by itself
//        data-before="..."    words it only wears here, before its own
//        data-after="..."     and after them
//        data-says            it says what it is about here too, not only in the corner
//        data-fill="1.3"      it is as high as the place however high that is, and its words are
//                             at most so many times their own size. For a place among keys
//   <section data-talk-word="websites" data-talk-href="...">   its words while this is read
//   <section data-talk-away>                                   it goes while this is on screen
//   <ul data-talk-clear>    it steps aside while it would lie on one of the links or buttons in
//        this. With a place for it right below, it comes up again in that place
//   <div data-talk-clear="whole">   the same, for something that is not to be covered anywhere
//
//   <a class="talk" data-talk href="/contact/">Let's talk</a>   the button itself, if the page
//        wants it there from the start. Without one it is made.
//
//   const talk = createTalk({ href: '/contact/' });
//   talk.enter();     it comes up, once the page has opened. talk.enter({ x, y, size }): out of
//                     something round the page was showing there (a light, a disc, a drop);
//                     with turn: true it begins edge-on, as a disc half way over
//   talk.update();    the page was laid out anew
//   const on = talk.keep(); … on();   the page under it is swapped for another one, and the window
//                     jumps to the top of that: between the two calls it stays where it was on the
//                     glass, and then it goes on from there
//   talk.hold('away');  something else needs the screen (a form, another lime thing). 'corner'
//                     keeps it in the corner whatever is under it (a layer over the page), and
//                     '' lets it be. 'away' wins over 'corner', and 'above' (in the corner of a
//                     layer that covers everything) wins over both. Whoever may hold it at the
//                     same time gives a name: talk.hold('corner', { who: 'menu' })
//   talk.hold('', { out: { x, y, size, fall } });   it comes back out of something that was drawn
//                     there; fall is how fast that came down, in pixels a second: it lands flat
//   talk.hop({ word: 'dashboards', href });   something worth noticing just happened: it hops
//                     once where it stands. The word, if any, stays until the visitor moves on
//   talk.about({ word: 'stores', href });   what the page is about now, where scrolling can't
//                     tell: a shop that was opened, a key that was pressed. It stays until the
//                     next, and about(null) leaves it to the sections again
//   talk.count(2);    a number on it, for a list the visitor is making. 0 takes it off
//   talk.enter({ like: rect, says })  the page before this one had it there, saying that: it is
//                     there at once, and goes on to its place here. talk.says and talk.rect() tell it
//   talk.corner       how it lies in the corner: { w, h, side, foot }, for a page that makes room
//   talk.knock(2);    something touched it: it wobbles once, 1 to 5
//   talk.rect();      where it is drawn this moment, for whatever grows out of it
//
// How it moves. The two ends of the pill are pulled by springs of their own: the end in
// front goes first and the other is dragged after it, so it stretches on the way and is
// squeezed where it stops. Downward it falls, and lands with a squash; along the ground it
// takes a low hop. The whole move is worked out before it starts and handed to the graphics
// chip as plain transforms, so it stays smooth while the page scrolls and draws; and since
// every moment of it is known, it can be turned round half way with the speed it had.
//
// How springy it is comes from the site's hand (feel() in spring.js), how it looks from the
// variables in talk-button.css. With --talk-lift it is a block: a face standing on a side. A
// block doesn't squash; whatever would have flattened it pushes its face down instead.
import { curve, force, halt, hand, run } from './spring.js';
import './talk-button.css';
import './talk-looks.css'; // here and nowhere else: its rules weigh the same as the ones above, so it has to come right behind them in every build

const SLICE = 1 / 240, KEEP = 4, FRAME = 1000 / 60; // worked out 240 times a second, 60 of them kept
const PRESS = -0.12; // how flat a thumb makes it
const clamp = (t, a, b) => Math.min(b, Math.max(a, t));

// One move: from `s` (where it is and how fast it goes) to `g`. Its ends L and R and its middle
// Y are in pixels; b and d are its words and its dot, measured from its middle; n is how long
// it would be if nothing pulled at it; k is its size against its size in the corner, and w the
// size of its words in it; q is its squash, a how far it is turned away (a disc edge-on is a
// quarter turn), and every v is the speed of the one after it. Returns every sixtieth of a second.
const PARTS = ['L', 'R', 'Y', 'n', 'b', 'd', 'k', 'w', 'q', 'a'];
function fly(s, g, tall, { kick = 0, hop = 0 } = {}) {
  const now = { ...s }, frames = [], wide = g.R - g.L;
  const ahead = g.L + g.R - s.L - s.R, far = Math.abs(ahead) / 2, drop = g.Y - s.Y;
  const own = (seconds, bounce) => force([seconds * hand.time, bounce * hand.bounce]);
  const front = own(0.34 + Math.min(0.18, far / 5000), 0.22), behind = own(0.44 + Math.min(0.2, far / 4000), 0.34);
  const L = ahead > 0 ? behind : front, R = ahead > 0 ? front : behind;
  const Y = Math.abs(drop) > 60 ? own(0.46, 0.26) : force('pop'), N = own(0.4, 0), T = own(0.38, 0.28), TAP = force('tap'), Q = g.q ? TAP : force('jelly'), A = force('turn');
  const pull = (c, [stiff, soft], to) => { now[`v${c}`] += ((to - now[c]) * stiff - now[`v${c}`] * soft) * SLICE; now[c] += now[`v${c}`] * SLICE; };

  // Down is a fall: a little longer from higher up, but never long. Along the ground is a hop,
  // as high as the way is long, and it comes down as it arrives.
  let air = false, down = 0;
  if (drop > 14) { air = true; down = (2 * drop) / ((0.17 + Math.min(0.17, drop / 2600)) * hand.time) ** 2; }
  else if (far > 260 && drop > -60 && Math.abs(s.vY) < 60) {
    const high = Math.min(44, far * 0.045), time = (0.36 + Math.min(0.1, far / 9000)) * hand.time;
    air = true; down = (8 * high) / time ** 2; now.vY = -(down * time) / 2; now.vq += 1.6;
  } else if (drop < -60) now.vq -= 2.6; // it crouches before it jumps
  now.vq += kick;
  let squat = hop ? Math.round((0.11 * hand.time) / SLICE) : -1; // so many slices spent low, then up

  for (let i = 0; i < 1.6 / SLICE; i++) {
    if (i % KEEP === 0) frames.push({ ...now });
    if (now.a || now.va) pull('a', A, 0);
    if (now.a > 0.6) continue; // a disc shows its face before it opens
    pull('L', L, g.L); pull('R', R, g.R); pull('n', N, wide); pull('b', T, g.b); pull('d', T, g.d); pull('k', T, g.k); pull('w', T, g.w);
    if (squat > 0) { squat -= 1; now.floor = 1; pull('q', TAP, -0.17); continue; }
    if (squat === 0) { const time = 0.34 * hand.time; squat = -1; air = true; down = (8 * hop) / time ** 2; now.vY = -(down * time) / 2; now.vq += 3.4; now.floor = 0; }
    if (!air) pull('Y', Y, g.Y);
    else {
      now.vY += down * SLICE; now.Y += now.vY * SLICE;
      if (now.Y >= g.Y && now.vY > 0) { air = false; now.vq -= clamp(now.vY / 170, 0, 5.6); now.Y = g.Y; now.vY = 0; now.floor = 1; }
    }
    pull('q', Q, g.q);
    if (!air && Math.abs(g.L - now.L) + Math.abs(g.R - now.R) + Math.abs(g.Y - now.Y) + Math.abs(g.b - now.b) + Math.abs(wide - now.n) * 0.3 < 0.4
      && Math.abs(now.vL) + Math.abs(now.vR) + Math.abs(now.vY) < 14 && Math.abs(now.q - g.q) * tall < 0.25 && Math.abs(now.vq) < 0.25 && Math.abs(now.a) < 0.05) break;
  }
  frames.push({ ...still(g), floor: now.floor });
  return frames;
}

// The browser draws straight lines between the moments it is given, so only those are kept that
// a line would miss by a third of a pixel: a trip is about 20 of them instead of 60.
function sparse(frames, tall) {
  const size = { L: 1, R: 1, Y: 1, n: 0.4, b: 1, d: 1, k: tall, w: tall, q: tall, a: tall }, keep = [0];
  for (let i = 0; i < frames.length - 1;) {
    let j = i + 1;
    for (let to = i + 2; to < frames.length; to++) {
      const a = frames[i], z = frames[to];
      let ok = a.floor === z.floor;
      for (let m = i + 1; ok && m < to; m++) ok = PARTS.every((c) => Math.abs(a[c] + ((z[c] - a[c]) * (m - i)) / (to - i) - frames[m][c]) * size[c] < 0.33);
      if (!ok) break;
      j = to;
    }
    keep.push(i = j);
  }
  return keep;
}
const still = (g) => ({ L: g.L, R: g.R, Y: g.Y, n: g.R - g.L, b: g.b, d: g.d, k: g.k, w: g.w, q: g.q, a: 0, floor: 0, vL: 0, vR: 0, vY: 0, vn: 0, vb: 0, vd: 0, vk: 0, vw: 0, vq: 0, va: 0 });

let made = null; // a page has one. Whoever asks for it again gets that one, and may tell it more about the page
export function createTalk(how = {}) {
  if (made) return made.as(how);
  let { words = 'Let’s talk', href, docks = '[data-talk-dock]', sections = '[data-talk-word], [data-talk-away]', header = () => 0 } = how; const { root = document.body } = how;
  const el = document.querySelector('a[data-talk]') || document.createElement('a');
  href = href || el.getAttribute('href') || '#contact';
  el.classList.add('talk', 'is-made');
  el.href = href;
  el.setAttribute('data-talk', '');
  el.setAttribute('aria-label', words);
  root.append(el);
  const lift = parseFloat(getComputedStyle(el).getPropertyValue('--talk-lift')) || 0;
  const at4 = '<b class="talk__at"><span></span></b>';
  const pill = '<i class="talk__end talk__end--l"></i><i class="talk__mid"></i><i class="talk__end talk__end--r"></i>';
  el.innerHTML = `<span class="talk__body" aria-hidden="true"><i class="talk__glow"></i>${lift ? `<span class="talk__side">${pill}</span>` : ''}<span class="talk__face">${pill}<span class="talk__words">${at4.repeat(4)}<i class="talk__dot"><i></i></i></span></span></span>`;
  const $ = (q) => el.querySelector(q);
  const body = $('.talk__body'), face = $('.talk__face'), text = $('.talk__words'), dot = $('.talk__dot');
  const [before, afterA, afterB, base] = el.querySelectorAll('.talk__at');
  base.classList.add('talk__at--own');
  base.firstChild.textContent = words;
  const size = { tall: 0, pad: 0, gap: 0, dot: 0, base: 0, side: 0, foot: 0 };

  let places = [], reads = [], vh = window.innerHeight;
  let at = null;       // the place it is at, or on its way to: a dock, 'corner' or 'away'
  let said = { before: '', after: '' }, after = afterA, other = afterB, wAfter = 0, wBefore = 0;
  let goal = null, trip = null; // where it will rest, and the move it is in
  const holds = new Map(); // who holds it, and where
  let clears = [], corner = null; // what it must not lie on, and how the corner is laid out
  let shown = false, held = '', typing = false, pressed = false, next = null, wait = 0, told = null, own = null, counted = 0;

  // ----- what the page has for it -----
  // Where a dock was laid out, whatever is moving it just now: in the window if something it
  // is in is fixed or pinned there, or else in the page.
  function spot(d) {
    let x = 0, y = 0, n = d;
    while (n) {
      x += n.offsetLeft; y += n.offsetTop;
      const css = getComputedStyle(n);
      if (css.position === 'fixed') return { x, y, pinned: true };
      if (css.position === 'sticky' && 'pinned' in d.dataset) {
        const r = n.getBoundingClientRect();
        return { x: x - n.offsetLeft + r.left, y: y - n.offsetTop + (parseFloat(css.top) || 0), pinned: true };
      }
      n = n.offsetParent;
    }
    return { x, y, pinned: false };
  }
  function update() {
    vh = window.innerHeight;
    const css = getComputedStyle(el), sy = window.scrollY, kept = el.style.cssText;
    el.style.cssText = ''; const free = el.getBoundingClientRect(); size.side = window.innerWidth - free.right; size.foot = vh - free.bottom; el.style.cssText = kept;
    size.tall = parseFloat(getComputedStyle(body).height); size.pad = parseFloat(css.getPropertyValue('--talk-pad')); size.gap = parseFloat(css.getPropertyValue('--talk-gap'));
    size.dot = dot.offsetWidth; size.base = base.offsetWidth; wAfter = said.after ? after.offsetWidth : 0; wBefore = said.before ? before.offsetWidth : 0;
    places = [...document.querySelectorAll(docks)].map((d) => {
      d.classList.add('is-kept');
      const p = places.find((o) => o.el === d) || { el: d };
      return Object.assign(p, spot(d), { w: d.offsetWidth, h: d.offsetHeight, until: +d.dataset.until || 0, before: d.dataset.before || '', after: d.dataset.after || '', to: d.getAttribute('href') || '', says: 'says' in d.dataset, fill: +d.dataset.fill || 0, on: d.offsetWidth > 0 });
    });
    reads = [...document.querySelectorAll(sections)].map((s) => {
      const r = s.getBoundingClientRect();
      return { top: r.top + sy, end: r.bottom + sy, word: s.dataset.talkWord || '', href: s.dataset.talkHref || '', away: 'talkAway' in s.dataset };
    });
    clears = [...document.querySelectorAll('[data-talk-clear]')].map((g) => (g.dataset.talkClear === 'whole' ? [g] : [...g.querySelectorAll('a, button')]).map((n) => n.getBoundingClientRect()).filter((r) => r.width).map((r) => ({ l: r.left, r: r.right, top: r.top + sy, end: r.bottom + sy })));
    if (at && at.el && !places.includes(at)) at = null;
    if (!shown) return;
    const move = where();
    if (move !== at || (trip && at.el && goal && Math.abs(at.x - goal.x) + Math.abs(at.y - goal.y) > 2)) go(move); else if (!trip) put(); // (its place can move while it is on its way there)
  }

  // Where it belongs just now.
  function where() {
    const y = window.scrollY;
    if (typing) return 'away';
    if (held) return held;
    for (const p of places) {
      if (!p.on) continue;
      if (p.until) { if (y < p.until * vh * (at === p ? 1 : 0.5)) return p; continue; }
      const top = p.pinned ? p.y : p.y - y, room = at === p || p.fill ? 4 : 18;
      if (top > header() + room && top + p.h < vh - room) return p;
    }
    for (const r of reads) if (r.away && r.top - y < vh * 0.62 && r.end - y > vh * 0.2) return 'away';
    const lies = corner || (size.tall && { w: shape(null).wide, h: size.tall, side: size.side, foot: size.foot }); // before it has been there, where it will lie
    if (lies) for (const c of clears) {
      const R = window.innerWidth - lies.side + 8, L = R - lies.w - 16, low = vh - lies.foot + 8, on = c.filter((r) => r.r > L && r.l < R);
      if (!on.length || on[0].top - y > low) continue;
      const end = on[on.length - 1].end, d = places.find((p) => p.on && !p.until && p.y >= end && p.y - end < vh * 0.25);
      if ((d ? d.y + d.h : end) - y > low - lies.h - 16) return 'away';
    }
    return 'corner';
  }
  function reading() {
    const line = window.scrollY + vh * 0.55, r = reads.find((r) => !r.away && r.top <= line && r.end > line) || null;
    if (told && (told.over !== r || Math.abs(window.scrollY - told.y) > vh * 0.6)) told = null; // a word it was told stays with the place it was told at
    return told || own || r;
  }

  // ----- how it is laid out at rest -----
  // The words and the dot sit in the middle of the pill. In the corner the pill is as long as
  // they need; a dock gives it its own length and height, and if that is too narrow for the
  // words they are set a little smaller.
  function shape(dock) {
    const { pad, gap, base: b, tall } = size, k = dock ? clamp(dock.h / tall, 0.7, dock.fill ? 9 : 1.6) : 1;
    const lead = wBefore ? wBefore + gap : 0, tail = wAfter ? gap + wAfter : 0, all = lead + b + tail + (size.dot && gap * 1.7 + size.dot);
    return { k, w: dock ? Math.min(1, dock.fill ? dock.fill / k : 1, (dock.w / k - pad * 1.3) / all) : 1, wide: Math.round(dock ? dock.w : all + pad * 2), high: Math.round(tall * k), b: Math.round(-all / 2 + lead), d: Math.round(all / 2 - size.dot) };
  }
  // Give the link the box it will rest in, so it can be pressed and focused there at once.
  function box(place) {
    const s = el.style, dock = place.el ? place : null, { k, w, wide, high, b, d } = shape(dock);
    s.width = `${wide}px`; s.height = `${high}px`;
    s.position = dock && !dock.pinned ? 'absolute' : 'fixed';
    s.left = dock ? `${dock.x}px` : ''; s.top = dock ? `${dock.y + (dock.h - high) / 2}px` : ''; s.right = dock ? 'auto' : ''; s.bottom = dock ? 'auto' : '';
    const r = el.getBoundingClientRect(), line = r.top + r.height / 2;
    if (!dock) corner = { side: window.innerWidth - r.right, foot: vh - r.bottom, w: r.width, h: r.height };
    return { x: dock ? dock.x : 0, y: dock ? dock.y : 0, L: r.left, R: r.right, Y: line + (place === 'away' ? size.tall * 2.4 : 0), b, d, k, w, q: pressed ? PRESS : 0, line, mid: (r.left + r.right) / 2, y0: window.scrollY, rides: !!(dock && !dock.pinned) };
  }

  // ----- drawing it -----
  function draw(f, g) {
    // pulled long it is thinner, squeezed short it is thicker, its words give a little with
    // it, and it keeps its feet on the ground
    const long = (f.R - f.L) / Math.max(1, f.n), give = Math.sqrt(hand.give), s = lift ? 1 : (1 + f.q * give) * clamp(long ** (-0.42 * give), 1 - 0.24 * give, 1 + 0.16 * give);
    const w = Math.max(size.tall, (f.R - f.L) / f.k - (lift ? 0 : f.q * size.tall * 0.9)), half = size.tall / 2;
    const x = (f.L + f.R) / 2 - g.mid, y = f.Y - g.line - (f.floor ? (s - 1) * half * f.k : 0);
    const to = (n) => `translate3d(${n.toFixed(2)}px, 0, 0)`;
    return {
      body: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(f.k * Math.cos(f.a)).toFixed(4)}, ${(f.k * s).toFixed(4)})`,
      face: `translate3d(0, ${(-clamp(lift * (1 + f.q * 6.6), Math.min(lift, 1), lift * 1.7)).toFixed(2)}px, 0)`,
      left: to(-w / 2), right: to(w / 2 - half),
      mid: `scaleX(${((w - size.tall + 6) / 100).toFixed(4)})`, // three pixels under each end, so no edge shows between them
      glow: `scaleX(${(w / 100).toFixed(4)})`,
      text: `scale(${(f.w * clamp(long ** 0.62, 0.8, 1.22)).toFixed(4)}, ${f.w.toFixed(4)})`,
      base: to(f.b), before: to(f.b - size.gap - wBefore), after: to(f.b + size.base + size.gap), dot: to(f.d),
    };
  }
  const pieces = [[body, 'body'], [text, 'text'], [base, 'base'], [before, 'before'], [dot, 'dot'], [afterA, 'after'], [afterB, 'after'], [$('.talk__glow'), 'glow']];
  for (const [q, k] of [['.talk__end--l', 'left'], ['.talk__mid', 'mid'], ['.talk__end--r', 'right']]) for (const n of el.querySelectorAll(q)) pieces.push([n, k]);
  if (lift) pieces.push([face, 'face']);
  function put() {
    if (!at) return;
    goal = box(at);
    const t = draw(still(goal), goal);
    for (const [node, k] of pieces) node.style.transform = t[k];
  }

  // Where it is this moment, and how fast every part of it is going.
  function now() {
    const slid = goal.rides ? goal.y0 - window.scrollY : 0;
    if (!trip) return { ...still(goal), Y: goal.Y + slid };
    // (a browser may put the start of a move a moment ahead, so its time can be just under 0)
    const { frames } = trip, t = clamp((trip.main.currentTime || 0) / FRAME, 0, frames.length - 1), i = Math.floor(t), a = frames[i], z = frames[Math.min(frames.length - 1, i + 1)], f = { floor: 0 };
    for (const c of PARTS) { f[c] = a[c] + (z[c] - a[c]) * (t - i); f[`v${c}`] = a[`v${c}`] + (z[`v${c}`] - a[`v${c}`]) * (t - i); }
    f.Y += slid;
    return f;
  }

  // Go to a place, or settle anew where it is.
  function go(place, how = {}) {
    const from = how.from || now(), to = box(place);
    at = place;
    el.classList.toggle('is-away', place === 'away');
    el.classList.toggle('is-docked', !!place.el);
    const frames = fly(from, to, size.tall, how);
    goal = to;
    const end = frames.length - 1, steps = sparse(frames, size.tall).map((i) => ({ at: i / end, ...draw(frames[i], to) })), last = steps[steps.length - 1];
    const all = [];
    const move = (node, k) => {
      // most trips leave the words where they are in the pill: those need no animation
      if (k !== 'body' && steps.every((t) => t[k] === last[k])) { halt(node, 'transform'); node.style.transform = last[k]; return; }
      all.push(run(node, steps.map((t) => ({ transform: t[k], offset: t.at })), { duration: end * FRAME }, { transform: last[k] }));
    };
    for (const [node, k] of pieces) move(node, k);
    const mine = trip = { frames, main: all[0], all };
    all[0].onfinish = () => { if (trip === mine) trip = null; };
  }

  // It opens out of a small drop where it belongs, or out of what the page was showing there (and
  // lands with the speed that had), or comes up from under the edge in the corner.
  function appear(out) {
    at = where();
    if (out && out.says) { after.firstChild.textContent = out.says; after.firstChild.style.opacity = 1; wAfter = after.offsetWidth; said = { before: '', after: out.says }; }
    if (at !== 'away') speak(at);
    goal = box(at);
    if (out && out.like) { // it was on the page before this one: it goes on from where it was there
      const o = out.like, k = o.height / (size.tall + lift);
      go(at, { from: { ...still(goal), k, L: o.left, R: o.left + o.width, n: o.width, b: shape(null).b, d: shape(null).d, w: 1, Y: o.top + (lift + size.tall / 2) * k } });
      return;
    }
    const docked = !!at.el || !!out, c = out ? out.x : docked ? goal.mid : goal.R - size.tall / 2, k = out ? out.size / size.tall : docked ? 0.16 : goal.k, half = (size.tall * k) / 2, fall = out ? out.fall || 0 : 0;
    if (docked) for (const n of [base, dot]) run(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 170 });
    go(at, { from: { ...still(goal), k, a: out && out.turn ? Math.PI / 2 : 0, L: c - half, R: c + half, n: half * 2, Y: out ? out.y : goal.Y + (docked ? 0 : size.tall * 2), floor: fall ? 1 : 0 }, kick: fall ? -clamp(fall / 170, 0, 5.6) : docked ? 2.4 : 0 });
  }

  // ----- its words -----
  const seen = (node, on, late = 0) => {
    run(node, on ? [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }] : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-9px)' }],
      on ? { duration: 280, delay: late, easing: curve('pop').split(/ (.*)/)[1] } : { duration: 90, easing: 'ease-in' }, { opacity: on ? '1' : '0', transform: '' });
  };
  function say(say) {
    if (say.after === said.after && say.before === said.before) return false;
    if (say.after !== said.after) {
      if (said.after) seen(after.firstChild, false);
      if (say.after) { [after, other] = [other, after]; after.firstChild.textContent = say.after; seen(after.firstChild, true, 110); }
      wAfter = say.after ? after.offsetWidth : 0;
    }
    if (say.before !== said.before) {
      if (say.before) before.firstChild.textContent = say.before;
      seen(before.firstChild, !!say.before, 150);
      wBefore = say.before ? before.offsetWidth : 0;
    }
    said = say; label();
    return true;
  }
  const label = () => el.setAttribute('aria-label', [said.before, words, said.after].filter(Boolean).join(' ') + (counted ? `, ${counted} on your list` : ''));
  function speak(place) {
    const dock = place.el ? place : null, mute = dock && !dock.says, r = mute ? null : reading();
    clearTimeout(wait); next = null;
    el.href = (mute ? dock.to : r && r.href) || href;
    return say({ before: dock ? dock.before : '', after: mute ? dock.after : r ? r.word : '' });
  }
  // In the corner its words wait until the visitor has settled on something: flicking past
  // five sections is not five changes of mind.
  function listen() {
    const speaks = () => at === 'corner' || !!(at && at.says);
    if (!speaks()) return;
    const r = reading(), word = r ? r.word : '';
    if (word === said.after) { clearTimeout(wait); next = null; el.href = (r && r.href) || href; return; }
    if (word === next) return;
    clearTimeout(wait);
    next = word;
    wait = setTimeout(() => { next = null; if (speaks() && speak(at)) go(at, { kick: 1.1 }); }, 240);
  }

  // ----- keeping up with the page -----
  function look() {
    if (!shown) return;
    const place = where();
    if (place === at) { listen(); return; }
    if (place !== 'away') speak(place);
    go(place);
  }

  el.addEventListener('pointerdown', (e) => { if (e.button) return; pressed = true; go(at); });
  const release = () => { if (!pressed) return; pressed = false; go(at, { kick: 3.4 }); };
  window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
  // pointed at with a mouse it gives a little jump, as something soft does when it is touched
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && shown && !trip && !pressed) go(at, { kick: 1.7 }); });
  // a phone's keyboard would push it up over the form that is being filled in
  const types = (t) => t && t.matches && t.matches('input:not([type=button], [type=submit], [type=checkbox], [type=radio], [type=range]), textarea, [contenteditable=true]');
  // only where a keyboard comes up on the screen: on a computer nothing is in its way while somebody types
  const onGlass = matchMedia('(pointer: coarse)');
  document.addEventListener('focusin', (e) => { if (onGlass.matches && types(e.target)) { typing = true; look(); } });
  document.addEventListener('focusout', () => { if (typing) { typing = false; setTimeout(look, 120); } });
  window.addEventListener('scroll', look, { passive: true });
  window.addEventListener('resize', () => { vh = window.innerHeight; });

  update();
  if (document.fonts) document.fonts.ready.then(update);

  return made = {
    el, update, look,
    as(more) {
      if (more.words && more.words !== words) { words = more.words; base.firstChild.textContent = words; label(); }
      ({ href = href, docks = docks, sections = sections, header = header } = more); update(); return made;
    },
    enter(out) {
      if (shown) return;
      update();
      shown = true;
      el.classList.add('is-in');
      appear(out);
    },
    keep() {
      if (!shown || !goal) return update;
      const from = now();
      return () => { shown = false; update(); shown = true; const place = where(); if (place !== 'away') speak(place); go(place, { from }); };
    },
    hop({ word, href: to = '' } = {}) {
      if (!shown || at === 'away' || pressed) return;
      if (word !== undefined) { told = null; told = { over: reading(), y: window.scrollY, word, href: to }; }
      speak(at);
      go(at, { hop: 20 });
    },
    about(it) { own = it ? { word: it.word || '', href: it.href || '' } : null; told = null; if (shown) look(); else el.href = (own && own.href) || href; },
    count(n = 0) {
      if (n === counted) return;
      const first = !counted; counted = n;
      dot.classList.toggle('is-count', n > 0); dot.firstChild.textContent = n > 0 ? n : ''; size.dot = dot.offsetWidth; label();
      if (n > 0) run(dot.firstChild, [{ scale: first ? '0.2' : '0.7' }, { scale: '1' }], { duration: 340, easing: curve('pop').split(/ (.*)/)[1] });
      if (shown && at !== 'away') go(at, { kick: n ? 4 : 1.4 });
    },
    /** the word it says after its own */ get says() { return said.after; },
    get corner() { return { w: shape(null).wide, h: size.tall, side: size.side, foot: size.foot }; },
    knock(v = 2) { if (shown && at !== 'away' && !pressed) go(at, { kick: v }); },
    hold(place, { who = 'page', out } = {}) {
      if (place) holds.set(who, place === true ? 'away' : place); else holds.delete(who);
      const all = [...holds.values()];
      held = all.includes('above') ? 'corner' : all.includes('away') ? 'away' : all.length ? 'corner' : '';
      if (out && shown && at === 'away' && where() !== 'away') appear(out); else look();
    },
    // (before it has come in there is nowhere it is yet: then it is the corner, where it will be)
    rect() { const f = goal ? now() : still(box('corner')), high = size.tall * f.k, up = lift * f.k; return { left: f.L, top: f.Y - high / 2 - up, width: f.R - f.L, height: high + up }; },
    get place() { return at && at.el ? 'dock' : at; },
    get moving() { return !!trip; },
    get trip() { return trip; },
  };
}
