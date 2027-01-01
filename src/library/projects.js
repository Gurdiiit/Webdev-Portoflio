// Whose store an element comes from. The order here is the order everywhere on the page.
//   ground  the colour its elements stand on, and `ink` the colour of words on it
//   dark    a dark ground gets a thin edge, so it does not melt into the page
//   work    where the project's name leads. Until the version 2 pages are joined, looks/links.js
//           sends these to the place on a home page that stands for them
export const PROJECTS = [
  { id: 'khadi-india', name: 'Khadi India', sells: 'Herbal care', ground: '#faf8f3', ink: '#10231a', work: '/work/khadi-india/' },
  { id: 'daybreak-dashboard', name: 'Daybreak Dashboard', sells: 'Sales dashboard', ground: '#090d1a', ink: '#ebeef5', dark: true, work: '/work/daybreak-dashboard/' },
  { id: 'shiva-opticals', name: 'Shiva Opticals', sells: 'Eyewear', ground: '#0d2325', ink: '#f5f3e9', dark: true, work: '/work/shiva-opticals/' },
  { id: 'tanjore', name: 'Tanjore', sells: 'Restaurant', ground: '#f5f5f4', ink: '#252825', work: '/work/tanjore/' },
  { id: 'chothu-ram-sant-ram', name: 'Chothu Ram Sant Ram', sells: 'Industrial tools', ground: '#121719', ink: '#edf3f5', dark: true, work: '/work/chothu-ram-sant-ram/' },
  { id: 'woodizm-studio', name: 'Woodizm Studio', sells: 'Wood and resin', ground: '#e9dfcb', ink: '#34251f', work: '/work/woodizm-studio/' },
];
export const project = (id) => PROJECTS.find((p) => p.id === id);
