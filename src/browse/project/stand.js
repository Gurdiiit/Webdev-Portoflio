// One working piece of a project in its window: an element of the library used as it is, a
// drawn scene where the library has none, or the dashboard in miniature. It is put up shortly
// before it is seen and taken away once it is far off, so a phone never holds more than two or
// three of them at a time.
import '../../library/fonts.css';
import './stand.css';
import { raise, lower, isUp, inUse, known } from '../../library/stage.js';
import { PROJECTS } from '../../library/projects.js';
import { make, isPhone } from '../kit.js';
import { after } from '../springs.js';
import { show, warm } from '../parts/index.js';

const groundOf = (id) => PROJECTS.find((p) => p.id === id)?.ground || '#101218';

/**
 * host: the window. w: the project (content.js).
 * set(piece): { key, phone, zoom, tall } from the library, { scene } from parts/, { mini } for the dashboard.
 * ready(): settles once something is there to be seen, or after a moment and a half.
 */
export function stand(host, w, first) {
  const el = make('<div class="stand"></div>'); host.append(el);
  let p = null, near = false, seen = false, turn = 0, scene = null, mini = null, up = false, wait = [];
  const key = () => { const k = isPhone() && p.phone ? p.phone : p.key; return k && known(`${w.id}/${k}`) ? `${w.id}/${k}` : ''; };
  const there = () => { up = true; for (const f of wait.splice(0)) f(); };

  async function put() {
    if (!p) return;
    const k = key(), mine = turn;
    if (k) {
      if (isUp(el) && el.dataset.stage === k) return;
      el.dataset.stage = k; el.style.setProperty('--ground', groundOf(w.id));
      await raise(el);
    } else if (p.mini) {
      if (mini) return;
      const { mountMini } = await import('../../sites/index.js');
      if (mine !== turn || mini) return;
      mini = make('<div></div>'); el.append(mini); mini.off = mountMini(mini, p.mini, { tall: isPhone(), from: p.from || 0 });
    } else {
      if (!seen) { warm(w.key); return; }
      const old = scene, s = await show(el, w.key, p.scene);
      if (mine !== turn) { s.stop(); return; }
      old?.stop(); scene = s;
    }
    if (mine === turn) there();
  }
  function clear() {
    turn++; up = false;
    lower(el); scene?.stop(); scene = null;
    if (mini) { mini.off.destroy(); mini.remove(); mini = null; }
  }

  // small things are drawn larger; a first screen that is shorter than the window fills it
  const size = () => {
    const z = isPhone() || !p ? 1 : p.zoom || (p.tall ? Math.min(1.5, Math.max(1, host.clientHeight / p.tall)) : 1);
    el.style.setProperty('--zoom', z.toFixed(4)); el.classList.toggle('is-zoomed', z !== 1);
  };
  const room = new ResizeObserver(() => { if (p?.tall) size(); }); room.observe(host);

  // near: about to be seen. far: more than two screens away, unless somebody is in the middle of it
  const close = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) put(); }, { rootMargin: '70% 0px' });
  const far = new IntersectionObserver(([e]) => { if (!e.isIntersecting && up && !inUse(el)) clear(); }, { rootMargin: '220% 0px' });
  const look = new IntersectionObserver(([e]) => { const was = seen; seen = e.intersectionRatio >= 0.35; if (seen === was || !p || key() || p.mini) return; if (seen) put(); else scene?.freeze(); }, { threshold: [0, 0.35] });

  const o = {
    el,
    set(piece) {
      clear(); p = piece; size();
      if (near) put();
      return o;
    },
    /** put it up now, whether it can be seen yet or not */
    now() { near = seen = true; put(); return o; },
    ready: (most = 1.5) => new Promise((ok) => { if (up) return ok(); wait.push(ok); after(most, ok); }),
    destroy() { room.disconnect(); close.disconnect(); far.disconnect(); look.disconnect(); clear(); el.remove(); },
  };
  if (first) o.set(first);
  close.observe(el); far.observe(el); look.observe(el);
  return o;
}
