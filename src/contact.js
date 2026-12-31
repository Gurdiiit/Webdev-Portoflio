// The enquiry form: four short steps that turn over one into the next, with the page's line
// of light as the progress measure (two points travel apart as the brief fills). There
// is no server: the finished brief opens in the visitor's own mail app or WhatsApp,
// written out in full, addressed to Gurdit.
import gsap from 'gsap';
import './contact.css';
import { ease, play } from './spring.js';

const EMAIL = 'gurditsinghsachdev@gmail.com';
const WHATSAPP = '919501581452';

export function createBrief(form, { onBrand, onStep } = {}) {
  if (!form) return;
  const steps = [...form.querySelectorAll('.brief__step')];
  const marks = [...form.querySelectorAll('.brief__steps li')];
  const next = form.querySelector('[data-next]');
  const back = form.querySelector('[data-back]');
  const error = form.querySelector('[data-error]');
  const nav = form.querySelector('.brief__nav');
  const LAST = steps.length - 2; // the last question; the step after it is the summary
  let at = 0;

  // chips: one choice, or several where the group says so
  for (const group of form.querySelectorAll('.chips')) {
    group.setAttribute('role', 'group');
    group.addEventListener('click', (e) => {
      const b = e.target.closest('.chip-b');
      if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      if (!('multi' in group.dataset)) group.querySelectorAll('.chip-b').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(on));
      error.textContent = '';
    });
    group.querySelectorAll('.chip-b').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }

  const picked = (name) => [...form.querySelectorAll(`[data-name="${name}"] [aria-pressed="true"]`)].map((b) => b.textContent.trim());
  const val = (name) => (form.elements[name]?.value || '').trim();

  const check = (i) => {
    if (i === 0 && !picked('need').length) return 'Pick at least one, so I know where to start.';
    if (i === 1 && !val('name')) return 'Your name, please.';
    if (i === 3) {
      const email = val('email');
      if (!email && !val('phone')) return 'An email or a phone number, so I can reply.';
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'That email looks incomplete.';
    }
    return '';
  };

  const brief = () => {
    const out = ['Hello Gurdit,', '', `I'd like to talk about: ${picked('need').join(', ')}.`, ''];
    const add = (label, v) => { if (v) out.push(`${label}: ${v}`); };
    add('Name', val('name'));
    add('Brand', val('brand'));
    add('Website', val('site'));
    add('We sell', val('sell'));
    add('Budget', picked('budget')[0]);
    add('Timeline', picked('when')[0]);
    add('Email', val('email'));
    add('Phone', val('phone'));
    if (val('note')) out.push('', val('note'));
    return out.join('\n');
  };

  form.elements.brand.addEventListener('input', () => onBrand && onBrand(val('brand')));

  const measure = (i) => {
    // the beads travel apart as the brief fills; full width once it is ready
    const f = Math.min(1, i / (steps.length - 1));
    form.style.setProperty('--fill', (0.06 + f * 0.94).toFixed(3));
    marks.forEach((m, k) => { m.classList.toggle('is-on', k <= i); m.classList.toggle('is-now', k === i); });
  };

  function go(i) {
    if (i === at || i < 0 || i >= steps.length) return;
    const from = steps[at], to = steps[i], dir = i > at ? 1 : -1;
    at = i;
    measure(i);
    gsap.killTweensOf([from, to]);
    // the step turns over like every other tile: away over its top edge, and the next one
    // comes round from below
    const turn = { transformPerspective: 1100, transformOrigin: '50% 50%' };
    gsap.to(from, { ...turn, rotationX: 78 * dir, opacity: 0, duration: 0.16, ease: 'power2.in', onComplete: () => { from.classList.remove('is-on'); gsap.set(from, { clearProps: 'all' }); } });
    to.classList.add('is-on');
    gsap.fromTo(to, { ...turn, rotationX: -78 * dir }, { rotationX: 0, ...ease('turn'), delay: 0.1, clearProps: 'transform' });
    gsap.fromTo(to, { opacity: 0 }, { opacity: 1, duration: 0.16, delay: 0.1, ease: 'none' });
    if (onStep) onStep();
    back.hidden = i === 0;
    next.hidden = i > LAST;
    next.innerHTML = i === LAST ? 'Review and send <i class="dot"></i>' : 'Next <i class="dot"></i>';
    nav.classList.toggle('is-done', i > LAST);
    if (i > LAST) {
      const text = brief();
      const subject = `New project: ${val('brand') || val('name')}`;
      form.querySelector('[data-send="mail"]').href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      form.querySelector('[data-send="wa"]').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
      form.classList.add('is-ready');
    } else form.classList.remove('is-ready');
    const focus = to.querySelector('input, textarea, .chip-b, a');
    if (focus) setTimeout(() => focus.focus({ preventScroll: true }), 300);
  }

  next.addEventListener('click', () => {
    const problem = check(at);
    error.textContent = problem;
    if (problem) { play(next, 'jelly', (x) => ({ translate: `${x.toFixed(2)}px` }), { from: 0, to: 0, v: 260 }); return; } // it shakes its head
    go(at + 1);
  });
  back.addEventListener('click', () => { error.textContent = ''; go(at - 1); });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); next.click(); }
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  measure(0);
}
