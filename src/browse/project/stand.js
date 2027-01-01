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

// A site has a layout for a computer and one for a phone. A window in between shows one of the two
// whole, drawn a little smaller or larger, and never a squeezed mix of both.
const WIDE = 1180, HAND = 740, TURN = 900;
const groundOf = (id) => PROJECTS.find((p) => p.id === id)?.ground || '#101218';

/**
 * host: the window. w: the project (content.js).
 * set(piece): { key, phone, zoom } from the library, { scene } from parts/, { mini } for the dashboard.
 * zoom: a number for a computer, or (width, height) => number for any window.
 * tall: what has to be seen whole needs this much height. In a lower window it is drawn smaller.
 * ready(): settles once something is there to be seen, or after a moment and a half.
 * hand: the page puts it up (now) and takes it down (away) itself.
 */
export function stand(host, w, first, { hand = false } = {}) {
  const el = make('<div class="stand"></div>'); host.append(el);
  let p = null, near = false, seen = false, turn = 0, scene = null, mini = null, up = false, wait = [];
  const key = () => { const k = isPhone() && p.phone ? p.phone : p.key; return k && known(`${w.id}/${k}`) ? `${w.id}/${k}` : ''; };
  const there = () => { up = true; for (const f of wait.splice(0)) f(); };

  function fit() {
    if (!p) return; const W = host.clientWidth, H = host.clientHeight; if (!W) return;
    let z = typeof p.zoom === 'function' ? p.zoom(W, H) : isPhone() ? 1 : p.zoom || 1;
    if (z === 1 && key() && W > HAND && W < WIDE) z = W < TURN ? W / HAND : W / WIDE;
    if (p.tall) z = Math.min(z, H / p.tall);
    el.style.setProperty('--zoom', +z.toFixed(4)); el.classList.toggle('is-zoomed', Math.abs(z - 1) > 0.002);
  }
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

  // near: about to be seen. far: more than two screens away, unless somebody is in the middle of it
  const close = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) put(); }, { rootMargin: '70% 0px' });
  const far = new IntersectionObserver(([e]) => { if (!e.isIntersecting && up && !inUse(el)) clear(); }, { rootMargin: '220% 0px' });
  const look = new IntersectionObserver(([e]) => { const was = seen; seen = e.intersectionRatio >= 0.35; if (seen === was || !p || key() || p.mini) return; if (seen) put(); else scene?.freeze(); }, { threshold: [0, 0.35] });

  const size = new ResizeObserver(fit); size.observe(host);

  const o = {
    el,
    set(piece) {
      clear(); p = piece; fit();
      if (near) put();
      return o;
    },
    /** put it up now, whether it can be seen yet or not */
    now() { near = seen = true; put(); return o; },
    /** take it down, unless somebody is in the middle of it */
    away() { near = seen = false; if (up && !inUse(el)) clear(); },
    ready: (most = 1.5) => new Promise((ok) => { if (up) return ok(); wait.push(ok); after(most, ok); }),
    destroy() { close.disconnect(); far.disconnect(); look.disconnect(); size.disconnect(); clear(); el.remove(); },
  };
  if (first) o.set(first);
  if (!hand) { close.observe(el); far.observe(el); look.observe(el); }
  return o;
}
