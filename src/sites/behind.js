// "The work behind it": how a project was made, for the reader who wants to know. Always in this
// order: the job, how it was made, what it took, what it was made with.
//
//   const behind = createBehind(host, { job, how, did, made, result }, { title, pictures })
//   behind.destroy()
//
// `how` is a list. A string is a line of text; { title, line, by, picture } is a tile with a small
// working picture, made by pictures[picture](el), which gives back { time, play(), destroy() }.
// `line` is for a client; `by` is the same thing in the words of someone who builds software.
// `did` and `made` are lists of names. `by`, `picture`, `did` and `result` may be left out.
// Pictures play once, one after another, when they are first seen. After that they are the
// visitor's. One tile or six, they fill their rows; without any it is text in columns.
import './behind.css';

const list = (name, title, items) => (items && items.length ? `<div class="behind__part behind__${name}"><h3>${title}</h3><ul>${items.map((m) => `<li>${m}</li>`).join('')}</ul></div>` : '');

export function createBehind(host, { job, how, did, made, result }, { title = 'The work behind it', pictures = {} } = {}) {
  const says = how.filter((h) => typeof h === 'string'), tiles = how.filter((h) => typeof h !== 'string');
  host.classList.add('behind');
  host.classList.toggle('has-tiles', tiles.length > 0);
  host.classList.toggle('has-did', !!(did && did.length));
  host.innerHTML = `
    <h2 class="behind__title">${title}</h2>
    <div class="behind__in">
      <div class="behind__part behind__job"><h3>The job</h3><p>${job}</p></div>
      <div class="behind__part behind__how"><h3>How it was made</h3>${says.map((s) => `<p>${s}</p>`).join('')}</div>
      ${tiles.length ? `<ul class="behind__tiles" data-tiles="${tiles.length}">${tiles.map((t) => `<li class="behind__tile" data-picture="${t.picture || ''}"><div class="behind__picture"></div><div class="behind__say"><h4>${t.title}</h4><p>${t.line}</p>${t.by ? `<p class="behind__by">${t.by}</p>` : ''}</div></li>`).join('')}</ul>` : ''}
      ${result ? `<div class="behind__part behind__result"><h3>Result</h3><p>${result}</p></div>` : ''}
      ${list('did', 'What it took', did)}
      ${list('made', 'Made with', made)}
    </div>`;

  // Pictures take turns, top to bottom, so the eye knows where to look: the next one may start
  // once the one before has made its point (`time`), and only if it can be seen by then.
  const shows = [], seen = new Set();
  let busy = 0;
  const next = () => {
    const show = !busy && shows.find((s) => !s.told && seen.has(s.el));
    if (!show) return;
    show.told = true; show.play();
    busy = setTimeout(() => { busy = 0; next(); }, show.time || 1200);
  };
  const watch = new IntersectionObserver((list) => {
    for (const en of list) seen[en.isIntersecting ? 'add' : 'delete'](en.target);
    next();
  }, { threshold: 0.7 });
  host.querySelectorAll('.behind__tile').forEach((li) => {
    const make = pictures[li.dataset.picture], el = li.firstElementChild;
    if (!make) { li.classList.add('is-plain'); return; }
    li.parentElement.classList.add('has-pictures');
    shows.push({ el, ...make(el) });
    watch.observe(el);
  });
  return { destroy() { watch.disconnect(); clearTimeout(busy); shows.forEach((s) => s.destroy && s.destroy()); host.replaceChildren(); } };
}
