// Every word on the Work and Solutions pages, in one place and free of any one look. The
// three designs all read from here. The features come from the shared list of what we do
// (/mnt/project-files/v2/content/what-we-do.md). Each one was seen working in the project it
// is named under. Nothing here states whether a project is live. The one result on the whole
// site is the dashboard's, word for word as Gurdit approved it.
import { PROJECTS } from './names.js';
import khadiD from '../pages/img/khadi-desktop-product.webp';
import khadiP from '../pages/img/khadi-phone-home.webp';
import shivaD from './img/shiva-desktop-product.webp';
import shivaP from './img/shiva-phone-home.webp';
import tanjoreP from '../pages/img/tanjore-phone-home.webp';
import crsrD from '../pages/img/crsr-desktop-product.webp';
import crsrP from '../pages/img/crsr-phone-home.webp';
import woodizmD from './img/woodizm-desktop-home.webp';
import woodizmP from './img/woodizm-phone-home.webp';
import daybreakD from './img/daybreak-desktop.webp';
import daybreakP from './img/daybreak-phone.webp';
import tanjoreD from '../sites/films/tanjore.webp';

const films = import.meta.glob('../sites/films/*.mp4', { query: '?url', import: 'default', eager: true });
const posters = import.meta.glob('../sites/films/*.webp', { query: '?url', import: 'default', eager: true });
// phones get the same films and pictures 800 wide, at a third of the weight
const small = import.meta.glob('./films/*', { query: '?url', import: 'default', eager: true }), little = innerWidth < 600;
const film = (id) => (little ? { film: small[`./films/${id}.mp4`], poster: small[`./films/${id}.webp`] } : { film: films[`../sites/films/${id}.mp4`], poster: posters[`../sites/films/${id}.webp`] });

export const WORK_PAGE = {
  title: 'Find the one closest to yours.',
  line: 'Six projects. Press anything we built and watch it work.',
  site: 'The whole site', built: 'What we built', also: 'Also in it',
  open: 'Open project',
  like: 'One like this',
  yours: { word: 'Yours', title: 'The next one is yours.', field: 'Your business name', hint: 'Type your business name', after: 'Now tell us what it should do.' },
  end: { text: 'Not sure what you need?', link: 'See the solutions' },
};

// at: how far down the phone picture its best part is. tint: the project's own light. deep: its
// darkest colour. word: the trade in one word. trim: the share of the film's top to leave out. built: the scenes in parts/, name first, then
// what it does for the person buying. also: features to name without a scene.
export const WORK = [
  { id: 'khadi-india', key: 'khadi', at: '34%', trade: 'Herbal and beauty store', kind: 'Shopify',
    line: 'A shopper on a phone never has to scroll back up to buy.',
    built: [
      { id: 'bar', name: 'Sticky buy bar', gain: 'The price and Add to cart follow the thumb down the page.' },
      { id: 'cart', name: 'Cart drawer', gain: 'It opens on the same page, so nobody loses their place.' },
      { id: 'quick', name: 'Quick add', gain: 'One press takes it off the shelf and into the cart.' }],
    also: ['Coupons in the cart', 'Mega menu by herb', 'Search', 'Wishlist', 'Kits', 'Policy pages'],
    ...PROJECTS['khadi-india'], deep: '#1a3c27', wide: khadiD, tall: khadiP, ...film('khadi'), need: 'store', needKind: 'new' },
  { id: 'daybreak-dashboard', key: 'daybreak', at: '0%', trade: 'Sales dashboard', kind: 'Software',
    line: 'Weekly reports went from 60 hours to 5.',
    built: [
      { id: 'sentence', name: 'The day in a sentence', gain: 'What happened and why, in words.' },
      { id: 'why', name: 'Why it moved', gain: 'Press a number that fell and it tells you the reason.' },
      { id: 'missing', name: 'Missing files', gain: 'It spots the gap before anyone trusts the total.' }],
    also: ['Every channel on one map', 'Weekly goal', 'Drop a file in', 'Phone layout'], note: 'The numbers in this demo are made up.',
    ...PROJECTS['daybreak-dashboard'], deep: '#1a35c4', wide: daybreakD, tall: daybreakP, ...film('daybreak'), need: 'dashboard', needKind: 'dashboard' },
  { id: 'shiva-opticals', key: 'shiva', at: '21%', trade: 'Eyewear store', kind: 'Shopify',
    line: 'Out of 520 frames, the exact one they picked is the one in the cart.',
    built: [
      { id: 'colour', name: 'The exact colour', gain: 'Photo, name and cart all show the one they picked.' },
      { id: 'shape', name: 'Browse by shape', gain: 'People know the shape before they know the brand.' },
      { id: 'compare', name: 'Compare', gain: 'Two frames side by side, down to the millimetre.' }],
    also: ['Sticky buy bar', 'Home testing requests', 'Mega menu by wearer and brand', 'Day and night looks'],
    ...PROJECTS['shiva-opticals'], deep: '#0d2325', wide: shivaD, tall: shivaP, ...film('shiva'), need: 'store', needKind: 'new' },
  { id: 'tanjore', key: 'tanjore', at: '38%', trade: 'Restaurant website', kind: 'WordPress',
    line: 'The menu answers a search, and the chat answers the rest.',
    built: [
      { id: 'menu', name: 'Menu search', gain: 'Type dosa and every dosa comes up.' },
      { id: 'chat', name: 'Chat with answers', gain: 'Hours, menu and catering, from the café’s own FAQs.' },
      { id: 'whatsapp', name: 'WhatsApp in reach', gain: 'One press from anywhere on the site.' }],
    also: ['An 80 dish menu loaded', 'Catering and franchise forms', 'Mega menu'],
    ...PROJECTS['tanjore'], deep: '#7b1c13', wide: tanjoreD, tall: tanjoreP, ...film('tanjore'), need: 'website', needKind: 'company' },
  { id: 'chothu-ram-sant-ram', key: 'crsr', at: '42%', trade: 'Industrial catalogue', kind: 'WooCommerce',
    line: 'A buyer with half a product code finds the tool and sends one enquiry for the lot.',
    built: [
      { id: 'search', name: 'Search by code', gain: 'Four digits are enough to find the tool.' },
      { id: 'filter', name: 'Filters by spec', gain: 'Seven of them, diameter and grade included.' },
      { id: 'tray', name: 'One enquiry', gain: 'Buyers collect a list and send it once.' }],
    also: ['Compare', 'WhatsApp button', 'Menu by family and brand', 'Consent on the enquiry form'],
    ...PROJECTS['chothu-ram-sant-ram'], deep: '#1d292f', wide: crsrD, tall: crsrP, ...film('crsr'), need: 'store', needKind: 'new' },
  { id: 'woodizm-studio', key: 'woodizm', at: '36%', trade: 'Home and decor store', kind: 'Store design',
    line: 'The old store’s 27 products came across with their photos and prices.',
    built: [
      { id: 'moved', name: 'Products moved over', gain: 'Nobody types the catalogue in again.' },
      { id: 'bag', name: 'A bag that adds up', gain: 'Change the number and the total follows.' },
      { id: 'sort', name: 'Filter and sort', gain: 'Clocks only, dearest first, in two presses.' }],
    also: ['Two looks to choose from', 'Search', 'Gifting page'],
    ...PROJECTS['woodizm-studio'], deep: '#56372c', wide: woodizmD, tall: woodizmP, ...film('woodizm'), trim: 0.046, need: 'store', needKind: 'move' },
];

export const SOLUTIONS_PAGE = {
  title: 'Which of these sounds like you?',
  line: 'Pick the one that hurts and see it fixed. You can take more than one.',
  groups: [
    { id: 'site', name: 'Stores and websites', line: 'What your customers see' },
    { id: 'tool', name: 'Business software', line: 'What your team works in' },
    { id: 'market', name: 'Marketing engineering', line: 'For a new site or the one you have' }],
  fix: 'Fix it', undo: 'Break it again', gets: 'What you get', about: "Let’s talk about", add: 'Add to my list', added: 'On your list',
  like: 'See it in',
  first: 'Before any code, we go through your competitors’ sites as a customer would. You choose from a working preview.',
  other: { title: 'None of these?', text: 'Tell us in your own words.', link: "Let’s talk" },
  work: 'See the work',
};

// A line of "What you get" that can be tried is a link to that element, working, on the Elements page
// (the table at the end of the content thread's elements.md).
const TRY = {
  'Sticky cart, quick add and coupons': 'sticky-cart', 'Filters, search and compare': 'filters', 'WhatsApp in reach on every page': 'floating-tray',
  'A short form that reaches your WhatsApp': 'form-fields', 'A menu that shows everything you do': 'mega-menu', 'Search by name or product code': 'search/chothu-ram-sant-ram',
  'One enquiry for many products': 'one-enquiry', 'A chat that answers from your FAQs': 'chat', 'The day in one sentence, with the reason': 'day-line',
  'Every channel on one screen': 'number-cards', 'Missing files spotted': 'missing-file', 'A page for each thing people search': 'shop-by',
};
/** one of these lines as it stands on the page */
export const got = (g) => (TRY[g] ? `<a href="/elements/#${TRY[g]}">${g}</a>` : g);

// pain: the problem in an owner's words. line: what they get. talk: how the lime button says it,
// after "Let’s talk". Names, problems and lines are the content thread's (home.md). gets: from the shared list, in the
// order Press it, Built, Offered. proof: the projects where a visitor can press it. proofFor: when
// a project stands behind one line of gets only, which one.
// menu: what stands under its name in the menu.
// before, after: the problem in two words and what fixes it, for the design that is made of words.
export const SOLUTIONS = [
  { id: 'store', group: 'site', name: 'Shopify stores', short: 'Store', talk: 'stores', pain: 'You’re fixing the store at midnight instead of running the business.', menu: 'Open with your products already in',
    line: 'Opens with your products, photos, prices and policies already in.',
    gets: ['Sticky cart, quick add and coupons', 'Filters, search and compare', 'WhatsApp in reach on every page', 'Products, photos and prices loaded', 'Offers and photos you change yourself', 'Domain, hosting and code in your name'],
    proof: ['khadi-india', 'shiva-opticals', 'woodizm-studio'], kinds: [['new', 'A new store'], ['redesign', 'A redesign'], ['move', 'Moving to Shopify'], ['fix', 'A fix']], before: 'Midnight fixes', after: 'Store', tint: '#ff8a5c' },
  { id: 'landing', group: 'site', name: 'Landing pages', short: 'Landing page', talk: 'landing pages', pain: 'The ads get clicks and the phone stays quiet.', menu: 'One offer, for an ad or a launch',
    line: 'The page says what the ad said, and asks for one thing.',
    gets: ['A headline that matches the ad', 'One button, always in reach', 'A short form that reaches your WhatsApp', 'A link that looks right when it’s shared', 'Presses counted for each ad'],
    proof: [], kinds: [['product', 'A product or offer'], ['campaign', 'An ad campaign'], ['launch', 'A launch']], before: 'Quiet phone', after: 'Landing page', tint: '#ffd23f' },
  { id: 'website', group: 'site', name: 'Agency and company websites', short: 'Website', talk: 'websites', pain: 'The website looks old and nobody in the office can change it.', menu: 'For studios, restaurants and manufacturers',
    line: 'Says what you do in one screen, and anyone in the office can change it.',
    gets: ['A menu that shows everything you do', 'Search by name or product code', 'One enquiry for many products', 'A chat that answers from your FAQs', 'Pages your team edits without us'],
    proof: ['tanjore', 'chothu-ram-sant-ram'], kinds: [['agency', 'An agency'], ['company', 'A company'], ['personal', 'A personal brand']], before: 'Looks old', after: 'Website', tint: '#7ad7c1' },
  { id: 'dashboard', group: 'tool', name: 'Dashboards and task trackers', short: 'Dashboard', talk: 'dashboards', pain: 'Every report starts with five files.', menu: 'Sales, stock and open tasks on one screen',
    line: 'Sales, stock and open tasks on one screen, fed by your own files.',
    gets: ['The day in one sentence, with the reason', 'Every channel on one screen', 'Missing files spotted', 'An alert when a number passes its limit', 'Tasks with a name and a date'],
    proof: ['daybreak-dashboard'], result: 'Weekly reports went from 60 hours to 5.', kinds: [['dashboard', 'A dashboard'], ['tracker', 'A task tracker']], before: 'Five files', after: 'Dashboard', tint: '#6d8bff' },
  { id: 'systems', group: 'tool', name: 'CRM, ERP and HRMS', short: 'CRM or ERP', talk: 'systems', pain: 'Nobody remembers who promised the customer what.', menu: 'Customers, orders, stock and staff together',
    line: 'Customers, orders, stock, leave and pay in one system, set up around your team.',
    gets: ['Customers, enquiries and follow-ups', 'Orders, stock, purchases and money', 'Staff, attendance, leave and pay', 'Owners, managers and staff each see their part', 'Your Excel files brought in and checked', 'Backups, and updates that can be undone'],
    proof: [], kinds: [['crm', 'A CRM'], ['erp', 'An ERP'], ['hrms', 'An HRMS']], before: 'Who promised?', after: 'CRM or ERP', tint: '#5fd38d' },
  { id: 'automation', group: 'tool', name: 'Automation and AI', short: 'Automation', talk: 'automation', pain: 'Someone types the same order into three places.', menu: 'Reports, reminders and data entry, done',
    line: 'An order is typed once and the rest fills itself in. AI writes the draft, a person approves it.',
    gets: ['Sheets, store and stock kept in step', 'Reports and reminders on a schedule', 'AI drafts the reply, a person approves it', 'Photos sorted and matched to products'],
    proof: [], kinds: [['workflow', 'A workflow'], ['ai', 'An AI assistant']], before: 'Typed 3 times', after: 'Automation', tint: '#b78cff' },
  { id: 'seo', group: 'market', name: 'SEO', short: 'SEO', talk: 'SEO', pain: 'People search for what you sell and land on someone else.', menu: 'Get found for what you sell',
    line: 'Titles, pages and product data written for what your customers type into Google.',
    gets: ['A page for each thing people search', 'Titles written for what they type', 'Price and stock shown in the result', 'Old links sent on to the new pages', 'Guides that answer a question'],
    proof: ['shiva-opticals'], proofFor: 0, kinds: [], before: 'Not found', after: 'SEO', tint: '#8fb4ff' },
  { id: 'speed', group: 'market', name: 'Speed and checkout', short: 'Speed', talk: 'speed', pain: 'You’ve been told nothing can be done about the speed.', menu: 'A shorter wait and a shorter way to pay',
    line: 'We find what slows the store down, take it out and shorten the checkout.',
    gets: ['Photos sized for each screen', 'Apps replaced by code in the theme', 'Heavy things load after the page opens', 'UPI, cards and cash on delivery set up', 'Tested on slow phones and slow data'],
    proof: [], kinds: [], before: 'Too slow', after: 'Speed', tint: '#ffb27d' },
  { id: 'conversion', group: 'market', name: 'Conversion tracking', short: 'Tracking', talk: 'tracking', pain: 'You get visitors, but they don’t buy.', menu: 'See where visitors leave',
    line: 'Every step to the checkout is counted, so the page that loses the most people gets fixed first.',
    gets: ['Every step to checkout counted', 'Presses and forms per page and per ad', 'One change at a time, compared', 'A follow-up when a cart is left behind'],
    proof: [], kinds: [], before: 'No sales', after: 'Tracking', tint: '#e58ad8' },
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
