// The work behind each project: how it was made, what it took and what it is made with. It closes a
// project page, under everything a client needs, and it is also for people who come from the résumé.
//
// Drop-in for src/browse/detail.js. In `how`, a string is a line of text and an object is a tile for
// createBehind (src/sites/behind.js): `line` speaks to a client, `by` is one small line for someone
// who builds software. `did` is the list "What it took". The dashboard's own words stay in
// src/sites/daybreak.words.js. Change this file together with section 1 of in-detail.md.
export const DETAIL_PAGE = { title: 'The work behind it', job: 'The job', how: 'How it was made', did: 'What it took', made: 'Made with', result: 'Result' };

export const DETAIL = {
  'khadi-india': {
    job: 'This herbal range was one tab out of ten on a marketplace. It needed a store of its own.',
    how: [
      'We read five rival stores first. All of them sold on discounts and claims, so this one opens with the maker’s story.',
      { title: 'Nine problems first', line: 'We went through the marketplace as a customer and wrote down nine problems, each with what to do instead.', by: 'Site audit: search titles, load time, phone layout' },
      { title: 'Four openings, one kept', line: 'All four were built and tried in the browser. The one that stayed unties like a parcel.', by: 'GSAP ScrollTrigger, DrawSVG, about 720 inline SVGs' },
      { title: 'Fewer apps to pay for', line: 'The menu, cart, buy bar, wishlist and pincode check are part of the theme. Only reviews and shipping need an app.', by: 'Custom Liquid sections, JSON templates' },
      { title: 'Small changes don’t need us', line: 'Photos, words and offers change in Shopify’s own editor.', by: 'Section settings and blocks' },
      { title: 'A spare copy, always', line: 'Changes go on a copy of the theme first, and the version before is kept.', by: 'Working theme, rollback theme' }],
    did: ['Competitor analysis', 'Site audit', 'Store design', 'Shopify theme', 'Products, photos and prices', 'Policy, FAQ and story pages'],
    made: ['Shopify Online Store 2.0', 'Liquid', 'JavaScript', 'GSAP', 'SVG'],
  },
  'shiva-opticals': {
    job: 'With 520 frames, the easiest mistake is the wrong colour in the cart.',
    how: [
      'It is built on Dawn, Shopify’s own theme, with our code on top. A frame keeps its name, photo and colour code from the list to the cart.',
      { title: 'Nothing extra to download', line: 'The header, the tray and the day and night switch run on a few small files written for this store.', by: 'Vanilla JavaScript modules, no library' },
      { title: 'The owner can change it', line: 'Move a section, swap a photo or rewrite a line in Shopify’s own editor.', by: 'Online Store 2.0 sections and settings' },
      { title: '46 checks', line: 'The theme goes through 46 checks of our own, then through Shopify’s.', by: 'Theme Check with no errors' }],
    did: ['Store design', 'Shopify theme', 'Pages by shape, wearer and brand', 'Cart and buy bar', 'Day and night looks', 'Testing'],
    made: ['Shopify Online Store 2.0', 'Dawn', 'Liquid', 'JavaScript', 'CSS'],
  },
  tanjore: {
    job: 'Show the food and the room, and keep the menu, the address and catering one press away.',
    how: [
      'On a delivery app, the layout and the photos belong to someone else. Here the café has both, and a menu of its own.',
      { title: 'Seven pages the café can edit', line: 'They are made of the blocks WordPress comes with. There is no page builder to learn or pay for.', by: 'Block theme, native blocks, PHP' },
      { title: '80 dishes, nine groups', line: 'Guests type a name or press a group, from breakfast to coffee.', by: 'Menu search, category chips' },
      { title: 'Three kinds of request', line: 'Catering, franchise and a visit each have their own form.', by: 'Enquiry flows, WhatsApp links' },
      { title: 'Down to the smallest phones', line: 'Checked on screens as narrow as 320 pixels.', by: '20 runtime checks, browser review' }],
    did: ['Website design', 'WordPress theme', '80 dishes entered', 'Enquiry forms', 'Chat with the café’s own answers', 'Testing'],
    made: ['WordPress block theme', 'PHP', 'JavaScript', 'CSS'],
  },
  'chothu-ram-sant-ram': {
    job: 'A buyer of cutting tools arrives with half a product code and a long list.',
    how: [
      'Prices here depend on the quantity and the pack. That is why the site ends in an enquiry and has no checkout.',
      { title: 'A near match is the wrong tool', line: 'Diameter, material, fit, size, pack, grade and pitch each have a field of their own.', by: 'Structured specifications, seven filters' },
      { title: 'Theme and catalogue apart', line: 'The look can change without touching a single product.', by: 'Own theme and own plugin on WooCommerce' },
      { title: 'Six fields and a yes', line: 'The enquiry asks six things, and asks for consent before anything is sent.', by: 'Enquiry form, consent boxes, privacy notice' }],
    did: ['Product research', 'Catalogue structure', 'WordPress theme', 'Catalogue plugin', 'Search and filters', 'Enquiry form and consent'],
    made: ['WordPress', 'WooCommerce', 'PHP', 'JavaScript'],
  },
  'woodizm-studio': {
    job: 'A new Shopify store for wood and resin pieces, without typing the catalogue in again.',
    how: [
      'Two coaster sets open the store. They are an easier first order than a table.',
      { title: 'Two looks, one switch', line: 'Both were built as working pages, and one press changes between them.', by: 'Two complete art directions' },
      { title: 'A button made of the work', line: 'The main button is a photograph of a walnut slab that ends in blue resin.', by: 'One image, hover light in CSS' }],
    did: ['Store design, twice', 'Product data carried over', 'Home, shop, product and bag', 'Filter and sort'],
    made: ['JavaScript', 'CSS', 'Product data from the old store'],
  },
};
