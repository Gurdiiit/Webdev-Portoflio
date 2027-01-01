// Every element can show its main move once, by itself. They take turns: one at a time, from
// the top left, and only when it is properly in view. A touch ends it, and while a visitor is
// busy with one element the others hold still.
const waiting = new Map(); // stage -> { key, play, since }
const played = new Set(); // by key, so nothing repeats when it is put up a second time
let playing = null, quietUntil = 0, timer = 0;

const STOP = Symbol('stop');
const REST = 450; // ms between two of them
const LOOK = 550; // ms in view before the first move

const eyes = new IntersectionObserver((list) => {
  for (const e of list) {
    const w = waiting.get(e.target);
    if (!w) continue;
    const enough = e.intersectionRatio >= 0.6 || e.intersectionRect.height > innerHeight * 0.6;
    w.since = enough ? w.since || performance.now() : 0;
  }
  soon();
}, { threshold: [0, 0.3, 0.6, 0.9] });

function soon(ms = 120) { if (!timer && waiting.size) timer = setTimeout(() => { timer = 0; next(); }, ms); }
function next() {
  if (playing) return;
  const now = performance.now();
  if (now < quietUntil) { soon(quietUntil - now); return; }
  let best = null, wait = Infinity;
  for (const [stage, w] of waiting) {
    if (!w.since) continue;
    const left = LOOK - (now - w.since);
    if (left > 0) { wait = Math.min(wait, left); continue; }
    const r = stage.getBoundingClientRect(), at = r.top * 10 + r.left;
    if (!best || at < best.at) best = { stage, w, at };
  }
  if (best) go(best.stage, best.w); else if (wait < Infinity) soon(wait + 10);
}

async function go(stage, w) {
  waiting.delete(stage); eyes.unobserve(stage);
  if (played.has(w.key)) return next();
  played.add(w.key);
  const act = (playing = { stage, ends: [] });
  const wait = (ms) => new Promise((done, fail) => {
    if (act.over) return fail(STOP);
    const id = setTimeout(done, ms);
    act.ends.push(() => { clearTimeout(id); fail(STOP); });
  });
  const find = (what) => (typeof what === 'string' ? w.c.$(what) : what);
  const d = {
    wait,
    // rests the pointer on something for a while
    async over(what, ms = 700) { const el = find(what); if (!el) return; el.classList.add('is-over'); act.ends.push(() => el.classList.remove('is-over')); await wait(ms); el.classList.remove('is-over'); },
    // presses it, the way a finger does: down, a moment, up, and what follows
    async tap(what) {
      const el = find(what);
      if (!el) return;
      const up = () => el.classList.remove('is-down', 'is-over');
      act.ends.push(up);
      el.classList.add('is-over', 'is-down');
      await wait(140);
      up();
      el.click();
      await wait(60);
    },
    // types into a field, letter by letter
    async type(what, text, each = 95) {
      const el = find(what);
      if (!el) return;
      for (let i = 1; i <= text.length; i++) { el.value = text.slice(0, i); el.dispatchEvent(new Event('input', { bubbles: true })); await wait(each); }
    },
  };
  act.end = () => { if (act.over) return; act.over = true; for (const f of act.ends.splice(0)) f(); };
  try { await w.play(d); } catch (e) { if (e !== STOP) console.error(`The element ${w.key} stopped half way:`, e); }
  act.end();
  stage.dataset.shown = ''; // for the tests: it has played to the end
  if (playing === act) playing = null;
  soon(REST);
}

export function takeTurns(stage, key, play, signal, c) {
  if (played.has(key)) return;
  waiting.set(stage, { key, play, since: 0, c });
  eyes.observe(stage);
  const touched = () => {
    quietUntil = performance.now() + 6000;
    played.add(key);
    waiting.delete(stage); eyes.unobserve(stage);
    if (playing?.stage === stage) playing.end();
  };
  // a click made by the demo itself is not a touch
  stage.addEventListener('pointerdown', touched, { signal, capture: true });
  stage.addEventListener('keydown', touched, { signal, capture: true });
  signal.addEventListener('abort', () => { waiting.delete(stage); eyes.unobserve(stage); if (playing?.stage === stage) playing.end(); }, { once: true });
}
