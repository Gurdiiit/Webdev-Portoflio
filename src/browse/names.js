// What a page change says of the page it leads to. Every page of the site has this at hand, so it is
// short; the rest of what is known about a project is in content.js, which takes these from here.
export const PROJECTS = {
  'khadi-india': { client: 'Khadi India', word: 'Beauty', tint: '#e9a21b' },
  'daybreak-dashboard': { client: 'Daybreak Dashboard', word: 'Sales', tint: '#ff9a4a' },
  'shiva-opticals': { client: 'Shiva Opticals', word: 'Eyewear', tint: '#d4bb8a' },
  'tanjore': { client: 'Tanjore', word: 'Food', tint: '#e0683f' },
  'chothu-ram-sant-ram': { client: 'Chothu Ram Sant Ram', word: 'Tools', tint: '#e2583f' },
  'woodizm-studio': { client: 'Woodizm Studio', word: 'Decor', tint: '#88d8ee' },
};
// The other pages, as they are written over a whole screen: in one way for a wide one, and where that
// would be too small on a phone, broken in two or three.
export const PAGES = {
  home: [['Daybreak', 'Labs'], ['Day', 'break', 'Labs']], solutions: [['Solutions'], ['Solu', 'tions']], work: [['Work']], elements: [['Elements'], ['Ele', 'ments']], about: [['About']], contact: [['Contact'], ['Con', 'tact']],
};
