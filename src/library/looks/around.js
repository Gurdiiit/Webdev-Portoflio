// What stands round the Elements page in every look: the shared header, the end of the page,
// the shared footer and the one lime button. Only HTML; each look dresses it.
import { footer } from '../../v2/shared/blocks.js';
import { SMALL } from '../../v2/shared/words.js';

const NEED = '/contact/?need=store'; // the form opens with "store" already chosen
export const TALK = 'Let’s talk', SEE = 'See the work';

export const end = () => `<section class="lb-end" id="end" aria-labelledby="end-title">
<h2 id="end-title">${SMALL.project.end}</h2>
<p class="lb-end__go"><a class="dock" href="${NEED}" data-talk-dock>${TALK}</a><a class="see" href="/work/">${SEE}</a></p>
</section>`;

// `home` writes this look's home page (src/v2/<name>/page.js). Everything before its <main> is the
// header with the menu, so the two can never differ.
export const around = (home, main) => `${home().split('<main', 1)[0].trim().replace('class="top__link" href="/elements/"', 'class="top__link" aria-current="page" href="/elements/"')}
${main}
${footer()}
<a class="talk" href="${NEED}" data-talk><span class="talk__face"><b>${TALK}</b></span></a>`;
