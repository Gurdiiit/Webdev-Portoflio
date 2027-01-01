// Every word and every choice of the contact form. Nothing here knows how the form looks or
// works, so a question can be reworded, added or dropped in this file alone.
//
//   name   what the visitor reads
//   short  the same name where there is little room: on a key, in a switch
//   say    how the same answer reads inside the message, which is written for them
//   note   a second, quieter line under a choice

export { person } from './person.js';

const products = {
  label: 'How many products?',
  choices: [
    { id: 'under50', name: 'Under 50', say: 'under 50 products' },
    { id: 'to200', name: '50 to 200', say: '50 to 200 products' },
    { id: 'to1000', name: '200 to 1,000', say: '200 to 1,000 products' },
    { id: 'over1000', name: 'Over 1,000', say: 'over 1,000 products' },
    { id: 'unsure', name: 'Not sure yet' },
  ],
};
const pages = {
  label: 'How many pages?',
  choices: [
    { id: 'one', name: 'Just one', say: 'one page' },
    { id: 'few', name: '2 to 5', say: '2 to 5 pages' },
    { id: 'more', name: '6 to 15', say: '6 to 15 pages' },
    { id: 'many', name: 'Over 15', say: 'over 15 pages' },
    { id: 'unsure', name: 'Not sure yet' },
  ],
};
const people = {
  label: 'Who will use it?',
  choices: [
    { id: 'me', name: 'Just me', say: 'just me using it' },
    { id: 'small', name: 'Up to 10 people', say: 'up to 10 people using it' },
    { id: 'team', name: '10 to 50 people', say: '10 to 50 people using it' },
    { id: 'company', name: 'Over 50 people', say: 'over 50 people using it' },
    { id: 'unsure', name: 'Not sure yet' },
  ],
};

const visits = {
  label: 'How many visits a month?',
  choices: [
    { id: 'under1k', name: 'Under 1,000', say: 'under 1,000 visits a month' },
    { id: 'to10k', name: '1,000 to 10,000', say: '1,000 to 10,000 visits a month' },
    { id: 'to100k', name: '10,000 to 100,000', say: '10,000 to 100,000 visits a month' },
    { id: 'over100k', name: 'Over 100,000', say: 'over 100,000 visits a month' },
    { id: 'unsure', name: 'Not sure' },
  ],
};

// The nine solutions, and the way out. The ids are also the anchors on the Solutions page
// and the ?need= in every link that leads here. A kind with `tell` is a problem the visitor
// has: it goes into the message as a sentence of its own.
export const needs = {
  store: {
    side: 'websites', name: 'Shopify store', say: 'a Shopify store',
    ask: 'New, or a change?', size: products,
    kinds: [
      { id: 'new', name: 'A new store', say: 'a new Shopify store' },
      { id: 'redesign', name: 'A redesign', say: 'a redesign of our Shopify store' },
      { id: 'move', name: 'Moving to Shopify', say: 'our store moved to Shopify' },
      { id: 'fix', name: 'A fix', say: 'something fixed on our Shopify store' },
    ],
  },
  landing: {
    side: 'websites', name: 'Landing page', say: 'a landing page',
    ask: 'What is the page for?', size: pages,
    kinds: [
      { id: 'product', name: 'A product or offer', say: 'a landing page for a product or offer' },
      { id: 'campaign', name: 'An ad campaign', say: 'a landing page for an ad campaign' },
      { id: 'launch', name: 'A launch', say: 'a landing page for a launch' },
    ],
  },
  website: {
    side: 'websites', name: 'Agency or company website', short: 'Agency or company site', say: 'a website',
    ask: 'Who is the website for?', size: pages,
    kinds: [
      { id: 'agency', name: 'An agency', say: 'a website for our agency' },
      { id: 'company', name: 'A company', say: 'a website for our company' },
      { id: 'personal', name: 'A personal brand', say: 'a website for my personal brand' },
    ],
  },
  dashboard: {
    side: 'tools', name: 'Dashboard or task tracker', say: 'a dashboard or task tracker',
    ask: 'Which one?', size: people,
    kinds: [
      { id: 'dashboard', name: 'A dashboard', note: 'Sales, stock and ads on one screen', say: 'a dashboard' },
      { id: 'reports', name: 'Marketplace reports', note: 'From the files you download', say: 'reports across our marketplaces' },
      { id: 'tracker', name: 'A task tracker', note: 'Who does what, by when', say: 'a task tracker' },
    ],
  },
  systems: {
    side: 'tools', name: 'CRM, ERP or HRMS', say: 'a CRM, ERP or HRMS',
    ask: 'Which system?', size: people,
    kinds: [
      { id: 'crm', name: 'A CRM', note: 'Customers and enquiries', say: 'a CRM' },
      { id: 'erp', name: 'An ERP', note: 'Orders, stock and money', say: 'an ERP' },
      { id: 'hrms', name: 'An HRMS', note: 'Staff, leave and pay', say: 'an HRMS' },
    ],
  },
  automation: {
    side: 'tools', name: 'Automation or AI', say: 'some work automated',
    ask: 'Which kind?', size: people,
    kinds: [
      { id: 'workflow', name: 'A repeat job', note: 'Reports, reminders, checks', say: 'a repeat job automated' },
      { id: 'sync', name: 'Two tools in step', note: 'Sheet, store and stock agree', say: 'our tools kept in step' },
      { id: 'ai', name: 'An AI assistant', note: 'It drafts, you approve', say: 'an AI assistant' },
    ],
  },
  seo: {
    side: 'marketing', name: 'SEO', say: 'help with SEO',
    ask: 'What goes wrong now?', size: visits,
    kinds: [
      { id: 'missing', name: 'Google does not show us', tell: 'Google does not show us.' },
      { id: 'name', name: 'Only for our own name', tell: 'We only come up for our own name.' },
      { id: 'dropped', name: 'We used to come up', tell: 'We used to come up on Google and now we do not.' },
      { id: 'moving', name: 'We are moving the site', note: 'And want to keep our place', tell: 'We are moving the site and want to keep our place on Google.' },
    ],
  },
  speed: {
    side: 'marketing', name: 'Speed and checkout', say: 'a faster site and checkout',
    ask: 'What goes wrong now?', size: visits,
    kinds: [
      { id: 'slow', name: 'Slow on phones', tell: 'The site is slow on phones.' },
      { id: 'cart', name: 'People fill the cart and leave', tell: 'People fill the cart and leave.' },
      { id: 'checkout', name: 'People stop at checkout', tell: 'People stop at checkout.' },
      { id: 'apps', name: 'Too many apps', tell: 'The store runs on too many apps.' },
    ],
  },
  conversion: {
    side: 'marketing', name: 'Conversion tracking', say: 'conversion tracking',
    ask: 'What goes wrong now?', size: visits,
    kinds: [
      { id: 'visits', name: 'Visits, but few orders', tell: 'We get visits but few orders.' },
      { id: 'match', name: 'The numbers do not match', note: 'Ads say one thing, the store another', tell: 'The ads and the store show different numbers.' },
      { id: 'blind', name: 'I cannot see where people leave', tell: 'I cannot see where people leave.' },
      { id: 'none', name: 'Nothing is counted yet', tell: 'Nothing is counted yet.' },
    ],
  },
  // for those who are not sure yet too: then they are asked to tell it in their own words
  other: { side: null, short: 'Something else, or not sure yet', name: 'Something else', say: 'something that is not on your list' },
};

export const sides = [
  { id: 'websites', name: 'Stores and websites', for: 'What your customers see', needs: ['store', 'landing', 'website'] },
  { id: 'tools', name: 'Business software', for: 'What your team works in', needs: ['dashboard', 'systems', 'automation'] },
  { id: 'marketing', name: 'Marketing engineering', for: 'For a new site or the one you have', needs: ['seo', 'speed', 'conversion'] },
];

// What they have now. The list follows what they need.
export const today = {
  label: 'What do you have now?',
  websites: [
    { id: 'nothing', name: 'Nothing yet', say: 'we are starting from nothing' },
    { id: 'social', name: 'Instagram or WhatsApp', say: 'we sell through Instagram and WhatsApp' },
    { id: 'shopify', name: 'A Shopify store', say: 'we have a Shopify store' },
    { id: 'wordpress', name: 'A WordPress site', say: 'we have a WordPress site' },
    { id: 'market', name: 'Amazon or Flipkart', say: 'we sell on Amazon or Flipkart' },
    { id: 'another', name: 'Another website', say: 'we have a website' },
  ],
  tools: [
    { id: 'nothing', name: 'Nothing yet', say: 'we are starting from nothing' },
    { id: 'sheets', name: 'Spreadsheets', say: 'we run on spreadsheets' },
    { id: 'chat', name: 'WhatsApp groups', say: 'we run on WhatsApp groups' },
    { id: 'paper', name: 'Paper and registers', say: 'we run on paper and registers' },
    { id: 'software', name: 'Other software', say: 'we use other software' },
  ],
  marketing: [
    { id: 'shopify', name: 'A Shopify store', say: 'we have a Shopify store' },
    { id: 'wordpress', name: 'A WordPress site', say: 'we have a WordPress site' },
    { id: 'another', name: 'Another website', say: 'we have a website' },
    { id: 'market', name: 'Amazon or Flipkart', say: 'we sell on Amazon or Flipkart' },
    { id: 'nothing', name: 'Nothing online yet', say: 'we have nothing online yet' },
  ],
};

export const trade = {
  label: 'What do you do?',
  choices: [
    { id: 'fashion', name: 'Clothing and jewellery', say: 'clothing and jewellery' },
    { id: 'food', name: 'Food and restaurants', say: 'food and restaurants' },
    { id: 'home', name: 'Home and furniture', say: 'home and furniture' },
    { id: 'beauty', name: 'Beauty and health', say: 'beauty and health' },
    { id: 'retail', name: 'Another kind of store', say: 'retail' },
    { id: 'supply', name: 'Factory or wholesale', say: 'manufacturing and wholesale' },
    { id: 'services', name: 'Agency or services', say: 'services' },
    { id: 'property', name: 'Property and building', say: 'property and building' },
    { id: 'teach', name: 'School or training', say: 'teaching and training' },
    { id: 'another', name: 'Something else' },
  ],
  // names other pages use for the same answers, so a link can say ?trade=clinic
  aka: { clinic: 'beauty', restaurant: 'food', wholesaler: 'supply', agency: 'services', shop: 'retail', store: 'retail' },
};

// What to put first. For anything customers see, these are the stretches between a search and
// a paid order, in that order, and what is done on each of them.
const path = [
  { id: 'found', name: 'Found on Google', note: 'A page for each thing people search', say: 'being found on Google' },
  { id: 'fast', name: 'Opens fast', note: 'On old phones and slow data too', say: 'opening fast' },
  { id: 'find', name: 'Easy to find a product', note: 'Menu, search, filters, compare', say: 'products that are easy to find' },
  { id: 'buy', name: 'More orders', note: 'Sticky cart, coupons, a short checkout', say: 'more orders' },
  { id: 'ask', name: 'More enquiries', note: 'WhatsApp button, short forms', say: 'more enquiries' },
  { id: 'trust', name: 'People trust it', note: 'Reviews, policies, FAQs', say: 'people trusting it' },
  { id: 'count', name: 'Seeing what works', note: 'Every step counted, first load to checkout', say: 'seeing what works' },
  { id: 'look', name: 'People stop and look', note: 'Brand, motion, 3D', say: 'a site people stop and look at' },
];
export const matters = {
  label: 'What matters most?',
  websites: path,
  marketing: path,
  tools: [
    { id: 'typing', name: 'Nothing typed twice', note: 'Sheets, store and tools kept in step', say: 'nothing typed twice' },
    { id: 'live', name: 'Live numbers', note: 'The same figure for everyone', say: 'live numbers' },
    { id: 'files', name: 'Our Excel files come in', note: 'And are checked for mistakes', say: 'our Excel files coming in' },
    { id: 'access', name: 'Who can see what', note: 'Staff, managers, owners', say: 'who can see what' },
    { id: 'mobile', name: 'Easy on a phone', note: 'For people who are not at a desk', say: 'easy on a phone' },
    { id: 'reports', name: 'Clear reports', note: 'What happened and why, in a few lines', say: 'clear reports' },
    { id: 'connect', name: 'Works with our other apps', note: 'The ones you already use', say: 'working with our other apps' },
  ],
};

export const when = {
  label: 'How soon?',
  choices: [
    { id: 'now', name: 'Right away', short: 'Right away', say: 'as soon as possible', months: [0, 1] },
    { id: 'soon', name: 'In 1 to 2 months', short: '1–2 months', say: 'in 1 to 2 months', months: [1, 2] },
    { id: 'later', name: 'In 3 months or more', short: '3+ months', say: 'in 3 months or more', months: [3, null] },
    { id: 'open', name: 'No rush', short: 'No rush', say: 'no fixed date', months: null },
  ],
};

// The four steps of the budget. The rupee amounts are the ones the form has always used; the
// others are the same amounts at the rates of late December 2026, rounded.
export const budget = {
  label: 'Roughly how much?',
  unsure: 'Not sure yet',
  money: {
    INR: ['Under ₹50,000', '₹50,000 to ₹1.5 lakh', '₹1.5 to 4 lakh', '₹4 lakh and up'],
    USD: ['Under $500', '$500 to $1,600', '$1,600 to $4,300', '$4,300 and up'],
    EUR: ['Under €450', '€450 to €1,400', '€1,400 to €3,700', '€3,700 and up'],
    GBP: ['Under £400', '£400 to £1,200', '£1,200 to £3,200', '£3,200 and up'],
    AED: ['Under AED 2,000', 'AED 2,000 to 6,000', 'AED 6,000 to 16,000', 'AED 16,000 and up'],
  },
};

export const reply = {
  label: 'Reply to me by',
  choices: [
    { id: 'whatsapp', name: 'WhatsApp' },
    { id: 'email', name: 'Email' },
    { id: 'call', name: 'Call' },
  ],
};

export const hours = {
  label: 'Best time to call?',
  choices: [
    { id: 'any', name: 'Any time' },
    { id: 'morning', name: 'Morning', say: 'in the morning' },
    { id: 'afternoon', name: 'Afternoon', say: 'in the afternoon' },
    { id: 'evening', name: 'Evening', say: 'in the evening' },
  ],
};

export const fields = {
  name: { label: 'Your name' },
  business: { label: 'Brand or business' },
  site: { label: 'Website or Instagram', hint: 'If you have one' },
  phone: { label: 'Your number' },
  email: { label: 'Your email' },
  // starters: pressing one writes it into the box, with the cursor where the gap is
  problem: {
    label: 'The problem, or what you have in mind',
    hint: 'In your own words',
    starters: ['Orders get lost in …', 'We type … by hand', 'People visit but …'],
  },
  note: {
    label: 'Anything else?',
    hint: 'A line is plenty',
    starters: ['I like how … looks', 'It has to be live before …', 'The problem right now is …'],
  },
};

// The short form's three questions, and the words around both forms.
export const words = {
  need: 'What do you need?',
  plan: 'When, and how much?',
  tell: 'Tell me about it.', // in its place for those who are not sure what they need
  who: 'Where do I reply?',
  more: 'Pick one or more',
  next: 'Next', skip: 'Skip', back: 'Back', close: 'Close', unset: 'Not chosen yet',
  choose: 'Choose', done: 'Done',
  quick: 'WhatsApp',
  quickLabel: 'Just message Gurdit on WhatsApp',
  allInOne: 'See it all on one page',
  sofar: 'Your answers so far',
  like: (answer, project) => `${answer}, like ${project}`,
  change: 'change',
  step: (n, of) => `${n} of ${of}`,
  carried: 'Your number comes with the message.',
  carriedMail: 'Your address comes with the email.',
  letter: 'Your message',
  edit: 'Edit', rewrite: 'Write it again from my answers',
  empty: 'Your message writes itself here as you answer.',
  send: { whatsapp: 'Send on WhatsApp', email: 'Send', call: 'Send' },
  still: 'Nothing is sent until you press Send.',
  sending: 'Sending',
  copy: 'Copy the message', copied: 'Copied',
  // what the lime button on the page says while something is still missing
  missing: {
    need: 'Next: what you need',
    name: 'Next: your name',
    reply: 'Next: where to reply',
    phone: 'Next: your number',
    email: 'Next: your email',
  },
  problem: {
    need: 'Pick at least one, so I know where to start.',
    name: 'Your name, please.',
    reply: 'Pick how I should reply.',
    phone: 'A number, so I can reach you.',
    phoneShort: 'That number looks too short.',
    email: 'An email, so I can reply.',
    emailOdd: 'That email looks incomplete.',
  },
  after: {
    whatsapp: { title: 'WhatsApp has your message.', text: 'Press send there and it reaches me.', again: 'Open WhatsApp again' },
    mail: { title: 'Your mail app has your message.', text: 'Press send there and it reaches me.', again: 'Open the email again' },
    sent: { title: 'Got it. Thank you.', text: 'Your message is in my inbox. I will reply where you asked.' },
    failed: { title: 'That did not go through.', text: 'Nothing is lost. Send the same message another way.', again: 'Open it in your mail app' },
    // only in a preview of the site, where sending is switched off
    preview: { title: 'This is where it goes.', text: 'A preview, so nothing was sent. On the site, this message is on its way to me now.', app: 'A preview, so nothing was sent. On the site, WhatsApp opens now with this message in it.', again: 'Open it in WhatsApp' },
    restart: 'Start again',
  },
};

// Where a visitor can come from: "One like this" on a project leads here with &from=khadi-india.
// `name` is added to the answer, `say` is how the message puts it. Ids as in /work/<id>/.
export const projects = {
  'khadi-india': { name: 'Khadi India', say: 'your Khadi India store' },
  'daybreak-dashboard': { name: 'Daybreak Dashboard', say: 'your Daybreak Dashboard' },
  'shiva-opticals': { name: 'Shiva Opticals', say: 'your Shiva Opticals store' },
  tanjore: { name: 'Tanjore', say: 'your Tanjore website' },
  'chothu-ram-sant-ram': { name: 'Chothu Ram Sant Ram', say: 'your Chothu Ram Sant Ram website' },
  'woodizm-studio': { name: 'Woodizm Studio', say: 'your Woodizm Studio store' },
};

// The page around the one-page form.
export const page = {
  title: 'Tell me what you need.',
  line: 'Three answers are enough. Your message writes itself as you go.',
  groups: { need: 'What do you need?', about: 'A little about it', plan: 'When, and how much?', who: 'Where do I reply?' },
  optional: 'Optional',
  direct: 'Or skip the form',
  // how he works, from "How a project runs"
  next: {
    title: 'What happens next',
    steps: [
      { name: 'I find what’s costing you', text: 'Slow pages, lost enquiries, hours of typing. I start there.' },
      { name: 'I study your rivals', text: 'What they do well and what they miss, so yours is planned to beat them.' },
      { name: 'You see it early', text: 'You approve the direction as soon as a preview is ready.' },
    ],
  },
  // What becomes of what they type. The last link in every footer leads here, /contact/#privacy.
  // It has to be true for the way messages are sent (deliver.js), so each way has its own.
  details: {
    title: 'Your details',
    apps: 'What you type stays in this tab until you press Send. Then it comes to me through your own WhatsApp or mail app, and I use it to answer you and plan the work. The site sets no cookies. Want a message deleted? Tell me.',
    web3forms: 'What you type stays in this tab until you press Send. Then it comes to me through your own WhatsApp, or to my inbox through Web3Forms, a form service that keeps a copy for a time, and I use it to answer you and plan the work. The site sets no cookies. Want a message deleted? Tell me.',
    post: 'What you type stays in this tab until you press Send. Then it comes to me through your own WhatsApp, or straight to my inbox, and I use it to answer you and plan the work. The site sets no cookies. Want a message deleted? Tell me.',
  },
};
