// The parts of a page every direction has: header with its menu, work, solutions, ending and
// footer. Written out as plain HTML when the site is built, so search engines and a slow phone
// get the words without waiting for any script. Each direction dresses them in its own CSS.
import { GROUPS, SOLUTIONS, PROJECTS, ENDING, HEADS, MENU, LINKS, NAME, SMALL } from './words.js';

// How a picture of a project is described: the client first, then what it is.
export const described = (p) => `${p.client}, ${p.kind[0].toLowerCase()}${p.kind.slice(1)}`;
const pic = (p, small = false) => `src="/src/v2/city/plates/${p.plate}${small ? '-s' : ''}.webp" width="${small ? 960 : 1600}" height="${small ? 600 : 1000}"`, tiny = (p) => `<img src="/src/v2/city/plates/${p.plate}-xs.webp" width="384" height="240" alt="" loading="lazy" decoding="async">`;
export const talk = (extra = '') => `<a class="talk" href="/contact/" data-talk ${extra}><span class="talk__face"><b>Let’s talk</b></span></a>`;

// models: (id of a solution) => its picture in this look, `id-s` the small one for a phone. With it
// the menu shows each solution itself, and below it the project it can be seen in.
// size, small: how large those pictures are.
export function header({ mark, name = NAME, models, size = [720, 536], small = [312, 232] }) {
  const col = (g) => `<div class="mm-col" data-shows="${models ? g.items[0] : g.shows}"><p class="mm-col__name">${g.name}</p><p class="mm-col__line">${g.line}</p><ul>${g.items.map((id) => `
        <li><a class="mm-item${models && id === 'store' ? ' is-lit' : ''}" href="/solutions/#${id}" data-need="${id}"${models ? ` data-shows="${id}"` : ''}><span class="face"><b>${SOLUTIONS[id].name}</b><small>${SOLUTIONS[id].short}</small></span></a></li>`).join('')}</ul></div>`;
  const shown = (p, i) => `<figure class="mm-pic${i ? '' : ' is-on'}" data-pic="${p.id}"><span class="face"><img ${pic(p, true)} alt="" loading="lazy" decoding="async"></span><figcaption><b>${p.kind}</b><small>${p.client}</small></figcaption></figure>`;
  const model = (id, i) => `<img class="mm-pic${i ? '' : ' is-on'}" data-pic="${id}" src="${models(id)}" width="${size[0]}" height="${size[1]}" alt="" loading="lazy" decoding="async">`;
  const seen = (g, i) => { const p = PROJECTS.find((q) => q.id === g.shows); return `<a class="mm-seen mm-pic${i ? '' : ' is-on'}" data-pic="${g.items.join(' ')}" href="/work/${p.page}/"><span class="face">${tiny(p)}</span><span><b>${p.kind}</b><small>${p.client}</small></span></a>`; };
  const pics = models ? `<div class="mm-pics mm-pics--models"><div class="mm-models">${GROUPS.flatMap((g) => g.items).map(model).join('')}</div><div class="mm-seens">${GROUPS.map(seen).join('')}</div></div>` : `<div class="mm-pics">${GROUPS.map((g, i) => shown(PROJECTS.find((p) => p.id === g.shows), i)).join('')}</div>`;
  return `<header class="top" data-top>
  <a class="logo" href="/" aria-label="${NAME}, home">${mark}<span>${name}</span></a>
  <nav class="top__nav" aria-label="Main">
    <div class="mm" data-menu><a class="top__link" href="/solutions/" aria-expanded="false" aria-controls="mm-solutions">Solutions</a>
      <div class="mm-panel mm-panel--solutions${models ? ' has-models' : ''}" id="mm-solutions"><div class="mm-in">
        ${GROUPS.map(col).join('\n        ')}
        ${pics}
        <p class="mm-foot"><a href="/contact/?need=other">${MENU.unsure}</a><a href="/solutions/">${MENU.solutions}</a></p>
      </div></div></div>
    <div class="mm" data-menu><a class="top__link" href="/work/" aria-expanded="false" aria-controls="mm-work">Work</a>
      <div class="mm-panel mm-panel--work" id="mm-work"><div class="mm-in">
        <div class="mm-lead"><p class="mm-col__name">Work</p><p class="mm-col__line">${MENU.workLine}</p><a href="/work/">${MENU.work}</a></div>
        <ul class="mm-work">${PROJECTS.map((p) => `<li><a class="mm-job" href="/work/${p.page}/"><span class="face"><img ${pic(p, true)} alt="" loading="lazy" decoding="async"></span><b>${p.kind}</b><small>${p.client}</small></a></li>`).join('')}</ul>
      </div></div></div>
    <a class="top__link" href="/elements/">Elements</a>
    <a class="top__link" href="/about/">About</a>
  </nav>
  <button class="burger" type="button" aria-expanded="false" aria-controls="sheet"><span data-open>${MENU.open}</span><span data-close>${MENU.close}</span></button>
</header>
<div class="sheet" id="sheet" data-lenis-prevent hidden><div class="sheet__in">
  ${GROUPS.map((g, i) => `<section class="sheet__group${i ? '' : ' is-open'}"><button type="button" aria-expanded="${!i}"><span class="face">${g.name}${models ? `<img class="sheet__model" src="${models(`${g.items[0]}-s`)}" width="${small[0]}" height="${small[1]}" alt="" loading="lazy" decoding="async">` : ''}</span></button><div class="sheet__list"><ul>${g.items.map((id) => `<li><a href="/solutions/#${id}">${SOLUTIONS[id].name}</a></li>`).join('')}</ul></div></section>`).join('\n  ')}
  <section class="sheet__work"><a href="/work/">Work</a><ul>${PROJECTS.map((p) => `<li><a href="/work/${p.page}/" aria-label="${described(p)}"><span class="face">${tiny(p)}</span></a></li>`).join('')}</ul></section>
  <nav class="sheet__more" aria-label="Pages"><a href="/elements/">Elements</a><a href="/about/">About</a></nav>
</div></div>`;
}

export const work = () => `<section class="work" id="work" aria-labelledby="work-h">
  <header class="head"><h2 id="work-h">${HEADS.work[0]}</h2><p>${HEADS.work[1]}</p></header>
  <ul class="jobs">${PROJECTS.map((p, i) => `
    <li class="job${p.id === 'daybreak' ? ' job--says' : ''}" data-job="${p.id}"><a href="/work/${p.page}/"><span class="job__pic"><span class="face"><picture><source media="(max-width: 860px)" srcset="/src/v2/city/plates/${p.plate}-s.webp"><img ${pic(p)} alt="${described(p)}" loading="lazy" decoding="async"></picture></span></span>
      <span class="job__words"><b>${p.kind}</b><i>${p.client}</i><small>${p.line}</small></span></a></li>`).join('')}
  </ul>
</section>`;

export const solutions = ({ scene = () => '' } = {}) => `<section class="solve" id="solutions" aria-labelledby="solve-h">
  <header class="head"><h2 id="solve-h">${HEADS.solutions[0]}</h2><p>${HEADS.solutions[1]}</p></header>
  <div class="solve__scene" data-scene></div>
  <div class="solve__cols">${GROUPS.map((g, i) => `
    <section class="solve__col" data-group="${g.id}">${scene(g, i)}<h3>${g.name}</h3><p class="solve__line">${g.line}</p><ul>${g.items.map((id) => `
      <li><a class="ask" href="/contact/?need=${id}" data-need="${id}"><span class="face"><b>${SOLUTIONS[id].name}</b><small>${SOLUTIONS[id].get}</small></span></a></li>`).join('')}</ul></section>`).join('')}
  </div>
</section>`;

export const ending = (which) => `<section class="end" id="end" aria-labelledby="end-h">
  <h2 id="end-h">${ENDING[which]}</h2>
  <ul class="end__keys" data-talk-clear>${ENDING.keys.map(([t, q]) => `<li><a class="key" href="/contact/${q}"><span class="face">${t}</span></a></li>`).join('')}</ul>
  <div class="end__talk" data-dock></div>
  <p class="end__or">${ENDING.or} <a href="/contact/#whatsapp">WhatsApp</a> <a href="/contact/#email">Email</a></p>
  <p class="end__who">${ENDING.who} <a href="/about/">${ENDING.about}</a></p>
</section>`;

export const footer = () => `<footer class="foot">
  <nav aria-label="Pages"><a href="/solutions/">Solutions</a><a href="/work/">Work</a><a href="/elements/">Elements</a><a href="/about/">About</a><a href="/contact/">Contact</a></nav>
  <nav aria-label="Elsewhere"><a href="/contact/#whatsapp">WhatsApp</a><a href="/contact/#email">Email</a><a href="${LINKS.linkedin}" rel="noopener" target="_blank">LinkedIn</a><a href="${LINKS.github}" rel="noopener" target="_blank">GitHub</a><a href="${SMALL.privacy.at}">${SMALL.privacy.link}</a></nav>
  <p class="foot__now" data-now hidden></p>
</footer>`;
