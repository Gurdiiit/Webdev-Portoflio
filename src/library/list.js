// THE LIST. Everything on the Elements page comes from here: the order, the counts, the index,
// the search, the store filter and each element's address (/elements/#<id>).
//
// To add an element: put one entry in ELEMENTS, and one file per store at
// elements/<project>/<id>.js. The README next to this file shows both, step by step. The build
// stops with a plain message if something is missing.
//
//   id      its address. Never change it once the page is public, other pages link to it.
//   group   one of GROUPS below
//   name    what a store owner would call it
//   does    one sentence: what it does for the store's customer
//   in      the projects that have it, in the order they should stand
//   lay     how the versions stand:
//             tiles  small things, side by side             (the default)
//             cards  bigger things, side by side
//             wide   one at a time across the page, with store tabs and an edge to drag
//             pan    the same, for things only a computer screen has; a phone slides over it
//             phones phone-shaped, in a row that slides
//   tall    the height of the stage in pixels: [on a phone, on a computer]
//   also    other names people search for
//   more    one to three facts about how it works, folded away under the sentence
//   added   '2027-03-14' shows "New" beside the name for sixty days
//   show    false keeps it in the list and off the page
export const GROUPS = [
  { id: 'buttons', name: 'Buttons and controls', line: 'The small things a thumb lands on, all day long.' },
  { id: 'first-look', name: 'First look', line: 'What a customer sees before the first scroll.' },
  { id: 'menus', name: 'Menus', line: 'How a customer gets around.' },
  { id: 'finding', name: 'Finding a product', line: 'From a few hundred products to the right one.' },
  { id: 'product', name: 'Product page', line: 'Where a customer makes up their mind.' },
  { id: 'trust', name: 'Trust', line: 'What a new customer looks for before paying a store they have never used.' },
  { id: 'buying', name: 'Buying', line: 'From the first press to checkout.' },
  { id: 'asking', name: 'Asking first', line: 'For customers who want to talk before they pay.' },
  { id: 'reach', name: 'Always in reach', line: 'What stays with a customer down the whole page.' },
  { id: 'materials', name: 'Materials and drawings', line: 'What makes each store look like itself.' },
];

export const ELEMENTS = [
  /* ---------- buttons and controls ---------- */
  {
    id: 'main-button', group: 'buttons', name: 'Main button', first: true, lay: 'band', tall: [112, 250],
    does: 'Looks like the store it belongs to, and gives a little when it is pressed.',
    also: 'call to action, cta, add to cart, shop now',
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'icon-buttons', group: 'buttons', name: 'Icon buttons', tall: [170, 210],
    does: 'Big enough for a thumb, and they keep count of what is saved and what is in the cart.',
    also: 'wishlist, heart, search, bag, badge, counter',
    in: ['khadi-india', 'shiva-opticals', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'quantity', group: 'buttons', name: 'Quantity picker', tall: [170, 210],
    does: 'Two, three, ten. One thumb, and the price follows.',
    also: 'stepper, number, plus minus',
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio', 'chothu-ram-sant-ram'],
  },
  {
    id: 'tabs', group: 'buttons', name: 'Tabs and chips', tall: [320, 320],
    does: 'One press changes what is shown, and the page stays where it was.',
    also: 'switch, toggle, segmented control',
    in: ['shiva-opticals', 'khadi-india', 'tanjore'],
  },
  {
    id: 'day-night', group: 'buttons', name: 'Day and night switch', tall: [420, 400],
    does: 'The whole store turns dark for people who browse in bed.',
    also: 'dark mode, light mode, theme',
    in: ['shiva-opticals'],
  },

  /* ---------- menus ---------- */
  {
    id: 'header', group: 'menus', name: 'Header that makes room', lay: 'wide', tall: [520, 600],
    does: 'Stays at the top and gets smaller, so the products keep the screen.',
    also: 'navigation, sticky header, top bar',
    in: ['khadi-india', 'shiva-opticals', 'tanjore'],
  },
  {
    id: 'mega-menu', group: 'menus', name: 'Mega menu', lay: 'pan', tall: [560, 580],
    does: 'Everything the store sells, one press from any page.',
    also: 'dropdown, navigation, categories',
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram'],
  },
];
