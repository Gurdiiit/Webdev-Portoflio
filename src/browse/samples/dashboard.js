// Five files and one screen. Press a file, or drag it over, and the screen counts it.
const FILES = [['Marketplaces', 10.2, 14, 10, -9], ['Website', 7.4, 122, 20, 7], ['Stores', 5.8, 226, 6, -4], ['Delivery apps', 4.3, 40, 74, 8], ['Trade', 3.1, 196, 82, -7]];
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

export default {
  id: 'dashboard', label: 'Five files and one screen. Press a file to add it.',
  html: `<div class="db-screen sm-card"><p class="db-say"></p><b class="db-sum">₹0 L</b>
      <ul>${FILES.map(([n]) => `<li><span>${n}</span><i><u></u></i><em>0</em></li>`).join('')}</ul></div>
    ${FILES.map(([n, v], i) => `<button class="db-file" type="button" data-i="${i}"><i></i><span><b>${n}</b><em>nov_final${['', '_2', '(3)', '_new', '_USE'][i]}.xlsx</em></span></button>`).join('')}`,
  ready(c) {
    const m = c.m = { in: [], sum: 0 };
    c.p('.db-screen', { s: 0.6, o: 0 }); c.$$('.db-screen u').forEach((u) => c.p(u, { sx: 0 }));
    c.$$('.db-file').forEach((f, i) => c.p(f, { x: FILES[i][2], y: FILES[i][3] * (c.h / 225) + 12, r: FILES[i][4], s: 1.08 }));
    const words = () => {
      const out = FILES.map((f) => f[0]).filter((_, i) => !m.in.includes(i));
      return !m.in.length ? 'Waiting for five files.' : out.length ? `${m.in.length} of 5 ${m.in.length === 1 ? 'is' : 'are'} in. Still to come: ${list(out)}.` : 'Up 12% on last month. Delivery apps explain most of it.';
    };
    const paint = () => { c.say('.db-say', words()); c.say('.db-sum', `₹${m.sum.toFixed(1)} L`); c.$('.db-screen').classList.toggle('is-full', m.in.length === 5); };
    c.paint = paint;
    c.home = (i) => ({ x: 12, y: 12 + i * ((c.h - 24 - 5 * 36) / 4 + 36), r: 0, s: 1, o: 1 });
    c.add = (i, now) => {
      if (m.in.includes(i)) { // take it out again
        m.in.splice(m.in.indexOf(i), 1); m.sum -= FILES[i][1]; c.p(`[data-i="${i}"]`).to(c.home(i), 'pop'); c.p(c.$$('.db-screen u')[i]).to({ sx: 0 }, 'settle'); c.$$('.db-screen em')[i].textContent = '0'; c.$(`[data-i="${i}"]`).classList.remove('is-in'); return paint();
      }
      m.in.push(i); m.sum += FILES[i][1]; const f = c.$(`[data-i="${i}"]`), row = c.$$('.db-screen li')[i], q = c.at(row, 0, 0.5); f.classList.add('is-in');
      const land = () => { c.p(c.$$('.db-screen u')[i]).to({ sx: FILES[i][1] / 10.2 }, { response: 0.5, damp: 0.55 }); c.say(c.$$('.db-screen em')[i], FILES[i][1].toFixed(1), now); c.p('.db-screen').hit(0.18); paint(); };
      if (now) { c.p(f).set({ ...c.home(i), s: 1, o: 0.38 }); land(); return; }
      c.p(f).to({ x: q.x - 30, y: q.y - 18, s: 0.4, o: 0 }, { response: 0.34, damp: 1 }); c.later(0.2, land); c.later(0.42, () => c.p(f).set({ ...c.home(i), s: 0.7, o: 0 }).to({ s: 1, o: 0.38 }, 'pop'));
    };
    // a press adds it; a drag carries it there
    for (const f of c.$$('.db-file')) {
      const i = +f.dataset.i; let from = null, moved = false;
      f.addEventListener('click', () => { if (!moved && c.fixed) c.add(i); moved = false; });
      f.addEventListener('pointerdown', (e) => { if (!c.fixed || m.in.includes(i)) return; const p = c.p(f); from = { x: e.clientX, y: e.clientY, a: p.s.x.x, b: p.s.y.x }; moved = false; });
      f.addEventListener('pointermove', (e) => { if (!from) return; const x = (e.clientX - from.x) / c.k, y = (e.clientY - from.y) / c.k; if (!moved && Math.hypot(x, y) < 6) return; if (!moved) f.setPointerCapture(e.pointerId); moved = true; c.p(f).to({ x: from.a + x, y: from.b + y, r: 0 }, { response: 0.12, damp: 0.9 }); });
      const up = () => { if (!from) return; from = null; if (!moved) return; const a = c.at(f), b = c.at('.db-screen', 0, 0); if (a.x > b.x - 12) c.add(i); else c.p(f).to(c.home(i), 'pop'); };
      f.addEventListener('pointerup', up); f.addEventListener('pointercancel', up);
    }
  },
  fix(c, now) {
    c.$$('.db-file').forEach((f, i) => (now ? c.p(f).set(c.home(i)) : c.later(i * 0.04, () => c.p(f).to(c.home(i), { response: 0.46, damp: 0.6 }))));
    if (now) c.p('.db-screen').set({ s: 1, o: 1 }); else c.later(0.12, () => c.p('.db-screen').to({ s: 1, o: 1 }, 'pop'));
    c.paint(); if (now) [0, 1, 2].forEach((i) => c.add(i, true));
  },
  async play(c) { await c.wait(0.2); for (let i = 0; i < 5; i++) if (!c.m.in.includes(i)) { await c.tap(`[data-i="${i}"]`, { t: i ? 0.26 : 0.42, ox: 0.6 }); await c.wait(i > 2 ? 0.5 : 0.16); } await c.wait(0.8); },
};
