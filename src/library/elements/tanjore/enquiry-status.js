// An enquiry and everything said about it, in one place. The badge says whose turn it is, and a
// reply goes under the last one.
import { again, css, enter, fold, goTo, html } from '../../kit.js';
import store, { clay } from './_store.js';

const said = (who, when, text) => html`<div class="say2"><small>${who} · ${when}</small><p></p></div>`.replace('<p></p>', `<p>${text}</p>`);
export default {
  store,
  css: css`
.pg { position: absolute; inset: 0; overflow: hidden; padding: 24px 34px; } .hd { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; margin-bottom: 18px; } .hd h4 { font-size: 52px; } .hd p { max-width: 44ch; color: var(--muted); font-size: 14px; text-align: right; }
.card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); column-gap: 40px; align-content: start; padding: 24px 28px; border: 1px solid var(--line); border-radius: 28px; background: var(--surface); box-shadow: 0 14px 30px #2528250f; }
.meta { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; gap: 14px; color: var(--muted); font-size: 13px; } .tag { position: relative; flex: none; display: inline-flex; align-items: center; height: 30px; padding: 0 14px; overflow: hidden; border-radius: 30px; background: #e6e8e2; color: var(--ink); font-weight: 500; transition: background-color .4s, color .4s; } .tag.is-yours { background: var(--red); color: var(--pale); } .tag span { display: block; white-space: nowrap; }
.left h5 { margin: 6px 0 12px; font-size: 30px; } .left > p { font-size: 15px; line-height: 1.55; } .left dl { display: grid; grid-template-columns: auto auto; gap: 4px 22px; width: max-content; margin-top: 16px; font-size: 13.5px; } .left dt { color: var(--muted); } .left dd { margin: 0; font-weight: 500; }
.talk2 { position: relative; margin-top: 6px; overflow: hidden; } .run { display: grid; } .say2 { padding: 13px 0 14px; border-bottom: 1px solid var(--line); } .say2 small { color: var(--muted); font-size: 12.5px; } .say2 p { margin-top: 3px; font-size: 15px; line-height: 1.5; overflow-wrap: anywhere; } .say2.is-new small { color: var(--red); }
.left { padding-bottom: 6px; } .ask { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 48px; font-size: 14.5px; font-weight: 600; transition: color .2s; } .ask:is(:hover, .is-over) { color: var(--red); } .ask i { position: relative; width: 16px; height: 16px; transition: transform .5s var(--e); } .ask i::before, .ask i::after { content: ''; position: absolute; left: 0; top: 7px; width: 16px; height: 1.6px; background: var(--red); } .ask i::after { rotate: 90deg; } .ask[aria-expanded='true'] i { transform: rotate(135deg); }
.box { overflow: hidden; } .box form { display: grid; gap: 7px; padding: 2px 2px 6px; } .box label { font-size: 13px; font-weight: 500; } textarea { width: 100%; height: 78px; padding: 11px 14px; border: 1px solid var(--field); border-radius: 14px; background: #fff; font-size: 16px; line-height: 1.4; resize: none; outline: none; } textarea:focus { border-color: var(--red); box-shadow: 0 0 0 3px #7b1c131f; } .box .clay { justify-self: start; height: 44px; margin-top: 3px; } .err { color: var(--red); font-size: 13px; }
.ok { min-height: 21px; margin-top: 8px; color: #33522a; font-size: 13.5px; font-weight: 500; }
@container stage (max-width: 749px) { .pg { padding: 18px 12px; } .hd { margin-bottom: 12px; padding: 0 6px; } .hd h4 { font-size: 38px; } .hd p { display: none; } .card { grid-template-columns: 1fr; padding: 17px 18px; border-radius: 24px; } .left h5 { margin: 6px 0 7px; font-size: 26px; } .left > p { font-size: 14.5px; line-height: 1.45; } .left dl { margin-top: 9px; font-size: 13px; } .talk2 { margin-top: 10px; border-top: 1px solid var(--line); } .say2 { padding: 9px 0 10px; } .say2 p { font-size: 14.5px; line-height: 1.42; } }
@container stage (max-width: 345px) { .meta { gap: 6px; font-size: 12px; } .tag { padding: 0 10px; } }`,
  html: html`<section class="pg"><div class="hd"><h4 class="serif">Your enquiries.</h4><p>Enquiries sent from your account and replies from Tanjore, together and private.</p></div>
<article class="card"><p class="meta"><span>Enquiry #214 · today</span><span class="tag is-yours" role="status"><span data-tag>Awaiting your reply</span></span></p><div class="left"><h5 class="serif">Catering enquiry</h5><p>A naming ceremony at home. Mostly dosa, some idli for the children, and filter coffee at the end.</p><dl><dt>Guests</dt><dd>About 40</dd><dt>Date</dt><dd>Not decided yet</dd></dl></div>
<div class="talk2"><div class="run">${said('Tanjore team', '11:20 am', 'A live dosa counter works well for forty. Do you have an open space with a power point?')}</div><button class="ask" aria-expanded="false" data-ask>Reply to this enquiry<i></i></button><div class="box"><form novalidate><label for="rp">Your reply</label><textarea id="rp" maxlength="200"></textarea><p class="err" role="alert" hidden>Add your reply before sending (at least 2 characters).</p>${clay('Send reply', 'data-send')}</form></div><p class="ok" role="status"></p></div></article></section>`,
  start(c) {
    const ask = c.$('[data-ask]'), open = fold(c, c.$('.box')), text = c.$('textarea'), err = c.$('.err'), tag = c.$('[data-tag]'), ok = c.$('.ok'), run = c.$('.run');
    const fan = (to) => { ask.setAttribute('aria-expanded', to); open(to); };
    const turn = (words, yours) => { c.$('.tag').classList.toggle('is-yours', yours); tag.textContent = words; if (!c.calm) tag.animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: 'cubic-bezier(.16, 1, .3, 1)' }); };
    const send = (e) => {
      const words = text.value.trim(); err.hidden = words.length > 1; if (words.length < 2) { goTo(e, text); return; }
      if (run.children.length > 2) run.children[1].remove();
      run.insertAdjacentHTML('beforeend', said('You', 'just now', '')); const el = run.lastElementChild; el.classList.add('is-new'); el.querySelector('p').textContent = words;
      if (!c.calm) { const h = el.offsetHeight; el.style.overflow = 'hidden'; c.glide('land', 0, 1, (k) => { el.style.height = `${Math.max(0, h * k).toFixed(1)}px`; }, () => { el.style.height = el.style.overflow = ''; }); enter([...el.children], { step: 60, y: 10 }); }
      text.value = ''; fan(false); goTo(e, ask); turn('Awaiting Tanjore', false); ok.textContent = 'Your reply has been added to the conversation.'; again(ok, 'is-in'); c.hold(false);
    };
    c.press('[data-ask]', (b, e) => { const to = ask.getAttribute('aria-expanded') !== 'true'; fan(to); ok.textContent = ''; if (to) goTo(e, text); });
    c.press('[data-send]', (b, e) => send(e)); c.on('form', 'submit', (e) => e.preventDefault()); c.on(text, 'input', () => { err.hidden = true; c.hold(text.value !== ''); });
    if (c.calm) { fan(true); text.value = 'Yes, the terrace. We could be forty five.'; }
    c.demo(async (d) => { await d.tap('[data-ask]'); await d.wait(500); await d.type('textarea', 'Yes, the terrace. We could be forty five.'); await d.wait(400); await d.tap('[data-send]'); });
  },
};
