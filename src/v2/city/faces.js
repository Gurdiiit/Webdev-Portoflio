// What is painted on the roofs of the blocks in the Solutions section. Each face is drawn once, by
// the browser itself, into one sheet: nothing to download but the fonts the page already has.
// Whatever a face leaves empty shows the block's own paint, so a block can change colour under it.
const INK = '#26120c', PALE = '#eef0f8', SOFT = '#aeb6cf', FAINT = '#8590b0', DAWN = '#ffb27d';
const WIDE = "560 ${s}px 'DL Wide'", TEXT = "500 ${s}px 'DL Text'";

const word = (c, t, x, y, s, { ink = PALE, mid = false, text = false } = {}) => { c.font = (text ? TEXT : WIDE).replace('${s}', s); c.letterSpacing = text ? '0px' : `${-.02 * s}px`; c.fillStyle = ink; c.textAlign = mid ? 'center' : 'left'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
const box = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const bars = (c, x, y, list, { thick = 9, gap = 20, ink = '#8590b0a0' } = {}) => list.forEach((w, i) => box(c, x, y + i * gap, w, thick, thick / 2, ink));
const tick = (c, x, y, r, ink = INK, disc = DAWN) => { box(c, x - r, y - r, r * 2, r * 2, r * .62, disc); c.strokeStyle = ink; c.lineWidth = r * .30; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * .42, y + r * .04); c.lineTo(x - r * .10, y + r * .36); c.lineTo(x + r * .46, y - r * .34); c.stroke(); };
const glass = (c, x, y, r, ink = SOFT) => { c.strokeStyle = ink; c.lineWidth = r * .34; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, 0, 7); c.moveTo(x + r * .76, y + r * .76); c.lineTo(x + r * 1.5, y + r * 1.5); c.stroke(); };
const bag = (c, x, y, s, ink = PALE) => { c.strokeStyle = ink; c.lineWidth = s * .13; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.roundRect(x - s * .42, y - s * .24, s * .84, s * .76, s * .14); c.moveTo(x - s * .2, y - s * .02); c.lineTo(x - s * .2, y - s * .34); c.arc(x, y - s * .34, s * .2, Math.PI, 0); c.lineTo(x + s * .2, y - s * .02); c.stroke(); };
// a crop of a project's own page (page px, 640 x 400), fitted to the whole face
const photo = (c, img, [x, y, w, h], W, H, r = 0, X = 0, Y = 0) => { const k = (img.naturalWidth || img.width) / 640, s = Math.max(W / w, H / h), sw = W / s, sh = H / s; c.save(); c.beginPath(); c.roundRect(X, Y, W, H, r); c.clip(); c.drawImage(img, (x + (w - sw) / 2) * k, (y + (h - sh) / 2) * k, sw * k, sh * k, X, Y, W, H); c.restore(); };
const label = (t, o = {}) => (c, w, h) => word(c, t, o.x ?? 22, h / 2, o.s || 24, o);
const two = (a, b) => (c, w, h) => { word(c, a, w / 2, h / 2 - 13, 23, { mid: true, ink: SOFT }); word(c, b, w / 2, h / 2 + 15, 23, { mid: true, ink: SOFT }); };
const mid = (t, s = 24, ink = PALE) => (c, w, h) => word(c, t, w / 2, h / 2 + 1, s, { mid: true, ink });

// name: [width, depth, how it is drawn]
export const FACES = {
  // a store
  shopbar: [592, 44, (c, w, h) => { box(c, 20, h / 2 - 7, 14, 14, 5, DAWN); box(c, 42, h / 2 - 5, 70, 10, 5, PALE); bars(c, 210, h / 2 - 4, [44], { thick: 8 }); bars(c, 276, h / 2 - 4, [56], { thick: 8 }); bars(c, 354, h / 2 - 4, [38], { thick: 8 }); bag(c, w - 34, h / 2, 24); }],
  bottle: [262, 292, (c, w, h, p) => { box(c, 0, 0, w, h, 0, '#fbf8f2'); photo(c, p.store, [74, 86, 176, 196], w - 16, h - 20, 0, 8, 10); }],
  name: [306, 84, (c, w) => { word(c, 'Herbal shampoo', 20, 30, 27); bars(c, 20, 57, [w - 100], { thick: 9 }); }],
  price: [146, 56, label('₹185', { s: 27 })], small: [68, 56, mid('100', 21, SOFT)], large: [68, 56, mid('210', 21)],
  add: [306, 80, (c, w, h) => { bag(c, 58, h / 2, 28, INK); word(c, 'Add to cart', w / 2 + 20, h / 2 + 1, 29, { mid: true, ink: INK }); }],
  delivery: [146, 50, label('Delivery', { s: 20, x: 18, ink: SOFT })], returns: [146, 50, label('Returns', { s: 20, x: 18, ink: SOFT })],
  // a landing page, and the ad that leads to it
  ad: [178, 236, (c, w, h, p) => { photo(c, p.tanjore, [344, 92, 120, 122], w, 142); word(c, 'Table for two,', 16, 172, 21, { ink: INK }); word(c, 'Friday night', 16, 199, 21, { ink: INK }); }],
  same: [364, 128, (c) => { word(c, 'Table for two,', 26, 44, 41); word(c, 'Friday night', 26, 88, 41); }],
  dish: [176, 128, (c, w, h, p) => photo(c, p.tanjore, [352, 96, 150, 120], w, h)], why: [176, 128, (c) => bars(c, 22, 32, [132, 118, 128, 74], { gap: 21 })],
  book: [364, 92, mid('Book a table', 33, INK)],
  // a company website
  sitebar: [592, 44, (c, w, h) => { box(c, 20, h / 2 - 7, 14, 14, 7, PALE); box(c, 42, h / 2 - 5, 54, 10, 5, PALE); for (const x of [w - 260, w - 184, w - 108]) bars(c, x, h / 2 - 4, [50], { thick: 8 }); }],
  tools: [372, 200, (c, w, h, p) => photo(c, p.crsr, [320, 62, 250, 152], w, h)], wood: [372, 200, (c, w, h, p) => photo(c, p.woodizm, [370, 54, 190, 102], w, h)],
  whatwe: [196, 120, (c) => { word(c, 'What we', 20, 42, 27); word(c, 'make', 20, 76, 27); }], enquire: [196, 62, mid('Send an enquiry', 21, INK)],
  service1: [186, 126, (c) => { word(c, 'Cutting', 20, 36, 23); bars(c, 20, 66, [130, 92]); }], service2: [186, 126, (c) => { word(c, 'Drilling', 20, 36, 23); bars(c, 20, 66, [118, 134]); }], service3: [186, 126, (c) => { word(c, 'Measuring', 20, 36, 23); bars(c, 20, 66, [138, 70]); }],
  // a dashboard and its files
  morning: [188, 62, (c, w, h) => { word(c, 'Today', 20, h / 2 + 1, 27); }],
  file1: [92, 62, mid('Sales', 18, INK)], file2: [92, 62, mid('Stock', 18, INK)], file3: [92, 62, mid('Ads', 18, INK)], file4: [92, 62, mid('Bank', 18, INK)],
  task: [188, 56, (c, w, h) => { box(c, 16, h / 2 - 12, 24, 24, 8, '#ffffff1f'); bars(c, 54, h / 2 - 5, [104]); }], done: [188, 56, (c, w, h) => { tick(c, 28, h / 2, 12); bars(c, 54, h / 2 - 5, [104], { ink: '#ffb27d90' }); }],
  // one system
  customers: [292, 190, (c, w, h) => { word(c, 'Customers', 24, 38, 29); for (let i = 0; i < 3; i++) { box(c, 24, 74 + i * 36, 24, 24, 12, ['#ffb27d', '#8ea2dc', '#c98f9c'][i]); bars(c, 60, 82 + i * 36, [[150, 120, 174][i]]); } }],
  orders: [292, 190, (c, w, h) => { word(c, 'Orders', 24, 38, 29); for (let i = 0; i < 3; i++) { bars(c, 24, 82 + i * 36, [[128, 150, 104][i]]); box(c, w - 78, 74 + i * 36, 54, 24, 8, i ? '#ffffff22' : '#ffb27d'); } }],
  stock: [190, 190, (c, w, h) => { word(c, 'Stock', 22, 38, 29); for (let i = 0; i < 9; i++) box(c, 22 + (i % 3) * 51, 72 + Math.floor(i / 3) * 36, 43, 28, 7, [1, 4, 6, 7].includes(i) ? '#ffb27dc0' : '#ffffff26'); }],
  leave: [190, 190, (c, w, h) => { word(c, 'Leave', 22, 38, 29); for (let i = 0; i < 20; i++) box(c, 22 + (i % 5) * 30.5, 74 + Math.floor(i / 5) * 27, 21, 18, 6, [7, 8, 16].includes(i) ? '#ffb27d' : '#ffffff26'); }],
  pay: [190, 190, (c, w, h) => { word(c, 'Pay', 22, 38, 29); bars(c, 22, 84, [146, 146, 146], { gap: 34, ink: '#ffffff26', thick: 12 }); bars(c, 22, 84, [118, 84, 132], { gap: 34, ink: '#ffb27dd0', thick: 12 }); }],
  // automation
  typed: [352, 76, (c, w, h) => { word(c, 'New order', 24, h / 2 + 1, 28); bars(c, 210, h / 2 - 4, [110]); }], invoice: [352, 76, (c, w, h) => { word(c, 'Invoice', 24, h / 2 + 1, 28); bars(c, 210, h / 2 - 4, [92]); }], stocked: [352, 76, (c, w, h) => { word(c, 'Stock count', 24, h / 2 + 1, 28); bars(c, 210, h / 2 - 4, [72]); }], sent: [352, 76, (c, w, h) => { word(c, 'Delivery note', 24, h / 2 + 1, 28); bars(c, 226, h / 2 - 4, [92]); }],
  draft: [206, 246, (c) => { word(c, 'Draft reply', 22, 38, 26, { ink: INK }); bars(c, 22, 76, [158, 138, 162, 120, 150, 84], { gap: 25, ink: '#26120c52' }); }], approve: [206, 86, mid('Approve', 29, INK)],
  // search
  query1: [520, 66, (c, w, h) => { glass(c, 36, h / 2 - 3, 10); word(c, 'herbal shampoo', 68, h / 2 + 1, 27); }], query2: [520, 66, (c, w, h) => { glass(c, 36, h / 2 - 3, 10); word(c, 'shampoo for dry hair', 68, h / 2 + 1, 27); }],
  found: [520, 62, (c, w, h) => bars(c, 24, 18, [250, 400], { gap: 18, thick: 10, ink: '#8590b066' })], yours: [520, 62, (c, w, h) => { word(c, 'Your store', 24, h / 2 + 1, 28, { ink: INK }); bars(c, 210, h / 2 - 5, [256], { ink: '#26120c52', thick: 10 }); }],
  // the way to the till
  way1: [112, 150, mid('Search', 25)], way2: [112, 150, mid('Paid', 29, INK)], slow1: [112, 150, two('Huge', 'photos')], slow2: [112, 150, two('Forced', 'sign-up')], slow3: [112, 150, two('Extra', 'fields')],
  // the steps, counted
  step1: [104, 104, mid('Page', 23)], step2: [104, 104, mid('Product', 23)], step3: [104, 104, mid('Cart', 23)], step4: [104, 104, mid('Address', 22, INK)], step5: [104, 104, mid('Paid', 23)],
};

// All of them on one sheet. Returns the sheet and where each face lies on it (0 to 1).
export function sheet(pictures, k) {
  const W = Math.round(1364 * k), list = Object.entries(FACES).sort((a, b) => b[1][1] - a[1][1]), at = {}; let x = 0, y = 0, row = 0;
  for (const [n, [w, h]] of list) { if (x + w + 4 > 1364) { x = 0; y += row + 4; row = 0; } at[n] = [x + 2, y + 2, w, h]; x += w + 4; row = Math.max(row, h); }
  const H = Math.ceil((y + row + 4) * k), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  for (const [n, [w, h, draw]] of list) { c.save(); c.setTransform(k, 0, 0, k, at[n][0] * k, at[n][1] * k); c.beginPath(); c.rect(-1, -1, w + 2, h + 2); c.clip(); draw(c, w, h, pictures); c.restore(); }
  for (const n in at) { const [a, b, w, h] = at[n]; at[n] = [(a * k) / W, (b * k) / H, (w * k) / W, (h * k) / H]; }
  return { cv, at };
}
