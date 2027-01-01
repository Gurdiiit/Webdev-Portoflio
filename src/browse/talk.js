// The lime button of the whole site (src/talk-button.js) on the Work and Solutions pages. It
// says what the visitor is looking at, and solutions dropped into it are counted and travel
// along to the contact page: his own sticky cart, doing what a sticky cart does.
import { createTalk } from '../talk-button.js';
import { feel } from '../spring.js';
import '../talk-looks.css';
import { Spring, after, clamp, lerp } from './springs.js';
import { make } from './kit.js';
import { talkTo } from './content.js';
import { form } from './form.js';

const HAND = { shutters: 'heavy', dots: 'light', elastic: 'soft' };

export function talkButton() {
  feel(HAND[document.documentElement.dataset.look]);
  const b = createTalk({ words: 'Let’s talk', href: talkTo() }), list = [];
  let what = null, word = '';
  const tell = () => b.about({ word, href: talkTo(list.length ? { need: list } : what || {}) });
  tell();
  return form(Object.assign(Object.create(b), {
    el: b.el, list,
    /** the word after “Let’s talk”, and what it is about right now: { need, kind, from } */
    say(w, about) { word = w || ''; what = about || null; tell(); },
    has: (id) => list.includes(id),
    take(id) { if (!list.includes(id)) list.push(id); tell(); b.count(list.length); },
    give(id) { const i = list.indexOf(id); if (i >= 0) list.splice(i, 1); tell(); b.count(list.length); },
  }));
}

/** Send a small copy of something along an arc into the lime button, wherever that is. */
export function toss(from, talk, id, { colour } = {}) {
  const a = from.getBoundingClientRect(), dot = make('<i class="toss" aria-hidden="true"></i>');
  if (colour) dot.style.background = colour;
  document.body.append(dot);
  if (talk.place === 'away') { talk.hold('corner', { who: 'list' }); after(1.8, () => talk.hold('', { who: 'list' })); } // it has to be there to catch it
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, lift = Math.min(180, 60 + Math.abs(x0 - innerWidth) * 0.12);
  const s = new Spring(0, { response: 0.62, damp: 1 }, (t, v) => {
    const r = talk.rect(), x1 = r.left + r.width / 2, y1 = r.top + r.height / 2;
    const x = lerp(x0, x1, t), y = lerp(y0, y1, t) - Math.sin(Math.PI * clamp(t)) * lift, st = clamp(v * 0.16, 0, 0.5);
    dot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(1 + st).toFixed(3)},${(1 - st * 0.6).toFixed(3)})`;
    if (t > 0.965 && dot.isConnected) { dot.remove(); talk.take(id); }
  });
  s.go(1);
}
