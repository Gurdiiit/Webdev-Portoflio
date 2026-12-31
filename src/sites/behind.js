// "The work behind it": how a project was made, for the reader who wants to know. Three parts,
// always in this order: the job, how it was made, what it was made with.
//
//   const behind = createBehind(host, { job, how, made, result }, { title, pictures })
//   behind.destroy()
//
// `how` is a list. A string is a line of text; { title, line, picture } is a tile with a small
// working picture, made by pictures[picture](el), which gives back { time, play(), destroy() }.
// Pictures play once, one after another, when they are first seen. After that they are the
// visitor's. Without any tiles it is text in three columns.
import './behind.css';

export function createBehind(host, { job, how, made, result }, { title = 'The work behind it', pictures = {} } = {}) {
  const says = how.filter((h) => typeof h === 'string'), tiles = how.filter((h) => typeof h !== 'string');
  host.classList.add('behind');
  host.classList.toggle('has-tiles', tiles.length > 0);
  host.innerHTML = `
    <h2 class="behind__title">${title}</h2>
    <div class="behind__in">
      <div class="behind__part behind__job"><h3>The job</h3><p>${job}</p></div>
      <div class="behind__part behind__how"><h3>How it was made</h3>${says.map((s) => `<p>${s}</p>`).join('')}</div>
      ${tiles.length ? `<ul class="behind__tiles">${tiles.map((t) => `<li class="behind__tile" data-picture="${t.picture || ''}"><div class="behind__picture"></div><div class="behind__say"><h4>${t.title}</h4><p>${t.line}</p></div></li>`).join('')}</ul>` : ''}
      ${result ? `<div class="behind__part behind__result"><h3>Result</h3><p>${result}</p></div>` : ''}
      <div class="behind__part behind__made"><h3>Made with</h3><ul>${made.map((m) => `<li>${m}</li>`).join('')}</ul></div>
    </div>`;

  const shows = new Map(), queue = [];
  let busy = 0;
  // one picture plays at a time, so the eye always knows where to look
  const next = () => {
    if (busy || !queue.length) return;
    const show = queue.shift();
    show.play();
    busy = setTimeout(() => { busy = 0; next(); }, show.time || 1200);
  };
  const watch = new IntersectionObserver((list) => {
    for (const en of list) if (en.isIntersecting) { watch.unobserve(en.target); queue.push(shows.get(en.target)); }
    next();
  }, { threshold: 0.7 });
  host.querySelectorAll('.behind__tile').forEach((li) => {
    const make = pictures[li.dataset.picture];
    if (!make) { li.classList.add('is-plain'); return; }
    const el = li.firstElementChild;
    shows.set(el, make(el));
    watch.observe(el);
  });
  return { destroy() { watch.disconnect(); clearTimeout(busy); queue.length = 0; shows.forEach((s) => s.destroy && s.destroy()); host.replaceChildren(); } };
}
