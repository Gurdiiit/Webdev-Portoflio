// Three ads and one page. The page says what the ad said, and its button reaches a phone.
import { whatsapp } from './icons.js';

const ADS = [
  { ad: 'Sofa cleaned at home, ₹999', head: 'Your sofa, cleaned at home for ₹999.', sub: 'Pick a day. We bring everything.', go: 'Pick a day', msg: 'Hi, I saw the ₹999 sofa ad. Is Saturday free?', hue: '#ff9d6c' },
  { ad: 'Maths tutor for class 10', head: 'A maths tutor for class 10, at your home.', sub: 'The first class is free.', go: 'Book the free class', msg: 'Hi, we need help with class 10 maths.', hue: '#8fb4ff' },
  { ad: 'Eye test at your door', head: 'An eye test at your door, this week.', sub: 'It takes twenty minutes.', go: 'Choose a time', msg: 'Hi, can you come on Sunday for an eye test?', hue: '#7ad7c1' },
];

export default {
  id: 'landing', label: 'Pick an ad and the page changes to match it.',
  html: `<div class="ld-ads"><small>The ad</small>${ADS.map((a, i) => `<button class="ld-ad" type="button" aria-pressed="${!i}" style="--hue:${a.hue}"><i></i><b>${a.ad}</b></button>`).join('')}<p class="ld-count"><b>0</b> messages</p></div>
    <div class="ld-page sm-card"><div class="sm-url"><i></i><span>yourpage.in</span></div>
      <div class="ld-in"><i class="ld-pic"></i><h4>Welcome to our website</h4><p>We provide quality solutions to all our customers.</p>
        <button class="ld-go sm-key is-go" type="button" tabindex="-1"></button>
        <div class="ld-old"><span>Read more</span><span>Gallery</span><span>Our services</span><span>Contact us</span></div></div></div>
    <div class="ld-msg sm-card"><i>${whatsapp}</i><p><small>New message</small><b></b></p></div>`,
  ready(c) {
    const m = c.m = { at: 0, count: 0 };
    c.p('.ld-msg', { y: -90, o: 0 }); c.p('.ld-go', { sy: 0 }); c.$('.ld-pic').style.setProperty('--hue', ADS[0].hue);
    const lay = () => { const a = ADS[m.at]; c.$('.ld-in h4').textContent = a.head; c.$('.ld-in p').textContent = a.sub; };
    c.pick = (i, now) => {
      m.at = i; c.$$('.ld-ad').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      if (!c.fixed) { c.p('.ld-in h4').hit(0.4); return; } // whichever ad they came from, the page says the same thing
      c.morph('.ld-in h4', lay, { now }); c.morph('.ld-go', () => { c.$('.ld-go').textContent = ADS[i].go; }, { wait: 0.08, now });
      c.$('.ld-pic').style.setProperty('--hue', ADS[i].hue); c.p('.ld-pic').hit(0.8); c.p('.ld-msg').to({ y: -90, o: 0 }, 'settle');
    };
    c.$$('.ld-ad').forEach((b, i) => b.addEventListener('click', () => c.pick(i)));
    c.$('.ld-go').addEventListener('click', () => {
      c.$('.ld-msg b').textContent = ADS[m.at].msg; c.p('.ld-msg').set({ y: -90, sx: 0.9, sy: 0.9 }).to({ y: 0, s: 1, o: 1 }, { response: 0.44, damp: 0.54 });
      c.later(0.16, () => { m.count++; c.say('.ld-count b', m.count); c.$('.ld-count').lastChild.textContent = m.count === 1 ? ' message' : ' messages'; c.$('.ld-count').classList.add('is-on'); });
    });
  },
  fix(c, now) {
    if (now) { c.p('.ld-old').set({ o: 0, sy: 0 }); c.p('.ld-go').set({ sy: 1 }); } else { c.p('.ld-old').to({ o: 0, sy: 0 }, { response: 0.24, damp: 1 }); c.later(0.16, () => c.p('.ld-go').to({ sy: 1 }, 'pop')); }
    c.$('.ld-old').classList.add('is-off'); c.$('.ld-go').tabIndex = 0; c.$('.ld-go').textContent = ADS[c.m.at].go; c.pick(c.m.at, now);
  },
  async play(c) {
    await c.tap('.ld-go', { t: 0.5 }); await c.wait(1.5);
    await c.tap('.ld-ad:nth-of-type(2)', { t: 0.5 }); await c.wait(1.1);
    await c.tap('.ld-ad:nth-of-type(3)', { t: 0.4 }); await c.wait(0.9); await c.tap('.ld-go', { t: 0.5 }); await c.wait(1);
  },
};
