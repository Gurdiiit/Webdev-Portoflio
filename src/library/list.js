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
  { id: 'buying', name: 'Buying', line: 'From the first press to checkout. The offers here are made up.' },
  { id: 'asking', name: 'Asking first', line: 'For customers who want to talk before they pay.' },
  { id: 'reach', name: 'Always in reach', line: 'What stays with a customer down the whole page.' },
  { id: 'team', name: 'Behind the counter', line: 'What your team works in. The numbers are made up.' },
  { id: 'materials', name: 'Materials and drawings', line: 'What makes each store look like itself.' },
];

export const ELEMENTS = [
  /* ---------- buttons and controls ---------- */
  {
    id: 'main-button', group: 'buttons', name: 'Main button', first: true, lay: 'band', tall: [112, 250],
    does: 'Gives a little under the thumb, so the customer knows the press counted.',
    also: 'call to action, cta, add to cart, shop now',
    more: [
      'It goes down in 80 milliseconds and takes longer to come back, the way a real button does.',
      'Woodizm Studio’s is one picture of walnut that ends in blue resin. The glint that crosses it is CSS.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'icon-buttons', group: 'buttons', name: 'Icon buttons', tall: [170, 210],
    does: 'Big enough for a thumb, and they keep count of what is saved and what is in the cart.',
    also: 'wishlist, heart, search, bag, badge, counter',
    more: ['None is smaller than 44 pixels, whatever the drawing inside it measures.'],
    in: ['khadi-india', 'shiva-opticals', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'quantity', group: 'buttons', name: 'Quantity picker', tall: [170, 210],
    does: 'Change how many, and the price changes with it.',
    also: 'stepper, number, plus minus',
    more: [
      'The price rolls from the old total to the new one on a spring.',
      'At Chothu Ram Sant Ram the number can be typed too, up to 999. Nobody presses plus two hundred times.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio', 'chothu-ram-sant-ram'],
  },
  {
    id: 'tabs', group: 'buttons', name: 'Tabs and chips', tall: [320, 320],
    does: 'One press changes what is shown, and the page stays where it was.',
    also: 'switch, toggle, segmented control',
    more: ['Shiva Opticals’ marker runs on a spring. Press twice quickly and it turns round from where it is, without a jump.'],
    in: ['shiva-opticals', 'khadi-india', 'tanjore'],
  },
  {
    id: 'day-night', group: 'buttons', name: 'Day and night switch', tall: [426, 430],
    does: 'One press turns everything dark, for people who browse in bed.',
    also: 'dark mode, light mode, theme, display, preferences, tips',
    more: [
      'Both looks are on the page, and the one underneath is inert, so the keyboard can’t wander into it. At Shiva Opticals the new one opens as a circle from the button you pressed.',
      'At Chothu Ram Sant Ram the dark comes down like the visor of a welder’s mask. A second switch takes the tips away from people who know the catalogue.',
      'In the Daybreak Dashboard one switch turns five screens, because all five take their colours from one list.',
    ],
    in: ['shiva-opticals', 'chothu-ram-sant-ram', 'daybreak-dashboard'],
  },

  /* ---------- first look ---------- */
  {
    id: 'first-banner', group: 'first-look', name: 'First banner', lay: 'wide', tall: [600, 640],
    does: 'Says what the store sells and gives the customer one thing to press.',
    also: 'hero, opening, landing, motion',
    more: [
      'Khadi India’s runs on GSAP. DrawSVG pulls the thread and MotionPath carries the needle.',
      'On a phone it is a film of the same thing. The live one asks for more memory than an iPhone can spare.',
      'Safari wants video in pieces and our host sends it whole, so the film is fetched first and played from a blob.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'scroll-story', group: 'first-look', name: 'A story told by scrolling', lay: 'wide', tall: [640, 700],
    does: 'The scroll opens the leaf, walks into the café and ends at a table to book.',
    also: 'scrollytelling, parallax, motion, scene, gsap, brand story, film',
    more: [
      'Each story is a GSAP timeline from 0 to 100. The scroll, the bar, the chapters and a finger across the picture all turn that one number.',
      'The four scenes are photographs, two textures and three drawings. None of them is a film, so they stay sharp and can run backwards.',
      'For people who ask for less motion the scene stands still, and the chapters still turn it.',
    ],
    added: '2027-01-01',
    in: ['tanjore'],
  },
  {
    id: 'story-slides', group: 'first-look', name: 'Story slides', lay: 'wide', tall: [800, 690],
    does: 'Four reasons to buy take turns at the top of the shop, each with its product and price.',
    also: 'slider, slideshow, carousel, hero, banner, campaign, autoplay, arch, story',
    more: [
      'The clock stops while somebody reads: with the mouse over it, the keyboard in it, or on pause.',
      'The thread under each name is the clock. It is sewn for as long as the slide stays.',
    ],
    added: '2027-01-01',
    in: ['khadi-india'],
  },
  {
    id: 'poster-wall', group: 'first-look', name: 'Moving wall of pictures', lay: 'wide', tall: [700, 600],
    does: 'Shows a whole range at once, and every picture opens its product.',
    also: 'gallery, marquee, grid, posters, banners, columns, scrolling, campaign',
    more: ['Three columns pass each other, stop for the pointer and hurry a little when the page is scrolled.'],
    added: '2027-01-01',
    in: ['khadi-india'],
  },
  {
    id: 'garland', group: 'first-look', name: 'Products on a thread', lay: 'wide', tall: [560, 600],
    does: 'Best sellers hang on a thread, and a push sets them swinging.',
    also: 'hero, carousel, swing, physics',
    more: [
      'Every card is a pendulum with its own weight, and each one pulls a little on the next.',
      'Once they all hang still, the physics stops until something touches them.',
    ],
    in: ['khadi-india'],
  },
  {
    id: 'top-line', group: 'first-look', name: 'Line above the header', lay: 'cards', tall: [150, 170],
    does: 'One line above everything, for free delivery, a code or a festival.',
    also: 'announcement bar, marquee, ticker, offer, free delivery',
    more: ['Khadi India’s moves in CSS alone, and holds still under a pointer or a thumb so it can be read.'],
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'picture-frames', group: 'first-look', name: 'Picture frames', lay: 'cards', tall: [360, 400],
    does: 'Pictures sit in the store’s own shape: an arch, a polaroid, a stitched edge.',
    also: 'image, photo, mask, arch, polaroid',
    more: [
      'Khadi India’s arch is a clip path, so any picture fits it without being cut first. The bottle is multiplied into the cloth, which makes its white background disappear.',
      'Woodizm Studio’s polaroid can be picked up. It gives less the further you pull, and a spring takes it home.',
    ],
    in: ['khadi-india', 'tanjore', 'woodizm-studio', 'shiva-opticals'],
  },
  {
    id: 'brand-row', group: 'first-look', name: 'Row of brands', lay: 'wide', tall: [204, 204],
    does: 'The names a customer came looking for, right under the first banner.',
    also: 'logos, marquee, brand strip',
    more: [
      'A flick carries as far as its speed says, then settles on a name.',
      'Tab to a name that is out of sight and the row brings it in.',
      'Under Chothu Ram Sant Ram’s thirteen brands lies a caliper. Its jaw shows which ones are in view, and pulling it moves the row.',
    ],
    in: ['shiva-opticals', 'chothu-ram-sant-ram'],
  },
  {
    id: 'no-blank', group: 'first-look', name: 'No blank screens', lay: 'cards', tall: [360, 360],
    does: 'A page shows its own shape while it loads, and the second time it is just there.',
    also: 'loading, skeleton, spinner, speed, cache, fast, performance',
    more: ['The shapes are the page itself with its words hidden, so nothing moves when the figures come in.'],
    in: ['daybreak-dashboard'],
  },

  /* ---------- menus ---------- */
  {
    id: 'header', group: 'menus', name: 'Header that makes room', lay: 'wide', tall: [520, 600],
    does: 'Stays at the top and gets smaller, so the products keep the screen.',
    also: 'navigation, sticky header, top bar',
    more: [
      'Shiva Opticals’ slims after 64 pixels of scroll and grows back at 24. The gap between the two is what stops it flickering.',
      'Tanjore’s follows the scroll itself. One CSS variable runs from 0 to 1, and the height, the logo and the buttons all read it.',
      'Under Woodizm Studio’s the hairline turns into the edge of a board, and blue resin runs along it as far as the page has been read.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'woodizm-studio'],
  },
  {
    id: 'mega-menu', group: 'menus', name: 'Mega menu', lay: 'pan', tall: [560, 580],
    does: 'Everything the store sells, one press from any page.',
    also: 'dropdown, navigation, categories',
    more: [
      'It opens on a press and shuts with Escape, so a finger or a keyboard gets the same menu as a mouse.',
      'On hover it waits 320 milliseconds before it closes, because people cut corners on the way to the last column.',
      'Going from one list to the next swaps what is inside. The opening doesn’t play again.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram'],
  },
  {
    id: 'phone-menu', group: 'menus', name: 'Phone menu', lay: 'phones', tall: [640, 660],
    does: 'The whole store under one thumb, without leaving the page.',
    also: 'mobile, hamburger, drawer, navigation',
    more: ['At Shiva Opticals and Chothu Ram Sant Ram a list opens right where it was pressed, and the one before it folds away.'],
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'links', group: 'menus', name: 'Breadcrumbs and links', tall: [180, 200],
    does: 'Shows a customer where they are, and the way back.',
    also: 'breadcrumb, text link, back',
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'empty-screens', group: 'menus', name: 'When there is nothing there', lay: 'cards', tall: [520, 520],
    does: 'Turns a lost page or an empty basket into a way back to the shop.',
    also: '404, page not found, empty cart, empty state, no results, wishlist, error page',
    more: [
      'Every one of them says what happened in the store’s own voice, and offers one next step.',
      'They are worth the time: a customer who sees one is closest to leaving.',
    ],
    added: '2027-01-01', in: ['khadi-india', 'shiva-opticals', 'tanjore', 'woodizm-studio'],
  },
  {
    id: 'footer', group: 'menus', name: 'Footer', lay: 'wide', tall: [620, 470],
    does: 'Where people scroll to for the hours, the address and the policies.',
    also: 'bottom of the page, contact, opening hours, address, policies, newsletter',
    more: [
      'Shiva Opticals’ own line stands there as an eye chart. It comes into focus row by row while the foot of the page comes in.',
      'Khadi India’s gold hem is sewn stitch by stitch when a customer gets there.',
    ],
    in: ['tanjore', 'khadi-india', 'shiva-opticals'],
  },

  /* ---------- finding a product ---------- */
  {
    id: 'search', group: 'finding', name: 'Search as you type', lay: 'cards', tall: [520, 460],
    does: 'Answers from the first letters, by name or by product code.',
    also: 'find, autocomplete, sku, suggestions, collection, dishes, tools',
    more: [
      'Chothu Ram Sant Ram’s codes are compared without dashes or spaces. SPMG 0602, spmg-0602 and spmg0602 all find the same insert.',
      'Rows that still fit slide to their new place. The hidden ones leave the tab order.',
      'Woodizm Studio’s whole collection hangs on one wall. What does not match leaves it, and the pieces that are left come closer.',
    ],
    in: ['tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'filters', group: 'finding', name: 'Filters', lay: 'wide', tall: [700, 600],
    does: 'Shows how many are left before a customer presses, so no filter leads to an empty page.',
    also: 'facets, sort, narrow, brand, shape, herb, kind, price, menu, family',
    more: [
      'Each number is worked out with the other filters taken into account, so it is exactly what a press would give. At 0 it can’t be pressed.',
      'What stays glides to its new place, which lets the eye follow it.',
      'At Khadi India, Tanjore and Woodizm Studio nothing leaves a hole behind. The fewer are left, the larger they stand.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'woodizm-studio'],
  },
  {
    id: 'compare', group: 'finding', name: 'Compare side by side', lay: 'wide', tall: [700, 640],
    does: 'Puts up to four products next to each other, with the same fact on the same line.',
    also: 'comparison, versus, table, specifications, side by side, decide',
    more: [
      'Take one out and the others close the gap.',
      'On a phone two stand side by side, and a swipe brings the next two.',
    ],
    added: '2027-01-01',
    in: ['shiva-opticals', 'chothu-ram-sant-ram'],
  },
  {
    id: 'shop-by', group: 'finding', name: 'Shop by need', lay: 'cards', tall: [470, 480],
    does: 'For customers who know the herb or the frame shape they want, and no product names.',
    also: 'concern, ingredient, shape, category, herb',
    more: ['Shiva Opticals’ shapes are plain SVG lines that draw themselves. Where there is a photograph of that shape, the real frame takes over.'],
    in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'range-tiles', group: 'finding', name: 'Pictures into each range', lay: 'wide', tall: [716, 500],
    does: 'Large pictures that lead into a range, for everyone who is not searching for one product.',
    also: 'categories, collections, banners, promo, tiles, category grid',
    more: [
      'The whole picture is one link, so there is nothing small to aim for on a phone.',
      'At Khadi India each tile is made of what it leads to: a photo, gold cloth, or soaps whose thread comes undone when you point at them.',
    ],
    added: '2027-01-01', in: ['khadi-india', 'woodizm-studio', 'shiva-opticals'],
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
    more: ['In the Khadi India theme the thread under the row is tied to the scroll in CSS alone, with animation-timeline.'],
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'section-heading', group: 'finding', name: 'Section headings', lay: 'cards', tall: [230, 240],
    does: 'Says what comes next, and links to all of it.',
    also: 'title, heading, view all, ruler',
    in: ['khadi-india', 'tanjore', 'woodizm-studio'],
  },

  /* ---------- product page ---------- */
  {
    id: 'product-pictures', group: 'product', name: 'Product pictures', lay: 'cards', tall: [470, 500],
    does: 'Every picture of the product, a swipe apart.',
    also: 'gallery, images, thumbnails, zoom',
    more: ['A quick flick turns the picture however short it is. A slow drag has to pass half way.'],
    in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'colour-picker', group: 'product', name: 'Colour picker', lay: 'wide', tall: [560, 500],
    does: 'Pick a colour and the picture changes to the one that will arrive.',
    also: 'variant, swatch, option, size',
    more: [
      'All three pictures are taken from the same spot, so the new colour can be wiped across the old one.',
      'It waits until the next picture is decoded. The wipe never starts on an empty frame.',
    ],
    in: ['shiva-opticals'],
  },
  {
    id: 'fold-away', group: 'product', name: 'Fold-away details', lay: 'cards', tall: [400, 400],
    does: 'Long answers stay folded until they are wanted, so the buy button stays close.',
    also: 'accordion, faq, details, expand',
    more: [
      'The height runs on a spring, and an answer can’t be reached by keyboard until it is open.',
      'One opens at a time, which keeps the buy button from drifting away.',
    ],
    in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'facts', group: 'product', name: 'Facts at a glance', lay: 'cards', tall: [300, 310],
    does: 'What people ask at the counter, answered in one small table.',
    also: 'specifications, table, details, measurements',
    more: ['At Chothu Ram Sant Ram diameter, material, fit, size, pack, grade and pitch each have a field of their own. The filters read the same fields.'],
    in: ['khadi-india', 'shiva-opticals', 'chothu-ram-sant-ram'],
  },
  {
    id: 'ingredients', group: 'product', name: 'What’s inside', lay: 'wide', tall: [520, 480],
    does: 'Every herb by name, next to a drawing of it, for customers who read the label first.',
    also: 'ingredients, herbs, composition',
    more: ['Each drawing is split where the pen lifts, and the lines draw one after another.'],
    in: ['khadi-india'],
  },
  {
    id: 'how-to', group: 'product', name: 'How to use it', lay: 'wide', tall: [760, 660],
    does: 'Answers “how do I use this?” in three steps, with the product one press away.',
    also: 'steps, guide, instructions, routine, tutorial, tabs, timeline',
    more: ['The steps are text, so they can be read out, searched and changed in the shop’s own editor.'],
    added: '2027-01-01',
    in: ['khadi-india'],
  },

  /* ---------- trust ---------- */
  {
    id: 'ratings', group: 'trust', name: 'Star ratings', tall: [280, 300],
    does: 'What other customers thought, right where a new one is deciding.',
    also: 'reviews, stars, score, feedback',
    more: ['It is a radio group: the arrow keys move along the stars, and a screen reader says how many.'],
    in: ['khadi-india'],
  },
  {
    id: 'badges', group: 'trust', name: 'Tags and seals', tall: [250, 260],
    does: 'Says best seller, paraben free or sold out on the picture, where it gets read.',
    also: 'badge, label, sticker, sale, sold out',
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'origin', group: 'trust', name: 'Who is behind it', tall: [260, 260],
    does: 'Where the store is and how long it has been there, for someone ordering the first time.',
    also: 'about, address, made in, since, heritage',
    in: ['khadi-india', 'shiva-opticals', 'chothu-ram-sant-ram'],
  },
  {
    id: 'privacy-choice', group: 'trust', name: 'Privacy choice', lay: 'cards', tall: [620, 600],
    does: 'Asks before anything extra is remembered, and no is as easy to press as yes.',
    also: 'cookie banner, consent, dpdp, gdpr, cookies, tracking',
    more: [
      'The line at the foot of the page brings the card back, with the last choice still in it.',
      'It says what each choice is for, in words a customer knows.',
    ],
    added: '2027-01-01',
    in: ['shiva-opticals', 'chothu-ram-sant-ram'],
  },

  /* ---------- buying ---------- */
  {
    id: 'sticky-cart', group: 'buying', name: 'Sticky cart', lay: 'wide', tall: [600, 620],
    does: 'The product and its button stay in reach, however far the customer reads.',
    also: 'sticky add to cart, buy bar, fixed bar, price, enquiry',
    more: [
      'It comes in when the page’s own button has gone under the header, and leaves when that button is back.',
      'The page and the bar share one count, so they can’t disagree.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'chothu-ram-sant-ram'],
  },
  {
    id: 'cart-drawer', group: 'buying', name: 'Cart drawer', lay: 'wide', tall: [640, 640],
    does: 'The cart opens over the page, so nobody loses their place.',
    also: 'side cart, mini cart, bag, basket, checkout',
    more: [
      'Swipe it out, press Escape or press the dark part. The keyboard goes back to the button that opened it.',
      'At Khadi India it is part of the theme, with no cart app to pay for.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'woodizm-studio'],
  },
  {
    id: 'added-note', group: 'buying', name: 'Added to cart note', lay: 'cards', tall: [280, 280],
    does: 'Says it went in, then gets out of the way.',
    also: 'toast, notification, confirmation, snackbar',
    more: ['It stays for three seconds, and the clock stops while the pointer rests on it.'],
    in: ['woodizm-studio', 'shiva-opticals'],
  },
  {
    id: 'pincode', group: 'buying', name: 'Delivery by pincode', lay: 'cards', tall: [440, 450],
    does: 'Answers “does it come to me?” on the product page, before anyone has to ask.',
    also: 'pincode, postcode, delivery check, cash on delivery, returns, assurances, shipping',
    more: [
      'Takes six digits and nothing else, so a typing slip is caught before the order is placed.',
      'Cash on delivery and returns stand right under it: the two questions that come next.',
    ],
    added: '2027-01-01', in: ['khadi-india'],
  },
  {
    id: 'goes-with', group: 'buying', name: 'Goes well with it', lay: 'wide', tall: [704, 580],
    does: 'Offers the step that is missing, and says why it fits.',
    also: 'upsell, cross-sell, recommendations, related products, routine, bundle, suggestions',
    more: [
      'The choice follows a rule the store can read: the next step first, then a shared herb, then the price.',
      'Never two products for the same step, and never one that is in the cart already.',
      'Shiva Opticals keeps the frames that were looked at within reach, and only if the visitor allowed it.',
    ],
    added: '2027-01-01', in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'free-delivery', group: 'buying', name: 'Free delivery bar', lay: 'cards', tall: [280, 280],
    does: 'Shows how much more makes delivery free.',
    also: 'shipping, progress, threshold, upsell',
    in: ['khadi-india'],
  },
  {
    id: 'offer-code', group: 'buying', name: 'Offer code', lay: 'cards', tall: [280, 280],
    does: 'One press copies the code and the next one puts it in.',
    also: 'coupon, discount, promo, voucher',
    more: ['Small letters and a stray space are forgiven: the code is tidied before it is checked.'],
    in: ['khadi-india'],
  },
  {
    id: 'kits', group: 'buying', name: 'Kits', lay: 'cards', tall: [440, 440],
    does: 'A set tied together and bought with one press.',
    also: 'bundle, combo, gift set',
    in: ['khadi-india'],
  },

  /* ---------- asking first ---------- */
  {
    id: 'one-enquiry', group: 'asking', name: 'One enquiry for many products', lay: 'wide', tall: [660, 640],
    does: 'Collect ten products, send one message.',
    also: 'quote, enquiry tray, b2b, wholesale, rfq, catering, event, party',
    more: [
      'What you typed stays while tools are added or taken out.',
      'At Tanjore the dishes you pick land on a banana leaf. The leaf folds over them, and the parcel is one message to the café.',
      'The catalogue at Chothu Ram Sant Ram is a WooCommerce plugin of our own, apart from the theme, so the look can change without touching a product.',
    ],
    in: ['chothu-ram-sant-ram', 'tanjore'],
  },
  {
    id: 'ask-for-a-day', group: 'asking', name: 'Asking for a day', lay: 'wide', tall: [680, 590],
    does: 'The customer says when and what, and knows the day is fixed only when the store agrees.',
    also: 'booking, appointment, date, calendar, visit, catering, gathering, eye test',
    more: [
      'Shiva Opticals’ form takes no day that has passed, and a mistake is named beside its field.',
      'Tanjore’s card fills itself from the pictures, and turns over into a brief with the blanks marked.',
    ],
    added: '2027-01-01',
    in: ['tanjore', 'shiva-opticals'],
  },
  {
    id: 'enquiry-status', group: 'asking', name: 'Where an enquiry stands', lay: 'wide', tall: [720, 560],
    does: 'The customer opens their account and sees how far it is, without calling to ask.',
    also: 'order status, progress, account, portal, conversation, reply',
    more: [
      'At Chothu Ram Sant Ram the team picks the step and can add a note the customer reads.',
      'Tanjore keeps the whole conversation under the enquiry, and the badge says whose turn it is.',
    ],
    added: '2027-01-01',
    in: ['chothu-ram-sant-ram', 'tanjore'],
  },
  {
    id: 'newsletter', group: 'asking', name: 'Letters by e-mail', lay: 'cards', tall: [600, 590],
    does: 'Keeps the door open to a visitor who likes the store and is not buying today.',
    also: 'newsletter, email, sign-up, subscribe, mailing list, envelope, field notes',
    more: [
      'Says what is missing, such as the @, instead of “invalid address”.',
      'Khadi India’s letter begins with the name you type. Shiva Opticals’ frame is complete when the address is.',
    ],
    added: '2027-01-01', in: ['khadi-india', 'shiva-opticals'],
  },
  {
    id: 'whatsapp', group: 'asking', name: 'WhatsApp button', lay: 'cards', tall: [336, 310],
    does: 'Opens WhatsApp with the message already started.',
    also: 'chat, message, contact, click to chat',
    more: ['The first line is written from the tool and the quantity, or from what the question is about.'],
    in: ['chothu-ram-sant-ram', 'tanjore'],
  },
  {
    id: 'chat', group: 'asking', name: 'Chat for common questions', lay: 'cards', tall: [540, 540],
    does: 'Hours, menu and catering, answered from the café’s own list.',
    also: 'chatbot, faq, assistant, help',
    more: ['There is no AI in it. A typed question is matched to the café’s own answers, and when none fits it says so and asks for an enquiry instead.'],
    in: ['tanjore'],
  },
  {
    id: 'form-fields', group: 'asking', name: 'Form fields', lay: 'cards', tall: [430, 430],
    does: 'The label never disappears, and a mistake is pointed out next to the field it is in.',
    also: 'input, form, label, error, checkbox, consent',
    more: [
      'A field is checked when you leave it. Once it is wrong it is checked on every key, and the message goes the moment it is right.',
      'The message is tied to its field, so a screen reader reads the two together.',
    ],
    in: ['khadi-india', 'chothu-ram-sant-ram', 'tanjore'],
  },

  /* ---------- always in reach ---------- */
  {
    id: 'floating-tray', group: 'reach', name: 'Floating tray', lay: 'cards', tall: [420, 440],
    does: 'Cart, wishlist and WhatsApp follow the thumb down the page.',
    also: 'dock, bottom bar, tab bar, floating button',
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram'],
  },
  {
    id: 'back-to-top', group: 'reach', name: 'Back to the top', lay: 'cards', tall: [420, 440],
    does: 'Shows how far down the page a customer is, and one press goes back up.',
    also: 'scroll, progress, reading ring, scroll to top',
    more: [
      'Shiva Opticals’ ring is one SVG line, and the length of its dash is how far you have read.',
      'At Tanjore a sprig of curry leaves grows up the side of the page, and folds away on the way back.',
      'At Chothu Ram Sant Ram the button rolls out from behind the other three once the page has moved, and back in at the top.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram'],
  },
  {
    id: 'page-guide', group: 'reach', name: 'A guide on every page', lay: 'wide', tall: [600, 540],
    does: 'Answers what a customer wonders on this page, and waits behind a tab the rest of the time.',
    also: 'help, tips, onboarding, tour, assistant, mascot, tooltip',
    more: [
      'He has five tips for each kind of page, and says hello only once.',
      'Whoever has heard enough can switch him to essential alerts in the account.',
    ],
    added: '2027-01-01',
    in: ['chothu-ram-sant-ram'],
  },

  /* ---------- behind the counter ---------- */
  {
    id: 'day-line', group: 'team', name: 'The day in one sentence', lay: 'wide', tall: [600, 560],
    does: 'The first line says what matters this morning and what still needs somebody.',
    also: 'dashboard, headline, summary, goal, greeting, kpi, clinic, restaurant, wholesaler, agency',
    more: [
      'The sun is the week’s goal. Its height, its figure and the warmth of the sky are one number.',
      'Each trade is a few lines of text in one file, so a new one needs no design.',
    ],
    in: ['daybreak-dashboard'],
  },
  {
    id: 'number-cards', group: 'team', name: 'Number cards', lay: 'wide', tall: [560, 330],
    does: 'Sales, channels and the two things that need a look, read in one glance.',
    also: 'dashboard, kpi, figures, cards, sparkline, chart, alerts, tasks, report',
    more: [
      'All three cards read the same figures, so dealing with one thing moves every number it touches.',
      'Each digit is a reel with the ten digits on it twice, which lets a 9 roll on to 0 without going back.',
    ],
    in: ['daybreak-dashboard'],
  },
  {
    id: 'brief', group: 'team', name: 'A brief that plays itself', lay: 'wide', tall: [600, 560],
    does: 'The Monday meeting in three short chapters, with no slides to make.',
    also: 'report, presentation, story, slides, summary, chart, dashboard',
    more: [
      'The clock runs only while the brief can be seen, so nobody scrolls back to find it over.',
      'The sun is the head of the line and travels along it as it is drawn.',
    ],
    in: ['daybreak-dashboard'],
  },
  {
    id: 'sales-map', group: 'team', name: 'Every product on one map', lay: 'wide', tall: [620, 560],
    does: 'Bigger sells more. Orange is falling, and one press tells you why.',
    also: 'dashboard, treemap, heat map, chart, analytics, stock, inventory, report',
    more: [
      'The tiles are worked out for the room there is, each one as close to a square as it can be.',
      'When a reason opens, the map makes room and all ten find a new place.',
    ],
    in: ['daybreak-dashboard'],
  },
  {
    id: 'one-filter', group: 'team', name: 'One filter for every chart', lay: 'wide', tall: [640, 420],
    does: 'Pick a product and the total, the share, the channels and the days all follow.',
    also: 'dashboard, chart, graph, ring, bars, analytics, report, segment',
    more: ['The total, the share and the channels all come from one small table. Press twice quickly and the charts turn round from where they are.'],
    in: ['daybreak-dashboard'],
  },
  {
    id: 'missing-file', group: 'team', name: 'Missing file check', lay: 'wide', tall: [610, 480],
    does: 'Shows which days have not come in yet. Drop the file and every page counts them.',
    also: 'upload, drag and drop, import, excel, spreadsheet, data, reconciliation, erp',
    more: [
      'The file swings with the hand that carries it, because its angle is the speed of the drag.',
      'Press it and it goes in by itself, so it works from a keyboard too.',
    ],
    in: ['daybreak-dashboard'],
  },
  {
    id: 'design-kit', group: 'team', name: 'One setting, every button', lay: 'wide', tall: [730, 660],
    does: 'Change a colour or a material once, and every page of the shop follows.',
    also: 'design system, theme settings, brand kit, tokens, colour palette, dark mode, buttons, shopify',
    more: [
      'One button can have a look of its own. The others keep theirs, and one press brings it back.',
      'It works out how well the text reads on the chosen colour, so nobody has to guess.',
    ],
    added: '2027-01-01',
    in: ['tanjore', 'woodizm-studio'],
  },

  /* ---------- materials and drawings ---------- */
  {
    id: 'textures', group: 'materials', name: 'Materials', lay: 'band', tall: [170, 340],
    does: 'Cloth, glass, clay, steel and wood. Each store is built from what it sells.',
    also: 'texture, background, surface, fabric',
    more: [
      'Each Khadi India cloth is one small picture of the weave that repeats without a seam. The ivory one is 9 KB.',
      'The second row is what goes into the jars: neem, honey, rose, saffron, soap nut and sandalwood.',
    ],
    in: ['khadi-india', 'shiva-opticals', 'tanjore', 'chothu-ram-sant-ram', 'woodizm-studio'],
  },
  {
    id: 'drawings', group: 'materials', name: 'Drawings', lay: 'cards', tall: [420, 440],
    does: 'Drawn line by line for one store. No other store has them.',
    also: 'illustration, icon, svg, kolam, herbs, line art',
    more: ['Tanjore’s kolam is a single line that goes round every dot, and then its twin.'],
    in: ['khadi-india', 'tanjore', 'shiva-opticals'],
  },
  {
    id: 'stitches', group: 'materials', name: 'Running stitch', lay: 'wide', tall: [260, 260],
    does: 'A line of thread runs round the buttons and cards, as if one hand had sewn the whole store.',
    also: 'border, dashed, outline, thread, needle',
    more: [
      'A whole number of stitches is fitted to the outline, so the last one meets the first.',
      'The usual way to draw a line in uses up its dashes. Here the dash pattern itself grows, one stitch at a time.',
      'The needle reads its place and its angle from the path.',
    ],
    in: ['khadi-india'],
  },
];
