// Asking the store for a visit at home. Only a day that is still to come can be picked, and the
// form says before and after that asking is not an appointment yet.
import { clamp, css, enter, fields, goTo, html } from '../../kit.js';
import store, { LENS, ic } from './_store.js';

const f = (name, label, more = '', cls = '') => html`<label class="f ${cls}" data-f><span>${label}</span><input name="${name}" autocomplete="off" ${more}><em data-err></em></label>`;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const soon = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return iso(d); };
export default {
  store,
  css: css`
.all { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 54px; align-items: center; padding: 30px 48px; } .lead h4 { font-size: 58px; } .lead > p { max-width: 44ch; margin: 18px 0 26px; color: var(--muted); font-size: 16px; line-height: 1.6; } .near { display: flex; align-items: center; gap: 14px; width: max-content; max-width: 100%; padding: 15px 22px 15px 17px; border-radius: 20px; } .near svg { color: var(--gold); } .near b { display: block; font-weight: 600; } .near span { color: var(--muted); font-size: 13px; }
.box { position: relative; padding: 6px; border-radius: 30px; } .in { padding: 24px 26px 20px; border-radius: 25px; background: var(--surface); border: 1px solid var(--line); } .two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; }
.f { position: relative; display: block; padding-bottom: 20px; } .f > span { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 500; } input:not([type='checkbox']), textarea { width: 100%; height: 48px; padding: 0 15px; border: 1px solid var(--ctl); border-radius: 14px; background: var(--bg); font-size: 16px; outline: none; color-scheme: dark; transition: border-color .2s, box-shadow .2s; } textarea { display: block; height: 66px; padding: 10px 15px; line-height: 1.4; resize: none; } :is(input, textarea):focus { border-color: var(--gold) !important; box-shadow: 0 0 0 3px #d4bb8a30; } ::-webkit-date-and-time-value { text-align: left; } ::-webkit-calendar-picker-indicator { opacity: .8; cursor: pointer; }
.f em { position: absolute; left: 2px; bottom: 1px; color: #f0b9a6; font-size: 12px; font-style: normal; opacity: 0; transform: translateY(-4px); transition: opacity .2s, transform .35s var(--e); } .is-bad em { opacity: 1; transform: none; } .is-bad > :is(input, textarea) { border-color: #e39a82; } .nudge > :is(input, textarea) { animation: no .38s; } @keyframes no { 25% { transform: translateX(-6px); } 55% { transform: translateX(5px); } 80% { transform: translateX(-2px); } }
.yes { display: flex; align-items: center; gap: 12px; min-height: 44px; margin: -4px 0 10px; color: var(--muted); font-size: 13.5px; cursor: pointer; } .yes input { position: absolute; opacity: 0; } .yes i { display: grid; place-items: center; flex: none; width: 24px; height: 24px; border: 1px solid var(--ctl); border-radius: 8px; color: var(--on-gold); transition: background-color .2s, border-color .2s, transform .4s cubic-bezier(.3, 1.8, .5, 1); } .yes svg { stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset .3s var(--e); } .yes :checked + i { background: var(--gold); border-color: var(--gold); transform: scale(1.07); } .yes :checked + i svg { stroke-dashoffset: 0; } .yes :focus-visible + i { outline: 2px solid var(--ring); outline-offset: 3px; } .yes em { display: none; } .yes.is-bad i { border-color: #e39a82; } .yes.nudge { animation: no .38s; }
.send { display: flex; align-items: center; gap: 18px; } .send p { color: var(--muted); font-size: 13px; line-height: 1.4; }
.done { position: absolute; inset: 6px; display: grid; place-content: center; justify-items: center; gap: 12px; padding: 30px; border-radius: 25px; background: var(--surface); text-align: center; visibility: hidden; opacity: 0; transition: opacity .25s, visibility .25s; } .is-sent .done { visibility: visible; opacity: 1; } .done svg { color: var(--gold); } .done path { stroke-dasharray: 1; stroke-dashoffset: 1; } .is-sent .done path { transition: stroke-dashoffset .9s .1s var(--e); stroke-dashoffset: 0; } .is-sent .done path + path { transition-delay: .5s; } .done h5 { font-size: 34px; } .done b { font-size: 15px; font-weight: 500; } .done p { max-width: 36ch; color: var(--muted); } .done button { min-height: 44px; font-weight: 500; text-decoration: underline; text-underline-offset: 4px; }
@container stage (max-width: 1000px) { .all { gap: 30px; padding: 24px; } .lead h4 { font-size: 46px; } }
@container stage (max-width: 749px) { .all { grid-template-columns: minmax(0, 1fr); gap: 14px; align-content: center; padding: 0 12px; } .lead { padding: 0 8px; } .lead h4 { font-size: 37px; } .lead > p { margin: 9px 0 0; font-size: 14px; line-height: 1.5; } .near { display: none; } .in { padding: 17px 15px 15px; } .two { gap: 0 10px; } .f { padding-bottom: 17px; } .f em { font-size: 11.5px; } input:not([type='checkbox']) { padding: 0 11px; } textarea { height: 62px; } .send { gap: 14px; } .send .gold { padding: 0 18px; } .send p { font-size: 12.5px; } }
@container stage (max-width: 389px) { .f > input[type='date'] { padding: 0 7px 0 11px; } ::-webkit-calendar-picker-indicator { margin-left: 0; padding: 0; } .lead h4 { font-size: 34px; } }
@container stage (max-width: 345px) { .all { padding: 0 8px; } .in { padding: 17px 12px 15px; } }`,
  html: () => html`<div class="lead"><h4 class="serif">Request home testing.</h4><p>Tell us how to reach you and your preferred date. Our team will contact you to confirm availability and the details of your request.</p><div class="near glass">${ic.pin()}<p><b>Find us in Malviya Nagar</b><span>New Market, Malviya Nagar, New Delhi</span></p></div></div>
<div class="box glass"><form class="in" novalidate><div class="two">${f('name', 'Your name')}${f('phone', 'Phone number', 'inputmode="tel"')}${f('date', 'Preferred date', `type="date" min="${soon(0)}"`)}${f('area', 'Area or locality')}</div><label class="f" data-f><span>How can we help?</span><textarea name="body" maxlength="300"></textarea><em data-err></em></label><label class="yes" data-f><input type="checkbox" name="ok"><i><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></i><span>I agree to the privacy policy.</span><em data-err></em></label><div class="send"><button class="gold">Send request${ic.arrow()}</button><p>A request is not a confirmed appointment.</p></div></form>
<div class="done" role="status" tabindex="-1"><svg viewBox="0 0 40 40" width="62" height="62" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${LENS}" pathLength="1"/><path d="m14 18.5 4.5 4.5 8-9" pathLength="1" stroke-width="2.2"/></svg><h5 class="serif">Request received.</h5><b data-what></b><p>Our team will contact you. Your appointment is confirmed only when we accept your request.</p><button data-again>Ask for another day</button></div></div>`,
  start(c) {
    const box = c.$('.box'), done = c.$('.done'), day = (v) => new Date(`${v}T12:00`);
    const form = fields(c, '.in', {
      name: (v) => (v.length > 1 ? '' : 'Your name, please'),
      phone: (v) => (/^(\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Ten digits, please'),
      date: (v) => (!v ? 'Pick a day' : v < soon(0) ? 'That day has passed' : ''),
      area: (v) => (v ? '' : 'Where should we come?'),
      ok: (v) => (v ? '' : 'Please read it first'),
    }, (got) => {
      c.$('[data-what]').textContent = `${day(got.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}, ${got.area}`;
      c.$('.in').inert = true; box.classList.add('is-sent'); c.hold(false);
      if (!c.calm) { c.glide('land', 0, 1, (k) => { done.style.transform = k >= 1 ? 'none' : `scale(${(0.93 + 0.07 * clamp(k, 0, 1.2)).toFixed(4)})`; }); enter([...done.children], { step: 80, y: 14, wait: 120 }); }
      if (c.root.activeElement) done.focus({ preventScroll: true });
    });
    const [name, phone, date, area, , ok] = form.all;
    c.press('[data-again]', (b, e) => { box.classList.remove('is-sent'); c.$('.in').inert = false; date.value = ''; goTo(e, date); });
    const put = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    if (c.calm) { put(name, 'Kavita'); put(phone, '98765 43210'); put(date, soon(4)); put(area, 'Saket'); }
    c.demo(async (d) => { await d.type(name, 'Kavita', 80); await d.type(phone, '98765 43210', 45); put(date, soon(4)); await d.wait(450); await d.type(area, 'Saket', 80); await d.tap(ok); await d.wait(350); await d.tap('.gold'); });
  },
};
