import { readFileSync } from 'node:fs';
import { OPENING, STOPS, PROJECTS, ENDING, DEMO_NOTE } from '../shared/words.js';
import { header, work, solutions, ending, footer, talk } from '../shared/blocks.js';

const logo = readFileSync('src/v2/shared/brand/light-logo.svg', 'utf8');
const { title, small } = OPENING.light;

export default () => `${header({ mark: logo, name: '', models: (id) => `/src/v2/city/models/${id}.webp` })}
<main>
<section class="hero" id="top" data-hero>
  <div class="stage">
    <canvas class="city" data-city aria-hidden="true"></canvas>
    <div class="open" data-open-words>
      <h1 data-title><span>${title[0]}</span> <span>${title[1]}</span></h1>
      <p class="open__small">${small}</p>
      <a class="open__talk" href="/contact/" data-talk-dock data-pinned data-until="0.09">Let’s talk</a>
    </div>
    <a class="cue" href="#work" data-cue>See the work</a>
    <div class="signs" aria-hidden="true">${PROJECTS.map((p) => `<a class="sign" href="/work/${p.page}/" tabindex="-1"><span class="face">${p.kind}</span></a>`).join('')}</div>
    <div class="stops" data-stops aria-label="From search to dashboard">
      <div class="stops__say">${STOPS.map(([id, name, line]) => `<p data-stop="${id}"><small>${name}${id === STOPS.at(-1)[0] ? ` <em>${DEMO_NOTE}</em>` : ''}</small><b>${line}</b></p>`).join('')}</div>
      <ol class="stops__line">${STOPS.map(([id, name], i) => `<li data-dot="${id}">${i ? '' : '<i data-bead></i>'}<span>${name}</span></li>`).join('')}</ol>
    </div>
  </div>
</section>
<div class="land">${work()}</div>
${solutions().replace('data-scene></div>', 'data-scene><p class="solve__say" data-say aria-hidden="true"></p></div>').replace('</p></header>', '</p><a class="solve__talk" href="/contact/" data-talk-dock>Let’s talk</a></header>')}
${ending('light').replace('<div class="end__talk" data-dock></div>', `<a class="end__talk" href="/contact/" data-talk-dock>Let’s talk</a>`).replace('<h2', '<div class="end__sky" data-sky aria-hidden="true"></div>\n  <h2').replace(/\n  <p class="end__who">.*?<\/p>/, '')}
</main>
${footer().replace('<nav', `<p class="foot__who">${ENDING.who} <a href="/about/">${ENDING.about}</a></p>\n  <nav`)}
${talk()}`;
