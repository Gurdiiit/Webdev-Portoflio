// The words of version 2, ready to import. One file for all three versions.
// Made from home.md (draft 9) and shared.md (draft 7) and checked against them line by line.
// Change the order freely. For another wording, ask the content thread: the same words are on
// the Work, Solutions and Contact pages. Visible text uses curly quotes, so check that the
// fonts you ship contain ’ “ ” and ·.
export const NAME = 'Daybreak Labs';
export const LINKS = { linkedin: 'https://www.linkedin.com/in/gurdit-s-444726118', github: 'https://github.com/Gurdiiit' };

// word: what the lime button adds after “Let’s talk” while that group is on screen.
// ask: what its link carries to /contact/.
export const GROUPS = [
  { id: 'websites', name: 'Stores and websites', line: 'What your customers see', items: ['store', 'landing', 'website'], shows: 'khadi', word: 'websites', ask: '?side=websites' },
  { id: 'tools', name: 'Business software', line: 'What your team works in', items: ['dashboard', 'systems', 'automation'], shows: 'daybreak', word: 'software', ask: '?side=tools' },
  { id: 'marketing', name: 'Marketing engineering', line: 'For a new site or the one you have', items: ['seo', 'speed', 'conversion'], shows: 'crsr', word: 'marketing', ask: '?side=marketing' },
];

// short: under the name in the menu. get: what the client gets. pain: the problem, in owners’
// words. word: after “Let’s talk”. wish and under: the keys of the third opening.
export const SOLUTIONS = {
  store: { name: 'Shopify stores', short: 'Open with your products already in', get: 'Opens with your products, photos, prices and policies already in.', pain: 'You’re fixing the store at midnight instead of running the business.', word: 'stores', wish: 'New orders', under: 'Shopify store' },
  landing: { name: 'Landing pages', short: 'One offer, for an ad or a launch', get: 'The page says what the ad said, and asks for one thing.', pain: 'The ads get clicks and the phone stays quiet.', word: 'landing pages', wish: 'New sign-ups', under: 'Landing page' },
  website: { name: 'Agency and company websites', short: 'For studios, restaurants and manufacturers', get: 'Says what you do in one screen, and anyone in the office can change it.', pain: 'The website looks old and nobody in the office can change it.', word: 'websites', wish: 'A new client calling', under: 'Agency or company website' },
  dashboard: { name: 'Dashboards and task trackers', short: 'Sales, stock and open tasks on one screen', get: 'Sales, stock and open tasks on one screen, fed by your own files.', pain: 'Every report starts with five files.', word: 'dashboards', wish: 'Yesterday’s numbers', under: 'Dashboard' },
  systems: { name: 'CRM, ERP and HRMS', short: 'Customers, orders, stock and staff together', get: 'Customers, orders, stock, leave and pay in one system, set up around your team.', pain: 'Nobody remembers who promised the customer what.', word: 'systems', wish: 'Everything in one place', under: 'CRM, ERP or HRMS' },
  automation: { name: 'Automation and AI', short: 'Reports, reminders and data entry, done', get: 'An order is typed once and the rest fills itself in. AI writes the draft, a person approves it.', pain: 'Someone types the same order into three places.', word: 'automation', wish: 'The busywork done', under: 'Automation and AI' },
  seo: { name: 'SEO', short: 'Get found for what you sell', get: 'Titles, pages and product data written for what your customers type into Google.', pain: 'People search for what you sell and land on someone else.', word: 'SEO' },
  speed: { name: 'Speed and checkout', short: 'A shorter wait and a shorter way to pay', get: 'We find what slows the store down, take it out and shorten the checkout.', pain: 'You’ve been told nothing can be done about the speed.', word: 'speed' },
  conversion: { name: 'Conversion tracking', short: 'See where visitors leave', get: 'Every step to the checkout is counted, so the page that loses the most people gets fixed first.', pain: 'You get visitors, but they don’t buy.', word: 'tracking', wish: 'More visitors buying', under: 'SEO, speed, tracking' },
};
for (const s of Object.values(SOLUTIONS)) s.talk = `Let’s talk ${s.word}`;
// The last key of the third opening, beside the seven above that have a wish.
export const OTHER = { id: 'other', wish: 'Something else', under: 'Tell us' };

// page: its address, /work/<page>/. No status on any project.
export const PROJECTS = [
  { id: 'khadi', page: 'khadi-india', plate: 'store', kind: 'Herbal and beauty store', client: 'Khadi India', line: 'A shopper on a phone never has to scroll back up to buy.' },
  // A measured result. Word for word, and never with a company near it.
  { id: 'daybreak', page: 'daybreak-dashboard', plate: 'dash', kind: 'Sales dashboard', client: 'Daybreak Dashboard', line: 'Weekly reports went from 60 hours to 5.' },
  { id: 'shiva', page: 'shiva-opticals', plate: 'shiva', kind: 'Eyewear store', client: 'Shiva Opticals', line: 'Out of 520 frames, the exact one they picked is the one in the cart.' },
  { id: 'tanjore', page: 'tanjore', plate: 'tanjore', kind: 'Restaurant website', client: 'Tanjore', line: 'The menu answers a search, and the chat answers the rest.' },
  { id: 'crsr', page: 'chothu-ram-sant-ram', plate: 'crsr', kind: 'Industrial catalogue', client: 'Chothu Ram Sant Ram', line: 'A buyer with half a product code finds the tool and sends one enquiry for the lot.' },
  { id: 'woodizm', page: 'woodizm-studio', plate: 'woodizm', kind: 'Home and decor store', client: 'Woodizm Studio', line: 'The old store’s 27 products came across with their photos and prices.' },
];
export const DEMO_NOTE = 'The numbers in this demo are made up.'; // under any demo that can be played

const FULL = 'We build online stores, websites and business software, with the marketing engineering that takes people from search to checkout.';
export const OPENING = {
  light: { title: ['One of these lights', 'is your next customer.'], still: 'Someone is looking for what you sell.', small: FULL, talk: 'Let’s talk', more: 'Follow it' },
  sides: { title: ['Looking good', 'is the easy half.'], small: 'We build online stores, websites and business software. Most of our work goes into the other half: search, speed, checkout and tracking.', talk: 'Let’s talk', more: 'See the work' },
  drop: { title: ['What do you want', 'to wake up to?'], small: FULL, talk: 'Let’s talk', more: 'See the work' },
};

// The stops of the first opening.
export const STOPS = [
  ['search', 'Search', 'Found on Google'], ['load', 'First load', 'Loads on weak signal'], ['photo', 'Product', 'Size, shade, in stock'],
  ['buy', 'Sticky cart', 'Buy stays in reach'], ['pay', 'Checkout', 'No account needed'], ['bar', 'Dashboard', 'Counted before breakfast'],
];
// The backs of the second.
export const BACKS = { title: 'Titled the way people search', photo: 'Sized for their phone', shade: 'Knows what’s in stock', buy: 'Follows them down the page', press: 'Every tap is counted', order: 'Lands in your dashboard' };

// Headings and the line under each.
export const HEADS = {
  work: ['Work', 'Five websites and a sales dashboard. Open any of them and look around.'],
  solutions: ['Solutions', 'Nine things you can ask us for. Good looks come with all of them.'],
  picked: ['Solutions', 'Your pick opens first. The other eight are right below.'], // the third version
  first: 'Before any code, we go through your competitors’ sites as a customer would. You choose from a working preview.', // the Solutions page only, under the nine
  path: ['First load to checkout', 'Most stores lose people somewhere on this path. These are the stops we work on.'],
  after: 'And after the order? Business software.', // the quiet link after the eighth stop
};
export const MENU = {
  unsure: 'Not sure which one? Tell us the problem.', solutions: 'All nine solutions',
  workLine: 'Five websites and a sales dashboard.', work: 'All work', open: 'Menu', close: 'Close',
};

// First load to checkout: versions 2 and 3. In version 1 the opening walks it.
export const PATH = [
  ['google', 'Found on Google', 'Each page is titled the way your customers search.'], ['load', 'First load', 'Photos are sized for the phone, and anything heavy waits its turn.'],
  ['menu', 'Menu and search', 'They reach the product by need, size, brand or code.'], ['product', 'Product page', 'It answers what people ask at the counter: size, shade, delivery, returns.'],
  ['sticky', 'Sticky cart', 'When the buy button scrolls away, a small one takes its place.'], ['checkout', 'Checkout', 'Surprise costs and forced sign-ups are top reasons people leave. We take both out.'],
  ['whatsapp', 'WhatsApp', 'For people who want to ask before they pay. The message is already started.'], ['tracking', 'Tracking', 'Every stop is counted, so you can see where people leave.'],
];

export const ENDING = {
  light: 'Good morning.<br>What are we building?', sides: 'What are we building?', drop: 'Let’s talk about yours.',
  keys: [['A store or website', '?side=websites'], ['Business software', '?side=tools'], ['SEO, speed or tracking', '?side=marketing'], ['Not sure yet', '?need=other']],
  or: 'Or message:', who: 'Daybreak Labs is run by Gurdit Singh.', about: 'About Gurdit',
};

export const SMALL = {
  project: { open: 'Open project', back: 'Back to Work', end: 'Want one like this?', next: 'Next project', play: 'Play', pause: 'Pause' },
  missing: { title: 'This page isn’t here.', line: 'The address may be mistyped, or the page has moved.', home: 'Back to the start', work: 'See the work' },
  // send: quiet, beside the form’s Send. link: last in the footer, to /contact/#privacy, where title and text stand.
  privacy: { send: 'Nothing is sent until you press Send.', link: 'Privacy', at: '/contact/#privacy', title: 'Your details', text: 'What you type stays in this tab until you press Send. Then it comes to me through your own WhatsApp or mail app, and I use it to answer you and plan the work. The site sets no cookies. Want a message deleted? Tell me.' },
  home: 'Daybreak Labs, home', tab: 'opens in a new tab', // for screen readers
};

// Title and description of every page.
export const PAGES = {
  home: { at: '/', title: 'Daybreak Labs · Online stores, websites, business software', line: 'We build Shopify stores, websites, dashboards and business software, set them up to be found on Google, and count every step to checkout.', shared: 'Daybreak Labs · What did your website do last night?' },
  solutions: { at: '/solutions/', title: 'Solutions: stores, software, SEO and speed · Daybreak Labs', line: 'Shopify stores, landing pages, websites, dashboards, CRM, ERP, HRMS, automation, SEO, speed and tracking. Find the problem that sounds like yours.' },
  work: { at: '/work/', title: 'Work: five websites and a sales dashboard · Daybreak Labs', line: 'A herbal store, an eyewear store, a restaurant, an industrial catalogue, a decor store and a sales dashboard. Open any of them and press things.' },
  elements: { at: '/elements/', title: 'Elements: menus, carts, filters and dashboards · Daybreak Labs', line: 'Sticky carts, mega menus, filters, enquiry trays and dashboard charts from our projects. Press any of them and see what it does.' },
  about: { at: '/about/', title: 'About Gurdit Singh · Daybreak Labs', line: 'Gurdit Singh builds online stores, websites and the software that runs them: development, speed, cart and checkout, SEO, conversion tracking, dashboards and automation.' },
  contact: { at: '/contact/', title: 'Contact · Daybreak Labs', line: 'Tell Gurdit what you need: a store, a website, business software, SEO or speed. Three answers are enough, and your message writes itself.' },
  'khadi-india': { at: '/work/khadi-india/', title: 'Khadi India, herbal and beauty store · Daybreak Labs', line: 'A Shopify store with a menu by herb and need, quick add, a cart that opens over the page and a buy bar that follows the shopper down.' },
  'daybreak-dashboard': { at: '/work/daybreak-dashboard/', title: 'Daybreak Dashboard, sales dashboard · Daybreak Labs', line: 'Every sales channel on one screen, the day in one sentence and the reason a number moved. Weekly reports went from 60 hours to 5.' },
  'shiva-opticals': { at: '/work/shiva-opticals/', title: 'Shiva Opticals, eyewear store · Daybreak Labs', line: '520 frames to browse by shape and compare side by side. The exact colour stays with the shopper from the list to the cart.' },
  tanjore: { at: '/work/tanjore/', title: 'Tanjore, restaurant website · Daybreak Labs', line: 'A WordPress website with a menu you can search, a chat that answers from the café’s own FAQs, and forms for catering and franchise.' },
  'chothu-ram-sant-ram': { at: '/work/chothu-ram-sant-ram/', title: 'Chothu Ram Sant Ram, industrial catalogue · Daybreak Labs', line: 'Buyers search by product code, filter by seven specifications and send one enquiry for everything they need.' },
  'woodizm-studio': { at: '/work/woodizm-studio/', title: 'Woodizm Studio, home and decor store · Daybreak Labs', line: 'Wood and resin pieces with filters, sorting and a bag that adds up. All 27 products came across from the old store.' },
};
