// First light, an address that leads nowhere: a shop that isn't there. Its shutter can be pushed up a
// hand's width, and there is light behind it, but it comes down again.
import { after } from '../springs.js';
import { letters, $, $$, onWidth, touch, isPhone } from '../kit.js';
import { shell } from '../shell.js';
import { handed } from '../carry.js';
import { lost } from '../../site/lost.js';
import { shutter } from './shutter.js';
import { sky } from './sky.js';
import { block } from './block.js';
import { enter, away, rise } from './go.js';
import './shutters.css';

const talk = shell({ go: (it, a, e) => (it.id ? enter(it.id, it.href, { talk, dawn }) : away(it.href, { at: [e.clientX, e.clientY], talk, dawn })) });
const dawn = sky();
lost((href, words, first) => `<a class="key${first ? ' key--main' : ''}" href="${href}"><span>${words}</span></a>`,
  '<button class="front lost__sign" type="button" aria-hidden="true" tabindex="-1" style="--tint:#ffb27d;--slat:18px"><span class="front__in" style="background:radial-gradient(90% 120% at 50% 100%,#ffe2b6,#ffb27d 34%,#a06c86 68%,#3b3763)"></span><span class="front__dim"></span></button>');
$$('.key').forEach((k) => block(k));
const sign = $('.lost__sign'), door = shutter(sign, { word: '404' });
const fit = () => door.fit(isPhone() ? { max: 150, pad: 18 } : { max: 300, pad: 30 });
letters(fit, fit); onWidth(fit);
after(0.7, () => door.leak(0.04));
sign.addEventListener('click', () => { door.x.go(0.34, { response: 0.42, damp: 0.7 }); after(0.5, () => door.close()); after(1.3, () => door.leak(0.04)); });
if (!touch) { sign.addEventListener('pointerenter', () => door.leak(0.1)); sign.addEventListener('pointerleave', () => door.leak(0.04)); }
if (handed) { dawn.from(handed.sky); if (handed.lime) talk.enter(handed.lime); rise([$('.lost__say'), sign], handed.spot); } else after(0.5, () => talk.enter());
