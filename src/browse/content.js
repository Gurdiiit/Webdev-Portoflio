// Every word on the Work and Solutions pages, in one place and free of any one look. The
// three designs all read from here. Names, labels and lines follow the shared word list for
// version 2. Nothing here claims a launch, a result or a client that was not checked.
import khadiD from '../pages/img/khadi-desktop-product.webp';
import khadiP from '../pages/img/khadi-phone-home.webp';
import shivaD from '../pages/img/shiva-desktop-product.webp';
import shivaP from '../pages/img/shiva-phone-home.webp';
import tanjoreP from '../pages/img/tanjore-phone-home.webp';
import crsrD from '../pages/img/crsr-desktop-product.webp';
import crsrP from '../pages/img/crsr-phone-home.webp';
import woodizmD from '../pages/img/woodizm-desktop-product.webp';
import woodizmP from '../pages/img/woodizm-phone-home.webp';
import daybreakD from './img/daybreak-desktop.webp';
import daybreakP from './img/daybreak-phone.webp';
import tanjoreD from '../sites/films/tanjore.webp';

const films = import.meta.glob('../sites/films/*.mp4', { query: '?url', import: 'default', eager: true });
const posters = import.meta.glob('../sites/films/*.webp', { query: '?url', import: 'default', eager: true });
const film = (id) => ({ film: films[`../sites/films/${id}.mp4`], poster: posters[`../sites/films/${id}.webp`] });

export const WORK_PAGE = {
  title: 'Find the one closest to yours.',
  line: 'Five websites and a sales dashboard. Open any of them and look around.',
  open: 'Open project',
  like: 'One like this',
  yours: { word: 'Yours', title: 'The next one is yours.', field: 'Your business name', hint: 'Type your business name', after: 'Now tell me what it should do.' },
  end: { text: 'Not sure what you need?', link: 'See the solutions' },
};

// at: how far down the phone picture its best part is. tint: the project's own light. deep: its darkest colour. word: the trade in one word.
export const WORK = [
  { id: 'khadi-india', key: 'khadi', at: '34%', trade: 'Herbal and beauty store', word: 'Beauty', client: 'Khadi India', kind: 'Custom Shopify theme', label: 'Preview build', line: 'The range arrives as a wrapped parcel that unties as you scroll.', tint: '#e9a21b', deep: '#1a3c27', wide: khadiD, tall: khadiP, ...film('khadi'), need: 'store', needKind: 'new' },
  { id: 'daybreak-dashboard', key: 'daybreak', at: '0%', trade: 'Sales dashboard', word: 'Sales', client: 'Daybreak Dashboard', kind: 'Sales dashboard', label: 'Design proposal, sample data', line: 'Every sales channel on one screen, and the day told in a sentence.', tint: '#ff9a4a', deep: '#1a35c4', wide: daybreakD, tall: daybreakP, poster: daybreakD, need: 'dashboard', needKind: 'dashboard' },
  { id: 'shiva-opticals', key: 'shiva', at: '30%', trade: 'Eyewear store', word: 'Eyewear', client: 'Shiva Opticals', kind: 'Shopify theme', label: 'Preview build', line: 'The exact frame and colour stay in view from browsing to cart.', tint: '#d4bb8a', deep: '#0d2325', wide: shivaD, tall: shivaP, ...film('shiva'), need: 'store', needKind: 'new' },
  { id: 'tanjore', key: 'tanjore', at: '38%', trade: 'Restaurant website', word: 'Food', client: 'Tanjore', kind: 'WordPress website', label: 'Preview build', line: 'The food and the room come first, with Menu, Visit and Catering in reach.', tint: '#e0683f', deep: '#7b1c13', wide: tanjoreD, tall: tanjoreP, ...film('tanjore'), need: 'website', needKind: 'company' },
  { id: 'chothu-ram-sant-ram', key: 'crsr', at: '42%', trade: 'Industrial catalogue', word: 'Tools', client: 'Chothu Ram Sant Ram', kind: 'WordPress and WooCommerce', label: 'Preview build', line: 'Find the exact tool by specification, then send one enquiry for many.', tint: '#e2583f', deep: '#1d292f', wide: crsrD, tall: crsrP, ...film('crsr'), need: 'website', needKind: 'company' },
  { id: 'woodizm-studio', key: 'woodizm', at: '46%', trade: 'Home and decor store', word: 'Decor', client: 'Woodizm Studio', kind: 'Shopify storefront', label: 'Proposal', line: 'Two coaster sets open the shop, shown for what they are made of.', tint: '#88d8ee', deep: '#56372c', wide: woodizmD, tall: woodizmP, ...film('woodizm'), need: 'store', needKind: 'new' },
];

export const SOLUTIONS_PAGE = {
  title: 'Which of these sounds like you?',
  line: 'Pick a problem and see it fixed. You can take more than one.',
  sides: { site: { label: 'For your customers', name: 'Websites' }, tool: { label: 'For your team', name: 'Business tools' } },
  fix: 'Fix it', undo: 'Show the mess', gets: 'You get', about: "Let's talk about", add: 'Add to my list', added: 'On your list',
  sample: 'Sample screen, made for this page', like: 'Built like this',
  other: { title: 'None of these?', text: 'Tell me in your own words.', link: "Let's talk" },
  work: 'See the work',
};

// before, after: the problem and its fix in one word each, for the design that is made of words.
export const SOLUTIONS = [
  { id: 'store', wish: 'New orders', side: 'site', pain: 'Orders still come through DMs and calls.', name: 'Shopify stores', talk: 'stores', line: 'Designed, stocked and ready to sell.', gets: ['A look drawn from what you sell', 'Products, photos and prices loaded', 'Sticky cart, WhatsApp button, coupons', 'Pages that search engines can read'], proof: ['khadi-india', 'shiva-opticals', 'woodizm-studio'], kinds: [['new', 'A new store'], ['redesign', 'A redesign'], ['move', 'Moving to Shopify'], ['fix', 'A fix']], before: 'DMs', after: 'Store', tint: '#ff8a5c' },
  { id: 'landing', wish: 'New enquiries', side: 'site', pain: 'The ads get clicks, not enquiries.', name: 'Landing pages', talk: 'landing pages', line: 'One offer, one page, one button.', gets: ['A headline that matches your ad', 'One clear button from top to bottom', 'A form people finish', 'Fast on a phone'], proof: [], kinds: [['product', 'A product or offer'], ['campaign', 'An ad campaign'], ['launch', 'A launch']], before: 'Clicks', after: 'Landing', tint: '#ffd23f' },
  { id: 'website', wish: 'A link worth sending', side: 'site', pain: 'The website undersells the work.', name: 'Agency and company websites', talk: 'websites', line: 'Your best work up front, and one easy way to get in touch.', gets: ['A brand look of your own', 'Work and services, quick to read', 'An enquiry step on every page', 'Titles and pages built for search'], proof: ['tanjore', 'chothu-ram-sant-ram'], kinds: [['agency', 'An agency'], ['company', 'A company'], ['personal', 'A personal brand']], before: 'Dated', after: 'Website', tint: '#7ad7c1' },
  { id: 'dashboard', wish: "Yesterday's numbers", side: 'tool', pain: 'The numbers live in five places.', name: 'Dashboards and task trackers', talk: 'dashboards', line: "Today's numbers and open tasks on one screen.", gets: ['Every channel on one screen', 'The day told in a sentence', 'Tasks with a name and a date', 'Works on your phone'], proof: ['daybreak-dashboard'], kinds: [['dashboard', 'A dashboard'], ['tracker', 'A task tracker']], before: 'Tabs', after: 'Dashboard', tint: '#6d8bff' },
  { id: 'systems', wish: 'All in one place', side: 'tool', pain: 'The business runs on spreadsheets.', name: 'CRM, ERP and HRMS', talk: 'systems', line: 'Customers, stock and staff in one system, built around how you work.', gets: ['CRM: customers and follow-ups', 'ERP: stock, orders and bills', 'HRMS: attendance, leave and pay', 'Change one, the others know'], proof: [], kinds: [['crm', 'A CRM'], ['erp', 'An ERP'], ['hrms', 'An HRMS']], before: 'Sheets', after: 'System', tint: '#5fd38d' },
  { id: 'automation', wish: 'The busywork done', side: 'tool', pain: 'Someone copies and pastes all day.', name: 'Automation and AI', talk: 'automation', line: 'The repeat work runs itself, and AI writes the first draft.', gets: ['Bills, stock and messages that update themselves', 'Reminders that send themselves', 'An assistant that answers from your files', 'A person asked when it matters'], proof: [], kinds: [['workflow', 'A workflow'], ['ai', 'An AI assistant']], before: 'Paste', after: 'Automatic', tint: '#b78cff' },
];

export const project = (id) => WORK.find((w) => w.id === id);
/** The contact page with the choice already made. */
export const talkTo = ({ need, kind, from } = {}) => {
  const q = new URLSearchParams();
  if (need) q.set('need', [].concat(need).join(','));
  if (kind) q.set('kind', kind);
  if (from) q.set('from', from);
  const s = q.toString();
  return '/contact/' + (s ? `?${s.replace(/%2C/g, ',')}` : '');
};
