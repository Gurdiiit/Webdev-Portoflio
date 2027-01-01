// The visitor's turn with the dashboard: the same first page, brief, map and file as in the
// demo, with every press and drag theirs. It says which of the four things they have done
// (`mini-did` 0 to 3), and 4 once the first page has changed because of them.
import { Spring } from '../spring.js';

const REST = -5; // how the file lies while it waits, in degrees
const within = (v, low, high) => Math.min(high, Math.max(low, v));

export default async function yours(c, a) {
  if (!c.yours) return;
  const { stage } = c, take = c.$('.db-take'), zone = c.$('.db-dropzone'), toast = c.$('.db-toast'), panel = c.$('.db-panel');
  const done = new Set(), watched = new Set();
  let turn = 0; // whatever was playing stops when something else is asked for
  let given = false; // the file has gone in
  const play = (steps) => { steps().catch((e) => { if (typeof e !== 'symbol') console.error(e); }); };

  // the one thing to do next, on the page that is open, moves a little so it can be found
  const nudge = () => {
    c.$$('.is-next').forEach((el) => el.classList.remove('is-next'));
    const next = {
      home: done.has(4) ? '' : !done.has(1) ? '.db-play' : !done.has(2) ? '.db-nav--map' : given ? '' : '.db-nav--files',
      map: !done.has(2) ? '[data-tile="Snacks"]' : given ? '' : '.db-nav--files',
      files: given ? '' : '.db-take',
    }[a.at];
    if (next) c.$(next).classList.add('is-next');
  };
  // what is out of sight can't be pressed, or reached with the Tab key
  const side = (on) => { c.set('is-panel', on); panel.inert = !on; };
  const say = (on) => { c.set('is-toast', on); toast.inert = !on; };
  const did = (n) => { if (!done.has(n)) { done.add(n); c.did(n); } nudge(); };

  const page = (v) => {
    turn++;
    const held = stage.contains(document.activeElement);
    side(false); say(false);
    a.chapter(0); a.view(v);
    // someone using a keyboard keeps their place when what they pressed has gone
    if (held && document.activeElement?.closest('[inert]') !== null) c.$(v === 'brief' ? '.db-brief' : `.db-nav--${v}`).focus({ preventScroll: true });
    if (v === 'home' && given && !a.all) play(async () => { await c.wait(0.4); a.told(true); await c.wait(1.3); did(4); });
    nudge();
  };
  const brief = (from = 1) => {
    if (a.at !== 'brief') page('brief');
    const mine = ++turn;
    play(async () => {
      for (let n = from; n < 4; n++) { a.chapter(n); await c.wait(2.1); if (mine !== turn) return; }
      did(1); page('map');
    });
  };
  // a press on the brief moves it on
  const onward = () => {
    const n = [1, 2, 3].find((i) => stage.classList.contains(`ch-${i}`)) || 1;
    if (n < 3) brief(n + 1); else { did(1); page('map'); }
  };
  const shut = () => { turn++; side(false); };
  const open = (name) => {
    const mine = ++turn, show = () => { a.why(name); c.set('is-watching', watched.has(name)); side(true); did(2); };
    if (a.at !== 'map') page('map');
    if (!stage.classList.contains('is-panel')) return show();
    if (c.$('.db-tile.is-open').dataset.tile === name) return shut();
    // it shuts before it opens again, perhaps on the other side
    side(false);
    play(async () => { await c.wait(0.24); if (mine === turn) show(); });
  };
  const watch = () => {
    const { tile } = c.$('.db-tile.is-open').dataset;
    if (!watched.delete(tile)) watched.add(tile);
    c.set('is-watching', watched.has(tile));
  };

  // ---------- the file ----------
  const x = new Spring('travel'), y = new Spring('travel'), r = new Spring('land', REST);
  let grip = null, sent = false, carried = false, last = 0;
  const rest = () => { const f = c.at(take); return { x: f.x - x.x, y: f.y - y.x }; }; // its middle, where it lies
  const over = () => { const f = c.at(take), l = c.at(zone, 0, 0), h = c.at(zone, 1, 1); return f.x > l.x - 20 && f.x < h.x + 20 && f.y > l.y - 20 && f.y < h.y + 20; };
  const drop = () => {
    given = true; sent = false; grip = null;
    take.classList.remove('is-held');
    a.split(take); nudge();
    play(async () => {
      await c.wait(0.74); c.set('is-all-in', true);
      await c.wait(0.3); did(3);
      if (a.at === 'files') say(true);
    });
  };
  // pressed instead of dragged, it goes in by itself
  const send = () => {
    if (given || sent) return;
    const from = rest(), to = c.at(zone);
    x.goal = to.x - from.x; y.goal = to.y - from.y; sent = true;
    take.classList.remove('is-next');
  };
  c.frame = (dt) => {
    if (given || (!grip && !sent && x.still && y.still && r.still)) return;
    if (!grip) { x.step(dt); y.step(dt); }
    const speed = (x.x - last) / Math.max(dt, 1e-3); last = x.x;
    r.step(dt, grip || sent ? within(speed / 45, -17, 17) : REST); // it swings with the hand
    take.style.translate = `${x.x.toFixed(1)}px ${y.x.toFixed(1)}px`; take.style.rotate = `${r.x.toFixed(2)}deg`;
    if (grip || sent) c.set('is-over', over());
    if (sent && Math.hypot(x.goal - x.x, y.goal - y.x) < 6) drop();
  };
  const hold = (e) => {
    if (given || sent || e.button > 0) return;
    take.setPointerCapture(e.pointerId);
    grip = { px: e.clientX, py: e.clientY, x: x.x, y: y.x }; carried = false; last = x.x;
    x.set(x.x); y.set(y.x);
    take.classList.add('is-held'); take.classList.remove('is-next');
  };
  const move = (e) => {
    if (!grip) return;
    const dx = (e.clientX - grip.px) / c.k, dy = (e.clientY - grip.py) / c.k;
    if (Math.hypot(dx, dy) > 5) carried = true;
    x.x = x.goal = grip.x + dx; y.x = y.goal = grip.y + dy;
  };
  const letGo = () => {
    if (!grip) return;
    const there = carried && over();
    grip = null; take.classList.remove('is-held');
    if (there) return drop();
    x.goal = 0; y.goal = 0; c.set('is-over', false); nudge(); // and home again
  };

  // ---------- what can be pressed ----------
  const doors = [
    ['.db-take', () => { if (!carried) send(); carried = false; }],
    ['.db-close', shut], ['.db-watch', watch], ['.db-panel', () => {}],
    ['.db-play, .db-card--sales', () => brief()], ['.db-brief', onward],
    ['.db-look__ads', () => open('Snacks')], ['[data-tile]', (el) => open(el.dataset.tile)],
    ['.db-nav--map', () => page('map')], ['.db-nav--files, .db-card--channels, .db-look__gap', () => page('files')],
    ['.db-nav--home, .db-chipdoor, .db-toast', () => { if (a.at !== 'home') page('home'); }],
    ['.db', () => { if (a.at === 'map') shut(); }],
  ];
  const DOOR = doors.map(([s]) => s).filter((s) => !/^\.db(-panel)?$/.test(s)).join();
  const names = { '.db-card--sales': 'Sales: play the brief', '.db-card--channels': 'Sales by channel: see what is missing', '.db-look__gap': 'Stores: see what is missing', '.db-look__ads': 'Snacks: see why', '.db-brief': 'The brief. Press for the next one' };
  for (const s in names) { const el = c.$(s); el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', names[s]); }
  c.$$('.db-tile').forEach((el) => { el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', `${el.dataset.tile}, ${el.lastElementChild.textContent}. See why`); });

  const off = new AbortController(), on = (el, name, f) => el.addEventListener(name, f, { signal: off.signal });
  const lift = () => c.$$('.is-press').forEach((el) => el.classList.remove('is-press'));
  on(stage, 'click', (e) => { for (const [s, f] of doors) { const el = e.target.closest(s); if (el) { f(el); return; } } });
  on(stage, 'pointerdown', (e) => { e.target.closest(DOOR)?.classList.add('is-press'); });
  for (const name of ['pointerup', 'pointercancel', 'pointerleave']) on(stage, name, lift);
  on(stage, 'pointerover', (e) => { if (e.pointerType === 'mouse') e.target.closest(DOOR)?.classList.add('is-hover'); });
  on(stage, 'pointerout', (e) => { const el = e.target.closest(DOOR); if (el && !el.contains(e.relatedTarget)) el.classList.remove('is-hover', 'is-press'); });
  on(stage, 'keydown', (e) => {
    if (e.key === 'Escape') { if (stage.classList.contains('is-panel')) shut(); else if (a.at === 'brief') page('home'); else return; e.stopPropagation(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"]')) { e.preventDefault(); e.target.click(); }
  });
  on(take, 'pointerdown', hold); on(take, 'pointermove', move);
  for (const name of ['pointerup', 'pointercancel']) on(take, name, letGo);

  a.ready(1); // eight o'clock, and Stores has not reported
  side(false); say(false);
  take.removeAttribute('style');
  nudge();
  play(async () => { await c.wait(1.2); did(0); });
  try { await c.wait(Infinity); } finally {
    off.abort(); lift();
    c.$$('.is-next, .is-hover, .is-held').forEach((el) => el.classList.remove('is-next', 'is-hover', 'is-held'));
  }
}
