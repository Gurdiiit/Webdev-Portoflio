// A client's name as a screen of elastic letters. One of them has a hole in it, and the hole is
// a window: it is given more room, the others are squeezed for it, and what stands behind shows
// through. Grown all the way it is the frame around the whole screen.
import { drawing, after, clamp, lerp, FEEL } from '../springs.js';
import { make, isPhone, touch } from '../kit.js';
import { setWord, weight, drawLetter } from './type.js';

// how each name is broken on a wide screen and on a phone, and which letter is the window
const NAMES = {
  'khadi-india': { wide: ['KHADI', 'INDIA'], at: [0, 3] },
  'daybreak-dashboard': { wide: ['DAYBREAK', 'DASHBOARD'], at: [0, 0] },
  'shiva-opticals': { wide: ['SHIVA', 'OPTICALS'], at: [1, 0] },
  tanjore: { wide: ['TANJORE'], at: [0, 4], tall: ['TAN', 'JORE'], atTall: [1, 1] },
  'chothu-ram-sant-ram': { wide: ['CHOTHU RAM', 'SANT RAM'], at: [0, 2], tall: ['CHOTHU', 'RAM', 'SANT', 'RAM'], atTall: [0, 2] },
  'woodizm-studio': { wide: ['WOODIZM', 'STUDIO'], at: [0, 1] },
};
const DAWN = ['#ffc08a', '#ff94a0', '#c795ff', '#8ea6ff'], PAPER = [238, 240, 248];
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`;
const PUSH = { response: 0.6, damp: 0.56 }, MOVE = { response: 0.62, damp: 0.72 };

/**
 * host: the screen the letters stand in. id: a project, or a word without a window: { wide, tall }.
 * hole: the element behind the window, or nothing. skin: { edge, from, to, ink } puts the letters
 * in a drop that reaches so far around them and turns from one colour (and ink) to the other.
 * size(W, H, full): the screen, and how much of it the window fills in the end.
 * box(y, h): where the letters stand before that. grow(p): from there (0) to the whole screen (1).
 */
export function nameplate(host, id, hole = null, skin = null) {
  const cv = make('<canvas class="name" aria-hidden="true"></canvas>'), cx = cv.getContext('2d'), n = typeof id === 'string' ? NAMES[id] : { at: [-1, -1], atTall: [-1, -1], ...id };
  host.append(cv);
  const d = drawing(draw);
  let W = 0, H = 0, full = 0, D = 1, phone = false, p = 0, words = [], at = [0, 0], letters = [], spots = [], here = -1;
  const top = d.spring(0, MOVE), high = d.spring(0, MOVE), left = d.spring(0, MOVE), span = d.spring(0, MOVE), open = d.spring(0, PUSH), snap = d.spring(0, FEEL.release);
  const tone = d.spring(1, { response: 0.11, damp: 1 }), round = d.spring(0, MOVE), veil = d.spring(1, { response: 0.3, damp: 1 });
  top.rest = high.rest = left.rest = span.rest = round.rest = 0.05;

  function set() {
    const tall = phone && n.tall; words = tall ? n.tall : n.wide; at = tall ? n.atTall : n.at;
    letters = words.map((w) => [...w].map(() => ({ pop: d.spring(1, FEEL.pop), room: d.spring(0, FEEL.stretch), dip: d.spring(0, FEEL.release) })));
  }

  // Everything has a fixed amount of room: what the window takes, the others give.
  function draw() {
    if (!W || !words.length) return;
    cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
    const o = clamp(open.x, 0, 1.3), N = words.length, y0 = top.x * (1 - p), h0 = Math.max(1, lerp(high.x, full, p)), x0 = left.x * (1 - p), wd = Math.max(1, lerp(span.x, W, p)), gap = Math.min(phone ? 7 : 12, h0 / 6) * (1 - p);
    const ink = skin ? mix(skin.ink, PAPER, clamp(tone.x)) : mix(PAPER, PAPER, 0);
    if (skin) body(x0, y0, wd, h0);
    const wide = 1 - (1 - p) ** 1.7, rest = Math.max(1, h0 - gap * (N - 1)), even = rest / N;
    const share = N < 2 ? 1 : phone ? (N > 2 ? 0.5 : 0.62) : 0.6, big = lerp(lerp(even, rest * share, o), rest, p), small = N > 1 ? (rest - big) / (N - 1) : 0;
    let y = y0; spots = [];
    words.forEach((word, r) => {
      const mine = r === at[0], h = at[0] < 0 ? even : mine ? big : small, list = setWord(word, 0, wd), g = (list.length > 1 ? list[1].x - list[0].x - list[0].w : 0) * (1 - (mine ? wide : 0));
      // who gets how much of the width
      const pull = letters[r].map((l, i) => list[i].w * (1 + 0.5 * l.room.x * (1 - p)));
      const room = wd - g * (list.length - 1), all = pull.reduce((a, b) => a + b, 0);
      let ws = pull.map((v) => (v / all) * room);
      if (mine) {
        const k = at[1], has = ws[k], want = lerp(lerp(has, Math.max(has, wd * (phone ? 0.58 : N < 2 ? 0.56 : words[0].length > 8 ? 0.4 : 0.44)), o), W, wide), left = Math.max(0, room - want) / (room - has);
        ws = ws.map((v, i) => (i === k ? want : v * left));
      }
      let x = x0; const lean = mine && list.length > 1 ? ws.reduce((a, v, i) => a + (i === at[1] ? 0 : v), 0) / (list.length - 1) : ws.reduce((a, v) => a + v, 0) / list.length;
      const [sv] = weight(lean, h, { most: n.most || (phone ? 26 : 60) });
      list.forEach((b, i) => {
        const l = letters[r][i], w = ws[i], tall = h * Math.max(0, l.pop.x) * (1 - 0.16 * l.dip.x * (1 - p)), yy = y + h - tall, isHole = mine && i === at[1];
        spots.push({ r, i, x, y, w, h });
        if (isHole) {
          const line = lerp(lerp(sv, phone ? 13 : 26, clamp(o)), phone ? 5 : 8, p) + snap.x * (phone ? 5 : 9), lh = line * lerp(0.92, 1, p);
          if (hole) see(b.c, x, yy, w, tall, line, lh, o);
          if (o > 0.002) { const f = cx.createLinearGradient(x, yy, x + w, yy + tall); DAWN.forEach((c, j) => f.addColorStop(j / 3, c)); if (o < 1) { cx.strokeStyle = ink; drawLetter(cx, b.c, x, yy, w, tall, line, lh); } cx.globalAlpha = clamp(o); cx.strokeStyle = f; } else cx.strokeStyle = ink;
          drawLetter(cx, b.c, x, yy, w, tall, line, lh); cx.globalAlpha = 1;
        } else if (w > 0.8 && h > 0.8) { cx.strokeStyle = ink; drawLetter(cx, b.c, x, yy, w, tall, sv, Math.min(sv * 0.9, tall * 0.205)); }
        x += w + g;
      });
      y += h + (gap * (N > 1 ? 1 : 0));
    });
  }
  // the drop the letters are in, with a little light along its upper edge as long as it is one
  function body(x, y, w, h) {
    const e = skin.edge, r = Math.min(Math.max(0, round.x), w / 2 + e, h / 2 + e), a = clamp(veil.x);
    cx.globalAlpha = a; cx.fillStyle = mix(skin.from, skin.to, clamp(tone.x)); cx.beginPath(); cx.roundRect(x - e, y - e, w + 2 * e, h + 2 * e, r); cx.fill();
    if (r > 1) { const f = cx.createLinearGradient(0, y - e, 0, y - e + 40); f.addColorStop(0, 'rgba(255,255,255,.2)'); f.addColorStop(1, 'rgba(255,255,255,0)'); cx.globalAlpha = a * Math.min(1, r / 20); cx.strokeStyle = f; cx.lineWidth = 2; cx.beginPath(); cx.roundRect(x - e + 1, y - e + 1, w + 2 * e - 2, h + 2 * e - 2, Math.max(0, r - 1)); cx.stroke(); }
    cx.globalAlpha = 1;
  }
  // The site fills what is inside the stroke, so none of its words are under the letter, and it
  // is cut along the middle of the stroke, so its corners never show outside.
  function see(c, x, y, w, h, sv, sh, o) {
    const ix = sv * 0.94 * (1 - p), iy = sh * 0.94 * (1 - p), s = Math.max((w - 2 * ix) / W, (h - 2 * iy) / full, 0.001), cut = (a) => `${(a / s).toFixed(2)}px`;
    const r = Math.min(sv * 2.1, w / 3, h / 3), l = c === 'D' ? sv * 0.8 : r, tx = x + ix, ty = y + iy; // what does not fit is cut off on the right: words begin on the left
    hole.style.transform = p >= 0.9995 ? 'none' : `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${s.toFixed(5)})`;
    hole.style.clipPath = `inset(${cut(y + sh / 2 - ty)} ${(W - (x + w - sv / 2 - tx) / s).toFixed(2)}px ${(full - (y + h - sh / 2 - ty) / s).toFixed(2)}px ${cut(x + sv / 2 - tx)} round ${cut(l)} ${cut(r)} ${cut(r)} ${cut(l)})`;
    hole.style.opacity = clamp(o * 2.2 - 0.12).toFixed(3);
  }

  const hit = (e) => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; return spots.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h); };
  const lean = (k) => { if (k === here) return; here = k; letters.forEach((row, r) => row.forEach((l, i) => l.room.go(k === `${r},${i}` ? 1 : 0, FEEL.stretch))); };
  const api = {
    el: cv, open, high, top, tone, round, veil,
    size(w, h, f) {
      const was = phone, first = !W; phone = isPhone(); W = w; H = h; full = f; D = Math.min(phone ? 2.5 : 2, devicePixelRatio || 1);
      cv.width = Math.round(W * D); cv.height = Math.round(H * D); cv.style.width = `${W}px`; cv.style.height = `${H}px`;
      if (first || was !== phone) set();
      if (hole) { hole.style.width = `${W}px`; hole.style.height = `${full}px`; }
      d.ask();
    },
    /** tall: another feel for what is upright, so that it can be pulled long before it is pulled high */
    box(y, h, how, x = 0, w = W, tall = how) { if (how) { top.go(y, tall); high.go(h, tall); left.go(x, how); span.go(w, how); } else { top.set(y); high.set(h); left.set(x); span.set(w); } d.ask(); },
    grow(v) { if (v === p) return; const was = p; p = v; if (v > 0.985 && was <= 0.985) snap.kick(9); d.ask(); },
    /** the letters come up off the floor, one after the other */
    rise(wait = 0) { letters.forEach((row, r) => row.forEach((l, i) => { l.pop.set(0.02); after(wait + r * 0.08 + i * 0.028, () => l.pop.go(1, { response: 0.48, damp: 0.6 })); })); },
    /** pressed: that letter goes down, and its neighbours feel it */
    press(e) { const s = hit(e); if (!s) return null; letters[s.r].forEach((l, i) => { const near = 1 - Math.abs(i - s.i) / 2.6; if (near > 0) after(Math.abs(i - s.i) * 0.03, () => l.dip.kick(13 * near)); }); return s; },
    over(e) { if (touch || p > 0.02) return lean(-1); const s = hit(e); lean(s ? `${s.r},${s.i}` : -1); },
    out() { lean(-1); },
    /** is this place inside the window? */
    inWindow(e) { const s = hit(e); return !!s && s.r === at[0] && s.i === at[1]; },
    remove() { cv.remove(); },
  };
  return api;
}
