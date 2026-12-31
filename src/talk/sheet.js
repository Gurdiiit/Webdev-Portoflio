// The short form: three questions in a window that grows out of whatever was pressed.
// The lime button keeps its place under the thumb the whole way; only its words change.
import './talk.css';
import './sheet.css';
import { needs, when, budget, words } from './options.js';
import { message } from './brief.js';
import { kit } from './markup.js';
import { connect } from './fields.js';
import { deliver, copy, isDirect } from './deliver.js';
import { moves } from './moves.js';
import { move, put, grow, halt, pressable, shake, arrive, clock } from './motion.js';

const ORDER = ['need', 'plan', 'who'];
const say = (name, detail) => document.dispatchEvent(new CustomEvent(`talk:${name}`, { detail }));
const wait = (ms) => new Promise((r) => { setTimeout(r, ms / clock.rate); });
const round = (el) => Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, el.offsetHeight / 2);

let one = null;
export const openSheet = (from, options) => (one ||= new Sheet(options.brief, options.art)).open(from, options);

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
    this.go = $('[data-go]'); this.face = this.go.querySelector('[data-face]'); this.words = $('[data-say]');
    this.problem = $('[data-problem]');
    this.fields = connect(el, brief, { onEnter: () => this.next() });
    this.at = 'need'; this.trail = [];
    pressable(el);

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
    $('[data-restart]').addEventListener('click', () => { brief.clear(); this.to('need', -1); });
    brief.on(() => { if (!this.isOpen) return; this.problem.textContent = ''; this.label(); });
    new ResizeObserver(() => { if (this.isOpen && !this.moving) this.fit(); }).observe(this.form);
    this.watchKeyboard();
  }

  /* ---------- opening and closing ---------- */
  open(from, { need, href } = {}) {
    if (this.isOpen) return;
    this.from = from || null;
    this.isOpen = true;
    const all = this.$('[data-all]');
    if (href) all.href = href;
    // what the pressed thing already said is not asked again
    this.at = need ? 'plan' : 'need';
    this.trail = [];
    this.lock(true);
    this.el.showModal();
    this.show(this.at);
    this.fields.show(true);
    this.chips();
    const box = this.el.getBoundingClientRect(), f = from?.getBoundingClientRect();
    const start = f && f.width && f.bottom > 0 && f.top < innerHeight
      ? { l: f.left - box.left, t: f.top - box.top, r: f.right - box.left, b: f.bottom - box.top, c: round(from) }
      : { l: box.width * 0.2, t: box.height, r: box.width * 0.8, b: box.height + 40, c: 20 };
    this.start = start;
    // pressed the lime button itself: that same button stays, and its words roll over
    const lime = from?.matches('[data-talk]');
    this.words.textContent = lime ? from.textContent.trim() : this.saying();
    this.go.style.visibility = '';
    if (from) from.classList.add('is-away');
    this.el.classList.add('is-on');
    this.moving = true;
    halt(this.mover);
    this.mover = grow(start, this.full(), (e) => this.draw(e, true), { away: 'land', done: () => { this.moving = false; this.form.style.clipPath = ''; this.fit(); } });
    this.fill(true);
    arrive([this.top], { y: 14, delay: 60 });
    moves.enter(this.step(), 0.6);
    if (lime) this.label(); else arrive([this.go], { y: 20, delay: 80, name: 'pop' });
    arrive([all], { y: 8, delay: 160 });
    this.focus();
    try { history.pushState({ talk: true }, ''); this.pushed = true; } catch { this.pushed = false; }
    this.onPop = () => { this.pushed = false; this.close(); };
    addEventListener('popstate', this.onPop, { once: true });
    say('open', { from, need: this.brief.get('need') });
  }
  async close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    removeEventListener('popstate', this.onPop);
    if (this.pushed) { this.pushed = false; history.back(); }
    for (const d of Object.values(this.fields.drops)) d.close(true);
    document.activeElement?.blur?.();
    const from = this.from, f = from?.getBoundingClientRect(), box = this.el.getBoundingClientRect();
    const seen = f && f.width && f.bottom > 0 && f.top < innerHeight;
    const end = seen ? { l: f.left - box.left, t: f.top - box.top, r: f.right - box.left, b: f.bottom - box.top, c: round(from) } : this.start;
    this.el.classList.remove('is-on');
    this.el.classList.add('is-going');
    const lime = from?.matches('[data-talk]');
    if (lime) this.roll(from.textContent.trim());
    this.moving = true;
    halt(this.mover);
    say('close', { started: this.brief.get('need').length > 0, done: this.at === 'after' });
    await new Promise((done) => { this.mover = grow(this.edge, end, (e) => this.draw(e, true), { away: [0.34, 0.16], done }); setTimeout(done, 420 / clock.rate); });
    this.moving = false;
    this.el.classList.remove('is-going');
    this.el.close();
    this.form.style.clipPath = '';
    from?.classList.remove('is-away');
    this.lock(false);
    from?.focus?.({ preventScroll: true });
  }
  lock(on) {
    const html = document.documentElement, bar = innerWidth - html.clientWidth;
    html.classList.toggle('tk-lock', on);
    document.body.style.paddingRight = on && bar > 0 ? `${bar}px` : '';
  }

  /* ---------- the window's own shape ---------- */
  full() { return { l: 0, t: 0, r: this.el.clientWidth, b: this.form.offsetHeight, c: parseFloat(getComputedStyle(this.el).getPropertyValue('--tk-r-panel')) || 28 }; }
  draw(e, clip) {
    this.edge = e;
    const w = Math.max(0, e.r - e.l), h = Math.max(0, e.b - e.t), s = this.skin.style;
    s.transform = `translate3d(${e.l.toFixed(2)}px,${e.t.toFixed(2)}px,0)`;
    s.width = `${w.toFixed(2)}px`; s.height = `${h.toFixed(2)}px`; s.borderRadius = `${Math.min(e.c, h / 2).toFixed(2)}px`;
    if (clip) {
      const W = this.form.offsetWidth, H = this.form.offsetHeight;
      this.form.style.clipPath = `inset(${Math.max(-40, e.t).toFixed(1)}px ${Math.max(-40, W - e.r).toFixed(1)}px ${Math.max(-40, H - e.b).toFixed(1)}px ${Math.max(-40, e.l).toFixed(1)}px round ${Math.min(e.c, h / 2).toFixed(1)}px)`;
    }
  }
  fit() { halt(this.mover); this.draw(this.full()); put(this.top, { y: 0 }); put(this.steps, { y: 0 }); this.steps.style.clipPath = ''; }
  // the window stands on its foot, so a taller or shorter step moves its top edge, and
  // whatever hangs from that edge goes with it
  settle(before) {
    const to = this.full(), by = to.b - before;
    if (Math.abs(by) < 1) return this.fit();
    this.moving = true;
    halt(this.mover);
    this.mover = grow({ ...to, t: by }, to, (e) => {
      this.draw(e);
      put(this.top, { y: e.t }); put(this.steps, { y: e.t });
      this.steps.style.clipPath = e.t > 0 ? `inset(-60px -40px ${e.t.toFixed(1)}px -40px)` : '';
    }, { away: 'land', done: () => { this.moving = false; this.fit(); } });
  }

  /* ---------- the steps ---------- */
  step(name = this.at) { return this.$(`[data-step="${name}"]`); }
  show(name) {
    for (const s of this.el.querySelectorAll('[data-step]')) s.hidden = s.dataset.step !== name;
    this.at = name;
    const i = ORDER.indexOf(name);
    this.el.dataset.at = name;
    this.$('[data-back]').hidden = i < 1;
    this.$('[data-count]').textContent = i < 0 ? '' : words.step(i + 1, ORDER.length);
    this.el.setAttribute('aria-labelledby', this.step().getAttribute('aria-labelledby'));
    this.$('[data-all]').hidden = name !== 'need' && name !== 'plan';
    this.steps.scrollTop = 0;
    this.problem.textContent = '';
  }
  async to(name, way = 1) {
    if (this.changing || name === this.at) return;
    this.changing = true;
    const before = this.form.offsetHeight, old = this.step(), rects = this.sources();
    this.fill(false, name);
    const out = moves.leave(old, way);
    await (out?.finished || Promise.resolve()).catch(() => {});
    this.show(name);
    out?.cancel?.();
    this.fields.show(true);
    this.chips(way > 0 ? rects : null);
    this.settle(before);
    moves.enter(this.step(), way);
    this.label();
    if (name === 'plan') setTimeout(() => this.fields.budget?.hint(), 700 / clock.rate);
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
    const { state, again } = await deliver(this.brief.all, this.brief.here);
    this.sending = false; this.go.classList.remove('is-busy');
    const said = words.after[state];
    this.$('#tks-after').textContent = said.title;
    this.$('[data-after-text]').textContent = said.text;
    const link = this.$('[data-again]');
    link.hidden = !again;
    if (again) { link.href = again; link.target = state === 'whatsapp' ? '_blank' : '_self'; link.querySelector('[data-face]').textContent = said.again || words.after.mail.again; }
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
  chips(from) {
    const list = this.step().querySelector('[data-sofar]');
    if (!list) return;
    const b = this.brief.all, here = this.brief.here, out = [];
    for (const id of b.need) out.push([id, needs[id].kinds?.find((k) => k.id === b.kind[id])?.name || needs[id].name, 'need']);
    if (this.at === 'who') {
      const t = when.choices.find((w) => w.id === b.when);
      if (t) out.push(['when', t.short, 'plan']);
      if (typeof b.budget === 'number') out.push(['budget', (budget.money[here.money] || budget.money.USD)[b.budget], 'plan']);
    }
    list.replaceChildren(...out.map(([id, text, to]) => {
      const li = document.createElement('li'), chip = document.createElement('button');
      chip.type = 'button'; chip.className = 'tk-chip'; chip.dataset.goto = to; chip.dataset.chip = id; chip.dataset.press = '';
      chip.setAttribute('aria-label', `${text}, ${words.change}`);
      const face = document.createElement('span'); face.dataset.face = ''; face.textContent = text;
      chip.append(face); li.append(chip);
      return li;
    }));
    [...list.children].forEach((li, i) => { if (from) moves.carry(li, from.get(out[i][0]), i); });
  }

  /* ---------- the rim: the window's top edge measures how far along it is ---------- */
  fill(instant, name = this.at) {
    const f = { need: 0.2, plan: 0.55, who: 0.86, after: 1 }[name], rim = this.$('[data-rim]');
    const draw = (el, s) => {
      const half = (el.clientWidth / 2) * s.f.x;
      el.children[0].style.transform = `translate3d(${(-half).toFixed(1)}px,0,0)`;
      el.children[1].style.transform = `translate3d(${half.toFixed(1)}px,0,0)`;
      el.style.setProperty('--fill', s.f.x.toFixed(4));
    };
    if (instant) move(rim, { f }, 'travel', { from: { f: 0 }, delay: 120, draw });
    else move(rim, { f }, 'travel', { draw });
  }

  /* ---------- the words on the lime button ---------- */
  saying() {
    const b = this.brief.all;
    if (this.at === 'plan') return b.when || b.budget !== '' ? words.next : words.skip;
    if (this.at === 'who') return words.send[b.reply] || words.send.email;
    if (this.at === 'after') return words.done;
    return words.next;
  }
  label() { if (!this.sending) this.roll(this.saying()); }
  roll(text) {
    if (this.wanted === text && this.words.textContent === text) return;
    this.wanted = text;
    if (this.words.textContent === text) return;
    const w0 = this.face.offsetWidth, old = this.words.cloneNode(true);
    old.className = 'tk-go__old'; old.setAttribute('aria-hidden', 'true');
    this.words.textContent = text;
    this.face.style.width = '';
    const w1 = this.face.offsetWidth;
    this.words.after(old);
    const t = { duration: 260 / clock.rate, easing: 'cubic-bezier(.3,1.3,.5,1)' };
    old.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-110%)', opacity: 0 }], { ...t, fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
    this.words.animate([{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'none', opacity: 1 }], t);
    if (w0 !== w1) {
      const wide = (el, s) => { el.style.width = `${s.w.x.toFixed(1)}px`; };
      move(this.words.parentElement, { w: w1 }, 'land', { from: { w: w0 }, draw: (el, s) => wide(this.face, s), done: () => { this.face.style.width = ''; } });
    }
  }

  /* ---------- the keyboard ---------- */
  focus() {
    const touch = matchMedia('(pointer: coarse)').matches;
    const first = this.step().querySelector('[data-key], input:not([type="range"]), a[href], button:not([data-goto])');
    // on a phone the question is read out first, and no keyboard jumps up uninvited
    (touch || this.at === 'after' ? this.step().querySelector('[data-title]') : first)?.focus({ preventScroll: true });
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
