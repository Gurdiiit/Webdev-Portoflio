// Everything the short form is made of, in one piece, fetched by index.js when it is wanted.
import { createBrief, useLink } from './brief.js';
import { makeSheet } from './sheet.js';
import { deliver, ways } from './deliver.js';
import { springs } from './motion.js';
import { moves } from './moves.js';

// What a look brings: { springs, moves, art }. What a page brings: { delivery, button }.
export function wear({ look = {}, delivery } = {}) { Object.assign(springs, look.springs); Object.assign(moves, look.moves); Object.assign(ways, delivery); }

export function ready({ look, delivery, button }) {
  wear({ look, delivery });
  const brief = createBrief(), sheet = makeSheet({ brief, art: look?.art });
  return {
    brief, sheet, deliver,
    open(from, search) {
      const { need, side } = useLink(brief, search);
      sheet.open(from, { need, side, button, href: from?.href?.split('?')[0] });
    },
  };
}
