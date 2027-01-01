// "Yours could open with": the dashboard's first line, for the visitor's own trade. They pick
// one, the sentence says what matters this morning, and one press deals with it. So it shows
// two things a client can buy, a dashboard and the automation behind it, in a few seconds.
//
//   const morning = createMorning(host, words.mornings)
//   morning.pick('Clinic')  morning.destroy()
//
// Until it is touched it goes through the trades by itself while it is on screen. The host is
// told `morning-done`, with the trade, once something has been dealt with.
import './morning.css';

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const EVERY = 5200; // ms each trade stays, while nobody has touched it

export function createMorning(host, list, { title = 'Yours could open with' } = {}) {
  host.classList.add('morning');
  host.innerHTML = `
    <div class="morning__head"><p id="morning-title">${title}</p>
      <div class="morning__trades" role="radiogroup" aria-labelledby="morning-title">${list.map(({ trade }) => `<button type="button" role="radio" aria-checked="false">${trade}</button>`).join('')}</div></div>
    <div class="morning__sky">
      <i class="morning__warm" aria-hidden="true"></i>
      <p class="morning__goal" aria-hidden="true"><span></span></p>
      <div class="morning__sun" aria-hidden="true"><i></i></div>
      <p class="morning__part"><b></b><span></span></p>
      <div class="morning__say" aria-live="polite"></div>
      <button type="button" class="morning__act"><span></span><span>${TICK}</span></button>
    </div>`;
  const $ = (s) => host.querySelector(s), trades = [...host.querySelectorAll('.morning__trades button')];
  const say = $('.morning__say'), sun = $('.morning__sun'), act = $('.morning__act'), part = $('.morning__part b');
  let on = -1, touched = false, seen = false, shown = 0, timer = 0, frame = 0;

  // the lines there are leave upwards, the new ones come up from under them and settle
  const speak = (lines, from = 0) => {
    say.querySelectorAll('p:not(.is-leaving)').forEach((p, i) => { if (i >= from) { p.classList.add('is-leaving'); p.setAttribute('aria-hidden', 'true'); setTimeout(() => p.remove(), 200); } });
    lines.forEach((text, i) => {
      if (i < from) return;
      const p = document.createElement('p');
      p.style.setProperty('--line', i);
      p.innerHTML = `<span>${text}</span>`;
      say.append(p);
    });
  };
  // the sun stands for how far along things are, and its figure counts with it
  const rise = (to) => {
    host.style.setProperty('--part', to / 100);
    sun.firstElementChild.classList.remove('is-landing'); void sun.offsetWidth; sun.firstElementChild.classList.add('is-landing');
    cancelAnimationFrame(frame);
    const from = shown, start = performance.now();
    const count = (now) => {
      const t = Math.min(1, (now - start) / 620), e = 1 - (1 - t) ** 3;
      shown = Math.round(from + (to - from) * e); part.textContent = `${shown}%`;
      if (t < 1) frame = requestAnimationFrame(count);
    };
    frame = requestAnimationFrame(count);
  };
  const pick = (n) => {
    if (n === on) return;
    on = n;
    const { lines, part: far, of, goal, press } = list[n];
    trades.forEach((b, i) => { b.setAttribute('aria-checked', i === n); b.tabIndex = i === n ? 0 : -1; });
    host.classList.remove('is-done');
    speak(lines); rise(far);
    $('.morning__part span').textContent = of; $('.morning__goal span').textContent = goal;
    act.firstElementChild.textContent = press; act.disabled = false;
  };
  const deal = () => {
    const { lines, done, better, trade } = list[on];
    touched = true; clearInterval(timer);
    host.classList.add('is-done'); act.disabled = true;
    setTimeout(() => { speak([lines[0], done], 1); rise(better); }, 180);
    host.dispatchEvent(new CustomEvent('morning-done', { detail: trade, bubbles: true }));
  };

  const go = (n) => { touched = true; clearInterval(timer); pick((n + list.length) % list.length); };
  trades.forEach((b, i) => b.addEventListener('click', () => go(i)));
  $('.morning__trades').addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (by) { e.preventDefault(); go(on + by); trades[on].focus(); }
  });
  act.addEventListener('click', deal);
  const watch = new IntersectionObserver(([en]) => {
    seen = en.isIntersecting;
    clearInterval(timer);
    if (seen && !touched) timer = setInterval(() => pick((on + 1) % list.length), EVERY);
  }, { threshold: 0.4 });
  watch.observe(host);
  pick(0);

  return {
    pick: (trade) => go(list.findIndex((m) => m.trade === trade)),
    destroy() { watch.disconnect(); clearInterval(timer); cancelAnimationFrame(frame); host.replaceChildren(); },
  };
}
