// The work behind each project, for people who know the trade: what the job was, how it was
// done and what it is made with. It closes a project page, under everything a client needs.
// Words: section 1 of /mnt/project-files/v2/content/in-detail.md. No employer, no status.
export const DETAIL_PAGE = { title: 'The work behind it', job: 'The job', how: 'How it was made', made: 'Made with', result: 'Result' };

export const DETAIL = {
  'khadi-india': {
    job: 'A herbal brand that sold from a marketplace page needed a store of its own.',
    how: [
      'We read five rival stores first. All of them sold on discounts and claims, so this one opens with the maker’s story.',
      'Four openings were built and one was kept.',
      'The menu, cart, buy bar, wishlist and pincode check are written into the theme, and only reviews and shipping need an app.',
      'The cloth and stitching are drawn in code, about 720 small drawings.'],
    made: ['Shopify Online Store 2.0', 'Liquid', 'JavaScript', 'GSAP', 'SVG'],
  },
  'daybreak-dashboard': {
    big: 'The morning report writes itself before the first meeting.',
    job: 'Every week someone downloaded a file from each marketplace and built the report by hand.',
    how: [
      'One person took it from the first questions to a working pilot.',
      'Five screens, one filter. Pick a brand or a product and every chart follows.',
      'Files are reviewed before they count. A wrong column or a missing day is named first.',
      'Each page loads what it needs and keeps what it already has.',
      'Tests in a real browser found nine kinds of button too small for a thumb. All nine were fixed.',
      'A test copy came first, then the pilot, against checks agreed beforehand.'],
    result: 'Weekly reports went from 60 hours to 5.',
    made: ['React', 'TypeScript', 'TanStack Query', 'Radix', 'Python', 'FastAPI', 'PostgreSQL', 'Playwright'],
  },
  'shiva-opticals': {
    job: 'With 520 frames, the easiest mistake is the wrong colour in the cart.',
    how: [
      'Each colour has its own name and photo, and both travel from the list to the cart.',
      'Frames open by shape, wearer or brand, and two can be compared to the millimetre.',
      'Sections, photos and words can be changed in Shopify’s own editor.',
      'The theme passes 46 checks of our own, and Shopify’s Theme Check finds no errors in it.'],
    made: ['Shopify Online Store 2.0 on Dawn', 'Liquid', 'JavaScript without a library'],
  },
  tanjore: {
    job: 'Show the food and the room, and keep the menu, the address and catering one press away.',
    how: [
      'Seven pages made of WordPress’s own blocks, so the café can change them without a developer.',
      'The menu holds 80 dishes and can be searched.',
      'Catering, franchise and visits have a form each.',
      'It passes 20 checks and holds together down to a 320 px screen.'],
    made: ['WordPress block theme', 'JavaScript', 'CSS'],
  },
  'chothu-ram-sant-ram': {
    job: 'A buyer of cutting tools arrives with half a product code and a long list.',
    how: [
      'Search takes part of a code.',
      'Seven specifications narrow the range, diameter and grade included.',
      'Everything they pick goes into one tray and leaves as one enquiry.'],
    made: ['WordPress', 'WooCommerce', 'JavaScript'],
  },
  'woodizm-studio': {
    job: 'A new Shopify store for wood and resin pieces, without typing the catalogue in again.',
    how: [
      'All 27 products came across with their photos and prices.',
      'We made two looks to choose from.',
      'The bag adds up as the count changes, and the range sorts by type and price.'],
    made: ['JavaScript', 'CSS', 'Product data from the old store'],
  },
};
