// Plays the film by itself the way somebody quick would, always the same way, for the version phones get (tools/reel.cjs).
import { shoot } from './still.js';
const STEP = 1 / 60, AFTER = 7.5;                    // seconds of morning at the end
export function installReel(stage, film, parts, hear) {
  const S = film.S; let n = 0, t = 0, next = 0, side = 'r', ended = 0, still = -1;
  const start = () => { film.reset(); let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; n = 0; t = 0; next = 0; ended = 0; still = -1; side = 'r'; stage.look.grain.value = 0.009; };
  // what the player does at this moment
  function play() {
    const b = S.beat;
    if (b === 'door') { film.press('any'); next = 1.75; }
    else if (b === 'lights' && S.lit < 6 && t >= next) { film.press('any'); next = t + (S.lit < 3 ? 1.05 : 0.8); }
    else if (b === 'pour') { if (S.t > 1.5 && S.u < 1) film.press('space'); else if (S.u >= 1) film.release('space'); }
    else if (b === 'ship' && S.enter < 0 && S.t > 0.9) film.press('enter');
    else if (b === 'pull' && S.t > 1.3 && t >= next) { side = side === 'r' ? 'l' : 'r'; film.press(side); next = t + Math.max(0.27, 0.62 - 0.03 * S.n); }
    else if (b === 'hold') { if (S.t > 0.35 && !S.held) film.press('space'); if (S.held && S.slow > 0.985 && still < 0) still = n; if (still >= 0 && n > still + 20) film.release('space'); }
    else if (b === 'morning' && !ended) ended = n;
  }
  const step = () => { play(); film.update(STEP); t += STEP; };
  const one = () => { step(); step(); n++; };
  const over = () => ended && n > ended + AFTER * 30;
  let w = 720, h = 1280;
  window.reel = {
    size: (a, b) => { w = a; h = b; stage.size(w, h, 1); start(); },
    plan: () => { start(); hear.cues = []; hear.states = []; hear.now = () => t; const beats = {}; while (!over() && n < 6000) { one(); if (!(S.beat in beats)) beats[S.beat] = n; } const r = { frames: n, still, beats, cues: hear.cues, states: hear.states }; hear.now = null; return r; },
    frame: async (k) => { if (k < n) start(); while (n < k + 1) one(); parts.city.drawMirror(stage.renderer); return shoot(stage, w, h); },
  };
}
// stands in for the sound and writes down what would be heard
export function listener() {
  const me = { cues: [], states: [], now: null };
  me.sound = new Proxy({}, { get: (_, name) => (name === 'update' ? (dt, s) => { if (me.now) me.states.push({ ...s }); } : (...a) => { if (me.now) me.cues.push([me.now(), name, ...a]); }) });
  return me;
}
