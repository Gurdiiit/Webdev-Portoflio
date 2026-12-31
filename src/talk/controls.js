// The controls both forms are made of. Each one takes the HTML from markup.js, makes it
// work, and says what was chosen; none of them knows about the others or about the brief.
import { words } from './options.js';
import { move, put, pop, born, shake, latch, slideTo, fallTo, grow, halt, limits } from './motion.js';

const box = (el) => el.getBoundingClientRect();
const radius = (el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;

/* ---------- the keys: any number of them can be on ---------- */
export function keys(root, { onToggle, turn }) {
  const all = [...root.querySelectorAll('[data-key]')];
  root.addEventListener('click', (e) => { const k = e.target.closest('[data-key]'); if (k) onToggle(k.dataset.key, k); });
  return {
    all,
    show(ids, now = false) {
      for (const k of all) {
        const on = ids.includes(k.dataset.key);
        if ((k.getAttribute('aria-pressed') === 'true') === on) continue;
        k.setAttribute('aria-pressed', String(on));
        k.classList.toggle('was-pressed', on && !now); // plays the drawing once
        turn(k, on, now);
      }
    },
  };
}

/* ---------- up to four choices, one thumb ---------- */
export function pick(root, { onChange }) {
  const track = root.querySelector('.tk-pick__track'), thumb = root.querySelector('.tk-pick__thumb');
  const ones = [...root.querySelectorAll('label.tk-pick__one')], lit = root.querySelector('.tk-pick__lit').children, inputs = ones.map((o) => o.querySelector('input'));
  const index = () => inputs.findIndex((i) => i.checked);
  let shown = -1;
  const place = (now) => {
    const i = index();
    root.classList.toggle('has-value', i >= 0);
    ones.forEach((o, n) => { o.classList.toggle('is-on', n === i); lit[n].classList.toggle('is-on', n === i); });
    if (i < 0) { shown = -1; return; }
    const a = ones[i].offsetLeft, b = a + ones[i].offsetWidth;
    if (b <= a) return; // not on screen yet; the observer below calls again
    const first = shown < 0;
    shown = i;
    if (first && !now) { slideTo(thumb, a + (b - a) * 0.28, b - (b - a) * 0.28, { now: true }); }
    slideTo(thumb, a, b, { now });
  };
  const choose = (i) => { if (!inputs[i] || inputs[i].checked) return; inputs[i].checked = true; place(); onChange(inputs[i].value); };
  track.addEventListener('change', () => { place(); onChange(inputs[index()].value); });
  // the thumb can also be dragged along
  let from = null;
  track.addEventListener('pointerdown', (e) => { if (!e.button) from = { x: e.clientX, id: e.pointerId, moved: false }; });
  track.addEventListener('pointermove', (e) => {
    if (!from || e.pointerId !== from.id) return;
    if (!from.moved) { if (Math.abs(e.clientX - from.x) < 8) return; from.moved = true; track.setPointerCapture(e.pointerId); }
    choose(ones.findIndex((o) => { const r = box(o); return e.clientX >= r.left && e.clientX < r.right; }));
  });
  const end = () => { from = null; };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
  new ResizeObserver(() => place(true)).observe(track);
  return { set(v) { if (inputs.every((i) => i.checked === (i.value === v)) && shown === index()) return; inputs.forEach((i) => { i.checked = i.value === v; }); place(true); }, focus: () => inputs[Math.max(0, index())].focus() };
}

/* ---------- the words on the lime button ---------- */
// Old ones roll out at the top, new ones in from below, and the button closes up round them.
export function rolling(go) {
  const say = go.querySelector('[data-say]'), hold = say.parentElement;
  const width = (el, s) => { el.style.width = `${s.w.x.toFixed(1)}px`; };
  return (text, now = false) => {
    if (say.textContent === text) return;
    const w0 = hold.offsetWidth, old = say.cloneNode(true);
    say.textContent = text;
    hold.style.width = '';
    if (now) return;
    const w1 = hold.offsetWidth, wider = w1 > w0;
    hold.querySelector('.tk-go__old')?.remove();
    old.className = 'tk-go__old'; old.removeAttribute('data-say'); old.setAttribute('aria-hidden', 'true');
    hold.append(old);
    const off = () => old.remove();
    old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-130%)', opacity: 0 }], { duration: 150, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).finished.then(off, off);
    move(say, { y: 0 }, 'pop', { from: { y: 26 }, delay: 70 });
    say.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, delay: 70, fill: 'backwards' });
    // room for longer words is made before they come, and given up after the old ones have gone
    if (w0 !== w1) move(hold, { w: w1 }, wider ? 'tap' : 'land', { from: { w: w0 }, delay: wider ? 0 : 90, draw: width, done: () => { hold.style.width = ''; } });
  };
}

/* ---------- drop-down ---------- */
// The field itself opens: its own box grows downwards, the line of light along its foot
// travels with it, and the choices are uncovered behind it. The button keeps the keyboard
// the whole time, as a select does, and tells screen readers which choice is under it.
let opened = null;
export class Drop {
  constructor(root, { onChange, unfold }) {
    this.root = root; this.onChange = onChange; this.unfold = unfold;
    this.multi = 'multi' in root.dataset;
    this.label = root.querySelector('.tk-label');
    this.button = root.querySelector('[role="combobox"]');
    this.lid = root.querySelector('.tk-drop__lid'); this.face = root.querySelector('.tk-drop__face');
    this.value = root.querySelector('[data-value]');
    this.beads = root.querySelector('.tk-beads');
    this.box = root.querySelector('[data-box]');
    this.skin = root.querySelector('[data-skin]');
    this.scroll = root.querySelector('[data-scroll]');
    this.light = root.querySelector('[data-light]');
    this.ul = root.querySelector('[role="listbox"]');
    this.choices = []; this.picked = this.multi ? [] : ''; this.at = -1; this.isOpen = false; this.typed = '';
    this.button.addEventListener('click', () => (this.isOpen ? this.close() : this.open()));
    this.button.addEventListener('keydown', (e) => this.key(e));
    // the list must not take the keyboard away from the button
    this.box.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') e.preventDefault(); });
    this.box.addEventListener('mousedown', (e) => e.preventDefault());
    this.ul.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') this.point(this.items.indexOf(e.target.closest('[role="option"]'))); });
    this.ul.addEventListener('click', (e) => { const i = this.items.indexOf(e.target.closest('[role="option"]')); if (i >= 0) this.choose(i); });
    this.box.querySelector('[data-done]')?.addEventListener('click', () => this.close());
  }
  // `choices` can change while the form is in use: what is asked follows what is needed.
  set({ label, choices, picked }) {
    if (label !== undefined) this.label.textContent = label;
    if (choices && choices !== this.choices) { this.choices = choices; this.stale = true; }
    if (picked !== undefined) this.picked = picked;
    this.say(true);
    if (this.stale && this.isOpen) this.close(true);
    else if (this.items) this.mark();
  }
  get items() { return [...this.ul.children]; }
  has(id) { return this.multi ? this.picked.includes(id) : this.picked === id; }
  build() {
    this.stale = false;
    const id = this.button.id;
    this.ul.replaceChildren(...this.choices.map((c, i) => {
      const li = document.createElement('li');
      li.className = 'tk-option'; li.id = `${id}-${i}`; li.setAttribute('role', 'option');
      const name = document.createElement('span'); name.className = 'tk-option__name'; name.textContent = c.name;
      li.append(name);
      if (c.note) { const n = document.createElement('small'); n.textContent = c.note; li.append(n); }
      const tick = document.createElement('i'); tick.className = 'tk-tick'; tick.setAttribute('aria-hidden', 'true');
      li.append(tick);
      return li;
    }));
    this.mark();
  }
  mark() {
    this.items.forEach((li, i) => {
      const c = this.choices[i], on = this.has(c.id);
      li.setAttribute('aria-selected', String(on));
      // where several can be chosen, the order is the answer: first, second, third
      li.querySelector('.tk-tick').textContent = this.multi && on ? String(this.picked.indexOf(c.id) + 1) : '';
    });
  }
  say(now) {
    const names = this.choices.filter((c) => this.has(c.id));
    if (this.multi) names.sort((a, b) => this.picked.indexOf(a.id) - this.picked.indexOf(b.id));
    const text = !names.length ? words.choose : names.length < 3 ? names.map((c) => c.name).join(', ') : `${names[0].name} and ${names.length - 1} more`;
    this.root.classList.toggle('has-value', names.length > 0);
    this.value.classList.toggle('is-empty', !names.length);
    if (this.value.textContent === text) return;
    this.value.textContent = text;
    if (!now && this.multi) pop(this.value, 0.05);
  }
  open(at) {
    if (this.isOpen) return;
    opened?.close(true);
    opened = this;
    this.isOpen = true;
    if (this.stale || !this.ul.children.length) this.build();
    this.box.hidden = false;
    this.root.classList.add('is-open');
    this.button.setAttribute('aria-expanded', 'true');
    this.button.focus({ preventScroll: true }); // phones do not do this by themselves
    this.place();
    this.unfold(this.items);
    const start = at ?? Math.max(0, this.choices.findIndex((x) => this.has(x.id)));
    this.at = -1;
    this.point(start, true);
    this.again = () => this.place();
    addEventListener('resize', this.again);
    this.outside = (e) => { if (!this.root.contains(e.target)) this.close(); };
    this.away = (e) => { if (e.relatedTarget && !this.root.contains(e.relatedTarget)) this.close(); };
    document.addEventListener('pointerdown', this.outside, true);
    this.root.addEventListener('focusout', this.away);
  }
  // Where the open list stands. The page never scrolls for it: a field near the foot of the
  // window opens upwards as far as it has to, and a long list scrolls inside itself.
  place() {
    const w = this.root.offsetWidth, h = this.face.offsetHeight, c = radius(this.face), row = this.root.parentElement, f = box(this.root);
    // a narrow field opens to the full width of the row it stands in
    const span = w < 300 && row.clientWidth > w + 20 ? row.clientWidth : w, l = span > w ? box(row).left - f.left : 0;
    this.root.style.setProperty('--span', `${span}px`); this.root.style.setProperty('--left', `${l}px`);
    const css = getComputedStyle(this.root), room = (name) => parseFloat(css.getPropertyValue(name)) || 0;
    const top = room('--tk-head') + 8, foot = innerHeight - room('--tk-foot') - 12;
    this.scroll.style.maxHeight = `${Math.max(160, Math.min(520, foot - top - h))}px`;
    const full = this.box.offsetHeight, up = f.top - Math.max(top, Math.min(f.top, foot - full));
    const fresh = !this.edge;
    this.shut = { l: -l, t: 0, r: w - l, b: h, c };
    this.edge ||= this.shut;
    if (fresh && span > w) this.lean(-l, span - w + l);
    halt(this.mover);
    this.mover = grow(this.edge, { l: 0, t: -up, r: span, b: full - up, c }, (e) => this.draw(e), { away: 'land' });
  }
  draw(e) {
    this.edge = e;
    const w = e.r - e.l, h = e.b - e.t;
    this.lid.style.transform = this.scroll.style.transform = e.t ? `translate3d(0,${e.t.toFixed(2)}px,0)` : '';
    this.skin.style.transform = `translate3d(${e.l.toFixed(2)}px,${e.t.toFixed(2)}px,0)`;
    this.skin.style.width = `${w.toFixed(2)}px`; this.skin.style.height = `${h.toFixed(2)}px`;
    this.scroll.style.clipPath = `inset(0 ${Math.max(0, this.box.offsetWidth - e.r).toFixed(2)}px ${Math.max(0, this.box.offsetHeight - h).toFixed(2)}px ${Math.max(0, e.l).toFixed(2)}px round ${e.c}px)`;
  }
  // in a field that widens, the words slide to the new left edge and the beads to the right
  lean(left, right) {
    for (const el of [this.label, this.value]) move(el, { x: 0 }, 'land', { from: { x: left } });
    move(this.beads, { x: 0 }, 'land', { from: { x: -right } });
  }
  close(now = false) {
    if (!this.isOpen) return;
    this.isOpen = false;
    if (opened === this) opened = null;
    document.removeEventListener('pointerdown', this.outside, true);
    removeEventListener('resize', this.again);
    this.root.removeEventListener('focusout', this.away);
    this.button.setAttribute('aria-expanded', 'false');
    this.button.removeAttribute('aria-activedescendant');
    this.root.classList.add('is-closing');
    const over = () => { this.box.hidden = true; this.lid.style.transform = this.scroll.style.transform = ''; this.root.classList.remove('is-open', 'is-closing'); this.edge = null; this.ul.querySelector('.is-taken')?.classList.remove('is-taken'); if (this.stale) this.build(); };
    halt(this.mover);
    if (now) return over();
    if (this.shut.l || this.shut.r < this.box.offsetWidth) {
      move(this.beads, { x: this.shut.r - this.box.offsetWidth }, 'tap');
      if (this.shut.l) for (const el of [this.label, this.value]) move(el, { x: this.shut.l }, 'land');
    }
    this.mover = grow(this.edge, this.shut, (e) => this.draw(e), { away: [0.3, 0.22], done: () => { for (const el of [this.label, this.value, this.beads]) put(el, { x: 0 }); over(); } });
  }
  point(i, now = false) {
    if (i < 0 || i === this.at) return;
    const items = this.items, li = items[i];
    if (!li) return;
    items[this.at]?.classList.remove('is-at');
    this.at = i;
    li.classList.add('is-at');
    this.button.setAttribute('aria-activedescendant', li.id);
    fallTo(this.light, li.offsetTop, li.offsetTop + li.offsetHeight, { now });
    const t = li.offsetTop, b = t + li.offsetHeight, s = this.scroll, end = s.clientHeight - (this.multi ? 52 : 0);
    if (t < s.scrollTop) s.scrollTop = t; else if (b > s.scrollTop + end) s.scrollTop = b - end + 6;
  }
  choose(i) {
    const c = this.choices[i], li = this.items[i];
    this.point(i);
    if (this.multi) {
      this.picked = this.has(c.id) ? this.picked.filter((x) => x !== c.id) : [...this.picked, c.id];
      this.mark(); this.say();
      if (this.has(c.id)) born(li.querySelector('.tk-tick'));
      this.onChange(this.picked);
      return;
    }
    const from = box(li.querySelector('.tk-option__name'));
    const changed = this.picked !== c.id;
    this.picked = c.id;
    this.mark(); this.say(true);
    const to = box(this.value);
    li.classList.add('is-taken');
    // the chosen words travel from the list up into the field, instead of appearing there
    move(this.value, { x: 0, y: 0 }, 'land', { from: { x: from.left - to.left, y: from.top - to.top } });
    this.close();
    if (changed) this.onChange(c.id);
  }
  key(e) {
    const { key } = e, n = this.choices.length, open = this.isOpen;
    const stopIt = () => { e.preventDefault(); e.stopPropagation(); };
    if (!open) {
      if (key === 'ArrowDown' || key === 'ArrowUp') { stopIt(); this.open(); }
      else if (key === 'Home' || key === 'End') { stopIt(); this.open(key === 'Home' ? 0 : n - 1); }
      else if (key.length === 1 && key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) { stopIt(); this.open(); this.find(key); }
      return;
    }
    if (key === 'ArrowDown') { stopIt(); this.point(Math.min(n - 1, this.at + 1)); }
    else if (key === 'ArrowUp') { stopIt(); if (e.altKey) this.choose(this.at); else this.point(Math.max(0, this.at - 1)); }
    else if (key === 'Home' || key === 'PageUp') { stopIt(); this.point(0); }
    else if (key === 'End' || key === 'PageDown') { stopIt(); this.point(n - 1); }
    else if (key === 'Enter' || key === ' ') { stopIt(); this.choose(this.at); }
    else if (key === 'Escape') { stopIt(); this.close(); }
    else if (key === 'Tab') { if (!this.multi) this.choose(this.at); this.close(); }
    else if (key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { stopIt(); this.find(key); }
  }
  // typing the first letters goes to the choice that starts with them
  find(letter) {
    clearTimeout(this.forget);
    this.typed += letter.toLowerCase();
    this.forget = setTimeout(() => { this.typed = ''; }, 600);
    const same = [...this.typed].every((x) => x === this.typed[0]), text = same ? this.typed[0] : this.typed;
    const start = same ? this.at + 1 : this.at;
    for (let k = 0; k < this.choices.length; k++) {
      const i = (start + k) % this.choices.length;
      const plain = this.choices[i].name.toLowerCase().replace(/^(an?|the) /, '');
      if (plain.startsWith(text) || this.choices[i].name.toLowerCase().startsWith(text)) { this.point(i); return; }
    }
  }
  focus() { this.button.focus(); }
}

/* ---------- the budget ---------- */
// The rail is a line of light with four stops and one bead. The bead gives under the
// finger, stretches with its speed, and is drawn to the nearest stop when it is let go.
// Under it all is an ordinary range input, for the keyboard and for screen readers.
export function slider(root, { onChange }) {
  const rail = root.querySelector('[data-rail]'), bead = root.querySelector('[data-bead]'), lit = root.querySelector('[data-lit]');
  const input = root.querySelector('input'), amount = root.querySelector('[data-amount]'), unsure = root.querySelector('[data-unsure]');
  const stops = [...root.querySelectorAll('.tk-budget__stop')];
  let names = ['', '', '', ''], value = '', held = false, width = 0;
  const at = (n) => (n / 3) * width;
  const draw = (el, s) => {
    const fast = held ? Math.min(0.3, Math.abs(s.x.v) / 2600) : Math.min(0.22, Math.abs(s.x.v) / 3400);
    const grip = s.g ? s.g.x : 0;
    const sx = (1 + fast) * (1 + grip * limits.small), sy = 1 / sx;
    el.style.transform = `translate3d(${s.x.x.toFixed(2)}px,0,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    el.style.setProperty('--x', s.x.x.toFixed(1)); // for a bead that rolls
    lit.style.transform = `scaleX(${width ? Math.max(0, Math.min(1, s.x.x / width)).toFixed(4) : 0})`;
  };
  const tell = (text, empty) => {
    amount.classList.toggle('is-empty', empty);
    if (amount.textContent === text) return;
    amount.textContent = text;
    pop(amount, 0.05);
  };
  const show = (now) => {
    const known = typeof value === 'number';
    root.classList.toggle('has-value', value !== '');
    root.classList.toggle('is-unsure', value === 'unsure');
    unsure.setAttribute('aria-pressed', String(value === 'unsure'));
    stops.forEach((s, i) => s.classList.toggle('is-lit', known && i <= value));
    tell(known ? names[value] : value === 'unsure' ? input.dataset.unsure : words.choose, !known);
    input.value = known ? value : 0;
    input.setAttribute('aria-valuetext', known ? names[value] : value === 'unsure' ? input.dataset.unsure : words.choose);
    if (!width) return;
    if (now) put(bead, { x: at(known ? value : 0) }, draw);
    else if (!held) move(bead, { x: at(known ? value : 0) }, 'land', { draw });
  };
  const set = (v, now) => { const changed = v !== value; value = v; show(now); if (changed) onChange(v); };
  const reach = (e) => {
    const r = box(rail), x = Math.max(-6, Math.min(width + 6, e.clientX - r.left - (r.width - width) / 2));
    const n = Math.max(0, Math.min(3, Math.round((x / width) * 3)));
    // it leans towards the stop it is passing
    move(bead, { x: x + (at(n) - x) * 0.35 }, [0.14, 0.12], { draw });
    set(n);
  };
  rail.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault();
    rail.setPointerCapture(e.pointerId);
    held = true; root.classList.add('is-held');
    move(bead, { g: 1 }, 'tap', { from: { g: 0 }, draw });
    reach(e);
  });
  rail.addEventListener('pointermove', (e) => { if (held) reach(e); });
  const drop = () => {
    if (!held) return;
    held = false; root.classList.remove('is-held');
    move(bead, { g: 0 }, 'tap', { draw });
    show();
  };
  rail.addEventListener('pointerup', drop);
  rail.addEventListener('pointercancel', drop);
  input.addEventListener('input', () => set(Number(input.value)));
  // the first press of the keyboard's left arrow should choose the lowest step too
  input.addEventListener('keydown', (e) => { if (value === '' && /^(Arrow|Home|End|Page)/.test(e.key)) { e.preventDefault(); set(e.key === 'End' ? 3 : 0); } });
  unsure.addEventListener('click', () => { set(value === 'unsure' ? '' : 'unsure'); latch(unsure); });
  new ResizeObserver(() => { width = rail.clientWidth - bead.offsetWidth; if (width > 0) show(true); }).observe(rail);
  return {
    set(v, list, unsureText) { if (list) names = list; if (unsureText) input.dataset.unsure = unsureText; value = v; show(true); },
    // a small nudge the first time it is seen, which is what says it can be moved
    hint() { if (value === '' && width) move(bead, { x: 0 }, [0.5, 0.45], { push: { x: 420 }, draw }); },
    focus: () => input.focus(),
  };
}

/* ---------- a text field ---------- */
export function slot(root, { onInput, onEnter }) {
  const input = root.querySelector('.tk-slot__input'), why = root.querySelector('[data-why]'), ending = root.querySelector('[data-ending]');
  const fit = () => { if (input.tagName === 'TEXTAREA') { input.style.height = 'auto'; input.style.height = `${input.scrollHeight}px`; } };
  const state = () => {
    root.classList.toggle('has-value', !!input.value);
    fit();
    if (ending) offer();
  };
  // the light under the field starts where it was touched
  root.addEventListener('pointerdown', (e) => { const r = box(root); root.style.setProperty('--from', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`); });
  // a press anywhere on the field is a press on its text
  root.addEventListener('click', (e) => { if (e.target === root || e.target.closest('.tk-slot__dial')) input.focus(); });
  input.addEventListener('input', () => { state(); if (why.textContent) api.why(''); onInput(input.value); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && input.tagName === 'INPUT' && !e.isComposing) { e.preventDefault(); onEnter?.(); } });
  // the end of an email address, offered as soon as it can be guessed
  const ends = ['gmail.com', 'outlook.com', 'yahoo.com', 'icloud.com', 'hotmail.com'];
  function offer() {
    const [name, end, more] = input.value.trim().split('@');
    const guess = name.length > 1 && more === undefined && (end === undefined ? ends[0] : ends.find((x) => x.startsWith(end) && x !== end));
    ending.hidden = !guess;
    if (guess && ending.dataset.end !== guess) { ending.dataset.end = guess; ending.textContent = `@${guess}`; pop(ending, 0.1); }
  }
  ending?.addEventListener('click', () => { input.value = `${input.value.trim().split('@')[0]}@${ending.dataset.end}`; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); pop(input, 0.02); });
  const starters = root.querySelector('[data-starters]');
  starters?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-starter]');
    if (!b) return;
    const before = input.value ? `${input.value.replace(/\s*$/, '')}\n` : '', line = b.dataset.starter;
    input.value = before + line;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
    const gap = before.length + line.indexOf('…');
    input.setSelectionRange(gap, gap + 1);
  });
  const api = {
    input,
    set(v) { if (input.value !== v) { input.value = v; } state(); },
    why(text) {
      why.textContent = text;
      root.classList.toggle('is-wrong', !!text);
      if (text) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      if (text) shake(root);
    },
    focus: () => input.focus(),
  };
  state();
  return api;
}

/* ---------- the message ---------- */
// It writes itself, line by line, as the answers come in. "Edit" hands it over: from then
// on it stays as the visitor leaves it, until they ask for it to be written again.
export function letterView(root, { lines, own, onOwn, write }) {
  const text = root.querySelector('[data-text]'), area = root.querySelector('[data-own]'), edit = root.querySelector('[data-edit]');
  const hint = text.querySelector('.is-hint');
  const fit = () => { area.style.height = 'auto'; area.style.height = `${area.scrollHeight}px`; };
  function show(now = false) {
    const mine = own();
    area.hidden = mine === null; text.hidden = mine !== null;
    edit.textContent = mine === null ? words.edit : words.rewrite;
    root.classList.toggle('is-own', mine !== null);
    if (mine !== null) { if (area.value !== mine) area.value = mine; fit(); return; }
    const next = lines(), have = new Map([...text.querySelectorAll('[data-line]')].map((p) => [p.dataset.line, p]));
    hint.hidden = next.length > 1;
    edit.hidden = next.length < 2;
    let last = hint;
    for (const { key, text: line } of next.length > 1 ? next : []) {
      let p = have.get(key);
      have.delete(key);
      const fresh = !p;
      if (fresh) { p = document.createElement('p'); p.dataset.line = key; }
      if (last.nextElementSibling !== p) last.after(p);
      last = p;
      if (p.textContent !== line) { p.textContent = line; if (!now) write(p, fresh); }
    }
    for (const p of have.values()) p.remove();
  }
  edit.addEventListener('click', () => {
    if (own() === null) { onOwn(lines().map((l) => l.text).join('\n')); show(); area.focus(); } else { onOwn(null); show(); }
  });
  area.addEventListener('input', () => { onOwn(area.value); fit(); });
  return { show };
}
