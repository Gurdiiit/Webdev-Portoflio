// What a project's window shows: the whole site as a film, or one of the things that were
// built, playing by itself. When one is over the window moves on to the next. Once the visitor
// picks something, it stays with that.
import { after } from './springs.js';
import { filmIn } from './kit.js';
import { show, warm, TOOK } from './parts/index.js';

const FILM = 6; // seconds of the whole site before the first thing that was built

/**
 * host: the window. w: a project. change(i, swap): the design's own way of getting from one
 * picture to the next; it calls swap() at the moment nobody can see the window.
 * onTurn(i, sec, theirs): which one is on, how long it lasts, and whether the visitor chose it.
 */
export function pane(host, w, { change = (i, swap) => swap(), onTurn = () => {}, film: sec = FILM } = {}) {
  const film = filmIn(host, w), list = ['site', ...w.built.map((b) => b.id)];
  let scene = null, now = 0, live = false, held = false, theirs = false, turn = 0, stopWait = null, shown = 0;
  const took = (i) => (i ? TOOK[w.key][list[i]] + 0.9 : sec);
  const quiet = () => { if (stopWait) stopWait(); stopWait = null; };

  async function put() {
    const mine = ++turn, id = list[now];
    quiet(); shown = now;
    if (id === 'site') {
      if (scene) { scene.stop(); scene = null; }
      film.el.style.visibility = '';
      if (live) { film.play(); if (!theirs) stopWait = after(sec, next); }
      return;
    }
    film.pause();
    const old = scene;
    const s = await show(host, w.key, id, { onEnd: () => { if (theirs) return true; next(); return false; } });
    if (old) old.stop();
    if (mine !== turn) return s.stop();
    film.el.style.visibility = 'hidden';
    scene = s; if (!live) s.freeze();
  }
  function go(i) { now = i; quiet(); onTurn(i, took(i), theirs); change(i, put); }
  const next = () => { if (live && !held && !theirs) go((now + 1) % list.length); };

  return {
    list, film,
    warm: () => warm(w.key),
    get now() { return now; }, get shown() { return shown; }, get theirs() { return theirs; },
    /** the visitor picked one: stay on it */
    pick(i) { theirs = true; if (i === now) { onTurn(i, took(i), true); return; } if (held) { held = false; live = true; } go(i); },
    /** the visitor is on the way to another project: this one keeps moving, but changes nothing by itself any more */
    hold() { held = true; quiet(); },
    /** on screen: carry on. Off screen: hold still. */
    play() { if (live && !held) return; const back = held; live = true; held = false; onTurn(now, took(now), theirs); if (back || now === shown) return put(); },
    rest() { if (!live) return; live = false; quiet(); film.pause(); if (scene) scene.freeze(); },
  };
}
