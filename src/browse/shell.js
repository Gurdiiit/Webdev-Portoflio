// The frame round the Work, Solutions and project pages is the one every page of the site has
// (src/site/head.js). These pages know better than the others how they are left: go.
import { head } from '../site/head.js';
import { listed } from './talk.js';
import './kit.css';

/**
 * go(it, a, e)   leaves for another page: it is what ours() found for the link a
 * find(a)        for a page that answers some of these links itself: see ways.js
 * list           the lime button keeps the visitor's list (Work and Solutions)
 */
export function shell({ go, find, list = false }) {
  const { talk, logo } = head({ links: { go, ...(find ? { find } : {}) } });
  logo.arrive();
  return list ? listed(talk) : talk;
}
