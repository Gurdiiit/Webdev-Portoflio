// A mini site as a film, for phones and tablets. The live ones are whole pages being drawn
// again and again; together they take more memory than an iPhone gives one page, and Safari
// closes a page that takes more. A film of the same demo costs next to nothing and never
// misses a frame. They are made from the live ones by tools/film-minis.mjs.
import { enroll } from './kit.js';

const files = import.meta.glob('./films/*.{mp4,webp}', { eager: true, query: '?url', import: 'default' });

// Safari only plays a film from an address that can hand it over in pieces, and Cloudflare
// Pages always sends the whole file. So the whole file is fetched here and played from the
// phone's own memory. Each one is fetched once, however often its card comes round.
const fetched = new Map();
const load = (id) => {
  if (!fetched.has(id)) {
    fetched.set(id, fetch(files[`./films/${id}.mp4`])
      .then((r) => { if (!r.ok) throw new Error(`film ${id}: ${r.status}`); return r.blob(); })
      .then((b) => URL.createObjectURL(b.type ? b : new Blob([b], { type: 'video/mp4' })))
      .catch(() => { fetched.delete(id); return null; })); // its first frame stands in; asked for again next time
  }
  return fetched.get(id);
};

// A phone that is saving power will not start a film by itself. Its first frame stands in,
// and it starts with the visitor's next touch.
const refused = new Set();
window.addEventListener('touchend', () => { for (const film of [...refused]) { refused.delete(film); film.play().catch(() => {}); } }, { passive: true });

export function createFilm(host, id) {
  host.classList.add('mini', `m-${id}`);
  const film = document.createElement('video');
  film.className = 'mini__film';
  // these have to be there before the address is, or Safari takes it for a film with sound
  for (const name of ['muted', 'playsinline', 'loop', 'disablepictureinpicture', 'disableremoteplayback']) film.setAttribute(name, '');
  film.muted = true;
  film.setAttribute('aria-hidden', 'true');
  film.inert = true;
  film.preload = 'auto';
  film.poster = files[`./films/${id}.webp`];
  host.replaceChildren(film);

  const ctx = { id, host, inView: false, grid: !!host.closest('.card'), api: {} };
  const io = new IntersectionObserver(([en]) => { ctx.inView = en.isIntersecting; }, { threshold: 0.3 });
  io.observe(host);
  let on = false, ready = false, gone = false;
  const start = () => film.play().catch((e) => { if (e.name === 'NotAllowedError') refused.add(film); });
  const show = (address) => { film.src = address; ready = true; if (on) start(); };
  // if it will not play from memory it is asked for by its own address, once
  film.addEventListener('error', () => { if (!gone && film.src.startsWith('blob:')) show(files[`./films/${id}.mp4`]); });
  load(id).then((address) => { if (address && !gone) show(address); });
  const mini = {
    ctx,
    play(now) {
      if (now === on) return;
      on = now;
      refused.delete(film);
      if (!ready) return;
      if (on) start(); else film.pause();
    },
    // the frame it is showing, as a picture
    likeness() {
      if (film.readyState < 2) return Object.assign(new Image(), { alt: '', src: film.poster });
      const still = document.createElement('canvas');
      still.width = film.videoWidth; still.height = film.videoHeight;
      still.getContext('2d').drawImage(film, 0, 0);
      return still;
    },
    destroy() {
      gone = true;
      leave();
      io.disconnect();
      refused.delete(film);
      // without this Safari keeps the film's decoder after the element has gone
      film.pause(); film.removeAttribute('src'); film.load();
      host.replaceChildren();
    },
  };
  const leave = enroll(mini);
  return mini;
}
