// The same sunrise for hands without keys: a film that starts with a tap, stands still at the wave, and goes on when the thumb lets go.
// Made by tools/reel.cjs. Also what a computer shows that cannot draw the real one.
const MARK = { still: 1558 / 30, rise: 1580 / 30, morning: 2050 / 30 };
export function playFilm({ beat, say, root, started }) {
  const v = document.createElement('video'); Object.assign(v, { playsInline: true, preload: 'auto', src: './film/upright.mp4', disableRemotePlayback: true }); v.id = 'v'; v.setAttribute('playsinline', ''); v.setAttribute('aria-label', 'A boy builds the sun at night, tows it out to sea and lets it go.');
  document.querySelector('#c').replaceWith(v);
  let on = false, held = false, heldAt = 0, stood = false, standing = 0, last = -1, done = false, timer = 0;
  const go = () => v.play().catch(() => {});
  const begin = () => { if (on) return; on = true; done = false; started(); beat('lights'); go(); };
  const stand = () => { standing = performance.now(); stood = true; v.pause(); root.classList.add('standing'); say(held ? '' : 'hold'); clearTimeout(timer); timer = setTimeout(() => { if (!held) on1(); }, 7000); };
  const on1 = () => { if (!standing) return; standing = 0; clearTimeout(timer); root.classList.remove('standing'); say(''); go(); navigator.vibrate?.(18); };
  const look = () => {
    requestAnimationFrame(look); const t = v.currentTime; if (t === last || !on) { if (standing && held && performance.now() - heldAt > 700) say('letgo'); return; }
    if (!stood && t >= MARK.still) stand();
    if (last < MARK.rise && t >= MARK.rise) beat('rise');
    if (!done && t >= MARK.morning) { done = true; beat('morning'); }
    last = t;
  };
  requestAnimationFrame(look);
  addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('a, button')) return; held = true; heldAt = performance.now(); if (on && v.paused && !standing && !v.ended) go(); });
  const up = (e) => { const was = held; held = false; if (e.target?.closest?.('a, button')) return; if (e.type === 'pointerup' && !on && root.classList.contains('ready')) begin(); else if (was && standing && performance.now() - heldAt > 250) on1(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (!on && root.classList.contains('ready') && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== 'Tab') begin(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && on && v.paused && !standing && !v.ended) go(); });
  const jump = (t) => { stood = t > MARK.still; standing = 0; clearTimeout(timer); root.classList.remove('standing'); say(''); v.currentTime = t; last = t - 0.01; go(); };
  return { video: v, mute: (m) => { v.muted = m; }, skip: () => { if (on) jump(MARK.morning - 1.2); }, again: () => { on = true; done = false; started(); beat('lights'); jump(0); } };
}
export async function picture() { const i = new Image(); i.src = './film/print.jpg'; await i.decode(); return i; }
