// For vite.config.js: writes the form into any page that asks for it with a comment such as
// <!--talk:full-->, so the page is complete before its script arrives.
//   full    the one-page form, with its heading and direct links
//   next    what happens next, and where else to find him
//   keys    the seven keys by themselves, for the end of the home page
import { kit } from './markup.js';

export const talkForm = {
  name: 'talk-form',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace(/<!--talk:(full|next|keys)-->/g, (_, what) => kit(what === 'keys' ? 'tkh' : 'tkp')[what]()),
  },
};
