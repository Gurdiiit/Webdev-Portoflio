// Both sides, an address that leads nowhere: a wall of discs with 404 on it. It turns over where it is
// pressed, and there is nothing on the back either.
import { after } from '../springs.js';
import { letters, $, $$, onWidth } from '../kit.js';
import { shell } from '../shell.js';
import { handed } from '../carry.js';
import { lost } from '../../site/lost.js';
import { wall } from './wall.js';
import { plate } from './plate.js';
import { CELL, plain, spell } from './spell.js';
import { go, land } from './go.js';
import './dots.css';

const landing = land();
const talk = shell({ go: (it, a, e) => go(it, a, e, { talk }) });
lost((href, words, first) => `<a class="plate" href="${href}"><span><i class="disc${first ? ' is-lit' : ''}"></i><b>${words}</b></span></a>`,
  '<div class="scr lost__sign" aria-hidden="true" style="aspect-ratio:auto"></div>');
$$('.plate').forEach((p) => plate(p));
const scr = $('.lost__sign'), W = wall(scr, { cell: CELL(), spread: 0.5 });
if (W) {
  const front = W.sheet(1), back = W.sheet(1), steel = W.sheet(1);
  const write = () => { const w = scr.clientWidth, h = scr.clientHeight; spell(front, ['404'], w, h, { high: 0.72 }); plain(back, w, h, true); plain(steel, w, h); };
  letters(() => { write(); W.turn(steel, front, scr.clientWidth / 2, scr.clientHeight, 1, () => {}); }, () => { write(); if (!W.turning) W.lay(front); });
  scr.addEventListener('click', (e) => {
    if (W.turning) return;
    const b = scr.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    W.turn(front, back, x, y, 1, () => after(0.25, () => W.turn(back, front, x, y, 1, () => {})));
  });
  onWidth(() => { W.size(); write(); W.lay(front); });
}
if (landing) after(0.06, landing.open);
if (handed?.lime) talk.enter(handed.lime); else after(0.5, () => talk.enter());
