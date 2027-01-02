// The quiet ending, played live: a steel tongue drum on the tones of the six lamps, a soft low beat, or one long breath.
// The same scores as audio/score/endings.py, which draws them for the film on phones. Here they also answer the visitor:
// whoever stays hears a tone now and then, and a landmark that is found gives one back.
const D3 = 146.83, G3 = 196, A3 = 220, B3 = 246.94, C4 = 261.63, BEAT = 2.26667;
const LEVEL = { lamps: 0.21, beat: 0.26, breath: 0.16 };
const STAY = [D3, A3, G3, C4, A3, B3, G3];                 // what comes after the end, one every ten to twenty seconds
const FOUND = [A3, D3 * 2, C4 * 2, G3 * 2, A3 * 2];         // one for each landmark

export function createEnding(ctx, out, send, kind, between) {
  const bus = ctx.createGain(), wet = ctx.createGain(); bus.gain.value = LEVEL[kind]; wet.gain.value = 0.55; bus.connect(out); bus.connect(wet); wet.connect(send);
  let next = 0, k = 0;
  const on = new Set();
  const env = (v, to, pan = 0) => { const a = ctx.createGain(); a.gain.value = v; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; a.connect(p); p.connect(to); } else a.connect(to); return a; };
  const tone = (f, t, end, to) => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(to); o.start(t); o.stop(end); on.add(o); o.onended = () => { on.delete(o); try { o.disconnect(); to.disconnect(); } catch (e) { /* gone */ } }; return o; };
  // one tongue of steel under a soft mallet: octave and twelfth are tuned in, the rest dies at once
  function steel(f, v, t, pan = 0) {
    const all = env(v, bus, pan), long = f < 200 ? 1 : (200 / f) ** 0.35;
    for (const [r, s, a] of [[1, 7.5, 1], [1.0016, 6.4, 0.35], [2, 3.6, 0.34], [2.003, 3, 0.12], [3, 1.9, 0.10 + 0.1 * v], [4.21, 0.5, 0.05 * v], [5.43, 0.28, 0.04 * v]]) {
      const g = env(0, all), T = s * long; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.006); g.gain.setTargetAtTime(0, t + 0.006, T / 6.9); tone(f * r, t, t + T * 1.1, g);
    }
  }
  // a palm on a big empty hull
  function thud(v, t) { const g = env(0, bus), o = tone(49, t, t + 1.3, g); o.frequency.setValueAtTime(76, t); o.frequency.setTargetAtTime(49, t, 0.028); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.setTargetAtTime(0, t + 0.008, 0.24); }
  function tock(f, v, t) { for (const [r, s, a] of [[1, 0.1, 1], [2.42, 0.05, 0.3]]) { const g = env(0, bus); g.gain.setValueAtTime(v * a, t); g.gain.setTargetAtTime(0, t, s / 6.9); tone(f * r, t, t + s * 1.3, g); } }
  function breath(f, t, top, end, v) {
    for (const side of [-1, 1]) for (const [r, a] of [[1, 1], [2, 0.22], [3, 0.1]]) {
      const g = env(0, bus, side * 0.7), n = 48, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = t + ((end - t) * i) / (n - 1), y = x < top ? (x - t) / (top - t) : (end - x) / (end - top); c[i] = 0.72 * v * a * (y * y * (3 - 2 * y)) ** (1 + 0.5 * (r - 1)); }
      g.gain.setValueCurveAtTime(c, t, end - t); tone(f * r + side * 0.11 * r, t, end + 0.05, g);
    }
  }
  const CUP = 13.4167;                                     // he drinks so long after the sun's first light
  return {
    kind,
    sun(t) {
      next = t + CUP + 15;
      if (kind === 'lamps') for (const [s, f, v, p] of [[0.1, D3, 0.62, 0], [2.9, A3, 0.5, -0.25], [5.9, G3, 0.46, 0.2], [6.8, C4, 0.44, 0.3], [10.3, B3, 0.4, -0.15], [CUP - 0.35, A3, 0.3, 0.1]]) steel(f, v, t + s, p);
      if (kind === 'beat') {
        for (let i = 0; i < 7; i++) { const s = t + 0.05 + i * BEAT; if (s > t + CUP + 1) break; thud(i < 5 ? 0.76 : 0.48, s); if (i < 5) thud(0.34, s + BEAT * 0.375); if (i > 0 && i < 5) { tock(i % 2 ? 590 : 520, 0.09, s + BEAT * 0.5); tock(470, 0.05, s + BEAT * 0.75); } }
        for (const [b, f, v, p] of [[1, D3, 0.46, 0], [1.5, A3, 0.36, 0.2], [3, D3, 0.44, 0], [3.5, G3, 0.36, -0.2], [5, D3, 0.36, 0]]) steel(f, v, t + 0.05 + b * BEAT, p);
      }
      if (kind === 'breath') { steel(D3, 0.34, t + 0.1); breath(D3, t + 0.4, t + 7.2, t + CUP + 1.5, 0.3); breath(A3, t + 4.2, t + 8.6, t + CUP + 0.5, 0.1); }
    },
    cup(t) { steel(kind === 'lamps' ? D3 : A3, kind === 'breath' ? 0.44 : kind === 'beat' ? 0.32 : 0.42, t + 1.25, kind === 'lamps' ? 0 : 0.12); },
    found(i, t) { steel(FOUND[i % FOUND.length], 0.2, t, between(-0.4, 0.4)); },
    morning(t) { if (next && t > next) { next = t + between(10, 21); steel(STAY[k++ % STAY.length], between(0.16, 0.3), t + 0.02, between(-0.35, 0.35)); } },
    stop() { const t = ctx.currentTime; bus.gain.setTargetAtTime(0, t, 0.08); for (const o of on) try { o.stop(t + 0.6); } catch (e) { /* over */ } setTimeout(() => { try { bus.disconnect(); wet.disconnect(); } catch (e) { /* gone */ } }, 900); },
  };
}
