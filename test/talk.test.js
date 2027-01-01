import test from 'node:test';
import assert from 'node:assert/strict';
import { createBrief, readLink, useLink, missing, letter, message, subject, routes, number, sideOf, list } from '../src/talk/brief.js';
import { needs, sides, today, matters, budget } from '../src/talk/options.js';
import { place, months } from '../src/talk/place.js';

const drawer = (start = {}) => { const m = new Map(Object.entries(start)); return { get: (k) => m.get(k) ?? null, set: (k, v) => m.set(k, v), m }; };
const india = { dial: '+91', money: 'INR' };
const make = (over = {}, keep = drawer()) => { const b = createBrief({ here: india, keep }); for (const [k, v] of Object.entries(over)) b.set(k, v); return b; };
const text = (b) => message(b.all, b.here);

test('a link fills in the need, the kind and the project it came from', () => {
  assert.deepEqual(readLink('?need=systems&kind=crm'), { need: ['systems'], kind: { systems: 'crm' }, from: '', side: '', trade: '' });
  assert.deepEqual(readLink('?need=store&from=khadi-india'), { need: ['store'], kind: {}, from: 'khadi-india', side: '', trade: '' });
});
test('a link with anything unknown in it is ignored', () => {
  assert.deepEqual(readLink('?need=free-money&kind=x&from=<b>hi</b>'), { need: [], kind: {}, from: '', side: '', trade: '' });
  assert.deepEqual(readLink('?need=__proto__,constructor,store&kind=erp'), { need: ['store'], kind: {}, from: '', side: '', trade: '' });
});
test('"one like this" names the project, for as long as that answer stands', () => {
  const b = make();
  useLink(b, '?need=store&kind=new&from=khadi-india');
  assert.equal(text(b).split('\n')[1], 'I need a new Shopify store. Something like your Khadi India store.');
  b.toggle('need', 'seo');
  assert.match(text(b), /^I need a new Shopify store and .+\. Something like your Khadi India store\.$/m);
  b.toggle('need', 'store');
  assert.doesNotMatch(text(b), /Khadi/);
  useLink(b, '?need=dashboard&kind=dashboard&from=daybreak-dashboard');
  assert.match(text(b), /Something like your Daybreak Dashboard\./);
  useLink(b, '?need=store'); // a plain link afterwards: no longer "like" anything
  assert.doesNotMatch(text(b), /like your/);
  useLink(b, '?need=store&from=somewhere-else');
  assert.doesNotMatch(text(b), /like your|somewhere/);
});
test('a link without a need leaves earlier answers alone', () => {
  const b = make({ need: ['store'] });
  assert.equal(useLink(b, '?from=tanjore').need, false);
  assert.deepEqual(b.get('need'), ['store']);
});
test('a link can ask for a group without choosing anything', () => {
  const b = make();
  assert.deepEqual(useLink(b, '?side=marketing'), { need: false, side: 'marketing' });
  assert.deepEqual(b.get('need'), []);
  assert.equal(readLink('?side=toString').side, '');
});
test('a link can say what the visitor does, in our names or in plain ones', () => {
  const b = make();
  useLink(b, '?need=dashboard&trade=clinic');
  assert.equal(b.get('trade'), 'beauty');
  assert.match(text(b), /We work in beauty and health/);
  assert.equal(readLink('?trade=food').trade, 'food');
  for (const odd of ['constructor', '__proto__', 'casino', '']) assert.equal(readLink(`?trade=${odd}`).trade, '');
});
test('answers are kept for the tab and come back', () => {
  const keep = drawer();
  make({ need: ['store'], name: 'Asha' }, keep);
  const again = createBrief({ here: india, keep });
  assert.equal(again.get('name'), 'Asha');
  assert.deepEqual(again.get('need'), ['store']);
});
test('a broken drawer starts a clean form instead of failing', () => {
  assert.deepEqual(createBrief({ here: india, keep: drawer({ talk: '{oops' }) }).get('need'), []);
});
test('the business name is shared with the Work page both ways', () => {
  const keep = drawer({ brand: 'Kesari Sarees' });
  const b = createBrief({ here: india, keep });
  assert.equal(b.get('business'), 'Kesari Sarees');
  b.set('business', 'Kesari House');
  assert.equal(keep.m.get('brand'), 'Kesari House');
});
test('dropping a need drops the answers that hung on it', () => {
  const b = make({ need: ['store', 'systems'], kind: { store: 'new', systems: 'crm' }, size: 'to200', matters: ['found'], today: 'social' });
  b.toggle('need', 'store');
  assert.deepEqual(b.get('kind'), { systems: 'crm' });
  assert.equal(b.get('size'), '');
  assert.deepEqual(b.get('matters'), []);
  assert.equal(b.get('today'), '');
});
test('a problem is told in a sentence of its own', () => {
  const b = make({ need: ['store', 'seo', 'conversion'], kind: { store: 'move', seo: 'dropped', conversion: 'visits' } });
  assert.match(text(b), /I need our store moved to Shopify, help with SEO and conversion tracking\.\nWe used to come up on Google and now we do not\. We get visits but few orders\./);
});
test('website questions win when more than one group is wanted', () => {
  assert.equal(sideOf({ need: ['systems'] }), 'tools');
  assert.equal(sideOf({ need: ['systems', 'store'] }), 'websites');
  assert.equal(sideOf({ need: ['seo', 'speed'] }), 'marketing');
  assert.equal(sideOf({ need: ['seo', 'dashboard'] }), 'websites');
  assert.equal(sideOf({ need: ['other'] }), 'websites');
});

test('three answers are enough, in this order', () => {
  const b = make();
  assert.equal(missing(b.all).at, 'need'); b.set('need', ['store']);
  assert.equal(missing(b.all).at, 'name'); b.set('name', 'Asha');
  assert.equal(missing(b.all).at, 'reply'); b.set('reply', 'whatsapp');
  assert.equal(missing(b.all), null);
});
test('a call needs a number, an email needs an address only when the page sends it', () => {
  const b = make({ need: ['store'], name: 'Asha', reply: 'call' });
  assert.equal(missing(b.all).why, 'phone');
  b.set('phone', '98765'); assert.equal(missing(b.all).why, 'phoneShort');
  b.set('phone', '98765 43210'); assert.equal(missing(b.all), null);
  b.set('reply', 'email');
  assert.equal(missing(b.all), null);
  assert.equal(missing(b.all, { direct: true }).why, 'email');
  b.set('email', 'asha@gmail'); assert.equal(missing(b.all).why, 'emailOdd');
  b.set('email', 'asha@gmail.com'); assert.equal(missing(b.all, { direct: true }), null);
});

test('the shortest message', () => {
  assert.equal(text(make({ need: ['store'], name: 'Asha', reply: 'whatsapp' })),
    "Hi Gurdit, I’m Asha.\nI need a Shopify store.\nPlease reply here on WhatsApp.");
});
test('the fullest message', () => {
  const b = make({
    need: ['store', 'systems'], kind: { store: 'redesign', systems: 'crm' }, size: 'to200', today: 'social', trade: 'fashion',
    matters: ['found', 'buy'], when: 'soon', budget: 2, name: 'Asha', business: 'Kesari Sarees', site: 'kesari.in',
    note: 'Before Holi, please.', reply: 'call', phone: '098765 43210', hours: 'evening',
  });
  assert.equal(text(b), [
    "Hi Gurdit, I’m Asha from Kesari Sarees.",
    'I need a redesign of our Shopify store and a CRM.',
    'We work in clothing and jewellery, and today we sell through Instagram and WhatsApp.',
    '50 to 200 products.',
    'What matters most: being found on Google and more orders.',
    'Timing: in 1 to 2 months. Budget: ₹1.5 to 4 lakh.',
    'Have a look: kesari.in',
    'Before Holi, please.',
    'Please call me on +91 98765 43210, in the evening.',
  ].join('\n'));
});
test('something else, alone and along with a need', () => {
  assert.match(text(make({ need: ['other'] })), /\nI would like to talk through what I need\.$/);
  assert.match(text(make({ need: ['store', 'other'] })), /I need a Shopify store, and something that is not on your list\./);
});
test('someone who is not sure can tell the problem instead', () => {
  assert.match(text(make({ need: ['other'], problem: ' orders get lost in WhatsApp ' })), /\nWhat I need help with: orders get lost in WhatsApp\.$/);
  assert.match(text(make({ need: ['other'], problem: 'Can you help?' })), /help with: Can you help\?$/);
  assert.match(text(make({ need: ['store', 'other'], problem: 'We type bills by hand.' })), /\nI need a Shopify store\.\nI also need help with this: We type bills by hand\.$/);
});
test('the problem stays out of the message once they know what they need, and is kept', () => {
  const b = make({ need: ['other'], problem: 'Orders get lost.' });
  b.set('need', ['systems']);
  assert.doesNotMatch(text(b), /Orders get lost/);
  b.set('need', ['other']);
  assert.match(text(b), /Orders get lost\./);
});
test('a message rewritten by hand is sent as it was written', () => {
  const b = make({ need: ['store'], own: 'Call me.' });
  assert.equal(text(b), 'Call me.');
});
test('every choice can be said without an empty or odd sentence', () => {
  for (const [id, n] of Object.entries(needs)) {
    for (const k of n.kinds || [null]) {
      const side = sideOf({ need: [id] });
      for (const t of today[side]) {
        const b = make({ need: [id], kind: k ? { [id]: k.id } : {}, today: t.id, matters: matters[side].map((m) => m.id), size: n.size?.choices[0].id || '' });
        const out = text(b);
        assert.doesNotMatch(out, /undefined|null|\.\.|  |,\./, `${id} ${k?.id} ${t.id}: ${out}`);
        for (const line of out.split('\n')) assert.match(line, /^[A-Z0-9].*[.,]$/, line);
      }
    }
  }
});

test('the links carry the message whole', () => {
  const b = make({ need: ['store'], name: 'Asha & Sons', reply: 'whatsapp', budget: 0 });
  const { whatsapp, mail } = routes(b.all, b.here);
  assert.equal(new URL(whatsapp).searchParams.get('text'), text(b));
  assert.equal(new URL(whatsapp).pathname, '/919501581452');
  assert.match(mail, /^mailto:gurditsinghsachdev@gmail\.com\?subject=New%20project%2C%20Asha%20%26%20Sons%3A%20a%20Shopify%20store&body=/);
});
test('the subject names the business and what it wants', () => {
  assert.equal(subject(make({ need: ['store', 'systems'], kind: { systems: 'erp' }, business: 'Kesari' }).all), 'New project, Kesari: a Shopify store and an ERP');
  assert.equal(subject(make().all), 'New project');
});
test('a number keeps its own country code, and loses a leading zero otherwise', () => {
  assert.equal(number({ phone: '+971 50 123 4567' }, india), '+971 50 123 4567');
  assert.equal(number({ phone: '098765 43210' }, india), '+91 98765 43210');
  assert.equal(number({ phone: '555 0100' }, { dial: '' }), '555 0100');
});

test('the dial code and the currency follow the clock', () => {
  assert.deepEqual(place('Asia/Kolkata'), { dial: '+91', money: 'INR' });
  assert.deepEqual(place('Asia/Dubai'), { dial: '+971', money: 'AED' });
  assert.deepEqual(place('America/New_York'), { dial: '+1', money: 'USD' });
  assert.deepEqual(place('America/Sao_Paulo'), { dial: '', money: 'USD' });
  assert.deepEqual(place('Australia/Perth'), { dial: '+61', money: 'USD' });
  assert.deepEqual(place('Nowhere/Known'), { dial: '', money: 'USD' });
  for (const [code, steps] of Object.entries(budget.money)) assert.equal(steps.length, 4, code);
});
test('months are named across the turn of the year', () => {
  const dec = new Date(2026, 11, 31), jan = new Date(2027, 0, 1);
  assert.equal(months([0, 1], jan), 'January or February');
  assert.equal(months([1, 2], dec), 'January or February');
  assert.equal(months([3, null], dec), 'March 2027 or later');
  assert.equal(months([3, null], jan), 'April or later');
  assert.equal(months(null), '');
});
test('every need belongs to the group that lists it, and every group has its own questions', () => {
  for (const s of sides) for (const id of s.needs) assert.equal(needs[id].side, s.id);
  for (const s of sides) assert.ok(today[s.id].length && matters[s.id].length, s.id);
  assert.equal(sides.flatMap((s) => s.needs).length, 9);
  assert.equal(list(['a', 'b', 'c']), 'a, b and c');
});
