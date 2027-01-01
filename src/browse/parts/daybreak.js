// Daybreak Dashboard: the day in a sentence, why a number moved, and missing files spotted.
// The pictures come from the dashboard's own scenes; its moving version replaces them later.
import home from '../img/daybreak-desktop.webp';
import map from './img/daybreak-map.webp';
import panel from './img/daybreak-panel.webp';
import files from './img/daybreak-files.webp';

const still = (src, q = 'a') => `<img class="db-still" src="${src}" alt="" data-${q}>`;
export const sentence = {
  html: `${still(home)}`,
  ready(c) { c.p('[data-a]', { s: 1 }); },
  async run(c) {
    const p = c.p('[data-a]');
    await c.wait(0.6); p.to({ s: 1.5, x: 62, y: 46 }, { response: 1, damp: 0.86 }); await c.wait(2.2);
    p.to({ s: 1, x: 0, y: 0 }, { response: 1, damp: 0.9 }); await c.wait(1.2);
  },
};
export const why = {
  html: `${still(map)}${still(panel, 'b')}<i class="db-spot" data-spot></i>`,
  ready(c) { c.p('[data-b]', { o: 0 }); },
  async run(c) {
    await c.wait(0.5);
    await c.tap('[data-spot]', () => { c.p('[data-b]').to({ o: 1 }, { response: 0.3, damp: 1 }); c.p('[data-a]').to({ s: 1 }); }, { soft: true });
    c.away(); await c.wait(0.4);
    for (const q of ['[data-a]', '[data-b]']) c.p(q).to({ s: 1.42, x: -76, y: -26 }, { response: 0.9, damp: 0.86 });
    await c.wait(2.4);
  },
};
export const missing = {
  html: `${still(files)}`,
  async run(c) {
    const p = c.p('[data-a]');
    await c.wait(0.6); p.to({ s: 1.6, x: -106, y: 4 }, { response: 1, damp: 0.86 }); await c.wait(1.5);
    p.to({ s: 1.2, x: -30, y: -40 }, { response: 1, damp: 0.86 }); await c.wait(1.7);
  },
};
