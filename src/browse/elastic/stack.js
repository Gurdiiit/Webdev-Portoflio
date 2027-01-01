// A screen full of words that share its height. Give one more room and the others are squeezed;
// put something beside a word and it is pushed aside. Every word is drawn letter by letter on
// one canvas, and each letter feels the pull at its own place, so a change travels along it.
import { drawing, after, every, clamp, lerp, FEEL } from '../springs.js';
import { isPhone, onWidth, touch, make } from '../kit.js';
import { spell, setWord, weight, drawLetter } from './type.js';

const PULL = { response: 0.52, damp: 0.5 };    // a row given more or less room
const PUSH = { response: 0.5, damp: 0.62 };    // what comes in and shoves the word
const GONE = { response: 0.2, damp: 1 };
const DAWN = ['#ffc08a', '#ff94a0', '#c795ff', '#8ea6ff'];
const PAPER = '#eef0f8';
// how tall the rows around the one with the room stay: on a tall screen, and in the low window of a laptop
const HIGH = [58, 42, 31, 24, 20, 18, 17, 16, 16], LOW = [40, 30, 23, 18, 15, 13, 12, 12, 12];
const LEAST = 84; // a word keeps this much of its height, whatever is said about it
const LYING = [13, 8, 6, 5], OVER = 86; // a phone lying down: the other words close up to lines, and a picture ends this far above the foot, where the lime button stands

/**
 * wrap: the tall section that is scrolled. stage: the screen inside it that stays put.
 * rows: [{ id, word, label, win, say }]: win and say are elements shown while a row has the room.
 * Scrolling hands the room from row to row, and pressing a word goes straight to it.
 * head: a line that stands above a row while no row has the room. lit: false when the page
 * itself decides which words carry the dawn.
 * over: the picture comes up under the word on a computer too, with the words beside it.
 * near: how tall the rows around the one with the room stay, on a phone and on a computer.
 */
export function stack({ wrap, stage, rows, talk, onFocus = () => {}, step = 0.62, lit = true, over = false, near: thin = null, strip = null }) {
  const cv = make('<canvas class="words" aria-hidden="true"></canvas>'), cx = cv.getContext('2d');
  stage.prepend(cv);
  const N = rows.length, C = touch ? 9 : 13, d = drawing(draw);
  let W = 0, S = 0, D = 1, gap = 6, phone = true, lying = false, focus = -1, lock = -1, hover = -1, G = null, begun = false;
  const total = d.spring(0, PULL); total.rest = 0.05;
  const R = rows.map((o, r) => {
    const link = make(`<a class="row" href="#${o.id}"><span class="sr">${o.label}</span></a>`);
    const pn = make('<div class="pn"></div>');
    // the keyboard goes from a word to what is said about it, and then into the site; on screen the words lie over the site
    if (o.say) { pn.append(o.say); o.say.style.zIndex = 1; } if (o.win) pn.append(o.win);
    stage.append(link, pn);
    link.addEventListener('click', (e) => { e.preventDefault(); if (focus !== r) go(r); if (me.press) me.press(); });
    if (!touch) { link.addEventListener('pointerenter', () => { hover = r; still(); place(); }); link.addEventListener('pointerleave', () => { if (hover === r) { hover = -1; place(); } }); }
    link.addEventListener('pointerdown', (e) => { const u = e.clientX / innerWidth * (C - 1); me.cols.forEach((s, c) => s.kick(-Math.max(0, 1 - Math.abs(c - u) / 3) * (phone ? 260 : 420))); });
    const me = { ...o, r, link, pn, text: spell(o.word), cols: Array.from({ length: C }, () => { const s = d.spring(0, PULL); s.rest = 0.05; return s; }), open: d.spring(0, PUSH), pop: d.spring(1, FEEL.pop), glow: d.spring(0, FEEL.settle), give: d.spring(0, PULL), air: d.spring(0, PULL), sayH: 0, held: false };
    if (o.head) stage.append(o.head);
    return me;
  });

  // ---------- who gets how much ----------
  // Neighbours keep more than rows further off, so the words close up towards the edges.
  function plan(f) {
    const inView = f < 0 ? S - Math.max(0, stage.getBoundingClientRect().top) : S;
    const top = phone || lying ? 10 : 14, lime = phone ? 80 : lying ? 0 : 92;
    if (f < 0) {
      const air = rows.map((o) => (o.head ? (phone ? 20 : 28) : 0)), all = Math.max(120, inView - top - (phone ? 14 : 20) - gap * (N - 1) - air.reduce((a, b) => a + b, 0)), one = all / N;
      const h = rows.map((_, r) => (hover < 0 ? one : r === hover ? one * 1.5 : (all - one * 1.5) / (N - 1)));
      return { top, all, h, air };
    }
    const near = lying ? LYING : thin ? thin[phone ? 0 : 1] : phone ? [30, 21, 15, 12, 10, 9, 9, 9, 9] : HIGH.map((v, i) => lerp(LOW[i], v, clamp((S - 600) / 280))), k = lying ? 1 : phone ? clamp(S / 760, 0.72, 1.12) : clamp(S / 900, 0.72, 1.2);
    const h = rows.map((_, r) => (r === f ? 0 : Math.max(lying ? 5 : phone ? 7 : 9, near[Math.min(near.length, Math.abs(r - f)) - 1] * k) * (r === hover ? 1.35 : 1))); // lower than that it is no longer a word
    let below = 0; for (let r = f + 1; r < N; r++) below += h[r] + gap;
    const foot = Math.max(phone ? 12 : lying ? 14 : 20, lime - below), all = S - top - foot - gap * (N - 1);
    h[f] = all - h.reduce((a, b) => a + b, 0);
    return { top, all, h, air: rows.map(() => 0) };
  }
  /** the picture and the words of a row, once its room is known */
  function dress(o, room) {
    const { win, say } = o; o.room = room; let y = G.top; for (let i = 0; i < o.r; i++) y += G.h[i] + gap;
    o.lift = lying && win ? Math.max(0, OVER - (S - y - room)) : 0;
    if (phone) {
      const w = W; if (say) { say.style.width = `${w}px`; o.sayH = say.offsetHeight; } else o.sayH = 0;
      o.winW = w; o.winH = win ? Math.max(120, Math.min(o.tall ? 1e4 : w * (o.ratio || 0.625), room - o.sayH - (say ? 10 : 0) - (strip ? strip[0] : S < 640 ? 42 : 56) - gap)) : 0;
      if (win) { win.style.width = `${w}px`; win.style.height = `${o.winH}px`; }
      o.push = o.winH + (win && say ? 10 : 0) + o.sayH;
    } else if (over && win) {
      const side = say ? Math.min(310, W * (lying ? 0.27 : 0.215)) : 0;
      o.winH = lying ? Math.max(150, room - 48 - gap) : Math.max(200, room - (strip ? strip[1] : 92) - gap); o.winW = W - (side ? side + 32 : 0); o.side = side;
      win.style.width = `${o.winW}px`; win.style.height = `${o.winH}px`;
      if (say) { say.style.width = `${side}px`; o.sayH = say.offsetHeight; } o.push = o.winH;
    } else {
      o.winW = win ? Math.round(Math.min((room - o.lift) / 0.625, W * 0.655, W - 32 - clamp(W * 0.38, 340, 460))) : 0; o.winH = Math.round(o.winW * 0.625);
      if (win) { win.style.width = `${o.winW}px`; win.style.height = `${o.winH}px`; }
      const left = W - (win ? o.winW + 32 : lying && talk?.corner ? talk.corner.w + 16 : 0);
      // in a low window what is said gets tighter, in two steps, until the word has enough left
      if (say) { say.style.width = `${left}px`; for (const t of lying ? ['2', '3'] : ['0', '1', '2']) { say.dataset.tight = t; o.sayH = say.offsetHeight; if (room - o.sayH - 12 >= (lying ? 48 : LEAST)) break; } }
      o.push = o.sayH + 12;
    }
    o.pn.style.height = `${room + 60}px`;
  }
  function place(now) {
    if (!W) return;
    G = plan(focus);
    if (focus >= 0) dress(R[focus], G.h[focus]);
    if (now) total.set(G.all); else total.go(G.all);
    const from = place.x ?? 0.5; let y = G.top;
    const c = talk && talk.corner, box = c ? { top: innerHeight - c.foot - c.h, height: c.h, width: c.w, right: innerWidth - c.side } : null, st = stage.getBoundingClientRect().top, b0 = box ? box.top - (focus < 0 ? st : Math.min(0, st)) - 8 : 1e9; // once a word is chosen the stage is on its way to the top of the window
    R.forEach((o, r) => {
      const h = G.h[r]; if (now) o.air.set(G.air[r]); else o.air.go(G.air[r]); y += G.air[r];
      o.cols.forEach((s, c) => { if (now) s.set(h); else if (focus < 0 || place.late === undefined) s.go(h, PULL); else { const t = Math.abs(c / (C - 1) - from) * 0.16; t < 0.01 ? s.go(h, PULL) : after(t, () => G && s.go(G.h[r], PULL)); } });
      // words that reach the lime button make room for it
      const hit = box && r !== focus && y + h > b0 && y < b0 + box.height + 16;
      o.give.go(hit ? box.width + (innerWidth - box.right) - (innerWidth - W) / 2 + 12 : 0); if (now) o.give.set(o.give.to);
      const wordH = r === focus ? Math.max(24, h - (o.push ? o.push + gap : 0)) : h;
      o.link.style.top = `${y - gap / 2}px`; o.link.style.height = `${wordH + gap}px`; o.link.style.width = r === focus && !phone && !over && o.win ? `${W - o.winW - 32}px` : '100%';
      y += h + gap;
    });
    place.late = undefined; clear();
  }
  /** The header lies over the page and comes back when somebody scrolls up. It stays away as long as it would cover the word that has the room. */
  const bar = document.querySelector('body > header'), root = document.documentElement.classList;
  function clear() { let y = G.top; for (let i = 0; i < focus; i++) y += G.h[i] + gap; root.toggle('is-full', focus >= 0 && !!bar && y < bar.offsetHeight * 1.2); }

  // ---------- drawing ----------
  const at = (o, u) => { const v = clamp(u) * (C - 1), i = Math.min(C - 2, v | 0); return lerp(o.cols[i].x, o.cols[i + 1].x, v - i); };
  function heights(u) {
    let sum = 0; const hs = R.map((o) => { const v = Math.max(3, at(o, u)); sum += v; return v; });
    const k = total.x / sum; for (let i = 0; i < N; i++) hs[i] *= k; return hs;
  }
  function draw() {
    if (!W || !G) return;
    cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, S);
    const mid = heights(0.5), low = heights(0.08); let ym = G.top, yl = G.top; // the small headings ride on the letters under them, not on the middle of the word
    let airs = 0;
    R.forEach((o, r) => {
      const air = o.air.x; airs += air; ym += air; yl += air;
      if (o.head) { const v = clamp(air / (G.air[r] || (phone ? 20 : 28))); o.head.style.transform = `translate3d(0,${(yl - (phone ? 19 : 25)).toFixed(2)}px,0)`; o.head.style.opacity = (v * v * clamp(o.pop.x)).toFixed(3); }
      const x = o.open.x, ww = Math.max(60, W - Math.max(o.give.x, phone || over || !o.winW ? 0 : x * (o.winW + 32)));
      const list = setWord(o.text, 0, ww), lw = list.reduce((s, b) => s + b.w, 0) / (list.length || 1);
      const [sv] = weight(lw, 1, { most: phone ? 26 : 56 }), cut = x * (o.push ? o.push + gap : 0), pop = o.pop.x, glow = clamp(o.glow.x);
      let dawn = null; if (glow > 0.005) { dawn = cx.createLinearGradient(0, 0, ww, 0); DAWN.forEach((c, i) => dawn.addColorStop(i / (DAWN.length - 1), c)); }
      for (const b of list) {
        const hs = heights((b.x + b.w / 2) / W); let y = G.top + airs; for (let i = 0; i < r; i++) y += hs[i] + gap;
        const full = Math.max(4, hs[r] - cut), h = full * pop; y += full - h;
        const sh = Math.min(sv * 0.9, h * 0.205);
        if (glow < 0.995) { cx.strokeStyle = PAPER; drawLetter(cx, b.c, b.x, y, b.w, h, sv, sh); }
        if (glow > 0.005) { cx.globalAlpha = glow; cx.strokeStyle = dawn; drawLetter(cx, b.c, b.x, y, b.w, h, sv, sh); cx.globalAlpha = 1; }
      }
      // what the row holds comes in from its edge and shoves the word
      const on = x > 0.004;
      if (on !== o.held) { o.held = on; o.pn.style.visibility = on || o.r === focus ? 'visible' : 'hidden'; o.pn.style.opacity = on ? 1 : 0; }
      if (on) {
        o.pn.style.transform = `translate3d(0,${(ym - 60 + (mid[r] - o.room)).toFixed(2)}px,0)`;
        const bottom = o.room + 60;
        if (phone) {
          const t = bottom - x * o.push;
          if (o.win) o.win.style.transform = `translate3d(0,${t.toFixed(2)}px,0)`;
          if (o.say) o.say.style.transform = `translate3d(0,${(t + o.winH + (o.win ? 10 : 0)).toFixed(2)}px,0)`;
        } else if (over && o.win) {
          const t = bottom - x * o.push;
          o.win.style.transform = `translate3d(0,${t.toFixed(2)}px,0)`;
          if (o.say) o.say.style.transform = `translate3d(${o.winW + 32}px,${(t + 6 + (1 - x) * 60).toFixed(2)}px,0)`;
        } else {
          if (o.win) o.win.style.transform = `translate3d(${(W - x * o.winW + (1 - x) * 40).toFixed(2)}px,${(60 + (o.room - o.lift - o.winH)).toFixed(2)}px,0)`;
          if (o.say) o.say.style.transform = `translate3d(0,${(bottom - x * o.sayH).toFixed(2)}px,0)`;
        }
      }
      ym += mid[r] + gap; yl += low[r] + gap;
    });
  }

  // ---------- moving from row to row ----------
  let settle = null;
  const open = (r) => { settle = null; if (focus !== r) return; dress(R[r], G.h[r]); R[r].open.go(1, PUSH); onFocus(r); };
  function give(r, x, shut = false) {
    if (r === focus) return; const was = focus; focus = r;
    if (was >= 0) { R[was].open.go(0, GONE); if (lit) R[was].glow.go(0); }
    place.late = true; place.x = x ?? 0.5; place();
    stage.dataset.on = r;
    R.forEach((o, i) => { o.link.setAttribute('aria-expanded', i === r); o.pn.inert = i !== r; });
    if (settle) settle(); settle = null;
    if (r >= 0) { if (shut) return; if (lit) R[r].glow.go(1); settle = after(was >= 0 ? 0.2 : 0.26, () => open(r)); } else onFocus(-1);
  }
  const stepPx = () => S * step, top = () => wrap.getBoundingClientRect().top;

  // ---------- at rest ----------
  // While nothing has been chosen, something rolls along under the words now and then, from the
  // first to the last, and each of them lifts as it passes. It stops for good at the first touch.
  let calm = null, rolls = 0;
  const still = () => { if (!calm) return; calm(); calm = null; if (lit) R.forEach((o) => o.r !== focus && o.glow.go(0)); };
  function roll() {
    const ROW = 0.15, ALONG = 0.34; let t = 0;
    const stop = every((dt) => {
      const was = t; t += dt;
      R.forEach((o, r) => {
        const from = r * ROW, passed = (x) => was <= x && t > x;
        o.cols.forEach((s, c) => { if (passed(from + c / (C - 1) * ALONG)) s.kick(phone ? 240 : 380); });
        if (lit) { if (passed(from + 0.04)) o.glow.go(0.95, { response: 0.3, damp: 1 }); if (passed(from + 0.3)) o.glow.go(0, { response: 0.7, damp: 1 }); }
      });
      if (t > N * ROW + ALONG) { stop(); calm = ++rolls < 4 ? after(5.5, roll) : null; }
    });
    calm = stop;
  }
  /** start doing that, if nobody has chosen anything by then */
  const rest = (wait) => { if (focus < 0 && !calm) calm = after(wait, () => { calm = null; if (focus < 0) roll(); }); };
  const TOUCHED = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  for (const e of TOUCHED) addEventListener(e, still, { passive: true });
  function look() {
    if (lock >= 0 && lock !== N + 1) return give(lock);
    const p = -top() / stepPx();
    const f = p < 0.12 ? -1 : Math.min(N - 1, Math.floor(p - 0.12));
    if (f !== focus) give(f); else if (f < 0) place();
  }
  let idle = 0;
  const scrolled = () => { still(); look(); if (lock >= 0) { clearTimeout(idle); idle = setTimeout(() => { lock = -1; look(); }, 140); } };
  addEventListener('scroll', scrolled, { passive: true });
  function go(r) { lock = r; give(r); scrollTo({ top: scrollY + top() + (r + 0.62) * stepPx(), behavior: 'smooth' }); clearTimeout(idle); idle = setTimeout(() => { lock = -1; look(); }, 1200); }

  function size() {
    W = stage.clientWidth; S = stage.offsetHeight; phone = isPhone(); lying = !phone && S < 520; gap = phone ? 6 : lying ? 4 : 9; D = Math.min(phone ? 2.5 : 2, devicePixelRatio || 1);
    cv.width = Math.round(W * D); cv.height = Math.round(S * D); cv.style.height = `${S}px`;
    wrap.style.height = `${Math.round(S + stepPx() * (N + 0.12))}px`;
    place(true); d.ask();
  }
  const off = onWidth(size), moved = () => place();
  addEventListener('resize', moved); // the bars of a phone's browser move the lime button
  size();
  return {
    rows: R, go, place, size, get focus() { return focus; },
    /** the words arrive: flat on the floor first, then up one after the other */
    begin(wait = 0.1, each = 0.055) { if (begun) return; begun = true; R.forEach((o, r) => { o.pop.set(0.02); after(wait + r * each, () => o.pop.go(1, { response: 0.5, damp: 0.44 })); }); look(); },
    /** or the page opens on one row: it has the room from the first moment, its word is still on its way here (see land), and the others come up around it */
    start(r) {
      begun = true; lock = r; scrollTo({ top: scrollY + top() + (r + 0.62) * stepPx(), behavior: 'instant' });
      give(r, 0.5, true); place(true);
      R.forEach((o, i) => { o.pop.set(i === r ? 0 : 0.02); if (i !== r) after(0.1 + Math.abs(i - r) * 0.045, () => o.pop.go(1, { response: 0.5, damp: 0.44 })); });
    },
    /** where the word of that row belongs in the window */
    spot(r) { const b = stage.getBoundingClientRect(); let y = b.top + G.top; for (let i = 0; i <= r; i++) y += G.air[i] + (i < r ? G.h[i] + gap : 0); return { x: b.left, y, w: W, h: G.h[r] }; },
    /** its word is there, and the window opens on it */
    land(r) { R[r].pop.set(1); if (lit) R[r].glow.go(1); open(r); },
    /** write another word in a row */
    say(r, word) { const o = R[r], t = spell(word); if (o.text === t) return; o.pop.go(0.1, FEEL.press); after(0.06, () => { o.text = t; o.pop.set(0.1).go(1, FEEL.pop); }); },
    /** the word takes the whole room back for a moment, and what was in it changes meanwhile */
    through(r, word, swap) {
      const o = R[r]; o.open.go(0, { response: 0.26, damp: 0.9 }); this.say(r, word); if (o.off) o.off();
      o.off = after(0.27, () => { swap(); o.off = after(0.16, () => { o.off = null; if (focus === r) o.open.go(1, PUSH); }); });
    },
    /** give a row the size it is going to have, so that what is put into it finds its room */
    ready(r) { const o = R[r]; if (!W || !o || r === focus || o.held) return; dress(o, plan(r).h[r]); o.pn.style.opacity = 0; if (o.win) o.win.style.transform = `translate3d(0,${o.room + 60}px,0)`; },
    ask: d.ask, rest,
    /** the lime button falls past the words into its corner, and each of them gives way as it goes by */
    drip() {
      const c = talk.corner, edge = stage.getBoundingClientRect().top; let r = 0;
      talk.enter({ x: innerWidth - c.side - c.w / 2, y: -44, size: c.h * 0.62 });
      const stop = every(() => {
        const b = talk.rect(), low = b.top + b.height - edge;
        for (; r < N; r++) { let y = G.top; for (let i = 0; i < r; i++) y += G.air[i] + G.h[i] + gap; if (low < y + G.air[r] + G.h[r] * 0.5) break; R[r].give.kick(phone ? 760 : 1150); }
        if (r >= N || !talk.moving) stop();
      });
    },
    remove() { off(); removeEventListener('scroll', scrolled); removeEventListener('resize', moved); still(); for (const e of TOUCHED) removeEventListener(e, still); clearTimeout(idle); root.remove('is-full'); W = 0; },
  };
}
