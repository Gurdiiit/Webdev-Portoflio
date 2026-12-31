// What tracking looks like, on the one visitor we can ask: the one reading this. One number
// first, then every step of their visit with a count that goes up as they do things.
import { visit } from './visit.js';

const STEPS = [['open', 'Opened the page'], ['read', 'Problems read'], ['pressed', 'Buttons pressed'], ['list', 'Put on the list'], ['talk', 'Let’s talk']];

export default {
  id: 'conversion', label: 'Your own visit, counted step by step.',
  html: `<div class="cv-one sm-card"><small>Visitors today</small><b>1</b><p>That’s all it says.</p></div>
    <ul class="cv">${STEPS.map(([k, n]) => `<li data-k="${k}" class="sm-card"><i><u></u></i><b>${n}</b><em></em><strong>0</strong></li>`).join('')}</ul>
    <div class="cv-foot"><button class="sm-key is-go" type="button">Count this press</button><p>Counted on your screen. Nothing is sent.</p></div>`,
  ready(c) {
    c.$$('.cv li').forEach((e) => c.p(e, { y: 40, sy: 0.2, o: 0 })); c.p('.cv-foot', { y: 60, o: 0 });
    const f = () => {
      const s = visit.steps, n = { open: 1, read: s.read, pressed: s.pressed, list: s.list, talk: 0 }; let last = 0;
      STEPS.forEach(([k], i) => { if (n[k]) last = i; });
      STEPS.forEach(([k], i) => {
        const li = c.$(`[data-k="${k}"]`); if (!li) return; c.say(li.querySelector('strong'), n[k], !c.fixed);
        li.querySelector('em').textContent = k === 'open' ? 'just now' : n[k] ? `after ${visit.at[k] || 0} s` : 'not yet'; li.classList.toggle('is-here', i === last); li.classList.toggle('is-none', !n[k]);
        c.p(li.querySelector('u')).to({ sx: n[k] ? Math.min(0.66, 0.36 + n[k] * 0.05) : 0 }, 'pop');
      });
    };
    if (c.off) c.off(); visit.on.add(f); c.off = () => visit.on.delete(f); f();
    c.$('.cv-foot button').addEventListener('click', (e) => { if (!e.isTrusted) visit.press(); });
  },
  fix(c, now) {
    const one = c.p('.cv-one'); if (now) one.set({ sy: 0, o: 0 }); else one.to({ sy: 0.1, o: 0 }, { response: 0.26, damp: 1 }); c.$('.cv-one').classList.add('is-off');
    c.$$('.cv li').forEach((e, i) => (now ? c.p(e).set({ y: 0, sy: 1, o: 1 }) : c.later(0.1 + i * 0.07, () => c.p(e).to({ y: 0, sy: 1, o: 1 }, 'pop')))); if (now) c.pop('.cv-foot', true, { now }); else c.later(0.5, () => c.pop('.cv-foot', true));
  },
  async play(c) { await c.wait(0.8); await c.tap('.cv-foot button', { t: 0.5 }); await c.wait(0.5); await c.tap('.cv-foot button', { t: 0.2 }); await c.wait(0.9); },
};
