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
    does: 'Gives a little under the thumb, so the customer knows the press counted.',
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
    does: 'Change how many, and the price changes with it.',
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

  /* ---------- first look ---------- */
  {
    id: 'first-banner', group: 'first-look', name: 'First banner', lay: 'wide', tall: [600, 640],
    does: 'Says what the store sells and gives the customer one thing to press.',
    also: 'hero, opening, landing, motion',
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'garland', group: 'first-look', name: 'Products on a thread', lay: 'wide', tall: [560, 600],
    does: 'Best sellers hang on a thread, and a push sets them swinging.',
    also: 'hero, carousel, swing, physics',
    in: ['khadi-india'],
  },
  {
    id: 'top-line', group: 'first-look', name: 'Line above the header', lay: 'cards', tall: [150, 170], show: false,
    does: 'One line above everything, for free delivery, a code or a festival.',
    also: 'announcement bar, marquee, ticker, offer, free delivery',
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'picture-frames', group: 'first-look', name: 'Picture frames', lay: 'cards', tall: [360, 400], show: false,
    does: 'Pictures sit in the store’s own shape: an arch, a polaroid, a stitched edge.',
    also: 'image, photo, mask, arch, polaroid',
    in: ['khadi-india', 'tanjore', 'woodizm-studio', 'shiva-opticals'],
  },
  {
    id: 'brand-row', group: 'first-look', name: 'Row of brands', lay: 'wide', tall: [150, 150], show: false,
    does: 'The names a customer came looking for, right under the first banner.',
    also: 'logos, marquee, brand strip',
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
  {
    id: 'phone-menu', group: 'menus', name: 'Phone menu', lay: 'phones', tall: [640, 660],
    does: 'The whole store under one thumb, without leaving the page.',
    also: 'mobile, hamburger, drawer, navigation',
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'links', group: 'menus', name: 'Breadcrumbs and links', tall: [180, 200], show: false,
    does: 'Shows a customer where they are, and the way back.',
    also: 'breadcrumb, text link, back',
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'footer', group: 'menus', name: 'Footer', lay: 'wide', tall: [560, 440], show: false,
    does: 'Where people scroll to for the hours, the address and the policies.',
    also: 'bottom of the page, contact, opening hours',
    in: ['tanjore', 'khadi-india'],
  },

  /* ---------- finding a product ---------- */
  {
    id: 'search', group: 'finding', name: 'Search as you type', lay: 'cards', tall: [440, 460],
    does: 'Answers from the first letters, by name or by product code.',
    also: 'find, autocomplete, sku, suggestions',
    in: ['tanjore', 'chothu-ram-sant-ram'],
  },
  {
    id: 'filters', group: 'finding', name: 'Filters', lay: 'wide', tall: [620, 600],
    does: 'Shows how many are left before a customer presses, so no filter leads to an empty page.',
    also: 'facets, sort, narrow, brand, shape',
    in: ['shiva-opticals'],
  },
  {
    id: 'shop-by', group: 'finding', name: 'Shop by need', lay: 'cards', tall: [470, 480], show: false,
    does: 'For customers who know the herb or the frame shape they want, and no product names.',
    also: 'concern, ingredient, shape, category, herb',
    in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'product-card', group: 'finding', name: 'Product card with quick add', lay: 'cards', tall: [540, 540],
    does: 'A customer who is sure can buy straight from the list.',
    also: 'tile, grid, quick add, add to cart',
    in: ['khadi-india', 'shiva-opticals', 'chothu-ram-sant-ram'],
  },
  {
    id: 'product-row', group: 'finding', name: 'Row of products', lay: 'wide', tall: [530, 570],
    does: 'A whole range in one row, by swipe, by drag or by arrow.',
    also: 'carousel, slider, scroller',
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'section-heading', group: 'finding', name: 'Section headings', lay: 'cards', tall: [230, 240], show: false,
    does: 'Says what comes next, and links to all of it.',
    also: 'title, heading, view all, ruler',
    in: ['khadi-india', 'tanjore', 'woodizm-studio'],
  },

  /* ---------- product page ---------- */
  {
    id: 'product-pictures', group: 'product', name: 'Product pictures', lay: 'cards', tall: [470, 500], show: false,
    does: 'Every picture of the product, a swipe apart.',
    also: 'gallery, images, thumbnails, zoom',
    in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'colour-picker', group: 'product', name: 'Colour picker', lay: 'wide', tall: [560, 500], show: false,
    does: 'Pick a colour and the picture changes to the one that will arrive.',
    also: 'variant, swatch, option, size',
    in: ['shiva-opticals'],
  },
  {
    id: 'fold-away', group: 'product', name: 'Fold-away details', lay: 'cards', tall: [400, 400], show: false,
    does: 'Long answers stay folded until they are wanted, so the buy button stays close.',
    also: 'accordion, faq, details, expand',
    in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'facts', group: 'product', name: 'Facts at a glance', lay: 'cards', tall: [300, 310], show: false,
    does: 'What people ask at the counter, answered in one small table.',
    also: 'specifications, table, details, measurements',
    in: ['khadi-india', 'shiva-opticals', 'chothu-ram-sant-ram'],
  },
  {
    id: 'ingredients', group: 'product', name: 'What’s inside', lay: 'wide', tall: [520, 480], show: false,
    does: 'Every herb by name, next to a drawing of it, for customers who read the label first.',
    also: 'ingredients, herbs, composition',
    in: ['khadi-india'],
  },

  /* ---------- trust ---------- */
  {
    id: 'ratings', group: 'trust', name: 'Star ratings', tall: [280, 300], show: false,
    does: 'What other customers thought, right where a new one is deciding.',
    also: 'reviews, stars, score, feedback',
    in: ['khadi-india'],
  },
  {
    id: 'badges', group: 'trust', name: 'Tags and seals', tall: [250, 260], show: false,
    does: 'Says best seller, paraben free or sold out on the picture, where it gets read.',
    also: 'badge, label, sticker, sale, sold out',
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'origin', group: 'trust', name: 'Who is behind it', tall: [260, 260], show: false,
    does: 'Where the store is and how long it has been there, for someone ordering the first time.',
    also: 'about, address, made in, since, heritage',
    in: ['khadi-india', 'shiva-opticals', 'chothu-ram-sant-ram'],
  },

  /* ---------- buying ---------- */
  {
    id: 'sticky-cart', group: 'buying', name: 'Sticky cart', lay: 'wide', tall: [620, 620], show: false,
    does: 'Price and buy button stay in reach, however far the customer reads.',
    also: 'sticky add to cart, buy bar, fixed bar',
    in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'cart-drawer', group: 'buying', name: 'Cart drawer', lay: 'wide', tall: [640, 640], show: false,
    does: 'The cart opens over the page, so nobody loses their place.',
    also: 'side cart, mini cart, bag, basket, checkout',
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'added-note', group: 'buying', name: 'Added to cart note', lay: 'cards', tall: [280, 280], show: false,
    does: 'Says it went in, then gets out of the way.',
    also: 'toast, notification, confirmation, snackbar',
    in: ['woodizm-studio', 'shiva-opticals'],
  },
  {
    id: 'free-delivery', group: 'buying', name: 'Free delivery bar', lay: 'cards', tall: [280, 280], show: false,
    does: 'Shows how much more makes delivery free.',
    also: 'shipping, progress, threshold, upsell',
    in: ['khadi-india'],
  },
  {
    id: 'offer-code', group: 'buying', name: 'Offer code', lay: 'cards', tall: [280, 280], show: false,
    does: 'One press copies the code and the next one puts it in.',
    also: 'coupon, discount, promo, voucher',
    in: ['khadi-india'],
  },
  {
    id: 'kits', group: 'buying', name: 'Kits', lay: 'cards', tall: [440, 440], show: false,
    does: 'A set tied together and bought with one press.',
    also: 'bundle, combo, gift set',
    in: ['khadi-india'],
  },

  /* ---------- asking first ---------- */
  {
    id: 'one-enquiry', group: 'asking', name: 'One enquiry for many products', lay: 'wide', tall: [660, 640], show: false,
    does: 'Collect ten products, send one message.',
    also: 'quote, enquiry tray, b2b, wholesale, rfq',
    in: ['chothu-ram-sant-ram'],
  },
  {
    id: 'whatsapp', group: 'asking', name: 'WhatsApp button', lay: 'cards', tall: [300, 300], show: false,
    does: 'Opens WhatsApp with the message already started.',
    also: 'chat, message, contact, click to chat',
    in: ['chothu-ram-sant-ram', 'tanjore'],
  },
  {
    id: 'chat', group: 'asking', name: 'Chat for common questions', lay: 'cards', tall: [540, 540], show: false,
    does: 'Hours, menu and catering, answered from the café’s own list.',
    also: 'chatbot, faq, assistant, help',
    in: ['tanjore'],
  },
  {
    id: 'form-fields', group: 'asking', name: 'Form fields', lay: 'cards', tall: [430, 430], show: false,
    does: 'The label never disappears, and a mistake is pointed out next to the field it is in.',
    also: 'input, form, label, error, checkbox, consent',
    in: ['khadi-india', 'chothu-ram-sant-ram', 'tanjore'],
  },

  /* ---------- always in reach ---------- */
  {
    id: 'floating-tray', group: 'reach', name: 'Floating tray', lay: 'cards', tall: [420, 440], show: false,
    does: 'Cart, wishlist and WhatsApp follow the thumb down the page.',
    also: 'dock, bottom bar, tab bar, floating button',
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram'],
  },
  {
    id: 'back-to-top', group: 'reach', name: 'Back to the top', lay: 'cards', tall: [420, 440], show: false,
    does: 'Shows how far down the page a customer is, and one press goes back up.',
    also: 'scroll, progress, reading ring',
    in: ['khadi-india', 'shiva-opticals', 'tanjore'],
  },

  /* ---------- materials and drawings ---------- */
  {
    id: 'textures', group: 'materials', name: 'Materials', lay: 'band', tall: [150, 340], show: false,
    does: 'Cloth, glass, clay, steel and wood. Each store is built from what it sells.',
    also: 'texture, background, surface, fabric',
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'drawings', group: 'materials', name: 'Drawings', lay: 'cards', tall: [420, 440], show: false,
    does: 'Drawn line by line for one store. No other store has them.',
    also: 'illustration, icon, svg, kolam, herbs, line art',
    in: ['khadi-india', 'tanjore', 'shiva-opticals'],
  },
  {
    id: 'stitches', group: 'materials', name: 'Running stitch', lay: 'wide', tall: [260, 260], show: false,
    does: 'A line of thread runs round the buttons and cards, as if one hand had sewn the whole store.',
    also: 'border, dashed, outline, thread, needle',
    in: ['khadi-india'],
  },
];
