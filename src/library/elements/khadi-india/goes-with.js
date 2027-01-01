// Complete the routine. The theme works out what is missing from what is already chosen: the next step
// comes first, then an earlier one that was left out, then something that shares a herb. Two
// products for the same step are never offered side by side. What is added goes to its place on the
// thread, and the rule is asked again.
import { css, enter, html, pic, roll, rupees } from '../../kit.js';
import store, { ic, sw } from './_store.js';
import { thread, threadCss } from './_ritual.js';

// what each product is for, as the store keeps it beside the product
const P = {
  lemon: { pic: 'khadi-pack-sh-lemon', name: 'Lemon Juice & Amla Herbal Shampoo', price: 185, step: 'hair.wash', herbs: ['lemon', 'amla'], needs: ['dry'] },
  heena: { pic: 'khadi-heena', name: 'Heena-Amla & Honey Herbal Shampoo', price: 185, step: 'hair.wash', herbs: ['amla', 'heena'], needs: ['grey'] },
  reetha: { pic: 'khadi-shampoo', name: 'Reetha & Honey Herbal Shampoo', price: 185, step: 'hair.wash', herbs: ['reetha', 'amla', 'tulsi', 'neem'], needs: ['dandruff', 'fall'] },
  amlaOil: { pic: 'khadi-pack-ho-amla', name: 'Amla & Brahmi Herbal Hair Oil', price: 145, step: 'hair.oil', herbs: ['amla', 'brahmi'], needs: ['fall', 'grey'] },
  bhringraj: { pic: 'khadi-pack-ho-bhringraj', name: 'Bhringraj & Buransh Herbal Hair Oil', price: 145, step: 'hair.oil', herbs: ['bhringraj', 'buransh'], needs: ['fall'] },
  condition: { pic: 'khadi-pack-hc-amla', name: 'Amla & Brahmi Hair Conditioner', price: 195, step: 'hair.condition', herbs: ['amla', 'brahmi'], needs: ['fall', 'grey'] },
  neem: { pic: 'khadi-pack-fw-neem-tulsi', name: 'Neem Tulsi Herbal Face Wash', price: 195, step: 'skin.cleanse', herbs: ['neem', 'tulsi'], needs: ['acne'] },
  kesar: { pic: 'khadi-cream', name: 'Kesar, Aloe Vera & Honey Moisturising Cream', price: 195, step: 'skin.cream', herbs: ['kesar', 'aloe vera'], needs: ['dryness'] },
  lavender: { pic: 'khadi-pack-sg-lavender', name: 'Lavender & Jasmine Shower Gel', price: 210, step: 'body.wash', herbs: ['lavender', 'jasmine'], needs: ['relax'] },
  almond: { pic: 'khadi-pack-mo-almond-olive', name: 'Almond & Olive Massage Oil', price: 225, step: 'body.massage', herbs: ['almond', 'olive'], needs: ['relax'] },
};
// [its place in the routine, whether the routine needs it, on the thread, on the card, as a sentence]
const STEPS = {
  'hair.oil': [1, true, 'Oil', 'Pre-wash oil', 'oil the scalp before you wash'], 'hair.wash': [2, true, 'Wash', 'Cleanse', 'wash'], 'hair.condition': [3, true, 'Condition', 'Condition', 'condition after you wash'],
  'skin.cleanse': [1, true, 'Cleanse', 'Cleanse', 'cleanse'], 'skin.cream': [2, true, 'Moisturise', 'Moisturise', 'moisturise after you cleanse'],
  'body.wash': [1, true, 'Wash', 'Cleanse', 'wash'], 'body.massage': [2, false, 'Massage', 'Massage oil', 'a massage oil to unwind'],
};
const CARE = { hair: ['hair', 'for your hair'], skin: ['skincare', 'for your face'], body: ['bath and body', 'for your bath'] };
const care = (step) => step.split('.')[0], ofCare = (d) => Object.keys(STEPS).filter((s) => care(s) === d), cap = (t) => t[0].toUpperCase() + t.slice(1);

// The rule: what goes with the products in `have`, the best first, with the reason in words.
const suggest = (have) => {
  const own = have.map((id) => P[id]), done = new Set(own.map((p) => p.step)), cares = new Set(own.map((p) => care(p.step))), dearest = Math.max(...own.map((p) => p.price));
  const herbs = new Set(own.flatMap((p) => p.herbs)), needs = new Set(own.flatMap((p) => p.needs));
  const next = (d) => { const far = Math.max(...ofCare(d).filter((s) => done.has(s)).map((s) => STEPS[s][0])); return ofCare(d).find((s) => STEPS[s][1] && STEPS[s][0] > far); };
  const all = Object.entries(P).filter(([id, p]) => !have.includes(id) && !done.has(p.step)).map(([id, p]) => {
    const d = care(p.step), [, core, , short, cue] = STEPS[p.step], mine = cares.has(d), same = p.herbs.filter((h) => herbs.has(h)), because = same.length ? `Same ${same.slice(0, 2).join(' and ')}` : '';
    const [points, why, rs] = !mine ? [0, `${because} · ${CARE[d][1]}`, `${because}, ${CARE[d][1]}.`] : next(d) === p.step ? [40, `Next step · ${short}`, `Next step in your ${CARE[d][0]} routine: ${cue}.`] : core ? [30, `Completes the routine · ${short}`, `Completes your ${CARE[d][0]} routine: ${cue}.`] : [20, `Extra step · ${short}`, `Extra step for your ${CARE[d][0]} routine: ${cue}.`];
    const fits = points + Math.min(24, same.length * 12) + (mine && p.needs.some((n) => needs.has(n)) ? 20 : 0);
    return { id, p, mine, fits, score: fits + (p.price <= dearest ? 5 : 0), why, rs: mine && because ? `${rs} ${because}.` : rs };
  }).filter((x) => x.fits >= 20).sort((a, b) => b.score - a.score || a.p.price - b.p.price);
  const used = new Set(); let other = 0;
  return all.filter((x) => !used.has(x.p.step) && (x.mine || !other++) && used.add(x.p.step)).slice(0, 2);
};

const ARCH = 'M5 147V62C5 35 32 19 60 5C88 19 115 35 115 62V147Z';
const pickCard = ({ id, p, why, rs }) => html`<article class="pick" data-pick="${id}">${sw}<span class="ph" style="background-image: url(${pic(p.pic)})"></span><div class="pick-t"><span class="why">${why}</span><strong>${p.name}</strong><span class="rs">${rs}</span><div class="pick-b"><span class="pc-pr"><strong>${rupees(p.price)}</strong></span><button class="add-s" data-add="${id}" aria-label="Add ${p.name}">${ic('plus', 15)}Add</button></div></div></article>`;
export default {
  store,
  css: threadCss + css`
.w { position: absolute; inset: 30px 44px; display: grid; grid-template-columns: minmax(0, 1.22fr) minmax(0, 1fr); grid-template-rows: auto 1fr; gap: 20px 30px; max-width: 1230px; margin: 0 auto; }
.hd { grid-column: 1 / -1; display: flex; align-items: end; justify-content: space-between; gap: 24px; } .hd h4 { font-size: 40px; line-height: 1.02; } .hd p { margin-top: 8px; font-size: 15.5px; color: #2b2a25; } .from { display: flex; align-items: center; gap: 8px; } .from .lab { margin-right: 4px; } .pc-s { width: 58px; height: 58px; border-radius: 16px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a26; overflow: hidden; transition: transform .25s cubic-bezier(.3, 1.5, .5, 1), box-shadow .2s; } .pc-s img { width: 50px; height: 50px; margin: 4px; object-fit: contain; } .pc-s:is(:hover, .is-over) { transform: translateY(-2px) rotate(-2deg); } .pc-s[aria-pressed='true'] { box-shadow: 0 0 0 2px #a3122a; }
.rt-p { position: relative; display: flex; flex-direction: column; justify-content: space-between; gap: 18px; padding: 30px 34px 24px; border-radius: 28px; --r: 28px; --si: 8px; } .way { display: flex; justify-content: center; align-items: start; } .ni { position: relative; z-index: 1; flex: none; display: grid; justify-items: center; gap: 2px; width: 170px; text-align: center; } .ni .win { position: relative; display: block; width: 158px; height: 200px; transition: transform .35s cubic-bezier(.3, 1.6, .5, 1); } .ni svg.a { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke: #10231a66; stroke-width: 1.5; stroke-dasharray: 5 5; } .ni.on svg.a { fill: #fffdf8; stroke: #e39a17; stroke-width: 6; stroke-dasharray: none; } .ni.next svg.a { fill: #fffdf873; stroke: #a3122a; } .ni img { position: absolute; left: 14px; right: 14px; bottom: 12px; width: calc(100% - 28px); height: 142px; object-fit: contain; mix-blend-mode: multiply; } .ni .pl { position: absolute; left: 50%; top: 56%; transform: translate(-50%, -50%); color: #10231a73; } .ni.next .pl { color: #a3122a; } .ni:is(.on, .lands) .pl { display: none; } .ni b { margin-top: 10px; font: 600 19px/1.2 var(--hf); } .ni small { font-size: 12.5px; line-height: 1.35; color: #4f483f; }
.link { flex: 1; max-width: 90px; margin: 106px -6px 0; } .link .thr { --p: 0; }
.bk { display: flex; align-items: center; gap: 12px; padding-top: 16px; border-top: 1px solid #10231a1f; } .bk ul { display: flex; margin: 0; padding: 0; list-style: none; } .bk li { width: 46px; height: 46px; margin-right: -9px; border-radius: 50%; corner-shape: round; background: #fffdf8; box-shadow: 0 0 0 1.5px #e39a17; overflow: hidden; } .bk li img { width: 38px; height: 38px; margin: 4px; object-fit: contain; } .bk p { margin-left: 12px; font-size: 14.5px; color: #2b2a25; } .bk strong { margin-left: auto; font-size: 22px; font-weight: 800; }
.picks-c { display: flex; flex-direction: column; justify-content: center; gap: 14px; } .pick { grid-template-columns: 112px minmax(0, 1fr); gap: 18px; padding: 16px; border-radius: 22px; --sr: 15px; --si: 5px; } .pick .ph { width: 112px; height: 136px; border-radius: 15px; background-size: 92%; } .pick-t { gap: 6px; } .pick .why { font-size: 11px; } .pick-t > strong { font-size: 19px; } .pick-t .rs { font-size: 14px; line-height: 1.45; } .pick-t .pc-pr strong { font-size: 19px; } .pick .add-s { height: 44px; padding: 0 18px; border-radius: 14px; font-size: 14px; }
.full { display: grid; justify-items: start; gap: 12px; padding: 26px 28px; border-radius: 22px; background: #fffdf8; box-shadow: 0 0 0 1px #10231a1a; } .full h5 { font: 600 28px/1.1 var(--hf); } .full p { font-size: 15px; line-height: 1.5; color: #2b2a25; }
.gh { position: absolute; z-index: 5; left: 0; top: 0; object-fit: contain; mix-blend-mode: multiply; pointer-events: none; }
@container stage (min-width: 750px) and (max-width: 1240px) { .ni { width: 12cqw; } .ni .win { width: 11cqw; height: 14cqw; } .ni img { left: 9%; right: 9%; bottom: 6%; width: 82%; height: 71%; } .link { margin-top: 7.4cqw; } }
@container stage (min-width: 750px) and (max-width: 1000px) and (min-height: 680px) { .w { inset: 26px 30px; grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr); gap: 16px; } .rt-p { gap: 12px; padding: 24px 40px 16px; } .ni { width: 170px; } .ni .win { width: 134px; height: 170px; } .link { max-width: 150px; margin-top: 90px; } .bk { padding-top: 12px; } .picks-c { flex-direction: row; } .pick { flex: 1 1 0; grid-template-columns: 92px minmax(0, 1fr); gap: 14px; padding: 13px; } .pick .ph { width: 92px; height: 112px; } .pick-t > strong { font-size: 17px; } .pick-t .rs { font-size: 13px; line-height: 1.4; } .full { flex: 1; } }
@container stage (min-width: 750px) and (max-width: 860px) and (min-height: 680px) { .hd h4 { font-size: 35px; } .hd p { font-size: 14px; } .ni .win { width: 124px; height: 156px; } .ni img { height: 108px; } .link { margin-top: 82px; } }
@container stage (max-width: 749px) { .w { inset: 18px 14px 16px; display: flex; flex-direction: column; gap: 12px; } .hd { flex-wrap: wrap; gap: 12px; } .hd h4 { font-size: 29px; } .hd p { margin-top: 5px; font-size: 13.5px; line-height: 1.4; } .from { width: 100%; } .from .lab { margin-right: auto; } .pc-s { width: 50px; height: 50px; border-radius: 14px; } .pc-s img { width: 44px; height: 44px; margin: 3px; }
  .rt-p { gap: 10px; padding: 17px 12px 12px; border-radius: 22px; --r: 22px; --si: 5px; } .ni { width: 92px; } .ni .win { width: 84px; height: 104px; } .ni img { left: 9px; right: 9px; bottom: 7px; width: calc(100% - 18px); height: 74px; } .ni b { margin-top: 5px; font-size: 15.5px; } .ni small { display: none; } .link { margin: 54px -5px 0; max-width: 60px; } .bk { padding-top: 9px; gap: 8px; } .bk li { width: 36px; height: 36px; } .bk li img { width: 30px; height: 30px; margin: 3px; } .bk p { margin-left: 8px; font-size: 13px; } .bk strong { font-size: 18px; }
  .picks-c { justify-content: flex-start; gap: 10px; } .pick { grid-template-columns: 78px minmax(0, 1fr); gap: 11px; padding: 10px; border-radius: 18px; } .pick .ph { width: 78px; height: 100%; min-height: 96px; } .pick-t { gap: 3px; } .pick .why { font-size: 10px; } .pick-t > strong { font-size: 15.5px; } .pick-t .rs { font-size: 12.5px; line-height: 1.38; } .pick-t .pc-pr strong { font-size: 16px; } .pick .add-s { padding: 0 14px; } .full { padding: 18px; gap: 8px; } .full h5 { font-size: 23px; } }
@container stage (max-width: 389px) { .w { inset: 14px 12px 12px; gap: 9px; } .hd { gap: 9px; } .hd p { display: none; } .rt-p { gap: 8px; padding: 14px 12px 10px; } .ni .win { height: 92px; } .ni img { height: 66px; } .link { margin-top: 47px; } .pick { padding: 8px; } .pick-t .rs { line-height: 1.32; } }`,
  html: html`<section class="w"><header class="hd"><div><h4 class="hf">Complete the routine</h4><p>Each pick fills a different step, matched to what is already chosen.</p></div><div class="from" role="group" aria-label="Start from"><span class="lab" aria-hidden="true">Start from</span>${['lemon', 'bhringraj', 'neem', 'lavender'].map((id, i) => `<button class="pc-s" aria-pressed="${!i}" aria-label="${P[id].name}" data-from="${id}"><img src="${pic(P[id].pic)}" alt=""></button>`).join('')}</div></header>
<div class="rt-p fab-raw">${sw}<div class="way"></div><div class="bk"><ul aria-hidden="true"></ul><p role="status"></p><strong data-sum></strong></div></div><div class="picks-c"></div></section>`,
  start(c) {
    const w = c.$('.w'), way = c.$('.way'), picks = c.$('.picks-c'), list = c.$('.bk ul'), says = c.$('.bk p'), sum = c.$('[data-sum]');
    let have = [], was = 0, busy = false;
    const total = () => have.reduce((t, id) => t + P[id].price, 0), home = () => care(P[have[0]].step);
    const at = (step) => have.find((id) => P[id].step === step);
    // the steps as arched windows, with a thread between two that are both there
    const draw = () => {
      const steps = ofCare(home()), next = suggest(have)[0]?.p.step;
      way.innerHTML = steps.map((s, i) => { const id = at(s), [, , name, , cue] = STEPS[s]; return html`${i ? `<span class="link" data-link="${i}">${thread}</span>` : ''}<div class="ni${id ? ' on' : s === next ? ' next' : ''}" data-step="${s}"><span class="win"><svg class="a" viewBox="0 0 120 152" aria-hidden="true"><path d="${ARCH}"/></svg>${id ? `<img src="${pic(P[id].pic)}" alt="${P[id].name}">` : ''}<span class="pl">${ic('plus', 26)}</span></span><b>${name}</b><small>${id ? rupees(P[id].price) : cap(cue)}</small></div>`; }).join('');
      c.$$('.link').forEach((l, k) => { l.firstElementChild.style.setProperty('--p', at(steps[k]) && at(steps[k + 1]) ? 1 : 0); });
      list.innerHTML = have.map((id) => `<li><img src="${pic(P[id].pic)}" alt=""></li>`).join('');
      says.textContent = `${have.length} ${have.length > 1 ? 'products' : 'product'}, ${steps.filter(at).length} of ${steps.length} steps`;
      if (c.calm || !was) sum.textContent = rupees(total()); else if (was !== total()) roll(c, sum, was, total(), rupees);
      was = total();
    };
    const offer = (still) => {
      const s = suggest(have), before = new Set(c.$$('[data-pick]').map((el) => el.dataset.pick));
      picks.innerHTML = s.length ? s.map(pickCard).join('') : html`<div class="full"><span class="lab">${have.length} steps, one order</span><h5>Your ${CARE[home()][0]} routine is complete.</h5><p>Nothing is offered twice, so the suggestions end here.</p><button class="btn btn-green" data-note="Opens the cart">${sw}Go to the cart${ic('arrow', 18)}</button></div>`;
      if (!still && !c.calm) enter(c.$$('.picks-c > *').filter((el) => !before.has(el.dataset.pick)), { y: 26, step: 90 });
    };
    const begin = (id, still) => { have = [id]; was = 0; c.$$('[data-from]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.from === id)); draw(); offer(still); if (!still && !c.calm) enter(c.$$('.ni'), { y: 18, step: 60 }); };
    const add = (id) => {
      if (busy || have.includes(id)) return;
      const card = c.$(`[data-pick="${id}"]`), from = card.querySelector('.ph').getBoundingClientRect(), steps = ofCare(home()), k = steps.indexOf(P[id].step);
      const land = () => {
        have.push(id); draw(); offer();
        const to = k < 0 ? list.lastElementChild : c.$(`[data-step="${P[id].step}"] .win`);
        if (c.calm) return;
        to.animate([{ transform: 'scale(.9, 1.07)' }, { transform: 'scale(1.09, .94)', offset: 0.4 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
        // the thread is sewn to its neighbours
        c.$$('.link').forEach((l, i) => { if (!(at(steps[i]) && at(steps[i + 1]) && (i === k || i + 1 === k))) return; const t = l.firstElementChild; t.style.setProperty('--p', 0); t.style.setProperty('--pin', 1); c.glide([0.7, 0], 0, 1, (p) => t.style.setProperty('--p', p), () => t.style.setProperty('--pin', 0)); });
      };
      if (c.calm) { land(); return; }
      busy = true; if (k >= 0) c.$(`[data-step="${P[id].step}"]`).classList.add('lands');
      const goal = (k < 0 ? c.$('.bk ul') : c.$(`[data-step="${P[id].step}"] .win`)).getBoundingClientRect(), o = w.getBoundingClientRect(), g = Object.assign(new Image(), { src: pic(P[id].pic), alt: '', className: 'gh' }), size = from.width;
      g.style.width = g.style.height = `${size}px`; w.append(g); card.style.visibility = 'hidden';
      const x = from.left - o.left, y = from.top - o.top + (from.height - size) / 2, x2 = goal.left - o.left + (k < 0 ? goal.width : goal.width / 2) - size / 2, y2 = goal.top - o.top + goal.height * 0.58 - size / 2, end = k < 0 ? 0.35 : Math.min(1, (goal.width * 0.8) / size);
      g.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${(x + x2) / 2}px, ${Math.min(y, y2) - 46}px) scale(1.12) rotate(-9deg)`, offset: 0.5 }, { transform: `translate(${x2}px, ${y2}px) scale(${end})` }], { duration: 620, easing: 'cubic-bezier(.45, .05, .3, 1)' }).onfinish = () => { g.remove(); busy = false; land(); };
    };
    c.press('[data-from]', (b) => { if (!busy) begin(b.dataset.from); });
    c.press('[data-add]', (b) => add(b.dataset.add));
    begin('lemon', true);
    c.demo(async (d) => { await d.wait(900); await d.tap('[data-add]'); await d.wait(1700); await d.tap('[data-add]'); await d.wait(2200); await d.tap('[data-from="neem"]'); await d.wait(1500); await d.tap('[data-add]'); });
  },
};
