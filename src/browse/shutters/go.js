// From one page to another in this look. Towards a project: its shutter comes down with the
// client's name on it, everything around it goes dark, and on the next page the same shop front
// steps to its place there and opens. Back to the street it is the other way round. Any other
// page: what stands on the ground sinks, and the next page rises out of the same night.
// Every page of the site leaves this way, so nothing here knows anything of the page it is on.
import { Spring, after, clamp, lerp } from '../springs.js';
import { make, isPhone } from '../kit.js';
import { leave, limeNow } from '../carry.js';
import { PROJECTS } from '../names.js';
import { shutter } from './shutter.js';

/** what stays free under the site on a project page, and how the client's name is painted there */
export const STRIP = () => (isPhone() ? 84 : 92);
export const SIGN = () => (isPhone() ? { max: 44, pad: 18, hold: 62 } : { max: 88, pad: 30, hold: 112 });
const TALL = { 'daybreak-dashboard': 1.25 }; // on a phone its film has another shape than the rest
const svh = () => { const p = make('<i style="position:fixed;height:100svh;visibility:hidden"></i>'); document.body.append(p); const h = p.offsetHeight; p.remove(); return h; };
const root = document.documentElement.classList;

/** the size a shop front has on its project page when it fills the screen */
export const nature = (id, H = svh()) => { const W = document.documentElement.clientWidth; return [W, Math.min(H - STRIP(), isPhone() && TALL[id] ? W * TALL[id] : 1e4)]; };
/** the whole window, as a place */
export const all = () => ({ x: 0, y: 0, w: document.documentElement.clientWidth, h: innerHeight, r: 0 });
export const placeOf = (el, r = 10) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, r }; };
export const between = (a, b, t) => Object.fromEntries(['x', 'y', 'w', 'h', 'r'].map((k) => [k, lerp(a[k], b[k], t)]));
/** A front of its natural size over a place of any shape: their bottom left corners lie on each other, and what is too much is cut off. */
export function pose(r, [W, F]) {
  const k = Math.max(r.w / W, r.h / F), top = (F * k - r.h) / k, right = (W * k - r.w) / k, round = Math.max(0, r.r) / k;
  return { move: `translate3d(${r.x.toFixed(2)}px,${(r.y + r.h - F * k).toFixed(2)}px,0) scale(${k.toFixed(5)})`, cut: top > 0.3 || right > 0.3 || round > 0.3 ? `inset(${Math.max(0, top).toFixed(2)}px ${Math.max(0, right).toFixed(2)}px 0 0 round ${round.toFixed(2)}px)` : 'none' };
}

/** a shutter with the client's name, painted as on the project page, over a place on this one. night: everything else goes dark */
export function cover(id, at, night = false) {
  const { client, tint } = PROJECTS[id], size = nature(id), el = make(`<div class="crossing" style="--tint:${tint}">${night ? '<i class="crossing__night"></i>' : ''}<div class="front" style="width:${size[0]}px;height:${size[1]}px"></div></div>`), front = el.lastElementChild;
  document.body.append(el);
  const door = shutter(front, { word: client }).fit(SIGN());
  const put = (r) => { const p = pose(r, size); front.style.transform = p.move; front.style.clipPath = p.cut; };
  put(at);
  const dark = night && new Spring(0, { response: 0.16, damp: 1 }, (t) => { el.firstElementChild.style.opacity = clamp(t).toFixed(3); });
  if (dark) dark.set(0).go(1);
  return {
    el, door, put, remove: () => el.remove(), lift: () => dark && dark.go(0),
    /** down, and still by the time the next page takes over: 0.44 s */
    shut() { door.x.set(1.2); door.close(); after(0.27, () => door.x.go(0, { response: 0.19, damp: 1 })); },
  };
}

/**
 * Walk into a project. from: its shop front, or its picture, if this page shows one. It is used if
 * enough of it can be seen; or else the shutter comes down over the whole window. street: the page
 * is the street itself, which goes dark in its own way (shutters.css).
 */
export function enter(id, href, { from = null, talk, dawn, street = false } = {}) {
  const r = from && from.getBoundingClientRect(), seen = r ? Math.min(innerHeight, r.bottom) - Math.max(0, r.top) : 0, near = seen > r?.height * 0.4, at = near ? placeOf(from, parseFloat(getComputedStyle(from).borderTopLeftRadius) || 0) : all();
  let c = null;
  leave(href, (go) => {
    if (near && street) { from.parentElement.classList.add('is-here'); root.add('is-leaving'); }
    c = cover(id, at, near && !street); c.shut();
    after(0.44, () => go({ id, rect: at, sky: dawn?.now, lime: limeNow(talk) }));
  }, () => { root.remove('is-leaving'); c.lift(); c.door.x.go(1.2, { response: 0.6, damp: 0.9 }); after(0.5, () => { c.remove(); from?.parentElement.classList.remove('is-here'); }); });
}

/** The blocks of a page come up out of the ground in a wave, the ones next to the press first. at: where on the screen that was. */
export function rise(list, at = [0, 0]) {
  for (const el of list) {
    const b = el.getBoundingClientRect(); if (b.top > innerHeight * 1.2) { el.style.opacity = ''; continue; } // nobody sees it: it stands
    const far = Math.hypot(Math.max(b.left - at[0], 0, at[0] - b.right), Math.max(b.top - at[1], 0, at[1] - b.bottom));
    const s = new Spring(0, { response: 0.5, damp: 0.66 }, (t) => { el.style.translate = t === 1 ? '' : `0 ${((1 - t) * 34).toFixed(2)}px`; el.style.opacity = t >= 1 ? '' : clamp(t * 2.2).toFixed(3); el.style.transition = t === 1 ? '' : 'none'; });
    s.set(0); after(0.03 + Math.min(0.22, far / 5200), () => s.go(1));
  }
}

/** Any other page of this look, or the street again with a shop to step out of. at: the place of the press. */
export function away(href, { id = '', at = [0, 0], talk, dawn } = {}) {
  const night = !/\/(work|solutions)\//.test(href); // only those have a sky. Under a phone's menu it could not be seen, so there the next page lets it come up
  if (!id) return leave(href, (on) => { root.add('is-sinking'); root.toggle('is-night', night); after(0.17, () => on({ spot: at, sky: root.contains('is-sheet') ? undefined : dawn?.now, lime: limeNow(talk) })); }, () => root.remove('is-sinking', 'is-night'));
  let c = null;
  leave(href, (on) => { c = cover(id, all()); c.shut(); after(0.44, () => on({ id, sky: dawn?.now, lime: limeNow(talk) })); }, () => { c.door.x.go(1.2); after(0.5, c.remove); });
}

/** The way out of a page that has none of its own. it: what ours() found for the link a. from: the picture of that project on this page. */
export function go(it, a, e, { talk, from } = {}) {
  if (it.page === 'project') enter(it.id, it.href, { from: from || a.querySelector('[data-front]'), talk }); else away(it.href, { at: [e.clientX, e.clientY], talk });
}
