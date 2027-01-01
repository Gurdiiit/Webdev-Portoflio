// A heavy page loading on a slow phone connection. Take the weight off it and it loads again,
// at the speed the sum gives. Under it: how fast this page opened for the visitor just now.
import { every } from '../springs.js';
import { lamp } from './icons.js';

// megabytes before and after, and a phone connection of 4 megabits a second
const HEAVY = [['photos', 'Photos', 3.6, 0.35, 'Size them', 'Sized'], ['apps', '23 apps', 1.5, 0.15, 'Replace them', 'Replaced'], ['film', 'Video, chat', 1.4, 0, 'Load them later', 'Later']], BASE = 0.2, MBPS = 4;
const secs = (mb) => (mb * 8) / MBPS;
const here = () => { try { const p = performance.getEntriesByName('first-contentful-paint')[0]; return p ? p.startTime / 1000 : 0; } catch { return 0; } };

export default {
  id: 'speed', label: 'Take the weight off a page and watch it load again.',
  html: `<div class="sp-phone sm-card"><i class="sp-bar"><u></u></i><b class="sp-time">0.0 s</b><div class="sp-in"><span class="sp-shot">${lamp}</span><i></i><i></i><span class="sp-buy"></span><span class="sp-four"><i></i><i></i><i></i><i></i></span></div><em class="sp-wait"></em></div>
    <div class="sp-side"><p class="sp-sum sm-card"><b></b><small>to open on a slow phone connection</small></p>
      ${HEAVY.map(([k, n, , , d]) => `<button class="sp-row sm-card" type="button" data-k="${k}" aria-pressed="false"><span><b>${n}</b><small></small></span><i><u></u></i><em>${d}</em></button>`).join('')}</div>
    <p class="sp-you" hidden></p>`,
  ready(c) {
    const m = c.m = { off: {}, stop: null }, total = () => BASE + HEAVY.reduce((s, [k, , a, b]) => s + (m.off[k] ? b : a), 0);
    const parts = [...c.$$('.sp-in > *')]; parts.forEach((p) => c.p(p, { o: 0, sy: 0.4 }));
    c.load = () => { // the page comes in at the speed the sum gives
      if (m.stop) m.stop(); const end = secs(total()); let t = 0, shown = 0; parts.forEach((p) => c.p(p).set({ o: 0, sy: 0.4 })); c.$('.sp-phone').classList.remove('is-open');
      const bar = c.$('.sp-bar u'), clock = c.$('.sp-time'); bar.parentNode.style.opacity = 1;
      m.stop = every((dt) => {
        t += dt; const x = Math.min(1, t / end); bar.style.transform = `scaleX(${(1 - (1 - x) ** 1.6).toFixed(3)})`; clock.textContent = `${Math.min(t, end).toFixed(1)} s`;
        while (shown < parts.length && x >= 0.45 + shown * 0.11) c.p(parts[shown++]).to({ o: 1, sy: 1 }, 'pop');
        if (x >= 1) { while (shown < parts.length) c.p(parts[shown++]).to({ o: 1, sy: 1 }, 'pop'); m.stop(); m.stop = null; bar.parentNode.style.opacity = 0; c.$('.sp-phone').classList.add('is-open'); c.p(clock).hit(1); }
      });
    };
    const paint = (now) => {
      c.say('.sp-sum b', `${secs(total()).toFixed(1)} seconds`, now);
      HEAVY.forEach(([k, , a, b, go, done]) => { const r = c.$(`[data-k="${k}"]`), v = m.off[k] ? b : a; r.querySelector('small').textContent = m.off[k] && !b ? 'after opening' : `${v.toFixed(v < 1 ? 2 : 1)} MB`; r.setAttribute('aria-pressed', !!m.off[k]); r.querySelector('em').textContent = m.off[k] ? done : go; c.p(r.querySelector('u'))[now ? 'set' : 'to']({ sx: Math.max(0.02, v / 3.6) }, { response: 0.5, damp: 0.56 }); });
    };
    c.paint = paint; paint(true); c.load();
    c.cut = (k, v = !m.off[k], now) => { m.off[k] = v; paint(now); c.load(); };
    c.$$('.sp-row').forEach((r) => r.addEventListener('click', () => c.fixed && c.cut(r.dataset.k)));
    const s = here(), you = c.$('.sp-you'); if (s > 0.02 && s < 30) { you.hidden = false; you.innerHTML = `This page opened in <b>${s < 0.1 ? s.toFixed(2) : s.toFixed(1)} s</b> for you.`; }
  },
  fix(c, now) { if (now) { for (const [k] of HEAVY) c.m.off[k] = true; c.paint(true); c.load(); } },
  async play(c) { for (const [k] of HEAVY) if (!c.m.off[k]) { await c.tap(`[data-k="${k}"]`, { t: 0.42, ox: 0.8 }); await c.wait(k === 'film' ? 2.6 : 0.9); } await c.wait(0.6); },
};
