// A page the short form can be opened from. The scene answers the questions by itself here,
// with made-up shops, to show what it does; on the contact page the visitor does that.
import { setup } from '../../../src/talk/index.js';
import { createBrief } from '../../../src/talk/brief.js';
import { createTalk } from '../../../src/talk-button.js';
import { feel } from '../../../src/spring.js';
import '../../../src/talk-looks.css';

const HANDS = { 'first-light': 'heavy', 'both-sides': 'light', 'one-drop': 'soft' };
const SHOPS = [
  { business: 'Kesari Sarees', first: 'store', kind: { store: 'redesign' }, then: 'seo', when: 'soon', budget: 2 },
  { business: 'Noor Clinic', first: 'dashboard', kind: { dashboard: 'reports' }, then: 'automation', when: 'now', budget: 1 },
  { business: 'Blue Door Café', first: 'landing', kind: {}, then: 'conversion', when: 'later', budget: 3 },
];

export function start(look, form) {
  feel(HANDS[look.name]);
  const button = createTalk({ href: './contact.html' });
  setup({ look: form, button, delivery: { kind: 'preview' } });
  setTimeout(() => button.enter(), 500);
  parent.postMessage({ talk: 'index', look: look.name }, '*');

  const root = document.querySelector('[data-demo]'), demo = createBrief({ keep: { get() {}, set() {} } });
  let held = false;
  document.addEventListener('talk:open', () => { held = true; });
  document.addEventListener('talk:close', () => { held = false; });
  const rest = async (ms) => { do await new Promise((r) => { setTimeout(r, ms); }); while (held || document.hidden); };
  look.scene(root, demo);
  (async () => {
    await rest(1400);
    for (let i = 0; ; i = (i + 1) % SHOPS.length) {
      const s = SHOPS[i];
      demo.set('need', [s.first]); demo.set('kind', s.kind); await rest(2300);
      for (let n = 1; n <= s.business.length; n++) { demo.set('business', s.business.slice(0, n)); await rest(80); }
      await rest(1700);
      demo.set('need', [s.first, s.then]); await rest(2300);
      demo.set('when', s.when); await rest(1900);
      demo.set('budget', s.budget); await rest(2600);
      demo.clear(); await rest(1500);
    }
  })();
}
