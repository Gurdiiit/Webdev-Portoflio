// A page the visitor edits: type over the headline, pick a light for the picture, publish it.
import { brand } from '../kit.js';
import { tick } from './icons.js';

const LIGHTS = [['Dawn', '#ffb27d', '#ff7d8c', '#5b4a8a'], ['Noon', '#bfe6ff', '#6fb8f0', '#27577f'], ['Dusk', '#c795ff', '#5a5fd8', '#20214f']];

export default {
  id: 'website', label: 'A page you can edit. Type over the headline and publish it.',
  html: `<div class="wb sm-card">
      <div class="wb-top"><span class="sm-url"><i></i><span class="wb-url">yourname.in</span></span><button class="wb-pub sm-key is-go" type="button"><span>Publish</span><i>${tick}</i></button></div>
      <div class="wb-body">
        <svg class="wb-art" viewBox="0 0 336 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect class="wb-sky" width="336" height="170"/><circle class="wb-sun" cx="236" cy="104" r="26"/><path class="wb-hill" d="M0 132c60-22 120-6 170-10s110-30 166-14v62H0z"/><path class="wb-house" d="M176 170V96l36-20v94zM216 170V64l52 22v84zM272 170v-58h40v58z"/><path class="wb-win" d="M184 106h8v12h-8zM196 100h8v18h-8zM226 84h9v14h-9zM242 90h9v14h-9zM226 108h9v14h-9zM242 112h9v14h-9zM282 124h7v10h-7zM296 124h7v10h-7z"/></svg>
        <b class="wb-name"></b><textarea class="wb-head" rows="3" maxlength="46" spellcheck="false" aria-label="Headline">We build homes that catch the morning.</textarea>
        <div class="wb-dots" role="group" aria-label="Light">${LIGHTS.map((l, i) => `<button class="wb-dot" type="button" aria-label="${l[0]}" aria-pressed="${!i}" style="--a:${l[1]};--b:${l[2]}"><i></i></button>`).join('')}</div>
      </div>
      <div class="wb-old" aria-hidden="true"><h4>:: Welcome To Our Website ::</h4><p><u>Home</u> | <u>About Us</u> | <u>Services</u> | <u>Gallery</u> | <u>Contact</u></p><table><tr><td><b>NEW!</b> We build homes. Call for enquiry.</td><td>Site under construction since 2014</td></tr></table><p class="wb-hits">You are visitor no. <em>000417</em></p></div>
      <i class="wb-shine"></i></div>`,
  ready(c) {
    c.p('.wb-body', { sy: 1 }); c.$('.wb-name').textContent = brand.get() || 'Sharma Homes';
    const slug = (t) => (t.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourname').slice(0, 16);
    c.$('.wb-url').textContent = `${slug(brand.get() || 'Sharma Homes')}.in`;
    const body = c.$('.wb-body');
    c.light = (i) => { const l = LIGHTS[i]; body.style.setProperty('--a', l[1]); body.style.setProperty('--b', l[2]); body.style.setProperty('--d', l[3]); c.$$('.wb-dot').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
    c.light(0);
    const head = c.$('.wb-head'), pub = c.$('.wb-pub'), edit = () => { pub.classList.remove('is-done'); c.$('.wb-pub span').textContent = 'Publish'; };
    head.addEventListener('input', edit);
    head.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); head.blur(); } });
    c.$$('.wb-dot').forEach((b, i) => b.addEventListener('click', () => { c.light(i); c.p('.wb-art').hit(0.25); edit(); }));
    pub.addEventListener('click', () => { if (pub.classList.contains('is-done')) return; pub.classList.add('is-done'); c.$('.wb-pub span').textContent = 'Published'; c.p('.wb-shine', { x: -420, o: 1 }).to({ x: 420 }, { response: 1.1, damp: 1 }); c.later(0.2, () => c.p('.wb-url').hit(1)); });
  },
  fix(c, now) {
    const old = c.p('.wb-old'), top = c.$('.wb-old'); top.classList.add('is-off');
    if (now) { old.set({ sy: 0, o: 0 }); return; }
    old.to({ sy: 0 }, { response: 0.3, damp: 1 }); c.p('.wb-body').set({ sy: 0.05 }); c.later(0.1, () => c.p('.wb-body').to({ sy: 1 }, { response: 0.5, damp: 0.5 }));
    c.later(0.16, () => { old.set({ o: 0 }); });
  },
  async play(c) {
    await c.tap('.wb-dot:nth-child(3)', { t: 0.5 }); await c.wait(0.5);
    await c.point('.wb-head', 0.4, 0.3, 0.3); await c.wait(0.2);
    await c.type('.wb-head', 'We build homes for warm evenings.', 0.045); await c.wait(0.35); await c.tap('.wb-pub', { t: 0.5 }); await c.wait(0.8);
  },
};
