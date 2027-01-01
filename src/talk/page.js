// The contact page: every question in view at once, a scene that takes shape as they are
// answered, and the message writing itself beside them. The lime button always says what
// is still missing, and takes you there, until there is nothing missing and it sends.
import './talk.css';
import './page.css';
import { needs, words, page } from './options.js';
import { createBrief, message, useLink } from './brief.js';
import { kit } from './markup.js';
import { connect } from './fields.js';
import { Drop, rolling } from './controls.js';
import { deliver, copy, isDirect, ways } from './deliver.js';
import { move, pop, shake, arrive, pressable, springs } from './motion.js';
import { moves } from './moves.js';

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

// `root` holds the page's form, written into the HTML by the build (or here, if it was not).
// The second argument is a look with its scene, such as looks/first-light.page.js.
export function contactPage(root, { scene, art, springs: own, moves: ownMoves, delivery } = {}) {
  Object.assign(springs, own); Object.assign(moves, ownMoves); Object.assign(ways, delivery);
  const brief = createBrief();
  if (!root.querySelector('[data-form]')) root.innerHTML = kit('tkp', art).full();
  const $ = (q) => root.querySelector(q), form = $('[data-form]');
  const go = $('[data-go]'), roll = rolling(go), problem = $('[data-problem]'), after = $('[data-step="after"]'), sheet = $('[data-letter]');
  const link = useLink(brief, location.search);

  const order = ['business', 'site', 'name', 'email', 'phone'];
  const fields = connect(root, brief, {
    onEnter(name) { const gap = fields.missing(); if (gap && order.includes(gap.at) && gap.at !== name) fields.slots[gap.at].focus(); else form.requestSubmit(); },
  });
  pressable(root, moves);
  // what the page says about their details follows the way messages are sent
  const details = $('[data-details]');
  if (details && page.details[ways.kind]) details.textContent = page.details[ways.kind];

  /* ---------- each thing you need brings its own question ---------- */
  const holder = $('[data-kinds]'), tell = $('[data-slot="problem"]');
  fields.kinds = {};
  function kinds(now) {
    const need = brief.get('need').filter((id) => needs[id].kinds);
    const kept = [...holder.children], before = follow(now);
    for (const el of kept) if (!need.includes(el.dataset.kind)) { fields.kinds[el.dataset.kind].close(true); delete fields.kinds[el.dataset.kind]; el.remove(); }
    for (const id of need) {
      if (fields.kinds[id]) continue;
      const t = document.createElement('template');
      t.innerHTML = kit('tkp').drop(`kind-${id}`, needs[id].ask).trim();
      const el = t.content.firstElementChild;
      el.dataset.kind = id;
      holder.append(el);
      const d = (fields.kinds[id] = new Drop(el, { onChange: (v) => brief.set('kind', { ...brief.get('kind'), [id]: v }), unfold: (rows) => moves.unfold(rows) }));
      d.set({ label: needs[id].ask, choices: needs[id].kinds, picked: brief.get('kind')[id] || '' });
      if (!now) arrive([el], { y: -14, name: 'land' });
    }
    holder.hidden = !need.length;
    // not sure yet, or not on the list: room to tell it
    const open = brief.get('need').includes('other');
    if (tell.hidden === open) { tell.hidden = !open; if (open) { fields.slots.problem.set(brief.get('problem')); if (!now) arrive([tell], { y: -14, name: 'land' }); } }
    before();
  }
  // what is below a question that comes or goes slides to its new place
  function follow(now) {
    const els = now ? [] : [...holder.querySelectorAll(':scope > *'), tell, ...form.querySelectorAll('.tk-group:not([data-group="need"])')];
    const was = els.map((el) => el.getBoundingClientRect());
    return () => els.forEach((el, i) => {
      if (!el.isConnected || !was[i].height || el.hidden) return;
      const r = el.getBoundingClientRect(), x = was[i].left - r.left, y = was[i].top - r.top;
      if (Math.abs(x) + Math.abs(y) > 1) move(el, { x: 0, y: 0 }, 'land', { from: { x, y } });
    });
  }

  /* ---------- the lime button ---------- */
  let busy = false;
  function label(now) {
    if (busy) return;
    // it is not there until there is something to go on from: the first answer brings it
    const begun = brief.get('need').length > 0;
    if (begun !== form.classList.contains('has-need')) { form.classList.toggle('has-need', begun); if (begun && !now) arrive([go], { y: 46, name: 'land' }); }
    const gap = fields.missing(), text = gap ? words.missing[gap.at] : words.send[brief.get('reply')];
    go.classList.toggle('is-ready', !gap);
    fields.still(!gap);
    if (!gap && !now && go.textContent !== text) pop(go.querySelector('[data-face]'), 0.06);
    roll(text, now);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const gap = fields.missing();
    if (gap) {
      const el = $(`[data-slot="${gap.at}"], [data-pick="${gap.at}"]`) || $(`[data-group="${gap.at}"]`);
      const said = fields.point(gap, { focus: false });
      problem.textContent = fields.slots[gap.at] ? '' : said;
      shake(go);
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      // the field takes the keyboard while this is still the visitor's own press
      fields.point(gap, { focus: true });
      return;
    }
    busy = true;
    if (isDirect() && brief.get('reply') !== 'whatsapp') { roll(words.sending); go.classList.add('is-busy'); }
    const { state, again, text } = await deliver(brief.all, brief.here);
    busy = false; go.classList.remove('is-busy'); label(true);
    done(state, again, text);
    document.dispatchEvent(new CustomEvent('talk:send', { detail: { state } }));
  });

  // The slip goes up into the scene, the sun comes up there, and what happens next is written
  // under it. On a phone the scene comes down to the message for this.
  async function done(state, again, text) {
    const said = words.after[state], title = after.querySelector('[data-title]'), gone = state === 'sent' || state === 'preview';
    title.textContent = said.title;
    after.querySelector('[data-after-text]').textContent = text || said.text;
    const link = after.querySelector('[data-again]');
    link.hidden = !again;
    if (again) { link.href = again; link.target = again.startsWith('http') ? '_blank' : '_self'; link.querySelector('[data-face]').textContent = said.again || words.after.mail.again; }
    const was = sheet.getBoundingClientRect().top;
    root.classList.add('is-done');
    place();
    if (at) { const y = was - sheet.getBoundingClientRect().top; if (Math.abs(y) > 1) move(sheet, { y: 0 }, 'land', { from: { y } }); }
    const side = $('.tk-page__side');
    const bring = () => side.scrollIntoView({ block: matchMedia('(min-width: 960px)').matches ? 'nearest' : 'start', behavior: 'smooth' });
    bring();
    if (gone && at) {
      await wait(420);
      const flight = moves.post(sheet, at);
      await wait(440);
      live?.sent?.(state);
      await wait(260);
      flight.cancel(); sheet.hidden = true;
    } else if (state !== 'failed') live?.sent?.(state);
    after.hidden = false;
    bring(); // again, as the page has just changed its length
    moves.write(title);
    arrive([...after.children].slice(1), { y: 18, gap: 40, delay: 160 });
    title.focus({ preventScroll: true });
  }
  after.querySelector('[data-copy]').addEventListener('click', async (e) => {
    const f = e.currentTarget.querySelector('[data-face]');
    if (await copy(message(brief.all, brief.here))) { f.textContent = words.copied; await wait(1600); f.textContent = words.copy; }
  });
  after.querySelector('[data-restart]').addEventListener('click', () => { brief.clear(); scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- the scene ---------- */
  // it has two places: among the questions, for a phone, and beside them, over the message
  let live = null, at = null;
  if (!scene) for (const el of root.querySelectorAll('[data-scene]')) el.hidden = true;
  const place = () => {
    const spot = [...root.querySelectorAll('[data-scene]')].filter((el) => el.offsetWidth > 0).pop();
    if (spot === at) return;
    live?.gone(); at = spot;
    live = spot ? scene(spot, brief) : null;
  };
  place();
  matchMedia('(min-width: 960px)').addEventListener('change', place);

  /* ---------- typing on a phone: the button and the scene step aside ---------- */
  const touch = matchMedia('(pointer: coarse)');
  const typing = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) && !/range|radio/.test(document.activeElement.type);
  const look = () => root.classList.toggle('is-typing', touch.matches && typing());
  root.addEventListener('focusin', look);
  root.addEventListener('focusout', () => setTimeout(look, 80));

  // the bead moves a little the first time the budget is seen
  if (fields.budget && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); setTimeout(() => fields.budget.hint(), 350); } }, { threshold: 1 });
    seen.observe($('[data-budget]'));
  }

  brief.on((key) => {
    if (key === 'need' || key === '*') kinds(key === '*');
    if (key === '*') { after.hidden = true; sheet.hidden = false; root.classList.remove('is-done'); place(); }
    problem.textContent = '';
    label();
  });
  kinds(true);
  label(true);
  if (link.side && !link.need) fields.lead(link.side, 500);
  return { fields, brief };
}
