// The three sites version 2 is offered as, and the pages every one of them has. One table: the
// build (build.js, frame.js) makes a page for every line of it, and the test walks the same list.
//
// Each look was drawn by several hands under several names. They are all written down here, once.
//   look      the name Work, Solutions and the project pages go by (src/browse/<look>); it is also
//             what one page hands to the next (src/browse/carry.js), so every page carries it
//   hand      how its springs feel (src/spring.js)
//   about     its About page (about/<name>, src/about/<name>.*)
//   elements  its Elements page (src/library/looks/<name>)
//   brand     its logo (src/brand/<name>)
export const SITES = {
  'first-light': { name: 'First light', look: 'shutters', hand: 'heavy', about: 'floors', elements: 'light', brand: 'breaking-line', ground: '#0b0d12', fonts: ['dl-wide', 'dl-text'] },
  'both-sides': { name: 'Both sides', look: 'dots', hand: 'light', about: 'sides', elements: 'sides', brand: 'smooth-over-dots', ground: '#0d0e12', fonts: ['geist-latin-wght-normal'] },
  'one-drop': { name: 'One drop', look: 'elastic', hand: 'soft', about: 'drop', elements: 'drop', brand: 'two-soft-shapes', ground: '#14161d', fonts: ['onest-latin-wght-normal'] },
};

export const PROJECTS = ['khadi-india', 'daybreak-dashboard', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'];

// at: the address, from the site's own first page. id: its words in PAGES (src/v2/shared/words.js).
export const PAGES = [
  { id: 'home', kind: 'home', at: '' },
  { id: 'solutions', kind: 'solutions', at: 'solutions/' },
  { id: 'work', kind: 'work', at: 'work/' },
  ...PROJECTS.map((id) => ({ id, kind: 'project', at: `work/${id}/` })),
  { id: 'elements', kind: 'elements', at: 'elements/' },
  { id: 'about', kind: 'about', at: 'about/' },
  { id: 'contact', kind: 'contact', at: 'contact/' },
  { id: 'missing', kind: 'missing', at: '404.html' },
];
