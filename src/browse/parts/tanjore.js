// Tanjore: the menu you can search, the chat that answers, and WhatsApp from any page.
import kolam from '../../sites/img/tanjore-kolam.webp';
import word from '../../sites/img/tanjore-wordmark.webp';
import dosa from '../../sites/img/tanjore-dosa.webp';
import dining from '../../sites/img/tanjore-dining.webp';

const head = `<header class="tj-bar tj-clay"><img src="${kolam}" alt=""><img src="${word}" alt=""><span>Menu</span></header>`;
const glass = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';
const FIRST = ['Idli', 'Pongal', 'Upma', 'Vada'];
const DOSA = ['Plain', 'Masala', 'Paper plain', 'Ghee roast', 'Ghee podi'];
export const menu = {
  html: `${head}<div class="tj-find" data-find>${glass}<span><em data-q></em><i class="tj-caret"></i><u data-hint>Search dosa, idli, coffee…</u></span></div>
    <ul class="tj-rows">${FIRST.map((n, i) => `<li data-a="${i}">${n}</li>`).join('')}</ul>
    <ul class="tj-rows">${DOSA.map((n, i) => `<li data-b="${i}">${n} <mark>dosa</mark></li>`).join('')}</ul>`,
  ready(c) {
    c.gap = Math.min(34, (c.h - 100) / 5);
    FIRST.forEach((_, i) => c.p(`[data-a="${i}"]`, { y: i * c.gap }));
    DOSA.forEach((_, i) => c.p(`[data-b="${i}"]`, { y: i * c.gap + 30, o: 0, sy: 0.4 }));
  },
  async run(c) {
    await c.tap('[data-find]', () => { c.$('[data-find]').classList.add('is-on'); c.$('[data-hint]').style.opacity = 0; }, { t: 0.4, ox: 0.35 });
    const gone = { response: 0.2, damp: 1 }, come = (i) => c.p(`[data-b="${i}"]`).to({ y: i * c.gap, o: 1, sy: 1 }, 'stretch');
    await c.type('[data-q]', 'dosa', 0.15, (i) => { FIRST.forEach((_, k) => { if (k < i * 2) c.p(`[data-a="${k}"]`).to({ sy: 0, o: 0 }, gone); }); if (i > 1) come(i - 2); });
    c.away();
    for (let i = 3; i < DOSA.length; i++) { come(i); await c.wait(0.08); }
    await c.wait(2);
  },
};

export const chat = {
  html: `<div class="tj-home"><h4>A taste of the South.<em>A table at Tanjore.</em></h4><img src="${dosa}" alt=""></div>
    <aside class="tj-chat" data-chat><header class="tj-clay"><b>Vanakkam! Ask Tanjore</b><span>Menu, cafés and thoughtful help</span></header>
      <div class="tj-talk"><div data-talk><p class="is-them">Welcome to Tanjore. I can help with our menu, hours, cafés and catering.</p><p class="is-you" data-you>Catering</p><p class="is-them" data-reply><span class="is-wait" data-wait><i></i><i></i><i></i></span><span data-say>We cater. Tell us the date and how many, and the café takes it from there.</span></p></div></div>
      <footer><span>Opening hours</span><span data-ask>Catering</span><span>My enquiry</span></footer></aside>`,
  ready(c) { c.p('[data-chat]', { y: 40, sx: 0.5, sy: 0.4, o: 0 }); c.p('[data-you]', { o: 0, x: 40 }); c.p('[data-reply]', { o: 0, sx: 0.28, sy: 0.55 }); c.p('[data-say]', { o: 0 }); },
  async run(c) {
    c.p('[data-chat]').to({ y: 0, sx: 1, sy: 1, o: 1 }, 'stretch'); await c.wait(0.8);
    await c.tap('[data-ask]', () => c.p('[data-you]').to({ o: 1, x: 0 }, 'pop'), { t: 0.45 });
    c.away(); await c.wait(0.25);
    c.p('[data-reply]').to({ o: 1 }, 'pop'); c.p('[data-talk]').to({ y: -(c.$('[data-talk]').offsetHeight - c.$('.tj-talk').clientHeight + 9) }, 'settle'); await c.wait(0.8);
    c.p('[data-wait]').to({ o: 0 }, 'press'); c.p('[data-reply]').to({ sy: 1, sx: 1 }, 'stretch'); await c.wait(0.12); c.p('[data-say]').to({ o: 1 }, 'settle');
    await c.wait(2.1);
  },
};

const wa = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.5Z"/><path d="M8 7c-3 3 4 10 7 7l-2-2-1 1-3-3 1-1Z"/></svg>';
const ask = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 18 0Z"/><path d="M7 10h9M7 14h6"/></svg>';
const up = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>';
export const whatsapp = {
  html: `<div class="tj-long" data-page><h4>A taste of the South.<em>A table at Tanjore.</em></h4><img src="${dosa}" alt=""><h4>Podi. Chettinad.<em>Murugan.</em></h4><img src="${dining}" alt=""><h4>Find your<em>favourites.</em></h4></div>${head}
    <div class="tj-wa" data-wa><b>WhatsApp</b><p data-msg><em data-t></em><svg viewBox="0 0 18 11" width="15" height="10" fill="none" stroke="#1d8ed0" stroke-width="1.6"><path d="m1 6 3 3 6-7M7 8l1 1 7-7"/></svg></p></div>
    <div class="tj-dock tj-stone" data-dock><span data-go>${wa}</span><span>${ask}</span><span>${up}</span></div>`,
  ready(c) { c.p('[data-wa]', { sx: 0, sy: 0, o: 0 }); },
  async run(c) {
    const page = c.p('[data-page]');
    page.to({ y: -150 }, { response: 1.4, damp: 1 }); await c.wait(1);
    page.to({ y: -300 }, { response: 1.4, damp: 1 }); await c.wait(0.9);
    await c.tap('[data-go]', () => { c.p('[data-dock]').hit(0.7); c.p('[data-wa]').to({ sx: 1, sy: 1, o: 1 }, 'stretch'); });
    c.away(); await c.wait(0.4);
    await c.type('[data-t]', 'A table for four on Sunday?', 0.035);
    c.$('[data-msg]').classList.add('is-sent'); c.p('[data-msg]').hit(1); await c.wait(1.7);
  },
};
