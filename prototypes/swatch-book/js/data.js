// The six client worlds, in swatch-book order. Status wording follows
// PORTFOLIO-HANDOFF.md: nothing here claims a launch, a sale or a result.

// One file per material. The tray, the list and the stage all use it, so it is fetched once.
const swatch = (file) => `assets/swatches/${file}-720.webp`;

export const projects = [
  {
    id: 'khadi',
    no: '01',
    name: 'Khadi India',
    material: 'Khadi cloth, red stitching',
    line: 'Woven cloth, stitched edges and a parcel that opens as you scroll.',
    platform: 'Shopify',
    kind: 'Custom theme',
    status: 'Archived local replay',
    swatch: swatch('01-khadi'),
    capture: 'assets/captures/khadi-home.webp',
    alt: 'Home page of the Khadi India store: a woven parcel tied with red ribbon and the word Khadi in Devanagari.',
    base: '#2f6140',
    // how this material moves when its sample is unfolded
    open: { style: 'fold', dur: 0.58, ease: 'cloth', bounce: [], billow: 1, overlap: 0.24 },
    deal: { dur: 0.62, ease: 'power3.out', spin: 26, settle: 2.2 },
  },
  {
    id: 'tanjore',
    no: '02',
    name: 'Tanjore',
    material: 'Banana leaf, terracotta, stone',
    line: 'A South Indian café told through banana leaf, terracotta and its own rooms.',
    platform: 'WordPress',
    kind: 'Café website',
    status: 'Local WordPress copy',
    swatch: swatch('02-leaf'),
    capture: 'assets/captures/tanjore-home.webp',
    alt: 'Home page of the Tanjore café site: dosas on a banana leaf beside the line A taste of the South.',
    base: '#2a7029',
    open: { style: 'fold', dur: 0.62, ease: 'sine.inOut', bounce: [], billow: 0.6, overlap: 0.1 },
    deal: { dur: 0.7, ease: 'power2.out', spin: 34, settle: 3.2 },
  },
  {
    id: 'shiva',
    no: '03',
    name: 'Shiva Opticals',
    material: 'Teal glass',
    line: 'Glass navigation and the exact frame, kept in view from browsing to cart.',
    platform: 'Shopify',
    kind: 'Theme study',
    status: 'Unpublished theme review',
    swatch: swatch('03-glass'),
    capture: 'assets/captures/shiva-home.webp',
    alt: 'Home page of the Shiva Opticals store: sunglasses on linen under a dark teal glass menu.',
    base: '#17605c',
    open: { style: 'slide', dur: 0.6, ease: 'expo.out', bounce: [] },
    deal: { dur: 0.56, ease: 'expo.out', spin: 10, settle: 0.6 },
  },
  {
    id: 'crsr',
    no: '04',
    name: 'Chothu Ram Sant Ram',
    material: 'Brushed steel, construction red',
    line: 'An industrial catalogue in steel and red that gathers tools into one enquiry.',
    platform: 'WordPress + WooCommerce',
    kind: 'Catalogue',
    status: 'Local archive',
    swatch: swatch('04-steel'),
    capture: 'assets/captures/crsr-home.webp',
    alt: 'Home page of the Chothu Ram Sant Ram catalogue: a steel drill bit beside the line The right tool. The right detail.',
    base: '#aab1b8',
    open: { style: 'fold', dur: 0.4, ease: 'power3.in', bounce: [2.4], shake: 1 },
    deal: { dur: 0.5, ease: 'power4.out', spin: 12, settle: 0.4 },
  },
  {
    id: 'woodizm',
    no: '05',
    name: 'Woodizm Studio',
    material: 'Walnut, blue resin',
    line: 'Wood grain and blue resin for objects you want to pick up.',
    platform: 'Shopify',
    kind: 'Storefront proposal',
    status: 'Design exploration',
    swatch: swatch('05-wood'),
    capture: 'assets/captures/woodizm-home.webp',
    alt: 'Home page of the Woodizm Studio proposal: wood and blue resin coasters on a dark table.',
    base: '#633a20',
    open: { style: 'fold', dur: 0.46, ease: 'power2.in', bounce: [3.2] },
    deal: { dur: 0.54, ease: 'power3.out', spin: 16, settle: 0.8 },
  },
  {
    id: 'pummy',
    no: '06',
    name: 'Pummy Wears',
    material: 'Block-printed paper',
    line: 'An illustrated Delhi boutique in terracotta, cream and teal.',
    platform: 'Shopify',
    kind: 'Storefront prototype',
    status: 'Design exploration',
    swatch: swatch('06-paper'),
    capture: 'assets/captures/pummy-home.webp',
    alt: 'Home page of the Pummy Wears prototype: an illustrated woman in a printed kurta under an archway.',
    base: '#efe3c8',
    open: { style: 'fold', dur: 0.46, ease: 'power1.inOut', bounce: [6, 2.4], billow: 0.5 },
    deal: { dur: 0.66, ease: 'power2.out', spin: 40, settle: 3.6 },
  },
];

// Where each swatch lands when it is dealt, as fractions of the stage, with its
// resting angle. The order of the array is the order of the pile, bottom first.
export const pile = [
  { i: 5, x: 0.235, y: 0.235, r: -9 },
  { i: 4, x: 0.615, y: 0.185, r: 6 },
  { i: 3, x: 0.815, y: 0.475, r: -5 },
  { i: 2, x: 0.215, y: 0.665, r: 8 },
  { i: 1, x: 0.6, y: 0.775, r: -7 },
  { i: 0, x: 0.47, y: 0.46, r: 3 },
];

export const STITCHES = 24;       // stitches in the seam under the name
export const HARD_LIMIT = 3.5;    // seconds; the page opens by then whatever has loaded
