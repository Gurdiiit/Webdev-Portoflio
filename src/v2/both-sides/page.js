import { readFileSync } from 'node:fs';
import { OPENING, BACKS, GROUPS, SOLUTIONS, PROJECTS, PATH, HEADS, DEMO_NOTE } from '../shared/words.js';
import { header, ending, footer, described } from '../shared/blocks.js';

const logo = readFileSync('src/v2/shared/brand/sides-logo.svg', 'utf8');
const { title, small, talk, more } = OPENING.sides;
const P = Object.fromEntries(PROJECTS.map((p) => [p.id, p])), pic = (p, eager) => `<picture><source media="(max-width: 860px)" srcset="/src/v2/city/plates/${p.plate}-s.webp"><img src="/src/v2/city/plates/${p.plate}.webp" width="1600" height="1000" alt="${described(p)}" ${eager ? 'decoding="sync"' : 'loading="lazy" decoding="async"'}></picture>`;
const job = (id, big = '', eager) => { const p = P[id]; return `<li class="job ${big}" data-job="${id}"><a href="/work/${p.page}/"><span class="job__pic">${pic(p, eager)}</span><span class="job__words"><b>${p.kind}</b><i>${p.client}</i><small>${p.line.replace('60 hours to 5', '60&nbsp;hours&nbsp;to&nbsp;5')}</small></span></a></li>`; };
// a solution's two sides: how it is now, and how it is once it is done (tools/sides.mjs)
const side = (id, s, on) => `<img${on ? ' class="is-on"' : ''} src="/src/v2/both-sides/sides/${id}-${s}.webp" width="1080" height="675" alt="" loading="lazy" decoding="async">`;
const ask = (id, i) => `<li><a class="ask${i ? '' : ' is-on'}" href="/contact/?need=${id}" data-need="${id}"><i class="disc" aria-hidden="true"></i><b>${SOLUTIONS[id].name}</b><small>${SOLUTIONS[id].get}</small></a></li>`;
const both = (g) => `<div class="both" data-both data-talk-clear>
    <ul class="asks">${g.items.map(ask).join('')}</ul>
    <p class="tell" data-tell aria-hidden="true"><span class="is-on">${SOLUTIONS[g.items[0]].pain}</span><span></span></p>
    <div class="board" data-board aria-hidden="true">${g.items.map((id, i) => side(id, 'a', !i) + side(id, 'b')).join('')}</div>
    ${g.id === 'websites' ? '' : `<p class="note">${DEMO_NOTE}</p>`}
  </div>`;
const said = (g) => `data-talk-word="${g.word}" data-talk-href="/contact/${g.ask}"`;
const group = (g, jobs, then = '', words = said(g)) => `<section class="half" id="${g.id}" data-half="${g.id}" aria-labelledby="${g.id}-h" ${words}>
  <header class="head"><h2 id="${g.id}-h">${g.name}</h2><p>${g.line}</p></header>
  ${jobs}
  ${both(g)}${then}
</section>`;

export default () => `${header({ mark: logo, name: '', models: (id) => `/src/v2/both-sides/sides/${id.endsWith('-s') ? id : `${id}-b`}.webp`, size: [1080, 675], small: [312, 195] })}
<main>
<section class="hero" id="top" data-hero>
  <div class="stage">
    <canvas class="wall" data-wall aria-hidden="true"></canvas>
    <div class="open" data-open-words>
      <h1 data-title><span>${title[0]}</span> <span>${title[1]}</span></h1>
      <p class="open__small">${small}</p>
      <p class="open__go"><a class="dock" href="/contact/" data-talk-dock data-pinned data-until="0.03">${talk}</a><a class="see" href="#websites">${more}</a></p>
    </div>
    <ul class="said">${Object.values(BACKS).map((t) => `<li>${t}</li>`).join('')}</ul>
    <ol class="turns" data-turns aria-hidden="true">${Object.values(BACKS).map(() => '<li><i></i></li>').join('')}</ol>
  </div>
</section>
<div class="land"><i class="land__said" ${said(GROUPS[0])}></i>${group(GROUPS[0], `<ul class="jobs jobs--three">${job('khadi', 'is-large', true)}${job('shiva', '', true)}${job('tanjore', '', true)}</ul>`, '', '')}</div>
${group(GROUPS[1], `<ul class="jobs">${job('daybreak', 'is-large says')}</ul>`)}
${group(GROUPS[2], `<ul class="jobs">${job('crsr')}${job('woodizm')}</ul>`, `<div class="path" id="path" data-path-play><header class="head"><h3>${HEADS.path[0]}</h3><p>${HEADS.path[1]}</p></header>
    <div class="ribbon" data-ribbon aria-hidden="true"></div>
    <ol class="path__stops" data-talk-clear>${PATH.map(([id, n, l], i) => `<li data-path="${id}"${i ? '' : ' class="is-on"'}><button type="button"><b>${n}</b><small>${l}</small></button></li>`).join('')}</ol>
    <p class="tell tell--path" data-path-line aria-hidden="true"><span class="is-on is-get"><b>${PATH[0][1]}.</b> ${PATH[0][2]}</span><span></span></p>
    <p class="path__after" data-talk-clear><a href="/solutions/#dashboard">${HEADS.after}</a></p></div>`)}
${ending('sides').replace('<div class="end__talk" data-dock></div>', `<p class="end__talk"><a class="dock" href="/contact/" data-talk-dock>${talk}</a></p>`).replaceAll('<span class="face">', '<i class="disc" aria-hidden="true"></i><span class="face">')}
</main>
${footer()}`;
