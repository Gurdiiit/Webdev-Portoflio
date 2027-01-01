// The short form: three questions in a window that grows out of whatever was pressed.
// The lime button keeps its place under the thumb the whole way; only its words change.
import './talk.css';
import './sheet.css';
import { needs, when, budget, words } from './options.js';
import { message, likeOf } from './brief.js';
import { kit } from './markup.js';
import { connect } from './fields.js';
import { rolling } from './controls.js';
import { deliver, copy, isDirect } from './deliver.js';
import { moves } from './moves.js';
import { move, put, grow, halt, pressable, shake, arrive, fade } from './motion.js';

const ORDER = ['need', 'plan', 'who'];
const FAR = { need: 0.2, plan: 0.55, who: 0.86, after: 1 }; // how much of the rim is lit
const say = (name, detail) => document.dispatchEvent(new CustomEvent(`talk:${name}`, { detail }));
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const wording = (el) => (el.getAttribute('aria-label') || el.textContent).trim();
const round = (el) => Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, el.offsetHeight / 2);

// is this being done with keys, or with a hand?
let keys = false;
addEventListener('keydown', () => { keys = true; }, true);
addEventListener('pointerdown', () => { keys = false; }, true);

let one = null;
// Built ahead of time, out of sight, so that the first press opens it at once.
export const makeSheet = ({ brief, art }) => (one ||= new Sheet(brief, art));

class Sheet {
  constructor(brief, art) {
    this.brief = brief;
    const el = (this.el = document.createElement('dialog'));
    el.className = 'tk tk-sheet'; el.id = 'talk';
    el.setAttribute('aria-label', words.need);
    el.dataset.lenisPrevent = ''; // the page's smooth scrolling leaves this alone
    el.innerHTML = `<div class="tk-veil" data-veil></div>${kit('tks', art).sheet()}`;
    document.body.append(el);
    const $ = (this.$ = (q) => el.querySelector(q));
    this.skin = $('[data-skin]'); this.form = $('[data-form]'); this.top = $('[data-top]'); this.steps = $('[data-steps]'); this.foot = $('[data-foot]');
    this.go = $('[data-go]'); this.roll = rolling(this.go);
    this.problem = $('[data-problem]');
    this.fields = connect(el, brief, { onEnter: () => this.next() });
    this.at = 'need'; this.greet = '';
    this.wide = 0; this.lit = 0; // how wide the window is now, and how much of its rim is lit
    pressable(el, moves);

    this.form.addEventListener('submit', (e) => { e.preventDefault(); this.next(); });
    $('[data-back]').addEventListener('click', () => this.back());
    $('[data-close]').addEventListener('click', () => this.close());
    $('[data-veil]').addEventListener('click', () => this.close());
    el.addEventListener('cancel', (e) => { e.preventDefault(); this.close(); });
    el.addEventListener('click', (e) => { const to = e.target.closest('[data-goto]'); if (to) this.to(to.dataset.goto, -1); });
    $('[data-copy]').addEventListener('click', async (e) => {
      const f = e.currentTarget.querySelector('[data-face]');
      if (await copy(message(brief.all, brief.here))) { f.textContent = words.copied; await wait(1600); f.textContent = words.copy; }
    });
    // the full page takes this window's place in the history, so Back leads past it
    $('[data-all]').addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); location.replace(e.currentTarget.href); });
    // a page that comes back from the browser's memory comes back with the window shut
    addEventListener('pagehide', () => { if (this.isOpen) { removeEventListener('popstate', this.onPop); this.pushed = false; this.gone(); } });
    $('[data-restart]').addEventListener('click', () => { brief.clear(); this.to('need', -1); });
    brief.on(() => { if (!this.isOpen) return; this.problem.textContent = ''; this.label(); });
    new ResizeObserver(() => { if (this.isOpen && !this.moving) this.fit(); }).observe(this.form);
    this.watchKeyboard();
  }

  // The first drawing of so many letters, pictures and edges is what costs a phone time. So the
  // window is drawn once where nobody can see it, a piece at a time, whenever the browser is
  // idle. After that it opens without a late picture.
  async warm() {
    const { el } = this, idle = () => new Promise((r) => { (window.requestIdleCallback || requestAnimationFrame)(r); });
    if (this.seen || this.warming) return; // opened before this came round: it has all been drawn
    this.warming = [...el.querySelectorAll('[data-skin], [data-top], [data-step="need"] :is(.tk-title, .tk-group__name, .tk-group__more, [data-key]), [data-foot]')];
    this.show('need'); this.draw(this.full());
    el.inert = true; el.classList.add('is-warming'); el.setAttribute('open', '');
    for (const part of this.warming) { await idle(); if (!this.warming) return; part.style.visibility = 'visible'; }
    await idle(); requestAnimationFrame(() => requestAnimationFrame(() => this.cool()));
  }
  cool() {
    if (!this.warming) return;
    for (const part of this.warming) part.style.visibility = '';
    this.warming = null;
    this.el.inert = false; this.el.classList.remove('is-warming'); this.el.removeAttribute('open');
  }

  /* ---------- opening and closing ---------- */
  // `button` is the site's own travelling button, if it has one: { el, rect(), hold(), moving }
  open(from, { need, side, href, button } = {}) {
    if (this.isOpen || this.closing) return;
    this.cool(); this.seen = true;
    this.from = from || null; this.button = button || null;
    if (from?.matches(':focus-visible')) keys = true; // the very first press, before this was here to see it
    this.isOpen = true;
    const all = this.$('[data-all]');
    if (href) all.href = href;
    // what the pressed thing already said is not asked again
    // and a window shut by mistake opens again where it was left
    this.at = need ? 'plan' : !side && this.brief.get('need').length && ORDER.includes(this.left) ? this.left : 'need';
    this.greet = from?.dataset.greet || '';
    this.lock(true);
    this.el.showModal();
    this.show(this.at);
    this.fields.lead(side, 620);
    this.fields.show(true);
    const f = this.spot();
    // what was pressed is the first answer, and is seen to become it
    this.chips(need && f ? new Map(this.brief.get('need').map((id) => [id, f])) : null);
    const box = this.el.getBoundingClientRect();
    const start = f && f.width && f.bottom > 0 && f.top < innerHeight
      ? { l: f.left - box.left, t: f.top - box.top, r: f.right - box.left, b: f.bottom - box.top, c: round(from) }
      : { l: box.width * 0.2, t: box.height, r: box.width * 0.8, b: box.height + 40, c: 20 };
    this.start = start;
    // pressed the lime button itself: that same button stays, and its words roll over
    const lime = from?.matches('[data-talk]');
    this.roll(lime ? wording(from) : this.saying(), true);
    if (from) from.classList.add('tk-away');
    this.button?.hold('away', { who: 'talk' });
    this.el.classList.add('is-on');
    this.moving = true;
    halt(this.mover);
    this.mover = grow(start, this.full(), (e) => this.draw(e, true), { away: 'land', done: () => { this.moving = false; this.form.style.clipPath = ''; this.fit(); } });
    this.fill(FAR[this.at], true);
    this.fly();
    fade(this.top, 160, 60);
    moves.enter(this.step(), 0.5);
    if (lime) {
      const g = this.go.getBoundingClientRect();
      move(this.go, { x: 0, y: 0 }, 'land', { from: { x: f.right - g.right, y: f.bottom - g.bottom } });
      this.label();
    } else arrive([this.go], { y: 20, delay: 80, name: 'pop' });
    arrive([all], { y: 8, delay: 160 });
    this.focus();
    try { history.pushState({ talk: true }, ''); this.pushed = true; } catch { this.pushed = false; }
    this.onPop = () => { this.pushed = false; this.close(); };
    addEventListener('popstate', this.onPop, { once: true });
    say('open', { from, need: this.brief.get('need') });
  }
  async close() {
    if (!this.isOpen) return;
    this.isOpen = false; this.closing = true; this.left = this.at;
    removeEventListener('popstate', this.onPop);
    if (this.pushed) { this.pushed = false; history.back(); }
    for (const d of Object.values(this.fields.drops)) d.close(true);
    document.activeElement?.blur?.();
    this.button?.hold('', { who: 'talk' }); // back to its place, unseen until this window has become it
    const from = this.from, f = this.spot(true), box = this.el.getBoundingClientRect();
    const seen = f && f.width && f.bottom > 0 && f.top < innerHeight;
    const end = seen ? { l: f.left - box.left, t: f.top - box.top, r: f.right - box.left, b: f.bottom - box.top, c: round(from) } : this.start;
    this.el.classList.remove('is-on');
    this.el.classList.add('is-going');
    const lime = from?.matches('[data-talk]');
    if (lime) {
      const g = this.go.getBoundingClientRect();
      if (seen) move(this.go, { x: f.right - g.right, y: f.bottom - g.bottom }, 'tap');
      this.roll(wording(from));
    }
    this.fill(0);
    this.moving = true;
    halt(this.mover);
    say('close', { started: this.brief.get('need').length > 0, done: this.at === 'after' });
    await new Promise((done) => { this.mover = grow(this.edge, end, (e) => this.draw(e, true), { away: [0.34, 0.16], done }); setTimeout(done, 420); });
    if (lime) for (let i = 0; i < 24 && this.button?.moving; i++) await new Promise(requestAnimationFrame);
    this.gone();
    from?.focus?.({ preventScroll: true });
  }
  gone() {
    this.isOpen = this.closing = this.moving = this.changing = false;
    halt(this.mover);
    this.el.classList.remove('is-on', 'is-going');
    this.el.close();
    this.form.style.clipPath = '';
    put(this.go, { x: 0, y: 0 });
    this.from?.classList.remove('tk-away');
    this.lock(false);
  }
  // The box of what was pressed. A button that travels may be drawn somewhere else than where
  // it is laid out; when it has to be gone back to, its place of rest is what counts.
  spot(rest) {
    const el = this.from; if (!el) return null;
    if (this.button?.el !== el) return el.getBoundingClientRect();
    if (!rest) { const b = this.button.rect(); return new DOMRect(b.left, b.top, b.width, b.height); }
    const b = el.getBoundingClientRect(), up = parseFloat(getComputedStyle(el).getPropertyValue('--talk-lift')) || 0;
    return new DOMRect(b.left, b.top - up, b.width, b.height + up);
  }
  lock(on) {
    const html = document.documentElement, bar = innerWidth - html.clientWidth;
    html.classList.toggle('tk-lock', on);
    document.body.style.paddingRight = on && bar > 0 ? `${bar}px` : '';
  }

  /* ---------- the window's own shape ---------- */
  full() { return { l: 0, t: 0, r: this.el.clientWidth, b: this.form.offsetHeight, c: parseFloat(getComputedStyle(this.el).getPropertyValue('--tk-r-panel')) || 28 }; }
  // `cut` is true while it is opening or closing: then the window is smaller than what is in it
  draw(e, cut) {
    this.edge = e;
    const w = Math.max(0, e.r - e.l), h = Math.max(0, e.b - e.t), c = Math.min(e.c, h / 2), s = this.skin.style;
    s.transform = `translate3d(${e.l.toFixed(2)}px,${e.t.toFixed(2)}px,0)`;
    s.width = `${w.toFixed(2)}px`; s.height = `${h.toFixed(2)}px`; s.borderRadius = `${c.toFixed(2)}px`;
    this.wide = w; this.glow();
    // everything inside hangs from the top left corner and goes where it goes
    put(this.top, { x: e.l, y: e.t }); put(this.steps, { x: e.l, y: e.t });
    this.steps.style.clipPath = e.t > 0 ? `inset(-60px -40px ${e.t.toFixed(1)}px -40px)` : '';
    if (!cut) return;
    const W = this.form.offsetWidth, H = this.form.offsetHeight, side = (v) => `${Math.max(-40, v).toFixed(1)}px`;
    this.form.style.clipPath = `inset(${side(e.t)} ${side(W - e.r)} ${side(H - e.b)} ${side(e.l)} round ${c.toFixed(1)}px)`;
  }
  fit() { halt(this.mover); this.draw(this.full()); this.steps.style.overflow = ''; }
  // the window stands on its foot, so a taller or shorter step moves its top edge
  settle(before) {
    const to = this.full(), by = to.b - before;
    if (Math.abs(by) < 1) return this.fit();
    this.moving = true;
    halt(this.mover);
    // answers fly in from outside the step's own box, so nothing is cut off on the way
    if (this.steps.scrollHeight <= this.steps.clientHeight + 1) this.steps.style.overflow = 'visible';
    this.mover = grow({ ...to, t: by }, to, (e) => this.draw(e), { away: 'land', done: () => { this.moving = false; this.fit(); } });
  }

  /* ---------- the steps ---------- */
  step(name = this.at) { return this.$(`[data-step="${name}"]`); }
  show(name) {
    for (const s of this.el.querySelectorAll('[data-step]')) s.hidden = s.dataset.step !== name;
    this.at = name;
    const i = ORDER.indexOf(name);
    this.el.dataset.at = name;
    if (name === 'plan') {
      // not sure what they need: then the first thing asked is what is going on
      const open = this.brief.get('need').includes('other'), title = open ? words.tell : words.plan;
      this.$('[data-slot="problem"]').hidden = !open;
      this.step().querySelector('[data-title]').textContent = this.greet ? `${this.greet}. ${title}` : title;
    }
    this.$('[data-back]').hidden = i < 1;
    this.$('[data-count]').textContent = i < 0 ? '' : words.step(i + 1, ORDER.length);
    this.el.setAttribute('aria-labelledby', this.step().getAttribute('aria-labelledby'));
    this.$('[data-all]').hidden = name !== 'need' && name !== 'plan';
    this.fields.still(name === 'who');
    this.$('[data-quick]').hidden = name === 'after' && this.state !== 'failed';
    this.steps.scrollTop = 0;
    this.problem.textContent = '';
  }
  async to(name, way = 1) {
    if (this.changing || name === this.at) return;
    this.changing = true;
    const before = this.form.offsetHeight, old = this.step(), rects = this.sources();
    this.fill(FAR[name]);
    const out = moves.leave(old, way);
    await (out?.finished || Promise.resolve()).catch(() => {});
    if (!this.isOpen) return;
    this.show(name);
    out?.cancel?.();
    this.fields.show(true);
    this.chips(way > 0 ? rects : null);
    this.settle(before);
    this.fly();
    moves.enter(this.step(), way);
    this.label();
    if (name === 'plan') setTimeout(() => this.fields.budget?.hint(), 700);
    this.changing = false;
    this.focus();
    say('step', { step: name });
  }
  next() {
    if (this.changing || this.sending) return;
    if (this.at === 'after') return this.close();
    const gap = this.fields.missing();
    if (this.at === 'need' && gap?.at === 'need') return this.stop(gap);
    if (this.at === 'need') return this.to('plan');
    if (this.at === 'plan') return this.to('who');
    if (gap) return gap.at === 'need' ? this.to('need', -1) : this.stop(gap);
    this.send();
  }
  back() { const i = ORDER.indexOf(this.at); this.to(this.at === 'after' ? 'who' : ORDER[i - 1], -1); }
  stop(gap) {
    // the field says what is wrong by itself; a question without one says it by the button
    const text = this.fields.point(gap);
    this.problem.textContent = this.fields.slots[gap.at] ? '' : text;
    shake(this.go);
  }
  async send() {
    this.sending = true;
    const direct = isDirect() && this.brief.get('reply') !== 'whatsapp';
    if (direct) { this.roll(words.sending); this.go.classList.add('is-busy'); }
    const { state, again, text } = await deliver(this.brief.all, this.brief.here);
    this.sending = false; this.go.classList.remove('is-busy');
    this.state = state;
    const said = words.after[state];
    this.$('#tks-after').textContent = said.title;
    this.$('[data-after-text]').textContent = text || said.text;
    const link = this.$('[data-again]');
    link.hidden = !again;
    if (again) { link.href = again; link.target = again.startsWith('http') ? '_blank' : '_self'; link.querySelector('[data-face]').textContent = said.again || words.after.mail.again; }
    this.$('[data-restart]').hidden = state !== 'sent' && state !== 'preview';
    say('send', { state });
    await this.to('after');
  }

  /* ---------- the answers so far, carried along the top ---------- */
  sources() {
    const at = new Map(), rect = (el) => el?.getBoundingClientRect();
    for (const id of this.brief.get('need')) at.set(id, rect(this.el.querySelector(`[data-step="need"]:not([hidden]) [data-key="${id}"] .tk-key__name`)));
    at.set('when', rect(this.el.querySelector('[data-step="plan"]:not([hidden]) .tk-pick__one.is-on')));
    at.set('budget', rect(this.el.querySelector('[data-step="plan"]:not([hidden]) [data-amount]')));
    for (const chip of this.el.querySelectorAll('[data-step]:not([hidden]) [data-chip]')) at.set(chip.dataset.chip, rect(chip));
    return at;
  }
  fly() { this.flying?.(); this.flying = null; }
  chips(from) {
    const list = this.step().querySelector('[data-sofar]');
    if (!list) return;
    const b = this.brief.all, here = this.brief.here, out = [];
    const like = likeOf(b);
    for (const id of b.need) {
      const name = needs[id].kinds?.find((k) => k.id === b.kind[id])?.name || needs[id].name;
      out.push([id, like && id === b.like ? words.like(name, like.name) : name, 'need']);
    }
    if (this.at === 'who') {
      const t = when.choices.find((w) => w.id === b.when);
      if (t) out.push(['when', t.short, 'plan']);
      if (typeof b.budget === 'number') out.push(['budget', (budget.money[here.money] || budget.money.USD)[b.budget], 'plan']);
    }
    list.replaceChildren(...out.map(([id, text, to]) => {
      const li = document.createElement('li'), chip = document.createElement('button');
      chip.type = 'button'; chip.className = 'tk-chip'; chip.dataset.goto = to; chip.dataset.chip = id; chip.dataset.tkPress = '';
      chip.setAttribute('aria-label', `${text}, ${words.change}`);
      const face = document.createElement('span'); face.dataset.face = ''; face.textContent = text;
      chip.append(face); li.append(chip);
      return li;
    }));
    if (from) this.flying = () => [...list.children].forEach((li, i) => moves.carry(li, from.get(out[i][0]), i));
  }

  /* ---------- the rim: the window's top edge measures how far along it is ---------- */
  fill(to = FAR[this.at], fresh) {
    move(this.$('[data-rim]'), { f: to }, to ? 'travel' : [0.24, 0], { ...(fresh && { from: { f: 0 }, delay: 100 }), draw: (_, s) => { this.lit = s.f.x; this.glow(); } });
  }
  glow() {
    const rim = this.$('[data-rim]'), half = Math.max(0, (this.wide - 60) / 2) * this.lit;
    rim.children[0].style.transform = `translate3d(${(-half).toFixed(1)}px,0,0)`;
    rim.children[1].style.transform = `translate3d(${half.toFixed(1)}px,0,0)`;
    rim.style.setProperty('--fill', this.lit.toFixed(4));
    rim.style.opacity = Math.max(0, Math.min(1, this.lit * 14)).toFixed(2);
  }

  /* ---------- the words on the lime button ---------- */
  saying() {
    const b = this.brief.all;
    if (this.at === 'plan') return b.when || b.budget !== '' || (b.need.includes('other') && b.problem.trim()) ? words.next : words.skip;
    if (this.at === 'who') return words.send[b.reply] || words.send.email;
    if (this.at === 'after') return words.done;
    return words.next;
  }
  label() { if (!this.sending) this.roll(this.saying()); }

  /* ---------- the keyboard ---------- */
  focus() {
    const title = this.step().querySelector('[data-title]'), touch = matchMedia('(pointer: coarse)').matches;
    const first = [...this.step().querySelectorAll('[data-key], input:not([type="range"]), textarea, a[href], button:not([data-goto])')].find((el) => el.getClientRects().length);
    // on a phone the question is read out first, and no keyboard jumps up uninvited; with a mouse
    // a line to write on is ready, and no key wears a ring as if it had been chosen
    const go = !touch && this.at !== 'after' && (keys || first?.matches('input:not([type="radio"]), textarea'));
    (go ? first : title)?.focus({ preventScroll: true });
  }
  // On a phone the window stands on top of the keyboard, not behind it.
  watchKeyboard() {
    const vv = window.visualViewport;
    if (!vv) return;
    const typing = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) && !/range|radio/.test(document.activeElement.type);
    const look = () => {
      if (!this.isOpen) return;
      const up = innerHeight - vv.height - vv.offsetTop, on = typing() && Math.abs(vv.scale - 1) < 0.05 && up > 80;
      this.el.style.setProperty('--kb', on ? `${Math.round(up)}px` : '0px');
      this.el.classList.toggle('is-typing', on);
    };
    vv.addEventListener('resize', look); vv.addEventListener('scroll', look);
    this.el.addEventListener('focusin', look); this.el.addEventListener('focusout', () => setTimeout(look, 60));
  }
}
