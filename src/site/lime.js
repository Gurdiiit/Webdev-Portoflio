// The one lime button of a page. Whoever needs it first makes it: a page change, which has it on the
// first picture where the page before had it, or else the page's own script (head.js).
import '../styled.js';
import { feel } from '../spring.js';
import { createTalk } from '../talk-button.js';
import { handed } from '../browse/carry.js';
import '../talk-looks.css';

const root = document.documentElement;
/** how: what createTalk() takes. Nobody has to say any of it. */
export function lime(how = {}) {
  feel(root.dataset.hand);
  const top = document.querySelector('[data-top]');
  // what lies under the header is as good as gone: the button leaves its place before that gets there
  const talk = createTalk({ words: 'Let’s talk', href: '/contact/', header: () => top.offsetHeight, ...how });
  if (handed?.lime) talk.enter(handed.lime);
  return talk;
}
