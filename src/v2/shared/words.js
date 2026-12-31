// The words of version 2, in one place. All three directions use them. They come from the
// content plan (home.md, draft 6); change the order freely, not the wording.
export const NAME = 'Daybreak Labs';
export const LINKS = { linkedin: 'https://www.linkedin.com/in/gurdit-s-444726118', github: 'https://github.com/Gurdiiit' };

export const GROUPS = [
  { id: 'websites', name: 'Stores and websites', line: 'What your customers see', items: ['store', 'landing', 'website'], shows: 'khadi' },
  { id: 'tools', name: 'Business software', line: 'What your team works in', items: ['dashboard', 'systems', 'automation'], shows: 'daybreak' },
  { id: 'marketing', name: 'Marketing engineering', line: 'For a new site or the one you have', items: ['seo', 'speed', 'conversion'], shows: 'crsr' },
];

export const SOLUTIONS = {
  store: { name: 'Shopify stores', short: 'Open with your products already in', get: 'Opens with your products, photos, prices and policies already in.', pain: "You're fixing the store at midnight instead of running the business.", talk: "Let's talk stores", wish: 'New orders', under: 'Shopify store' },
  landing: { name: 'Landing pages', short: 'One offer, for an ad or a launch', get: 'One offer and one button, for an ad, a launch or an event.', pain: 'The ads get clicks and the phone stays quiet.', talk: "Let's talk landing pages", wish: 'New sign-ups', under: 'Landing page' },
  website: { name: 'Agency and company websites', short: 'For studios, restaurants and manufacturers', get: 'Says what you do in one screen, then gets people to call.', pain: 'The website looks old and nobody in the office can change it.', talk: "Let's talk websites", wish: 'A new client calling', under: 'Agency or company website' },
  dashboard: { name: 'Dashboards and task trackers', short: 'Sales, stock and open tasks on one screen', get: 'Sales, stock and open tasks on one screen, fed by your own files.', pain: 'Every report starts with five files.', talk: "Let's talk dashboards", wish: "Yesterday's numbers", under: 'Dashboard' },
  systems: { name: 'CRM, ERP and HRMS', short: 'Customers, orders, stock and staff together', get: 'Customers, orders, stock, leave and pay in one system, set up around your team.', pain: 'Nobody remembers who promised the customer what.', talk: "Let's talk systems", wish: 'Everything in one place', under: 'CRM, ERP or HRMS' },
  automation: { name: 'Automation and AI', short: 'Reports, reminders and data entry, done', get: 'Reports, reminders and data entry run by themselves. A person approves what AI writes.', pain: 'Someone types the same order into three places.', talk: "Let's talk automation", wish: 'The busywork done', under: 'Automation and AI' },
  seo: { name: 'SEO', short: 'Get found for what you sell', get: 'Titles, pages and product data written for what your customers type into Google.', pain: 'People search for what you sell and land on someone else.', talk: "Let's talk SEO" },
  speed: { name: 'Speed and checkout', short: 'A shorter wait and a shorter way to pay', get: 'We find what slows the store down, take it out and shorten the checkout.', pain: "You've been told nothing can be done about the speed.", talk: "Let's talk speed" },
  conversion: { name: 'Conversion tracking', short: 'See where visitors leave', get: 'Every step to the checkout is counted, so the page that loses the most people gets fixed first.', pain: "You get visitors, but they don't buy.", talk: "Let's talk tracking", wish: 'More visitors buying', under: 'SEO, speed, tracking' },
};

// `plate` is its picture in src/v2/city/plates
export const PROJECTS = [
  { id: 'khadi', plate: 'store', kind: 'Herbal and beauty store', client: 'Khadi India', line: 'The menu starts with your hair or your skin, and the buy bar stays in reach.' },
  { id: 'daybreak', plate: 'dash', kind: 'Sales dashboard', client: 'Daybreak Dashboard', line: 'Every sales channel on one screen, with the reason a number moved.' },
  { id: 'shiva', plate: 'shiva', kind: 'Eyewear store', client: 'Shiva Opticals', line: 'Browse by shape, compare frames, and the colour you picked is the colour in the cart.' },
  { id: 'tanjore', plate: 'tanjore', kind: 'Restaurant website', client: 'Tanjore', line: 'Search the whole menu, ask when the kitchen closes, or send a catering enquiry.' },
  { id: 'crsr', plate: 'crsr', kind: 'Industrial catalogue', client: 'Chothu Ram Sant Ram', line: 'Find a tool by its specification, then send one enquiry for all of them.' },
  { id: 'woodizm', plate: 'woodizm', kind: 'Home and decor store', client: 'Woodizm Studio', line: 'Filter the pieces, fill the bag and see the total as you go.' },
];

export const OPENING = {
  light: { title: ['One of these lights', 'is your next customer.'], still: 'Someone is looking for what you sell.', small: 'We build online stores, websites and business software, with the marketing engineering that takes people from search to checkout.' },
  sides: { title: ['Looking good', 'is the easy half.'], small: 'We build online stores, websites and business software. Most of our work goes into the other half: search, speed, checkout and tracking.' },
  drop: { title: ['What do you want', 'to wake up to?'], small: 'We build online stores, websites and business software, with the marketing engineering that takes people from search to checkout.' },
};

// the stops of the first opening
export const STOPS = [
  ['search', 'Search', 'Found on Google'], ['load', 'First load', 'Loads on weak signal'], ['photo', 'Product', 'Size, shade, in stock'],
  ['buy', 'Sticky cart', 'Buy stays in reach'], ['pay', 'Checkout', 'No account needed'], ['bar', 'Dashboard', 'Counted before breakfast'],
];
// the backs of the second
export const BACKS = { title: 'Titled the way people search', photo: 'Sized for their phone', shade: "Knows what's in stock", buy: 'Follows them down the page', press: 'Every tap is counted', order: 'Lands in your dashboard' };

export const PATH = [
  ['google', 'Found on Google', 'Each page is titled the way your customers search.'], ['load', 'First load', 'Photos are sized for the phone, and anything heavy waits its turn.'],
  ['menu', 'Menu and search', 'They reach the product by need, size, brand or code.'], ['product', 'Product page', 'It answers what people ask at the counter: size, shade, delivery, returns.'],
  ['sticky', 'Sticky cart', 'When the buy button scrolls away, a small one takes its place.'], ['checkout', 'Checkout', 'Surprise costs and forced sign-ups are top reasons people leave. We take both out.'],
  ['whatsapp', 'WhatsApp', 'For people who want to ask before they pay. The message is already started.'], ['tracking', 'Tracking', 'Every stop is counted, so you can see where people leave.'],
];

export const ENDING = {
  light: 'Good morning.<br>What are we building?', sides: 'What are we building?', drop: "Let's talk about yours.",
  keys: [['A store or website', '?side=websites'], ['Business software', '?side=tools'], ['SEO, speed or tracking', '?side=marketing'], ['Not sure yet', '?need=other']],
};
