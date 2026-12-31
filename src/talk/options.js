// Every word and every choice of the contact form. Nothing here knows how the form looks or
// works, so a question can be reworded, added or dropped in this file alone.
//
//   name   what the visitor reads
//   say    how the same answer reads inside the message, which is written for them
//   note   a second, quieter line under a choice

export const person = {
  name: 'Gurdit',
  email: 'gurditsinghsachdev@gmail.com',
  whatsapp: '919501581452',
  phone: '+919501581452',
  phoneShown: '+91 95015 81452',
  linkedin: 'https://www.linkedin.com/in/gurdit-s-444726118',
  github: 'https://github.com/Gurdiiit',
};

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

// The six things on the Solutions page, and the way out. The ids are also the anchors there
// and the ?need= in every link that leads here.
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
    side: 'websites', name: 'Agency or company website', say: 'a website',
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
      { id: 'dashboard', name: 'A dashboard', say: 'a dashboard' },
      { id: 'tracker', name: 'A task tracker', say: 'a task tracker' },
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
      { id: 'workflow', name: 'A workflow', note: 'Steps that run by themselves', say: 'a workflow automated' },
      { id: 'ai', name: 'An AI assistant', note: 'It reads, answers and sorts', say: 'an AI assistant' },
    ],
  },
  other: { side: null, name: 'Something else', say: 'something that is not on your list' },
};

export const sides = [
  { id: 'websites', name: 'Websites', for: 'For your customers', needs: ['store', 'landing', 'website'] },
  { id: 'tools', name: 'Business tools', for: 'For your team', needs: ['dashboard', 'systems', 'automation'] },
];

// What they have now. The list follows what they need.
export const today = {
  label: 'What do you have today?',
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
};

export const trade = {
  label: 'What do you do?',
  choices: [
    { id: 'fashion', name: 'Clothing and jewellery', say: 'clothing and jewellery' },
    { id: 'food', name: 'Food and restaurants', say: 'food and restaurants' },
    { id: 'home', name: 'Home and furniture', say: 'home and furniture' },
    { id: 'beauty', name: 'Beauty and health', say: 'beauty and health' },
    { id: 'supply', name: 'Factory or wholesale', say: 'manufacturing and wholesale' },
    { id: 'services', name: 'Agency or services', say: 'services' },
    { id: 'property', name: 'Property and building', say: 'property and building' },
    { id: 'teach', name: 'School or training', say: 'teaching and training' },
    { id: 'another', name: 'Something else' },
  ],
};

// What matters most. For websites these are the seven things that come with every one of
// them, word for word as on the home page, so the question is which to put first.
export const matters = {
  label: 'What matters most?',
  websites: [
    { id: 'rivals', name: 'Competitor analysis', note: 'What rival stores do well, and what they miss' },
    { id: 'identity', name: 'Brand identity', note: 'Drawn from what you sell' },
    { id: 'colours', name: 'Colours and materials', note: 'A palette and buttons that feel like the product' },
    { id: 'motion', name: 'Motion', note: 'It guides the eye and still loads fast' },
    { id: 'stock', name: 'Products loaded', note: 'Photos, prices and variants in' },
    { id: 'seo', name: 'SEO', note: 'Pages search engines can read' },
    { id: 'details', name: 'The details others skip', note: 'Sticky cart, WhatsApp button, coupons', say: 'details like a sticky cart and a WhatsApp button' },
  ],
  tools: [
    { id: 'typing', name: 'Less copy and paste', note: 'Everything typed once' },
    { id: 'live', name: 'Live numbers', note: 'The same figure for everyone' },
    { id: 'mobile', name: 'Easy on a phone', note: 'For people who are not at a desk' },
    { id: 'access', name: 'Who can see what', note: 'Staff, managers, owners' },
    { id: 'connect', name: 'Works with our other apps', note: 'The ones you already use' },
    { id: 'reports', name: 'Clear reports', note: 'What happened, in a few lines' },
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
  note: {
    label: 'Anything else?',
    hint: 'A line is plenty',
    // starters: pressing one writes it into the box, with the cursor where the gap is
    starters: ['I like how … looks', 'It has to be live before …', 'The problem right now is …'],
  },
};

// The short form's three questions, and the words around both forms.
export const words = {
  need: 'What do you need?',
  plan: 'When, and how much?',
  who: 'Where do I reply?',
  more: 'More than one is fine.',
  next: 'Next', skip: 'Skip', back: 'Back', close: 'Close', choose: 'Choose', done: 'Done',
  quick: 'WhatsApp',
  quickLabel: 'Just message Gurdit on WhatsApp',
  allInOne: 'See it all on one page',
  sofar: 'Your answers so far',
  change: 'change',
  step: (n, of) => `${n} of ${of}`,
  carried: 'Your number comes with the message.',
  carriedMail: 'Your address comes with the email.',
  letter: 'Your message',
  edit: 'Edit', rewrite: 'Write it again from my answers',
  empty: 'Your message writes itself here as you answer.',
  send: { whatsapp: 'Send on WhatsApp', email: 'Send', call: 'Send' },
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
    failed: { title: 'That did not go through.', text: 'Nothing is lost. Send the same message another way.' },
    preview: { title: 'This is where it goes.', text: 'A preview, so nothing was sent. On the live site this message would be in my inbox now.' },
    restart: 'Start again',
  },
};

// The page around the one-page form.
export const page = {
  title: 'Tell me what you need.',
  line: 'Three answers are enough. Your message writes itself as you go.',
  groups: { need: 'What do you need?', about: 'A little about it', plan: 'When, and how much?', who: 'Where do I reply?' },
  optional: 'Optional',
  direct: 'Or skip the form',
  // his own way of working, in his own words from "How a project runs"
  next: {
    title: 'What happens next',
    steps: [
      { name: 'I find the pain points', text: 'What your current setup costs you. I start there.' },
      { name: 'I study the competition', text: 'How the best of your kind look and work, so yours is planned to beat them.' },
      { name: 'You see it early', text: 'You approve the direction as soon as a preview is ready.' },
    ],
  },
};
