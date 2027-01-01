// The dashboard, in miniature: one morning with it. The sun stands for the week's goal and
// climbs as sales come in; the brief plays; the whole picture opens; the one missing file is
// dropped, and every page counts it. Product lines, channels and figures are invented, and
// add up. The tool's name is not in the picture, so a new name never needs a new film.
const icon = (d, w = 16, s = 1.9) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  day: '<path d="M12 3.5v4M5 9.5 3.5 8M19 9.5 20.5 8M2.5 19h19M6 19a6 6 0 0 1 12 0"/>',
  map: '<path d="M4 4h9v16H4zM16.5 4H20v7h-3.5zM16.5 14.5H20V20h-3.5z"/>',
  files: '<path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  up: '<path d="M12 5 21 19H3z" fill="currentColor" stroke="none"/>',
  drop: '<path d="M12 16V5M7.5 9 12 4.5 16.5 9M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
};

// A figure whose digits roll like a counter: the reel holds the ten digits twice over, so a
// digit can pass 9 and carry on up.
const REEL = Array.from({ length: 23 }, (_, i) => (i + 9) % 10).join('\n');
const reels = (id, digits) => digits.split('').map((d, i) => (/\d/.test(d)
  ? `<span class="db-reel" style="--i:${i}" data-${id}><i>${REEL}</i></span>` : `<span>${d}</span>`)).join('');

// Product line, change in %, then where its tile sits on a computer and on a phone. Both maps
// are worked out from the figures: 7.4, 4.9, 3.5, 2.8, 2.2, 1.6, 0.9, 0.6, 0.4 and 0.3 lakh,
// which make the 24.6 the first page shows.
const TILES = [
  ['Kitchen', 19, [0, 0, 168, 318], [0, 0, 185, 212]], ['Baby care', 17, [173, 0, 191, 181], [0, 217, 185, 143]],
  ['Snacks', -8, [173, 186, 191, 132], [190, 0, 190, 97]], ['Wellness', 17, [369, 0, 110, 176], [190, 102, 101, 142]],
  ['Home', 16, [484, 0, 90, 176], [296, 102, 84, 142]], ['Fragrance', 23, [369, 181, 81, 137], [190, 249, 75, 111]],
  ['Tea', 2, [455, 181, 66, 88], [270, 249, 61, 71]], ['Gifts', -3, [526, 181, 48, 88], [336, 249, 44, 71]],
  ['Pets', 11, [455, 274, 63, 44], [270, 325, 58, 35]], ['Bags', -21, [523, 274, 51, 44], [333, 325, 47, 35]],
];
const tone = (c) => (c >= 18 ? 'up2' : c > 3 ? 'up1' : c >= -3 ? 'flat' : c > -18 ? 'down1' : 'down2');
const pct = (c) => `${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.abs(c)}%`;
const box = ([x, y, w, h], t = '') => `--${t}x:${x}px;--${t}y:${y}px;--${t}w:${w}px;--${t}h:${h}px;`;
const tiles = TILES.map(([n, c, wide, tall], i) => `<div class="db-tile is-${tone(c)} ${i < 3 ? 'db-tile--l' : i < 5 ? '' : tall[3] < 40 ? 'db-tile--s db-tile--xs' : 'db-tile--s'}" data-tile="${n}" style="${box(wide)}${box(tall, 't')}--i:${i}"><b>${n}</b><span>${pct(c)}</span></div>`).join('');

const LINES = [['Kitchen', 1.2], ['Baby care', 0.7], ['Wellness', 0.4], ['Home', 0.3], ['Fragrance', 0.3]];
const lines = LINES.map(([n, v], i) => `<li style="--i:${i};--v:${(v / 1.2).toFixed(3)}"><span>${n}</span><i></i><b>+₹${v.toFixed(1)} L</b></li>`).join('');

// a hundred squares, seven of them the ads
const hundred = Array.from({ length: 100 }, (_, i) => `<i class="${i < 7 ? 'is-ad' : ''}" style="--d:${(i % 10) + Math.floor(i / 10)};--i:${i}"></i>`).join('');

// in lakh; the last one is still owed three days
const CHANNELS = [['Web', 8.1], ['Market', 6.9], ['Apps', 4.3], ['Trade', 2.1], ['Stores', 3.2, 6.2]];
const columns = CHANNELS.map(([n, v, owed], i) => `<li style="--i:${i};--v:${v}">${owed ? `<u style="--v:${owed}"></u>` : ''}<i></i><span>${n}</span></li>`).join('');

const ROWS = ['Website', 'Marketplaces', 'Delivery apps', 'Trade', 'Stores'], DAYS = 14;
const days = ROWS.map((r, y) => `<li><b>${r}</b><div>${Array.from({ length: DAYS }, (_, x) => {
  const gap = y === 4 && x > 10;
  return `<i class="db-day${gap ? ' is-gap' : ''}" style="--d:${x + y}">${gap ? `${icon(I.close, 13, 3)}${icon(I.tick, 15, 3)}` : ''}</i>`;
}).join('')}</div></li>`).join('');

// Why each line moved: a sentence, and the seven days up to yesterday, a Thursday. A day
// below zero is one of those the sentence is about.
export const WHY = {
  Kitchen: ['Two new products did most of it.', [44, 58, 62, 50, 64, 74, 84]],
  'Baby care': ['Last month\'s buyers came back early.', [50, 62, 66, 54, 60, 72, 78]],
  Snacks: ['Its ads ran out of money on 3 of the last 7 days.', [64, 80, -34, 58, -26, -30, 72]],
  Wellness: ['A weekend offer lifted it, and it held.', [48, 82, 84, 66, 64, 68, 70]],
  Home: ['Marketplaces did most of the work.', [52, 66, 70, 58, 62, 70, 74]],
  Fragrance: ['Gift packs sold out on Sunday.', [56, 76, 84, 60, 58, 62, 66]],
  Tea: ['Steady. Nothing here needs you.', [58, 64, 66, 58, 60, 60, 62]],
  Gifts: ['A little quiet after the holidays.', [62, 68, 66, 56, 54, 56, 58]],
  Pets: ['Delivery apps brought in new buyers.', [46, 58, 62, 54, 60, 66, 70]],
  Bags: ['Two best sellers ran out on Monday.', [70, 84, 80, -34, -28, -26, -22]],
};
const week = 'FSSMTWT'.split('').map((d, i) => `<li style="--i:${i}"><i></i><span>${d}</span></li>`).join('');

const SPARK = 'M0 40 L13 36 26 39 39 30 52 33 65 25 78 28 91 19 104 23 117 14 130 17 143 8';
const LINE = 'M0 82 L44 70 88 76 132 52 176 60 220 38 264 46 308 26 352 34 396 14 440 20 500 4';
const fade = (id, a) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${a}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;

export default {
  id: 'daybreak',
  tall: { w: 400, h: 500 }, // its phone shape
  scenes: 4,
  html: `
<div class="db">
  <section class="db-page db-home">
    <article class="db-card db-card--sales" style="--i:0">
      <h4>Sales</h4>
      <p class="db-big">₹${reels('sales', '24.6')}<small>L</small></p>
      <span class="db-chip db-chip--up">${icon(I.up, 9)}<b data-growth>15%</b></span>
      <svg class="db-spark" viewBox="0 0 143 50" preserveAspectRatio="none">${fade('db-fade-s', 0.16)}<path d="${SPARK} V50 H0z" fill="url(#db-fade-s)"/><path class="db-spark__line" d="${SPARK}" vector-effect="non-scaling-stroke"/></svg>
    </article>
    <article class="db-card db-card--channels" style="--i:1"><h4>By channel</h4><ul class="db-cols">${columns}</ul></article>
    <article class="db-card db-card--look" style="--i:2">
      <h4>Needs a look <em data-look>1</em></h4>
      <ul class="db-look">
        <li class="db-look__gap"><i>${icon(I.close, 12, 3)}${icon(I.tick, 13, 3)}</i><span>Stores<small class="is-late">3 days missing</small><small class="is-in">All in</small></span></li>
        <li class="db-look__ads"><i></i><span>Snacks<small>Ads ran out</small></span></li>
      </ul>
    </article>
  </section>

  <section class="db-page db-map">
    <h3>The whole picture</h3><p>Size is sales. Colour is change.</p>
    <div class="db-tiles">${tiles}</div>
    <aside class="db-panel">
      <header><h3></h3><span class="db-chip">${icon(I.up, 9)}<b></b></span><button class="db-close" type="button" aria-label="Close">${icon(I.close, 14, 3)}</button></header>
      <p></p>
      <ul class="db-week">${week}</ul>
      <button class="db-watch" type="button"><span>${icon(I.eye, 18)}Watch this</span><span>${icon(I.tick, 18, 2.6)}Watching</span></button>
    </aside>
  </section>

  <section class="db-page db-files">
    <h3>Is everything in?</h3>
    <p class="db-state"><b class="is-late">${icon(I.close, 11, 3.2)}3 days missing</b><b class="is-in">${icon(I.tick, 13, 3)}All in</b></p>
    <ul class="db-days">${days}</ul>
    <div class="db-dropzone"><span>${icon(I.drop, 21)}Drop the file here</span></div>
    <button class="db-take db-file" type="button"><b>stores.xlsx</b></button>
    <i class="db-bit"><i></i></i><i class="db-bit"><i></i></i><i class="db-bit"><i></i></i>
  </section>

  <nav class="db-rail">
    <i class="db-mark"></i><i class="db-pill"></i>
    <button type="button" class="db-nav db-nav--home" aria-label="First page">${icon(I.day, 19)}</button>
    <button type="button" class="db-nav db-nav--map" aria-label="The whole picture">${icon(I.map, 19)}</button>
    <button type="button" class="db-nav db-nav--files" aria-label="Is everything in?">${icon(I.files, 19)}<b></b></button>
  </nav>

  <div class="db-sky"><div class="db-sky__in"><i class="db-sky__dawn"></i><i class="db-sky__day"></i><i class="db-sky__night"></i></div></div>
  <p class="db-goal"><span>This week’s goal</span></p>
  <div class="db-sun"><i></i></div>
  <p class="db-sunpct"><b><span data-pct>86</span>%</b><span>there</span></p>

  <div class="db-hero">
    <small>Good morning. Friday, <b data-clock>8:04</b></small>
    <h2><span>Kitchen carried <br>the week.</span><span class="db-swap"><em class="is-late"><i></i>Stores has not <br>reported yet.</em><em class="is-in"><i></i>Every channel <br>is in.</em></span></h2>
    <button class="db-play" type="button">${icon(I.play, 15)}Play the brief</button>
  </div>

  <div class="db-brief">
    <div class="db-segs"><i><b></b></i><i><b></b></i><i><b></b></i></div>
    <section class="db-ch db-ch--1">
      <p class="db-in db-of" style="--i:0">Sales this week</p>
      <p class="db-in db-figure" style="--i:1">₹${reels('figure', '24.6')}<small>L</small></p>
      <p class="db-in db-say" style="--i:3"><em><i></i>Up 12%</em> on last week</p>
      <svg class="db-line" viewBox="0 0 500 104" preserveAspectRatio="none">${fade('db-fade-l', 0.17)}<path class="db-line__area" d="${LINE} V104 H0z" fill="url(#db-fade-l)"/><path class="db-line__path" pathLength="1" d="${LINE}" vector-effect="non-scaling-stroke"/></svg>
    </section>
    <section class="db-ch db-ch--2"><h3 class="db-in" style="--i:0">Kitchen carried it.</h3><ul class="db-lines">${lines}</ul></section>
    <section class="db-ch db-ch--3"><h3><span class="db-in" style="--i:0">₹7 of ads</span><span class="db-in" style="--i:1">behind every</span><span class="db-in" style="--i:2">₹100 sold.</span></h3><div class="db-hundred">${hundred}</div></section>
  </div>

  <button class="db-chipdoor" type="button" aria-label="Back to the first page"></button>
  <button class="db-toast" type="button">${icon(I.tick, 18, 3)}<span class="for-demo">All in. Every page is up to date.</span><span class="for-you">All in. See the first page</span></button>
</div>`,

  setup(c) {
    const pages = { home: c.$$('.db-home, .db-hero'), brief: c.$$('.db-brief'), map: c.$$('.db-map'), files: c.$$('.db-files') };
    const file = document.createElement('i');
    file.className = 'db-file';
    file.innerHTML = '<b>stores.xlsx</b>';
    c.stage.querySelector('.mini__cursor').append(file);
    const bits = c.$$('.db-bit'), gaps = c.$$('.is-gap');
    const text = (s, v) => { c.$(s).textContent = v; };
    const roll = (id, at) => c.$$(`[data-${id}]`).forEach((r, i) => r.style.setProperty('--n', at[i]));
    const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };
    const api = {
      at: '', all: null,
      view(v) {
        api.at = v;
        for (const n in pages) { c.set(`at-${n}`, n === v); for (const p of pages[n]) p.inert = n !== v; }
      },
      chapter(n) { for (const i of [1, 2, 3]) c.set(`ch-${i}`, i === n); roll('figure', n ? [12, 14, 16] : [0, 0, 0]); },
      // opens one line's panel: what changed, why, and its seven days
      why(name) {
        const [, change, [x]] = TILES.find(([n]) => n === name), [line, days] = WHY[name], panel = c.$('.db-panel');
        panel.querySelector('h3').textContent = name;
        panel.querySelector('p').textContent = line;
        const chip = panel.querySelector('.db-chip');
        chip.classList.toggle('db-chip--down', change < 0); chip.classList.toggle('db-chip--up', change >= 0);
        chip.querySelector('b').textContent = `${Math.abs(change)}%`;
        panel.querySelectorAll('.db-week li').forEach((li, i) => { li.style.setProperty('--v', Math.abs(days[i])); li.classList.toggle('is-out', days[i] < 0); });
        c.$$('.db-tile').forEach((t) => t.classList.toggle('is-open', t.dataset.tile === name));
        c.set('is-left', x > 340); // it opens on the side that keeps the tile in sight
      },
      // what the first page knows: before the missing days, and after them
      told(all) {
        api.all = all;
        c.set('is-told', all);
        c.stage.style.setProperty('--sun', all ? 0.86 : 0.68);
        text('[data-pct]', all ? 86 : 68); text('[data-growth]', all ? '15%' : '12%');
        text('[data-look]', all ? 1 : 2); text('[data-clock]', all ? '8:04' : '8:00');
        roll('sales', all ? [13, 20, 18] : [12, 14, 16]);
        again(c.$('.db-sun i'), 'is-landing');
      },
      // the file breaks into the three days it holds, and each goes home to its own gap
      split(held = file) {
        const from = c.at(held, 0.5, 0.5), root = c.at('.db-files', 0, 0);
        bits.forEach((b, i) => {
          const to = c.at(gaps[i]);
          b.style.cssText = `--fx:${from.x - root.x + (i - 1) * 34}px;--fy:${from.y - root.y}px;--tx:${to.x - root.x}px;--ty:${to.y - root.y}px;--i:${i}`;
        });
        c.set('is-holding', false); c.set('is-over', false); c.set('is-dropped', true);
      },
      // how the page stands as each scene begins, whichever one played last
      ready(scene) {
        for (const n of ['is-night', 'is-panel', 'is-holding', 'is-over', 'is-dropped', 'is-toast']) c.set(n, false);
        c.set('is-watching', scene === 3); c.set('is-all-in', scene === 0);
        api.why('Snacks'); api.chapter(0);
        api.view(['home', 'home', 'map', 'map'][scene]);
        if ((scene === 0) !== api.all) api.told(scene === 0);
      },
    };
    api.why('Snacks');
    api.ready(0);
    c.$('.db-sun i').classList.remove('is-landing');
    return api;
  },

  // the visitor's turn: the same morning, with nothing played for them (fetched when it is asked for)
  yours: async (c, a) => (await import('./daybreak.yours.js')).default(c, a),

  async loop(c, a) {
    const scenes = [
      // a new morning: the light goes, and comes back over what is known so far
      async () => {
        await c.wait(0.6);
        c.set('is-night', true);
        await c.wait(0.6);
        c.set('is-all-in', false); c.set('is-watching', false);
        a.told(false); c.set('is-night', false);
        await c.wait(1.5);
      },
      // the brief, in three short chapters
      async () => {
        await c.tap('.db-play', () => { a.view('brief'); a.chapter(1); }, 0.75);
        c.away(0.35);
        await c.wait(2);
        a.chapter(2);
        await c.wait(1.8);
        a.chapter(3);
        await c.wait(1.95);
      },
      // the sky folds into its corner and the whole picture opens under it
      async () => {
        a.view('map'); a.chapter(0);
        await c.wait(0.85);
        await c.tap('[data-tile="Snacks"]', () => c.set('is-panel', true), 0.7);
        await c.wait(1.15);
        await c.tap('.db-watch', () => c.set('is-watching', true), 0.55);
        await c.wait(0.75);
      },
      // the missing file goes in, and the first page has moved
      async () => {
        await c.tap('.db-nav--files', () => { c.set('is-panel', false); a.view('files'); }, 0.75);
        await c.away(0.4);
        // the hand comes back with the file, from just outside the window
        c.cur.x = c.at('.db-files', 0.6).x; c.cur.y = c.at('.db-files', 0, 1).y + 26;
        c.set('is-holding', true); c.set('is-over', true);
        await c.go('.db-dropzone', 0.8, 0.33, 0.4);
        await c.wait(0.18);
        a.split();
        await c.wait(0.74);
        c.set('is-all-in', true);
        await c.wait(0.3);
        c.set('is-toast', true);
        await c.wait(1.15);
        await c.tap('.db-sky__in', () => { a.view('home'); c.set('is-toast', false); }, 0.65);
        c.away(0.7);
        await c.wait(0.4);
        a.told(true);
        await c.wait(1.7);
      },
    ];
    const from = c.from; c.from = 0;
    for (let i = from; i < scenes.length; i++) {
      c.tell(i);
      if (i === from) a.ready(i);
      await scenes[i]();
    }
  },
};
