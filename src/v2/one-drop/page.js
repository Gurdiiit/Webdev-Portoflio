import { readFileSync } from 'node:fs';
import { OPENING, SOLUTIONS, OTHER, PROJECTS, PATH, HEADS, ENDING, DEMO_NOTE, LINKS } from '../shared/words.js';
import { header, ending, footer, described } from '../shared/blocks.js';

const logo = readFileSync('src/v2/shared/brand/drop-logo.svg', 'utf8');
const { title, small, talk, more } = OPENING.drop;
const wishes = [...Object.entries(SOLUTIONS).filter(([, s]) => s.wish).map(([id, s]) => ({ id, ...s })), OTHER];
const pic = (p) => `<picture><source media="(max-width: 860px)" srcset="/src/v2/city/plates/${p.plate}-s.webp"><img src="/src/v2/city/plates/${p.plate}.webp" width="1600" height="1000" alt="${described(p)}" loading="lazy" decoding="async"></picture>`;
const ask = ([id, s]) => `<li><a class="ask${id === 'store' ? ' is-on' : ''}" href="/contact/?need=${id}" data-need="${id}"><b>${s.name}</b><small>${s.pain}</small></a></li>`;

export default () => `${header({ mark: logo, name: '', models: (id) => `/src/v2/drop/scenes/${id}.webp` })}
<main>
<div class="air" data-air>
<section class="hero" id="top" data-hero>
  <div class="stage">
    <canvas class="bed" data-bed aria-hidden="true"></canvas>
    <h1 class="title" data-title>${title.join(' ')}</h1>
    <div class="space" data-space></div>
    <p class="open__small">${small}</p>
    <ul class="wishes" data-wishes aria-label="${title.join(' ')}">${wishes.map((w) => `<li><a class="wish" href="/contact/?need=${w.id}" data-wish="${w.id}"><b>${w.wish}</b><small>${w.under}</small></a></li>`).join('')}</ul>
    <p class="open__go"><a class="dock" href="/contact/" data-talk-dock data-until="0.12">${talk}</a><a class="see" href="#work">${more}</a></p>
    <p class="open__note" data-note>${DEMO_NOTE}</p>
  </div>
</section>
<section class="solve" id="solutions" aria-labelledby="solve-h">
  <header class="head"><h2 id="solve-h">${HEADS.picked[0]}</h2><p>${HEADS.picked[1]}</p></header>
  <div class="pick" data-pick>
    <div class="pick__stage" data-pick-stage></div>
    <div class="pick__words"><h3 data-pick-name>${SOLUTIONS.store.name}</h3><p class="pick__pain" data-pick-pain>${SOLUTIONS.store.pain}</p><p class="pick__get" data-pick-get>${SOLUTIONS.store.get}</p><a class="dock" href="/contact/?need=store" data-pick-go data-talk-dock data-after="${SOLUTIONS.store.word}">${SOLUTIONS.store.talk}</a></div>
  </div>
  <ul class="asks" data-asks data-talk-clear>${Object.entries(SOLUTIONS).map(ask).join('')}</ul>
</section>
<canvas class="gel" data-gel aria-hidden="true"></canvas>
<div class="bits" data-bits aria-hidden="true"></div>
</div>
<section class="work" id="work" aria-labelledby="work-h">
  <header class="head"><h2 id="work-h">${HEADS.work[0]}</h2><p>${HEADS.work[1]}</p></header>
  <div class="tabs" data-tabs role="group" aria-label="Projects"><i class="tabs__on" aria-hidden="true"></i>${PROJECTS.map((p) => `<button type="button" data-tab="${p.id}"><span>${p.client}</span></button>`).join('')}</div>
  <ul class="jobs" data-row>${PROJECTS.map((p) => `<li class="job${p.id === 'daybreak' ? ' job--says' : ''}" data-job="${p.id}"><a href="/work/${p.page}/"><span class="job__pic">${pic(p)}</span><span class="job__words"><b>${p.kind}</b><i>${p.client}</i><small>${p.line}</small></span></a></li>`).join('')}</ul>
</section>
<section class="path" id="path" aria-labelledby="path-h">
  <header class="head"><h2 id="path-h">${HEADS.path[0]}</h2><div class="path__side"><p>${HEADS.path[1]}</p><span class="dock path__talk" data-talk-dock></span></div></header>
  <ol class="path__stops" data-path-stops>${PATH.map(([id, n, l]) => `<li data-path="${id}"><i class="dent" aria-hidden="true"></i><b>${n}</b><small>${l}</small></li>`).join('')}</ol><i class="hopper" data-hopper aria-hidden="true"></i>
  <p class="path__after" data-talk-clear><a href="/solutions/#dashboard">${HEADS.after}</a></p>
</section>
<section class="end" id="end" aria-labelledby="end-h" data-end>
  <canvas class="bed" data-end-bed aria-hidden="true"></canvas>
  <h2 id="end-h">${ENDING.drop}</h2><div class="end__space" data-end-space></div>
  <p class="end__talk"><a class="dock" href="/contact/" data-talk-dock>${talk}</a></p>
  <p class="end__or">${ENDING.or} <a href="/contact/#whatsapp">WhatsApp</a> <a href="/contact/#email">Email</a></p>
  <p class="end__who">${ENDING.who} <a href="/about/">${ENDING.about}</a></p>
</section>
</main>
${footer()}`;
