// Joins the controls to the brief. Both forms call this on their own HTML; whatever
// controls are there are found and wired, and an answer given in one place shows
// everywhere it is asked.
import { sides, today, trade, matters, when, budget, hours, words } from './options.js';
import { letter, sideOf, sizeOf, missing } from './brief.js';
import { months } from './place.js';
import { keys, pick, slider, slot, letterView, Drop } from './controls.js';
import { isDirect } from './deliver.js';
import { pop } from './motion.js';
import { moves } from './moves.js';

export function connect(root, brief, { onEnter } = {}) {
  const $ = (q) => root.querySelector(q), here = brief.here, c = { drops: {}, slots: {}, picks: {} };

  if ($('[data-keys]')) c.keys = keys($('[data-keys]'), { onToggle: (id) => brief.toggle('need', id), turn: (...a) => moves.turn(...a) });
  for (const el of root.querySelectorAll('[data-pick]')) c.picks[el.dataset.pick] = pick(el, { onChange: (v) => brief.set(el.dataset.pick, v) });
  for (const el of root.querySelectorAll('[data-drop]')) c.drops[el.dataset.drop] = new Drop(el, { onChange: (v) => brief.set(el.dataset.drop, v), unfold: (rows) => moves.unfold(rows) });
  for (const el of root.querySelectorAll('[data-slot]')) {
    const name = el.dataset.slot;
    c.slots[name] = slot(el, { onInput: (v) => brief.set(name, v), onEnter: () => onEnter?.(name) });
  }
  if ($('[data-budget]')) c.budget = slider($('[data-budget]'), { onChange: (v) => brief.set('budget', v) });
  if ($('[data-letter]')) c.letter = letterView($('[data-letter]'), {
    lines: () => letter(brief.all, here), own: () => brief.get('own'), onOwn: (v) => brief.set('own', v), write: moves.write,
  });

  // the dial code stands beside the number rather than in it, so the browser can still fill
  // the number in, and it steps aside for a number that brings its own
  const phone = c.slots.phone;
  if (phone) {
    const el = root.querySelector('[data-slot="phone"]'), dial = el.querySelector('[data-dial]');
    dial.textContent = here.dial;
    c.dial = () => {
      const show = !!here.dial && !brief.get('phone').trim().startsWith('+');
      el.classList.toggle('has-dial', show);
      if (show && dial.offsetWidth) el.style.setProperty('--dial', `${dial.offsetWidth}px`);
    };
  }

  const all = () => brief.all;
  const paint = {
    need(now) {
      c.keys?.show(all().need, now);
      const side = sideOf(all()), size = sizeOf(all()), d = c.drops;
      d.today?.set({ label: today.label, choices: today[side], picked: all().today });
      d.matters?.set({ label: matters.label, choices: matters[side], picked: all().matters });
      if (size) d.size?.set({ label: size.label, choices: size.choices, picked: all().size });
    },
    kind() { for (const [k, d] of Object.entries(c.kinds || {})) d.set({ picked: all().kind[k] || '' }); },
    trade() { c.drops.trade?.set({ label: trade.label, choices: trade.choices, picked: all().trade }); },
    when(now) {
      c.drops.when?.set({ label: when.label, choices: dated, picked: all().when });
      c.picks.when?.set(all().when);
      const line = $('[data-months]'), at = when.choices.find((x) => x.id === all().when);
      if (line) {
        const text = at?.months ? months(at.months) : '';
        if (line.textContent !== text) { line.textContent = text; if (text && !now) moves.write(line); }
      }
    },
    hours() { c.drops.hours?.set({ label: hours.label, choices: hours.choices, picked: all().hours }); },
    budget() { c.budget?.set(all().budget, budget.money[here.money] || budget.money.USD, budget.unsure); },
    reply() { c.picks.reply?.set(all().reply); where(); },
    phone() { c.dial?.(); },
  };
  const dated = when.choices.map((x) => ({ ...x, note: x.months ? months(x.months) : 'Whenever it is ready' }));
  // which field the chosen way of replying needs, if any
  function where() {
    const r = all().reply, show = r === 'email' && !isDirect() ? 'email-app' : r;
    for (const el of root.querySelectorAll('[data-for]')) el.hidden = el.dataset.for !== show;
    c.dial?.();
  }

  const heard = brief.on((key) => {
    if (key === '*') return show(true);
    if (key in c.slots && document.activeElement !== c.slots[key].input) c.slots[key].set(brief.get(key));
    if (key === 'need') { paint.need(); paint.kind(); }
    else if (key === 'matters') { if (!c.drops.matters?.isOpen) paint.need(); }
    else if (key in paint && !(key === 'budget' || key === 'reply' || key === 'when' || key === 'trade' || key === 'hours')) paint[key]();
    else if (key === 'when') paint.when();
    else if (key === 'reply') paint.reply();
    c.letter?.show();
  });
  function show(now = true) {
    for (const k in paint) paint[k](now);
    for (const k in c.slots) { c.slots[k].set(brief.get(k)); c.slots[k].why(''); }
    c.letter?.show(now);
  }
  show(true);

  // "Nothing is sent until you press Send" is there, and read out with the button, only while
  // the button says Send
  const still = $('[data-still]'), go = $('[data-go]');
  c.still = (on) => { still.hidden = !on; if (on) go.setAttribute('aria-describedby', still.id); else go.removeAttribute('aria-describedby'); };

  c.missing = () => missing(all(), { direct: isDirect() });
  // shows what is wrong next to the question itself, and goes there
  c.point = (gap, { focus = true } = {}) => {
    const field = c.slots[gap.at];
    if (field) { field.why(words.problem[gap.why]); if (focus) field.focus(); }
    else if (gap.at === 'reply') { if (focus) c.picks.reply?.focus(); }
    else if (gap.at === 'need' && focus) c.keys?.all[0].focus();
    return words.problem[gap.why];
  };
  // a link can ask for one group of keys: it goes to the top, and its keys nod one by one
  c.lead = (side, wait = 0) => {
    const box = $('[data-keys]');
    for (const s of [...sides].sort((a, b) => (a.id === side) - (b.id === side) || sides.indexOf(b) - sides.indexOf(a))) box.prepend(box.querySelector(`[data-side="${s.id}"]`));
    if (side) box.firstElementChild.querySelectorAll('[data-face]').forEach((el, i) => setTimeout(() => pop(el, 0.05), wait + i * 80));
  };
  c.show = show;
  c.gone = heard;
  return c;
}
