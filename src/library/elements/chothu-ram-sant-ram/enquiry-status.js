// One enquiry seen from both sides. The team picks how far it is and may leave a note, and the
// customer's account says so, without a call to ask.
import { again, css, html } from '../../kit.js';
import store, { ic } from './_store.js';
import { TOOLS } from './_tools.js';

const STATES = ['Received', 'Under review', 'Team contacted you', 'Quote shared', 'Closed'];
const NOTES = ['', 'Checking the grade against your machine.', 'We called about the nose radius. 0.8 or 1.2 both fit.', 'The quote is in your inbox, with the price per box.', 'Thank you. Repeat this enquiry whenever you need more.'];
const [a, b] = TOOLS;
const line = (t, n) => html`<li><span class="sm">${t.art()}</span><div><b>${t.brand} ${t.model}</b><small>Qty ${n}</small></div></li>`;
export default {
  store,
  css: css`
.all { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 16px; padding: 22px 24px; } .side { position: relative; display: flex; flex-direction: column; min-width: 0; } .who2 { margin-bottom: 12px; color: var(--soft); font-size: 12.5px; }
.pg { flex: 1; padding: 24px 26px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); } .pg h4 { margin: 4px 0 16px; font-size: 36px; font-weight: 600; letter-spacing: -.035em; line-height: 1.05; }
.en { padding: 18px 20px; border-radius: 16px; } .en .ref { display: flex; justify-content: space-between; align-items: center; color: var(--soft); font-size: 12.5px; } .en .ref b { color: var(--red); font-size: 11.5px; letter-spacing: .12em; } .en ul { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 13px 0 4px; padding: 0; list-style: none; } .en li { display: flex; align-items: center; gap: 12px; min-width: 0; } .sm { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 10px; background: linear-gradient(160deg, #fbfdfe, #dfe7eb); } .ins { width: 44px; height: 44px; } .en li div { min-width: 0; } .en li b { display: block; font-size: 13.5px; font-weight: 650; line-height: 1.3; } .en li small { color: var(--soft); font-size: 12.5px; }
.way { position: relative; display: flex; justify-content: space-between; margin: 20px 6px 14px; } .way::before, .way i { content: ''; position: absolute; left: 0; top: 5px; width: 100%; height: 2px; border-radius: 2px; background: #42535c; } .way i { background: var(--red); transform-origin: 0 50%; transform: scaleX(var(--p, 0)); } .way span { position: relative; width: 12px; height: 12px; border-radius: 50%; background: #1c262b; box-shadow: inset 0 0 0 2px #5b6e78; transition: background-color .3s, box-shadow .3s, transform .5s cubic-bezier(.3, 1.9, .5, 1); } .way .is-past { background: var(--red); box-shadow: inset 0 0 0 2px var(--red); } .way .is-now { transform: scale(1.45); box-shadow: inset 0 0 0 2px var(--red), 0 0 0 4px #f17c7133; }
.st { display: flex; align-items: center; gap: 13px; min-height: 34px; } .tag { position: relative; display: inline-flex; align-items: center; height: 32px; padding: 0 14px; overflow: hidden; border: 1px solid #f17c7180; border-radius: 32px; background: #4a2420; color: #ffc9c3; font-size: 13px; font-weight: 650; white-space: nowrap; } .tag span { display: block; } .st small { color: var(--soft); font-size: 12.5px; }
.nt { min-height: 46px; margin-top: 12px; padding: 12px 14px; border-radius: 11px; background: #10171a; font-size: 13.5px; transition: opacity .3s; } .nt:empty { opacity: 0; } .rep { display: inline-flex; align-items: center; gap: 9px; margin-top: 12px; }
.tm { flex: 1; display: flex; flex-direction: column; padding: 17px 20px 18px; border-radius: 20px; } .tm h5 { margin: 3px 0 9px; font-size: 18px; font-weight: 650; } .pick { display: grid; gap: 2px; } .pick label { position: relative; display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 13px; border-radius: 12px; font-weight: 550; cursor: pointer; transition: background-color .2s; } .pick label:is(:hover, .is-over) { background: #ffffff0f; } .pick input { position: absolute; inset: 0; opacity: 0; cursor: pointer; } .pick i { width: 18px; height: 18px; border-radius: 50%; box-shadow: inset 0 0 0 2px #7f939d; transition: box-shadow .3s; } .pick :checked + i { box-shadow: inset 0 0 0 6px var(--red); } .pick label:has(:checked) { background: #ffffff14; } .pick label:has(:focus-visible) { outline: 2px solid var(--ring); outline-offset: -2px; }
.f { display: grid; gap: 6px; margin-top: 13px; font-size: 12.5px; font-weight: 600; } textarea { height: 66px; padding: 9px 12px; border: 1px solid var(--line); border-radius: 11px; background: #0f1517; font-size: 16px; font-weight: 400; line-height: 1.35; resize: none; outline: none; } textarea:focus { border-color: var(--red); box-shadow: 0 0 0 3px #f17c7133; } .tm .red { width: 100%; margin-top: auto; }
@container stage (max-width: 749px) {
  .all { grid-template-columns: 1fr; grid-template-rows: auto 1fr; gap: 12px; padding: 12px 10px; } .who2 { margin-bottom: 7px; padding-left: 4px; } .side:first-child .who2 { display: none; } .pg { padding: 13px 12px 12px; border-radius: 17px; } .pg h4 { margin: 2px 0 9px; font-size: 25px; } .en { padding: 13px 13px 14px; } .en ul { gap: 8px; margin-top: 10px; } .en li { gap: 8px; } .sm { width: 42px; height: 42px; } .ins { width: 36px; height: 36px; } .en li b { font-size: 12px; } .way { margin: 13px 6px 11px; } .nt { min-height: 57px; margin-top: 8px; padding: 8px 12px; line-height: 1.45; } .rep { display: none; }
  .tm { padding: 9px 10px 10px; border-radius: 17px; } .tm :is(h5, .eye) { display: none; } .pick { grid-template-columns: 1fr 1fr; gap: 0 4px; } .pick label { padding: 0 9px; gap: 9px; font-size: 13px; white-space: nowrap; } .f { margin-top: 8px; gap: 4px; } textarea { height: 62px; } .tm .red { margin-top: 9px; }
}`,
  html: html`<div class="side"><p class="who2">What the customer sees</p><div class="pg"><p class="eye">Your requests</p><h4>Enquiries</h4><article class="en glass"><p class="ref"><b>CRSR-1048</b><span>Sent today</span></p><ul>${line(a, 50)}${line(b, 20)}</ul><div class="way" aria-hidden="true"><i></i>${STATES.map(() => '<span></span>').join('')}</div><div class="st" role="status"><span class="tag"><span data-tag>Received</span></span><small data-when>Awaiting team review</small></div><p class="nt" data-note-out></p><button class="quiet rep" data-note="Fills the enquiry tray with the same tools">Repeat enquiry <i>↗</i></button></article></div></div>
<div class="side"><p class="who2">What the team sets</p><form class="tm glass"><p class="eye">CRSR-1048</p><h5>Buyer progress</h5><div class="pick" role="radiogroup" aria-label="Buyer progress">${STATES.map((s, i) => `<label><input type="radio" name="st" value="${i}" ${i ? '' : 'checked'}><i></i>${s}</label>`).join('')}</div><label class="f">Visible buyer note<textarea maxlength="120" data-text></textarea></label><button type="submit" class="red" data-save><span>Update progress</span><i>↗</i></button></form></div>`,
  start(c) {
    const way = c.$('.way'), dots = c.$$('.way span'), tag = c.$('[data-tag]'), out = c.$('[data-note-out]'), text = c.$('[data-text]'), when = c.$('[data-when]');
    let at = 0, p = 0, stop = null, mine = false;
    const line2 = (to, quick) => { stop?.(); const put = (x) => { p = x; way.style.setProperty('--p', x.toFixed(4)); dots.forEach((d, i) => { d.classList.toggle('is-past', i / 4 <= x + 0.02); }); }; if (quick) put(to / 4); else stop = c.glide('travel', p, to / 4, put); dots.forEach((d, i) => d.classList.toggle('is-now', i === to)); };
    const show = (to, quick) => {
      const was = at; at = to; line2(to, quick); out.textContent = text.value.trim(); when.textContent = 'Updated just now';
      if (quick || was === to) { tag.textContent = STATES[to]; } else {
        const up = to > was ? 1 : -1;
        tag.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-14 * up}px)`, opacity: 0 }], { duration: 130, easing: 'ease-in' }).finished.then(() => { tag.textContent = STATES[to]; tag.animate([{ transform: `translateY(${16 * up}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' }); }, () => {});
      }
      if (!quick) again(c.$('.tag'), 'pops2');
    };
    // a suggested note goes with every step, until somebody writes their own
    c.on('.pick input', 'change', (e, el) => { if (!mine) text.value = NOTES[+el.value]; });
    c.on(text, 'input', () => { mine = text.value.trim() !== ''; c.hold(mine); });
    c.on('.tm', 'submit', (e) => { e.preventDefault(); e.answered = true; c.hold(false); show(+c.$('.pick :checked').value); });
    const pick = (i) => { const el = c.$(`.pick input[value="${i}"]`); el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); };
    line2(0, true);
    if (c.calm) { pick(3); show(3, true); }
    c.demo(async (d) => { for (const i of [1, 2, 3]) { await d.tap(`.pick input[value="${i}"]`); await d.wait(450); await d.tap('[data-save]'); await d.wait(1250); } });
  },
};
