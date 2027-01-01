// One drop, an address that leads nowhere: 404 in letters that give where they are pressed.
import { after } from '../springs.js';
import { letters, $, $$, onWidth, springy, isPhone } from '../kit.js';
import { shell } from '../shell.js';
import { handed } from '../carry.js';
import { lost } from '../../site/lost.js';
import { nameplate } from './name.js';
import { go, land, fall } from './go.js';
import './elastic.css';

const landing = land();
const talk = shell({ go: (it, a, e) => go(it, a, e, { talk }) });
lost((href, words, first) => `<a class="gel${first ? ' gel--main' : ''}" style="height:44px" href="${href}">${words}</a>`, '<div class="lost__sign" aria-hidden="true"></div>');
$$('.gel').forEach((g) => springy(g));
const sign = $('.lost__sign'), name = nameplate(sign, { wide: ['404'], most: isPhone() ? 54 : 170 });
const fit = () => { const w = sign.clientWidth, h = sign.clientHeight; name.size(w, h, h); name.box(0, h); };
letters(() => { fit(); name.rise(landing ? 0.3 : 0.1); }, fit); onWidth(fit);
sign.addEventListener('pointerdown', (e) => name.press(e)); sign.addEventListener('pointermove', (e) => name.over(e)); sign.addEventListener('pointerleave', () => name.out());
if (landing) after(0.06, () => fall(landing));
if (handed?.lime) talk.enter(handed.lime); else after(0.5, () => talk.enter());
