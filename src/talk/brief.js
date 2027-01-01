// The one set of answers behind both forms. The short form and the contact page read and
// write the same brief, so whatever was answered in one is already there in the other. It
// lives in this tab only and is gone when the tab closes.
import { person, needs, sides, today, trade, matters, when, budget, hours, projects } from './options.js';
import { place } from './place.js';

const KEPT = 'talk';
const BRAND = 'brand'; // shared with the "Yours" window at the end of the Work page

const blank = () => ({
  need: [], kind: {}, problem: '', size: '', today: '', trade: '', matters: [], when: '', budget: '',
  name: '', business: '', site: '', reply: '', phone: '', email: '', hours: '', note: '',
  from: '', like: '', // the project they came from, and the answer that came with it
  own: null, // the message as the visitor rewrote it by hand
});

const store = {
  get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
  set(key, v) { try { sessionStorage.setItem(key, v); } catch { /* private mode: nothing is kept */ } },
};

export function createBrief({ here = place(), keep = store } = {}) {
  let data = blank();
  try { data = { ...data, ...JSON.parse(keep.get(KEPT) || '{}') }; } catch { /* an old shape: start clean */ }
  if (!data.business) data.business = (keep.get(BRAND) || '').trim();
  const heard = new Set();

  const brief = {
    here,
    get all() { return data; },
    get: (key) => data[key],
    // One change, told to everyone who listens: the letter, the scene, the button.
    set(key, value) {
      if (JSON.stringify(data[key]) === JSON.stringify(value)) return;
      const was = data[key];
      data[key] = value;
      if (key === 'need') tidy(brief);
      keep.set(KEPT, JSON.stringify(data));
      if (key === 'business') keep.set(BRAND, value.trim());
      for (const fn of heard) fn(key, value, was);
    },
    toggle(key, id) { brief.set(key, data[key].includes(id) ? data[key].filter((x) => x !== id) : [...data[key], id]); },
    on(fn) { heard.add(fn); return () => heard.delete(fn); },
    clear() {
      data = blank();
      keep.set(KEPT, JSON.stringify(data));
      for (const fn of heard) fn('*');
    },
  };
  return brief;
}

// When a need is dropped, its follow-up answers go with it.
function tidy(brief) {
  const { need, kind } = brief.all;
  const left = Object.fromEntries(Object.entries(kind).filter(([id]) => need.includes(id)));
  if (Object.keys(left).length !== Object.keys(kind).length) brief.all.kind = left;
  const side = sideOf(brief.all);
  const has = (list, id) => list.some((c) => c.id === id);
  if (brief.all.today && !has(today[side], brief.all.today)) brief.all.today = '';
  brief.all.matters = brief.all.matters.filter((id) => has(matters[side], id));
  const size = sizeOf(brief.all);
  if (brief.all.size && !(size && has(size.choices, brief.all.size))) brief.all.size = '';
}

// Which group's questions to ask: the one every need belongs to, or a website's.
export function sideOf({ need }) {
  const known = new Set(need.map((id) => needs[id]?.side).filter(Boolean));
  return known.size === 1 ? [...known][0] : 'websites';
}
export const sizeOf = ({ need }) => needs[need.find((id) => needs[id]?.size)]?.size || null;

// Links from the rest of the site: /contact/?need=store&kind=redesign&from=khadi-india, or
// /contact/?side=tools, which chooses nothing and puts that group of keys first.
// &trade=food fills in what they do. A need together with &from= is "one like this": the
// project is named for as long as that answer stands.
// Anything not on the list is ignored, so an address can't put words in the form.
export function readLink(search) {
  const q = new URLSearchParams(search);
  const need = (q.get('need') || '').split(',').filter((id) => Object.hasOwn(needs, id));
  const kind = {};
  for (const id of need) {
    const k = needs[id].kinds?.find((x) => x.id === q.get('kind'));
    if (k) kind[id] = k.id;
  }
  const from = /^[a-z0-9-]{1,40}$/.test(q.get('from') || '') ? q.get('from') : '';
  const side = sides.some((s) => s.id === q.get('side')) ? q.get('side') : '';
  const said = q.get('trade') || '', line = Object.hasOwn(trade.aka, said) ? trade.aka[said] : said;
  return { need, kind, from, side, trade: trade.choices.some((c) => c.id === line) ? line : '' };
}
export function useLink(brief, search) {
  const { need, kind, from, side, trade: line } = readLink(search);
  if (need.length) brief.set('need', need);
  if (Object.keys(kind).length) brief.set('kind', { ...brief.get('kind'), ...kind });
  if (from) brief.set('from', from);
  if (need.length) brief.set('like', from ? need[0] : '');
  if (line) brief.set('trade', line);
  return { need: need.length > 0, side };
}

export const likeOf = (b) => (b.need.includes(b.like) && Object.hasOwn(projects, b.from) ? projects[b.from] : null);

/* ---------- what is still missing ---------- */
const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const digits = (v) => v.replace(/\D/g, '').length;

// The first thing still needed, or null when the message can go. `direct` is true when the
// page sends the message itself: then a reply by email needs an address, which a message
// from the visitor's own mail app would have carried anyway.
export function missing(b, { direct = false } = {}) {
  if (!b.need.length) return { at: 'need', why: 'need' };
  if (!b.name.trim()) return { at: 'name', why: 'name' };
  if (!b.reply) return { at: 'reply', why: 'reply' };
  if (b.reply === 'call') {
    if (!b.phone.trim()) return { at: 'phone', why: 'phone' };
    if (digits(b.phone) < 7) return { at: 'phone', why: 'phoneShort' };
  }
  if (b.reply === 'email') {
    if (direct && !b.email.trim()) return { at: 'email', why: 'email' };
    if (b.email.trim() && !email.test(b.email.trim())) return { at: 'email', why: 'emailOdd' };
  }
  return null;
}

/* ---------- the message, written for the visitor ---------- */
const by = (list, id) => list?.find((c) => c.id === id);
const said = (c) => c && (c.say ?? c.name.toLowerCase());
export function list(items) {
  if (items.length < 2) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}
const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const needSaid = (b, id) => by(needs[id].kinds, b.kind[id])?.say || needs[id].say;

// Their number in full. A number that already starts with + keeps its own code.
export function number(b, here) {
  const v = b.phone.trim();
  if (!v || v.startsWith('+') || !here.dial) return v;
  return `${here.dial} ${v.replace(/^0+/, '')}`;
}

// Line by line, each with a name, so the page can show which line an answer has changed.
export function letter(b, here) {
  const lines = [];
  const add = (key, text) => { if (text) lines.push({ key, text }); };
  const side = sideOf(b);
  const who = b.name.trim(), firm = b.business.trim();

  add('hello', who || firm
    ? `Hi ${person.name}, ${who ? `I’m ${who}` : 'this is'}${firm ? `${who ? ' from ' : ' '}${firm}` : ''}.`
    : `Hi ${person.name},`);

  const wants = b.need.filter((id) => id !== 'other').map((id) => needSaid(b, id));
  const else_ = b.need.includes('other');
  const own = else_ && b.problem.trim(), told = own && (/[.!?…:;]$/.test(own) ? own : `${own}.`), like = likeOf(b);
  if (wants.length) add('need', `I need ${list(wants)}${else_ && !own ? `, and ${needs.other.say}` : ''}.${like ? ` Something like ${like.say}.` : ''}`);
  else if (else_) add('need', own ? `What I need help with: ${told}` : 'I would like to talk through what I need.');
  if (wants.length && own) add('problem', `I also need help with this: ${told}`);
  add('trouble', b.need.map((id) => by(needs[id].kinds, b.kind[id])?.tell).filter(Boolean).join(' '));

  const does = said(by(trade.choices, b.trade)), has = said(by(today[side], b.today));
  const field = does && b.trade !== 'another' && `we work in ${does}`;
  add('about', field || has ? `${up([field, has && `today ${has}`].filter(Boolean).join(', and '))}.` : '');

  const size = by(sizeOf(b)?.choices, b.size);
  add('size', size?.say ? `${up(size.say)}.` : '');

  const first = b.matters.map((id) => { const c = by(matters[side], id); return c.say ?? lower(c.name); });
  add('matters', first.length ? `What matters most: ${list(first)}.` : '');

  const time = said(by(when.choices, b.when)), much = money(b, here);
  add('plan', [time && `Timing: ${time}.`, much && `Budget: ${much}.`].filter(Boolean).join(' '));

  add('site', b.site.trim() ? `Have a look: ${b.site.trim()}` : '');
  add('note', b.note.trim());

  if (b.reply === 'whatsapp') add('reply', 'Please reply here on WhatsApp.');
  if (b.reply === 'email') add('reply', `Please reply by email${b.email.trim() ? `: ${b.email.trim()}` : ''}.`);
  if (b.reply === 'call') {
    const at = by(hours.choices, b.hours);
    add('reply', `Please call me${number(b, here) ? ` on ${number(b, here)}` : ''}${at?.say ? `, ${at.say}` : ''}.`);
  }
  return lines;
}
// Lower case inside a sentence, except where the capitals are the name itself.
const lower = (s) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

export function money(b, here) {
  if (b.budget === 'unsure') return 'not sure yet';
  const text = (budget.money[here.money] || budget.money.USD)[b.budget];
  return b.budget === '' || !text ? '' : lower(text);
}

export const message = (b, here) => b.own ?? letter(b, here).map((l) => l.text).join('\n');
export function subject(b) {
  const what = b.need.filter((id) => id !== 'other').map((id) => needSaid(b, id));
  const who = b.business.trim() || b.name.trim();
  return `New project${who ? `, ${who}` : ''}${what.length ? `: ${list(what)}` : ''}`;
}

export function routes(b, here) {
  const text = message(b, here);
  return {
    whatsapp: `https://wa.me/${person.whatsapp}?text=${encodeURIComponent(text)}`,
    mail: `mailto:${person.email}?subject=${encodeURIComponent(subject(b))}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`,
  };
}
