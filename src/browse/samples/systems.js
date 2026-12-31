// One promise to a customer, written once. The customer's card, the order and a colleague's
// day all change with it.
const DAYS = ['Thu', 'Fri', 'Sat'], FULL = ['Thursday', 'Friday', 'Saturday'], BEFORE = ['Wed', 'Thu', 'Fri'];
const NOTES = [['Meera??', 'Fri or Mon?', 14, 20, -8], ['40 chairs', 'or 14??', 128, 34, 6], ['ask Ravi', '(on leave)', 240, 16, -5], ['CALL BACK', 'who? when?', 60, 118, 7], ['promised', 'she said so', 196, 124, -9]];

export default {
  id: 'systems', label: 'One promise, three places. Change the day and all three follow.',
  html: `<div class="sy-top sm-card"><p><small>Meera, Sharma Traders</small><b>40 chairs by <em>Friday</em></b></p>
      <div class="sy-days" role="group" aria-label="Day">${DAYS.map((d, i) => `<button type="button" aria-pressed="${i === 1}"><b>${d}</b></button>`).join('')}<i></i></div></div>
    <svg class="sy-lines" aria-hidden="true"><path/><path/><path/></svg>${[0, 1, 2].map(() => '<i class="sy-dot" aria-hidden="true"></i>').join('')}
    <div class="sy-three">
      <div class="sm-card"><small>Customer</small><b>Meera</b><p class="sy-a">Told <em>Friday</em></p><u></u><u></u></div>
      <div class="sm-card"><small>Order 2041</small><b>40 chairs</b><p class="sy-b">Due <em>Fri</em></p><span class="sy-steps"><u></u><u></u><u></u></span></div>
      <div class="sm-card"><small>Ravi’s <em class="sy-c">Thu</em></small><b>Pack 40</b><p>Van at 4 pm</p><u></u></div></div>
    <div class="sy-notes" aria-hidden="true">${NOTES.map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('')}</div>`,
  ready(c) {
    const m = c.m = { day: 1 };
    c.p('.sy-top', { y: -80, o: 0 }); c.$$('.sy-three > div').forEach((e) => c.p(e, { y: 60, o: 0 })); c.$('.sy-lines').style.opacity = 0; c.$$('.sy-dot').forEach((d) => c.p(d, { o: 0 }));
    c.$$('.sy-notes p').forEach((e, i) => c.p(e, { x: NOTES[i][2], y: NOTES[i][3] * (c.h / 225), r: NOTES[i][4] }));
    const knob = c.p('.sy-days > i', { x: 46 });
    const cards = c.$$('.sy-three > div');
    const run = (i, then) => { // a light runs down the line to the card
      const d = c.$$('.sy-dot')[i], a = c.at('.sy-days'), b = c.at(cards[i], 0.5, 0), p = c.p(d);
      p.set({ x: a.x, y: a.y + 22, o: 1, s: 1 }).to({ x: b.x, y: b.y }, { response: 0.3 + i * 0.05, damp: 1 }); c.later(0.24 + i * 0.05, () => { p.to({ s: 0, o: 0 }, { response: 0.2, damp: 1 }); then(); c.p(cards[i]).hit(0.7); });
    };
    c.set = (i) => {
      m.day = i; c.$$('.sy-days button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); knob.to({ x: i * 46 }, { response: 0.4, damp: 0.56 }); knob.s.sx.kick(3); knob.s.sy.kick(-3);
      c.say('.sy-top b em', FULL[i]);
      run(0, () => c.say('.sy-a em', FULL[i])); run(1, () => c.say('.sy-b em', DAYS[i])); run(2, () => c.say('.sy-c', BEFORE[i]));
    };
    c.$$('.sy-days button').forEach((b, i) => b.addEventListener('click', () => c.fixed && c.set(i)));
    c.lines = () => {
      const svg = c.$('.sy-lines'); svg.setAttribute('viewBox', `0 0 360 ${c.h}`);
      const y0 = c.$('.sy-top').offsetTop + c.$('.sy-top').offsetHeight, y1 = c.$('.sy-three').offsetTop, x0 = 262;
      [66, 180, 294].forEach((x, i) => svg.children[i].setAttribute('d', `M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x} ${(y0 + y1) / 2} ${x} ${y1}`));
    };
    c.lines();
  },
  fit(c) { if (c.lines) c.lines(); },
  fix(c, now) {
    const to = [[24, 40], [150, 150], [270, 150], [40, 150], [120, 40]];
    c.$$('.sy-notes p').forEach((e, i) => { const p = c.p(e); if (now) return p.set({ o: 0, s: 0 }); c.later(i * 0.04, () => p.to({ x: to[i][0], y: to[i][1], r: 0, s: 0.5, o: 0 }, { response: 0.4, damp: 1 })); });
    c.pop('.sy-top', true, { now }); c.$$('.sy-three > div').forEach((e, i) => (now ? c.pop(e, true, { now }) : c.later(0.18 + i * 0.07, () => c.pop(e, true))));
    if (now) c.$('.sy-lines').style.opacity = 1; else c.later(0.4, () => { c.$('.sy-lines').style.opacity = 1; });
  },
  async play(c) { await c.wait(0.3); await c.tap('.sy-days button:nth-of-type(3)', { t: 0.5 }); await c.wait(1.3); await c.tap('.sy-days button:nth-of-type(1)', { t: 0.4 }); await c.wait(1.3); await c.tap('.sy-days button:nth-of-type(2)', { t: 0.3 }); await c.wait(1); },
};
