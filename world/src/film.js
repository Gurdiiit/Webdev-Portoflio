// The film: what happens, when, and where the camera is. Nothing here draws.
//
// update(dt) moves everything on by dt seconds of the visitor's time. The world has its own clock (W.time), which slows
// down and stops; the camera runs on the visitor's. If nobody presses anything the film plays itself, slowly.
import { Vector3 } from 'three/webgpu';
import { AFLOAT, PIER, R, W } from './world.js';
import { LAMPS } from './floods.js';
import { setMood } from './mood.js';

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, k) => a + (b - a) * k;
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const ease5 = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
export const ramp = (x, a, b) => clamp((x - a) / (b - a));
const near = (v, to, tau, dt) => v + (to - v) * (1 - Math.exp(-dt / tau));
const RAD = Math.PI / 180;

export const ORDER = ['door', 'lights', 'pour', 'ship', 'pull', 'hold', 'rise', 'morning'];
const BOY0 = 227, FACE = Math.atan2(PIER.z, 57), END = PIER.to + Math.cos(FACE) * (PIER.head - 0.325), ENDZ = PIER.z - Math.sin(FACE) * (PIER.head - 0.325), BALL0 = 227 - 57, BALL1 = PIER.to + 57, HEAVY = 12;
const DOCKED = new Vector3(-240, AFLOAT, 0);

// smooth curve through rows of numbers at the places k[0]
function through(rows, x, out) {
  const n = rows.length; x = clamp(x, rows[0][0], rows[n - 1][0]);
  let i = 0; while (i < n - 2 && x > rows[i + 1][0]) i++;
  const a = rows[i], b = rows[i + 1], h = b[0] - a[0], t = (x - a[0]) / h, p = rows[i - 1], q = rows[i + 2];
  for (let c = 1; c < a.length; c++) {
    const d = (b[c] - a[c]) / h, da = p ? (a[c] - p[c]) / (a[0] - p[0]) : d, db = q ? (q[c] - b[c]) / (q[0] - b[0]) : d;
    const ma = da * d <= 0 ? 0 : (2 * da * d) / (da + d), mb = db * d <= 0 ? 0 : (2 * db * d) / (db + d); // never overshoots
    const t2 = t * t, t3 = t2 * t;
    out[c - 1] = (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * ma + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * mb;
  }
  return out;
}

// ---- the six pictures of the first scene: how far back, from where, what it looks at, lens
const L = Math.log;
const LIGHTS = [
  // k, log distance, azimuth, height angle, look x y z, lens
  [0, L(7.4), 78, 9, -211.9, 15.9, 53.4, 32],
  [1, L(30), 76, 1, -213.5, 20.5, 50, 36],
  [2, L(88), 78, -2, -222, 23, 34, 38],
  [3, L(178), 74, 5, -231, 22, 12, 38],
  [4, L(262), 69, 5.6, -232, 27, 0, 36],
  [5, L(352), 60, 4.6, -222, 32, -20, 34],
  [6, L(372), 58.5, 4.5, -222, 32, -20, 34],
];
// ---- the pour: place, look, lens
const POUR = [
  [0, -184, 91, 40, -240, 81, 0, 40],
  [1, -158, 44, 70, -236, 34, 6, 46],
  [2, -130, -22, 52, -238, -6, 0, 54],
  [3, -120, -45, 33, -240, -4, 0, 60],
  [4, -113, -46, 25, -240, 14, 0, 62],
];
// ---- the pull: steps, log distance from him, azimuth from "straight in front of the sun", height angle, how much it looks at the sun, lens
const PULL = [
  [0, L(185), 40, 1.9, 0.56, 38],
  [2, L(132), 30, 1.4, 0.52, 38],
  [5, L(52), 0, 0.9, 0.34, 38],
  [9, L(15), -28, 2.6, 0.16, 38],
  [12, L(8.2), -34, 4.0, 0.10, 40],
  [17, L(7.4), -12, 5.0, 0.10, 44],
  [21, L(6.2), 8, 4.5, 0.2, 48],
  [24, L(4.7), 15, 1.5, 0.36, 52],
];

export function createFilm({ parts, sound, camera, look }) {
  const { boy, rope, dock, pier, city, pour, burst, under, drops, veil, spark, birds } = parts;
  const S = {};
  const input = { space: false, mx: 0, my: 0, moved: -99 };    // moved: when the mouse last moved, on the visitor's clock
  const hint = { now: '' };
  const A = new Vector3(), B = new Vector3(), C = new Vector3(), D = new Vector3(), up = new Vector3(0, 1, 0);
  const cam = { p: new Vector3(), d: new Vector3(0, 0, -1), f: 32 }, from = { p: new Vector3(), d: new Vector3(), f: 32 };
  const on = {};                                     // callbacks: on.beat, on.hint

  function reset(beat = 'door') {
    Object.assign(S, {
      beat, t: 0, real: S.real || 0, world: S.world || 0, rate: 1, idle: 0, auto: false,
      lit: 0, lampAt: [-9, -9, -9, -9, -9, -9], off: [0, 0, 0, 0, 0, 0], lamps: [0, 0, 0, 0, 0, 0], k: 0, sinceLight: 0, work: 0, notice: -1,
      u: 0, flow: 0, q: 0, tip: 0, spill: 0, level: -1.03, fullAt: -1, cues: {}, glow: 1, wall: 0, swing: 0,
      enter: -1, flood: 0, surfaced: false,
      n: 0, side: '', w: 0, off1: 0, run: 0, running: false, vr: 0, runT: 0, x: BOY0, skid: -1, brace: 0, p: 0, c: 0, braceT: 0, rip: 0,
      held: false, heldAt: 0, heldFor: 0, selfHold: 0, holdT: 0, slow: 0, yaw: 0, pitch: 0, letAt: -1, seat: false, rise: 0, mood: 0, cup: 0, sitT: 0,
      kick: 0, kickT: 0, wake: 0.12, px: 0, py: 0, point: 0, trail: 0, next: 9, slot: 0, mark: '', marks: [0.3, 0.3, 0.3, 0.3, 0.3], blend: 0, blendT: 1, tight: 0,
    });
    setMood(0);
    for (const r of [W.rip, W.rip2]) r.value.set(9, 0, 9, 0);
    W.metA0.value.w = W.metA1.value.w = -99; W.trail.value = 0; birds?.stop(); on.mark?.('');
    W.open.value = 0; W.spin.value = 0; W.tilt.value = 0; W.speed.value = 0; W.under.value = 0; W.reach.value = 4000; W.awake.value = 0.12;
  }
  const go = (beat, blend = 0) => {
    from.p.copy(cam.p); from.d.copy(cam.d); from.f = cam.f; S.blend = blend; S.blendT = 0;
    S.beat = beat; S.t = 0; S.idle = 0; on.beat?.(beat);
  };
  reset();
  const say = (x) => { if (hint.now !== x) { hint.now = x; on.hint?.(x); } };
  const once = (name, fn) => { if (!S.cues[name]) { S.cues[name] = true; fn(); } };
  const kick = (k) => { S.kick = Math.max(S.kick * Math.exp(-S.kickT * 5), 0) + k; S.kickT = 0; };

  // ---------------------------------------------------------------- what the keys do
  function light() {
    if (S.lit >= 6) { if (S.sinceLight > 0.9) go('pour', 2.9); return; }
    const i = S.lit++;
    S.lampAt[i] = S.real; S.sinceLight = 0; S.idle = 0; sound?.light(i); kick(0.25 + i * 0.12);
    if (i === 0) { S.notice = 0; sound?.notice(); }
  }
  function step(side, self = false) {
    if (S.skid >= 0) return;
    S.idle = 0;
    if (!self) S.auto = false;
    const same = side === S.side;
    if (S.running) { S.vr = Math.min(S.vr + 0.16, 3.9); S.n++; sound?.step(side, S.n, 1); S.side = side; return; }
    if (same) { sound?.rope(0.35); S.w = Math.max(0, S.w - 0.04); return; }       // the same leg twice: only the rope creaks
    if (S.n - S.w > 1.4) return;
    if (!S.n) S.off1 = side === 'r' ? 1 : 0;
    S.side = side; S.n++; sound?.step(side, S.n, 1 - S.n * 0.01);
    S.rip = (S.rip + 1) % 4; S['r' + S.rip] = 0;
    kick(0.10 * (1 - S.n / 20));
    if (S.n > HEAVY) { S.running = true; S.vr = 1.7; }
  }
  // 'act' is the one press of the visitor, any key or any click; what it does depends on the scene.
  // The tools that draw pictures of a moment still say exactly what they mean: 'any', 'space', 'enter', 'l', 'r'
  const ACT = { pour: 'space', hold: 'space', ship: 'enter' };
  function press(kind) {
    if (kind === 'act') kind = S.beat === 'pull' ? (S.side === 'l' ? 'r' : 'l') : ACT[S.beat] || 'any';
    S.idle = 0; S.auto = false;
    if (S.beat === 'door') { go('lights'); light(); return true; }
    if (S.beat === 'lights') { light(); return true; }
    if (kind === 'space') input.space = true;
    if (S.beat === 'ship' && S.enter < 0 && (kind === 'enter' || kind === 'space') && S.t > 0.2) { ship(); return true; }
    if (S.beat === 'pull' && (kind === 'l' || kind === 'r')) { step(kind); return true; }
    return kind !== 'any';
  }
  function release(kind) { if (kind === 'space' || kind === 'act') input.space = false; }
  function ship() { S.enter = 0; S.idle = 0; say(''); sound?.gate(); }

  // ---------------------------------------------------------------- the camera
  const aim = (to) => { cam.d.subVectors(to, cam.p).normalize(); };
  const orbit = (mid, dist, az, el) => { const c = Math.cos(el * RAD); cam.p.set(mid.x + dist * c * Math.cos(az * RAD), mid.y + dist * Math.sin(el * RAD), mid.z + dist * c * Math.sin(az * RAD)); };
  const row = [];
  const tall = () => camera.aspect < 0.8;             // an upright picture, for phones: further back, and the sun in the middle

  function camLights() {
    const r = through(LIGHTS, Math.max(0, S.k), row), drift = 1 + 0.012 * Math.min(S.sinceLight, 9);
    orbit(A.copy(dock.seat).add(B.set(0, 0.6, 0)), Math.exp(r[0]) * drift * (tall() ? mix(1.36, 0.94, ease(ramp(S.k, 3, 5))) : 1), r[1] - S.sinceLight * 0.25, r[2]);
    aim(B.set(r[3], r[4], r[5])); cam.f = r[6];
  }
  function camPour() {
    const r = through(POUR, S.q, row);
    cam.p.set(r[0], r[1], r[2]); aim(B.set(r[3], r[4], r[5])); cam.f = r[6];
  }
  function camShip() {
    const e = S.enter;
    if (e < 0) { const r = through(POUR, 4, row), d = Math.min(S.t, 12) * 0.35; cam.p.set(r[0] - d * 0.4, r[1] + d * 0.05, r[2] - d); aim(B.set(r[3], r[4], r[5])); cam.f = r[6]; return; }
    if (e >= GATE.cut && e < GATE.white) {
      // cut: beside the crack, the ball behind the water. The camera goes on at its own pace
      const k = ramp(e, GATE.cut, GATE.white), i = k + 0.25 * k * (1 - k);
      cam.p.set(mix(-95, -103, i), mix(-42, -38, i), mix(17, 25, i)); B.copy(cam.p); B.x -= mix(0.70, 0.78, i); B.z -= mix(0.71, 0.62, i); B.y += mix(0.40, 0.46, i); if (tall()) { B.x -= 0.16; B.z += 0.20; } aim(B); cam.f = mix(64, 70, k);
      return 0;
    }
    if (e < GATE.white) {
      const k = ease5(ramp(e, 0.05, 1.5)), m = ramp(e, 1.4, GATE.white);
      const r = through(POUR, 4, row);
      A.set(r[0], r[1], r[2] - 2); B.set(mix(-131, -110, ease(m * 1.2)), mix(-42, -40, m), 7 - 15 * m); C.copy(A).lerp(B, k); cam.p.copy(C);
      // the long way round: over the south wall to the gate
      const a = mix(Math.atan2(0 - r[2], -240 - r[0]), 0.02 - 0.05 * m, k), pitch = mix(0.40, 0.50 - 0.16 * m, k);
      const a0 = Math.atan2(r[5] - r[2], r[3] - r[0]), a1 = Math.atan2(0 - cam.p.z, -90 - cam.p.x), az = mix(a0 < 0 ? a0 + Math.PI * 2 : a0, a1, k);
      cam.d.set(Math.cos(az) * Math.cos(pitch), Math.sin(pitch), Math.sin(az) * Math.cos(pitch)); cam.f = mix(r[6], 68, k);
      return a;
    }
    // under water, in the bay: the hull goes over, then up into the air
    const t = e - GATE.white, r = through(UNDER, t, row);
    cam.p.set(r[0], r[1], r[2]); aim(B.set(r[3], r[4], r[5])); cam.f = r[6];
    return 0;
  }
  function camPull(c = S.c) {
    const r = through(PULL, c, row), S0 = W.sun.value;
    A.set(S.x, PIER.y + 1.05, S.z ?? PIER.z);
    const opp = Math.atan2(A.z - S0.z, S.x - S0.x) / RAD;
    const up1 = tall(); orbit(A, Math.exp(r[0]) * (up1 ? 1 + 0.45 * ramp(c, 15, 22) : 1), opp + r[1] + S.yaw, r[2] + S.pitch);
    B.subVectors(A, cam.p).normalize(); D.subVectors(S0, cam.p).normalize();
    cam.d.copy(B).lerp(D, up1 ? mix(0.94, r[3] * 1.25, ease(ramp(c, 2, 8))) : r[3]).normalize(); cam.f = r[4];
    // an upright picture has no room for the skyline beside the ball: it starts there and turns to the ball
    if (up1 && S.beat === 'pull' && S.t < 4) { const a = 0.34 * (1 - ease(ramp(S.t, 1.1, 3.6))), x = cam.d.x, z = cam.d.z; cam.d.x = x * Math.cos(a) - z * Math.sin(a); cam.d.z = x * Math.sin(a) + z * Math.cos(a); }
  }
  const fixed = { az: 130, set: false };
  function camRise() {
    const t = Math.max(0, S.letAt), S0 = W.sun.value, late = ease(ramp(S.riseT, 7.5, 13.5));
    A.set(END, PIER.y + 0.75, ENDZ);
    if (!fixed.set) { fixed.az = Math.atan2(ENDZ - S0.z, END - S0.x) / RAD + 4; fixed.set = true; }
    orbit(A, mix(mix(4.9, 7.6, ease(t / 9)), 9.2, late), fixed.az + mix(0, 10, ease(t / 14)) + S.yaw * (1 - late * 0.8), mix(mix(2.5, 3.5, ease(t / 7)), 11, late) + S.pitch * (1 - late * 0.7));
    B.subVectors(A, cam.p).normalize(); D.subVectors(S0, cam.p).normalize();
    const b = mix(mix(0.3, 0.62, ease(t / 3)), 0.5, late);
    cam.d.copy(B).lerp(D, b).normalize();
    if (tall()) { const h = Math.hypot(cam.d.x, cam.d.z), y = mix(cam.d.y / h, 0.27, late), n = Math.hypot(1, y); cam.d.set(cam.d.x / h / n, y / n, cam.d.z / h / n); cam.f = mix(50, 46, late); return; }
    const yaw = late * 15 * RAD, c = Math.cos(yaw), s = Math.sin(yaw); cam.d.set(cam.d.x * c + cam.d.z * s, cam.d.y, cam.d.z * c - cam.d.x * s);
    cam.f = mix(50, 46, late);
  }

  // ---------------------------------------------------------------- every frame
  function update(dt) {
    dt = clamp(dt, 0, 0.1);
    S.real += dt; S.t += dt; S.idle = input.space ? 0 : S.idle + dt; S.kickT += dt; S.blendT += dt;
    const b = S.beat;
    let rate = 1;

    if (b === 'door') {
      // he works low on the right, clear of the opening line; drifting in, slowly
      orbit(A.copy(spark.at), 6.4 - Math.min(S.t, 40) * 0.02, 84 + Math.min(S.t, 40) * 0.1, 5); aim(A); cam.f = 32;
      B.crossVectors(cam.d, up).normalize(); cam.d.addScaledVector(B, -0.27).addScaledVector(up, 0.12).normalize();
    }
    if (b === 'lights') {
      S.sinceLight += dt;
      if (S.lit < 6 && S.sinceLight > (S.auto ? 1.55 : S.lit === 1 ? 7 : 5)) { S.auto = true; light(); S.auto = true; }
      if (S.lit >= 6 && S.sinceLight > 3.2) go('pour', 2.9);
      say(S.lit < 6 && S.sinceLight > 2 ? 'again' : '');
      if (S.beat === 'lights') camLights();
    }
    S.k = near(S.k, Math.max(0, S.lit - 1), 0.15, dt);

    if (S.beat === 'pour') {
      const there = S.blendT > 1.9;
      const want = input.space || (S.idle > 5.5 && S.t > 6) || S.autoPour;
      if (!input.space && want) S.autoPour = true; if (input.space) S.autoPour = false;
      S.pouring = want && there && S.u < 1;
      const was = S.flow > 0.5;
      S.tip = near(S.tip, S.pouring ? 1 : S.u > 0 ? 0.55 : 0, S.pouring ? 0.30 : 0.22, dt);
      S.flow = S.pouring && S.tip > 0.72 ? 1 : 0;
      if (S.flow > 0.5 && !was) pour.on.value = S.world; if (was && S.flow < 0.5) pour.off.value = S.world; if (S.flow > 0.5) pour.off.value = S.world + 99;
      if (S.flow > 0.5) S.u = Math.min(1, S.u + dt / 8.8);
      S.level = mix(-1.03, 1.06, ramp(S.u, 0.24, 1));
      const qt = S.u < 0.19 ? 0 : S.u < 0.32 ? ease(ramp(S.u, 0.19, 0.32)) * 3 : 3 + ease(ramp(S.u, 0.5, 1));
      S.q = near(S.q, qt, 0.16, dt);
      say(S.t > 1.2 && S.u < 1 && !S.pouring ? 'pour' : '');
      if (S.u >= 1 && S.fullAt < 0) { S.fullAt = 0; S.flow = 0; pour.off.value = S.world; say(''); sound?.full(); kick(0.5); }
      if (S.fullAt >= 0) {
        S.fullAt += dt;
        for (let i = 0; i < 6; i++) if (S.fullAt > 0.95 + i * 0.3) once('off' + i, () => { const j = [5, 3, 1, 4, 2, 0][i]; S.off[j] = S.real; sound?.lightOff(j); });
        if (S.fullAt > 3.3) once('last', () => { sound?.lastPlate(); kick(0.7); });
        if (S.fullAt > 4.4) go('ship');
      }
      camPour();
    }
    if (S.beat === 'ship') {
      if (S.enter < 0) { say(S.t > 0.3 ? 'ship' : ''); if (S.idle > 7) ship(); }
      else {
        S.enter += dt; const e = S.enter;
        if (e > 1.5) once('crack', () => { kick(1.6); burst.born.value = S.world; });
        S.slow = e < 2.2 ? 0 : e < 4.3 ? ease(ramp(e, 2.2, 2.5)) : 1 - ease(ramp(e, 4.3, 4.75));
        rate = mix(1, 0.06, S.slow);
        if (e > 4.3) once('burst', () => kick(1.5));
        S.flood = e < 4.3 ? 0.03 * ramp(e, 1.5, 4.3) : mix(0.03, 1, ramp(e, 4.3, GATE.white + 0.2));
        const w = ramp(e, 4.3, GATE.white + 0.15); S.wall = w * w * 0.55 + w * 0.45; S.swing = ease(ramp(e, 1.5, 1.6)) * 0.02 + ease(ramp(e, 4.3, 5.2)) * 0.10;
        const t = e - GATE.white; S.under = t > 0 && !S.surfaced ? 1 : 0;
        if (t > 2 && cam.p.y > 0.25) { S.slow = 0; once('surface', () => { S.surfaced = true; sound?.surface(); }); }
        if (t > GATE.up + 1.3) { go('pull', 2.2); }
      }
      camShip();
    }
    if (S.beat === 'pull' || (S.beat === 'hold' && S.letAt < 0)) pull(dt);
    if (S.beat === 'pull') {
      if (S.n < 1) say(S.t > 1.1 ? 'pull' : ''); else if (S.n > 3) say('');
      // alone: first after five seconds, then in a steady walk
      const wait = !S.n ? (S.auto ? 3.6 : 6) : S.auto ? mix(0.88, 0.42, S.n / HEAVY) : 3.2;
      if (S.idle > wait && !S.running) { const was = S.idle; step(S.side === 'l' ? 'r' : 'l', true); S.auto = true; if (was === S.idle) S.idle = 0; }
      camPull();
      if (S.skid >= 0 && S.skid > 0.34) { go('hold'); S.held = false; sound?.hold(); S.idle = 0; }
    }
    if (S.beat === 'hold') {
      S.holdT += dt;
      if (input.space) { if (!S.held) { S.held = true; S.heldAt = S.t; S.selfHold = 0; } } else if (S.held) { if (S.heldFor > 0.55) release1(); else S.held = false; }   // whoever was still pulling has only tapped: that lets nothing go
      if (S.held) S.heldFor = S.t - S.heldAt;
      if (S.beat === 'hold') {
        const held = S.held || S.selfHold;
        if (!S.held && ((S.t > 6.5 && S.idle > 4) || S.t > 16)) S.selfHold = S.selfHold || S.t;
        if (S.selfHold && S.t - S.selfHold > 3.4) release1();
        if (S.held && S.t - S.heldAt > 22) release1();
        S.slow = near(S.slow, held ? 1 : 0.93, 0.22, dt); rate = mix(1, 0, Math.pow(S.slow, 0.55)) + 0.004;
        say(S.held && S.t - S.heldAt > 1.7 ? 'letgo' : S.held ? '' : S.t > 0.5 ? 'hold' : '');
        S.yaw = near(S.yaw, input.mx * 24, 0.35, dt); S.pitch = near(S.pitch, -input.my * 8, 0.35, dt);
        camPull(24 + 0.0 * S.t);
      }
    }
    if (S.beat === 'rise' || S.beat === 'morning') {
      S.letAt += dt; const t = S.letAt; S.slow = 0;
      S.yaw = near(S.yaw, input.mx * 5, 0.9, dt); S.pitch = near(S.pitch, -input.my * 3, 0.9, dt);
      if (t > 23 / 30) once('seat', () => { S.seat = true; sound?.seat(); kick(0.35); });
      S.riseT = Math.max(0, t - QUIET);
      if (S.riseT > 0) once('sun', () => sound?.sun());
      if (S.riseT > 4.5 && S.riseT < 6) once('keep', () => on.keep?.());
      S.rise = clamp(S.riseT / CLIMB); S.mood = ease(ramp(S.riseT, 1.6, 11));
      if (S.beat === 'rise' && S.riseT > CLIMB) go('morning');
      if (S.riseT > 12.2) once('cup', () => { S.cup = 1e-4; });
      if (S.cup > 0) { S.cup += dt; if (S.cup > 1.25) once('sip', () => sound?.cup()); }
      free(t); camRise();
    }

    S.rate = near(S.rate, rate, rate < S.rate ? 0.10 : 0.16, dt);
    S.world += dt * S.rate;
    dress(dt); film(dt);
    sound?.update(dt, hear());
  }

  function release1() { S.letAt = 0; S.riseT = 0; S.relX = W.sun.value.x; fixed.set = false; go('rise', 0.6); say(''); sound?.letGo(); kick(1.2); W.tow.value.copy(A.set(-57, -10, 80).normalize()); }

  // ---------------------------------------------------------------- him and the rope
  function pull(dt) {
    const wdt = dt * (S.beat === 'hold' ? S.rate : 1);
    S.w = near(S.w, S.n > HEAVY ? HEAVY + 0.4 : S.n, mix(0.34, 0.13, S.n / HEAVY), wdt);
    S.run = near(S.run, S.running ? 1 : 0, 0.22, wdt);
    if (S.running && S.skid < 0) { S.vr = near(S.vr, Math.max(2.95, S.vr - 0.3 * wdt), 0.5, wdt); S.runT += (wdt * S.vr) / 3.0; }
    const x0 = BOY0 + 0.7 * Math.min(S.w, HEAVY);
    S.ran = (S.ran || 0); if (!S.running) S.ran = 0; else if (S.skid < 0) S.ran += S.vr * S.run * wdt;
    let x = x0 + S.ran;
    if (S.skid < 0 && x > END - 1.15) { S.skid = 0; S.skidFrom = x; sound?.rope(1); splash(); shoot(...FROZEN); }
    if (S.skid >= 0) { S.skid += wdt; x = mix(S.skidFrom, END, 1 - (1 - ramp(S.skid, 0, 0.5)) ** 2.2); S.brace = near(S.brace, 1, 0.07, wdt); S.braceT += wdt; }
    S.x = x; S.z = PIER.z; S.turn = 0;
    if (S.skid >= 0) { const k = ease(ramp(S.skid, 0, 0.5)); S.z = mix(PIER.z, ENDZ, k); S.turn = FACE * k; }
    const p = ramp(x, BOY0, END); S.p = near(S.p, p, 0.5, wdt);
    const taut = (END - BOY0) / (BALL1 - BALL0), g = taut * S.p + (1 - taut) * ramp(S.p, 0.2, 1) ** 2, was = W.sun.value.x;
    W.sun.value.set(mix(BALL0, BALL1, g), AFLOAT, 0);
    if (wdt > 1e-6) W.speed.value = near(W.speed.value, (W.sun.value.x - was) / wdt, 0.2, wdt);
    S.c = near(S.c, S.running ? HEAVY + 12 * ramp(x, x0, END) : S.w, 0.3, dt);
    S.tight = S.skid >= 0 ? ease(S.skid / 0.4) : 0;
  }

  // the sun, after he has let go
  function free(t) {
    const r = S.riseT, k = ease(ramp(r, 0, CLIMB + 1.5)), out = ramp(t, 0, QUIET + CLIMB + 1.5);
    // along the water it slows down first, then the air takes it
    const s = (19 * t * (1 - 0.018 * Math.min(t, 12))) / 620 + 0.62 * k, q = clamp(s);
    const x0 = S.relX, x1 = x0 + 110, x2 = 560, x3 = 790, z1 = 0, z2 = -170, z3 = -440, a = (1 - q) ** 3, b = 3 * (1 - q) ** 2 * q, c = 3 * (1 - q) * q * q, d = q ** 3;
    W.sun.value.set(a * x0 + b * x1 + c * x2 + d * x3, AFLOAT + 268 * k, b * z1 + c * z2 + d * z3);
    W.speed.value = r > 0 ? 7 * (1 - ramp(r, 0, 2.5)) : 8; W.tilt.value = 0.05 * Math.sin(t * 0.9) * Math.exp(-t * 0.25); W.spin.value = 0.16 * r * ease(r / 6);
    return out;
  }

  // the rope jumps out of the water: where its drops hang when the world stops
  function splash() { A.set(END, PIER.y + 1.1, ENDZ); B.set(57, 0, -80).normalize(); drops.mid.value.copy(A); drops.way.value.copy(B); drops.at.value = S.world; }
  const pts = [], tail = new Vector3();
  function dress(dt) {
    // him
    const b = S.beat;
    if (b === 'door' || b === 'lights' || b === 'pour' || (b === 'ship' && S.enter < GATE.white)) {
      boy.root.visible = b !== 'ship'; boy.root.position.copy(dock.seat); boy.root.rotation.y = dock.yaw; rope.mesh.visible = false;
      if (S.notice >= 0) { S.notice += dt; if (S.notice > 2.2) { S.notice = -1; S.work = 0; } }
      if (S.notice >= 0) boy.pose('notice', S.notice);
      else { const was = S.work; S.work = (S.work + dt) % 4; boy.pose('work', S.work); [33, 54, 75].forEach((f, i) => { const h = f / 30; if (was < h && S.work >= h) { spark.hit(); if (S.lit) sound?.hammer(i); } }); }
      boy.lamp.at.value.copy(LAMPS[0].at); boy.lamp.power.value = S.lamps[0] * 1.15;
      return;
    }
    boy.root.visible = true; boy.lamp.power.value = 0; const there = b === 'rise' || b === 'morning';
    boy.root.rotation.y = there ? FACE : S.turn || 0; boy.root.position.set(there ? END : S.x, PIER.y, there ? ENDZ : S.z ?? PIER.z);
    rope.mesh.visible = true;
    if (b === 'ship' || b === 'pull' || b === 'hold') {
      const tp = ((S.w + S.off1) * 0.8) % 1.6, tr = S.runT % 0.6667;
      if (S.brace > 0.999) boy.pose('brace', S.braceT % 2.5);
      else if (S.brace > 0) boy.pose('run', tr, 'brace', S.braceT % 2.5, S.brace);
      else if (S.run > 0.002) boy.pose('pull', tp, 'run', tr, S.run > 0.995 ? 1 : S.run);
      else boy.pose('pull', tp);
      haul();
    } else {
      const t = S.letAt;
      if (t < 2.06) boy.pose('letgo', t);
      else if (!S.cup) { S.sitT += dt; boy.pose('sit', S.sitT % 4); }
      else if (S.cup < 4) boy.pose('cup', S.cup);
      else { S.sitT += dt; const c = (S.cup - 4) % 15; if (c < 11) boy.pose('sitcup', c % 4); else boy.pose('cup', c - 11); }
      whip(t);
    }
    shade();
  }

  const LEN = Math.hypot(BALL0 - BOY0, PIER.z) - 58.5;
  // where the rope leaves the hull, in the direction of the place a
  function ring(a, out) {
    const s = W.sun.value, y = s.y - 8, h = Math.sqrt(R * R - 64), l = Math.hypot(a.x - s.x, a.z - s.z);
    return out.set(s.x + ((a.x - s.x) / l) * h, y, s.z + ((a.z - s.z) / l) * h);
  }
  const grid = [...Array(220)].map((_, i) => (i < 90 ? (i / 90) * 0.5 : 0.5 + ((i - 90) / 129) * 0.5));
  function haul() {
    const front = S.brace > 0.5, line = boy.info.bones.ropeLine[front ? 'brace' : S.run > 0.5 ? 'run' : 'pull'];
    const hands = line.map(([bone, k]) => boy.at(bone, k));
    pts.length = 0;
    const first = hands[0]; ring(first, A);
    W.tow.value.copy(B.copy(A).sub(W.sun.value).normalize());
    const span = A.distanceTo(first), slack = clamp(LEN + 0.6 - span, 0.04, 0.14) * (1 - 0.97 * S.tight), sag = Math.sqrt(0.375 * slack * span);
    pts.push(A.clone());
    for (const u of [0.07, 0.15, 0.25, 0.37, 0.5, 0.63, 0.75, 0.85, 0.93]) {
      const p = A.clone().lerp(first, u); p.y -= 4 * sag * u * (1 - u);
      const stone = p.x < PIER.to && Math.abs(p.z - PIER.z) < 1.3 ? PIER.y + 0.02 : Math.hypot(Math.max(0, p.x - PIER.to), p.z - PIER.z) < 5 ? 0.9 : 0.05;
      p.y = Math.max(p.y, stone); p.y += 0.02 * Math.sin(S.world * 9 + u * 20) * (1 - S.tight * 0.6);
      pts.push(p);
    }
    for (const h of hands) pts.push(h);
    const end = hands[hands.length - 1];
    tail.copy(end); tail.y -= front ? 1.0 : 0.55; tail.x -= 0.05; tail.y = Math.max(tail.y, PIER.y + 0.02);
    pts.push(end.clone().lerp(tail, 0.5), tail.clone());
    rope.set(pts, (u) => 0.0125 + 0.05 * (1 - u) ** 3, grid);
  }
  // it cracks away over the water
  function whip(t) {
    if (t > 1.7) { rope.mesh.visible = false; return; }
    const line = boy.info.bones.ropeLine.brace, hand = boy.at(line[1][0], 0), go1 = clamp(t / 0.16);
    ring(hand, A); pts.length = 0; pts.push(A.clone());
    const fly = 1 - Math.exp(-Math.max(0, t - 0.10) * 3.1), end = B.copy(hand).lerp(A, fly * 0.86); end.y += 9 * fly * (1 - fly) * 1.6 - 5.5 * Math.max(0, t - 0.5) ** 1.5; end.z += 2.5 * Math.sin(t * 11) * fly; end.y = Math.max(0, end.y);
    for (let i = 1; i <= 9; i++) {
      const u = i / 10, p = A.clone().lerp(end, u), wave = Math.sin(u * 15 - t * 30) * Math.exp(-((u - 1.15 + t * 0.75) ** 2) * 9) * go1;
      p.y += wave * 3.2; p.z += Math.cos(u * 12 - t * 26) * Math.exp(-((u - 1.15 + t * 0.75) ** 2) * 9) * 1.4 * go1; p.y -= 4 * fly * 2.5 * u * (1 - u); p.y = Math.max(0.02, p.y); pts.push(p);
    }
    pts.push(end.clone()); rope.set(pts, (u) => 0.0125 + 0.05 * (1 - u) ** 3, grid);
  }

  const BALLS = [['hips', 0.05, 0.19], ['chest', 0.1, 0.22], ['head', 0.1, 0.15], ['foot_l', 0.05, 0.1], ['foot_r', 0.05, 0.1], ['knee', 0, 0.1]];
  function shade() {
    BALLS.forEach(([name, k, r], i) => { const bone = bones[i]; if (bone) { C.set(0, k, 0).applyMatrix4(bone.matrixWorld); pier.balls[i].set(C.x, C.y, C.z, r); } });
  }
  const find = (...names) => { for (const n of names) for (const k in boy.bones) if (k.toLowerCase() === n || k.toLowerCase().replace(/[^a-z]/g, '') === n.replace(/[^a-z]/g, '')) return boy.bones[k]; return null; };
  const bones = [find('hips', 'pelvis', 'root_hips'), find('chest', 'spine_03', 'spine2', 'spine_2'), find('head'), find('foot_l', 'foot.l', 'ankle_l'), find('foot_r', 'foot.r', 'ankle_r'), find('shin_l', 'calf_l', 'lowerleg_l', 'leg_l')];

  // ---------------------------------------------------------------- numbers for the shaders, and the lens
  const WARM = W.ball.value.clone(), HALO = W.halo.value.clone();
  function film(dt) {
    const b = S.beat, i = ORDER.indexOf(b), inDock = i < 3 || (b === 'ship' && S.enter < GATE.white);
    W.time.value = S.world; W.real.value = S.real;
    let sum = 0;
    for (let j = 0; j < 6; j++) {
      const a = S.real - S.lampAt[j], o = S.off[j] ? S.real - S.off[j] : -1;
      let v = S.lit > j ? 1 - Math.exp(-a * 16) : 0;
      if (v && a < 0.55) v *= a < 0.05 ? 1.5 : a < 0.10 ? 0.35 : 1 + 0.25 * Math.exp(-(a - 0.1) * 9);
      if (o >= 0) v *= Math.exp(-o * 15);
      if (!inDock) v = 0;
      S.lamps[j] = v; W.lamp[j].value = v; sum += v;
    }
    W.lampSum.value = sum;
    const fill = ease(ramp(S.level, -1.05, 0.9)), day = S.mood, out = i >= 6 ? 1 : 0;
    W.level.value = i >= 3 ? 1.1 : S.level;
    const light = i >= 3 ? 1 : fill;
    W.ball.value.copy(WARM).multiplyScalar(light * mix(1, 1.9, day)); W.halo.value.copy(HALO).multiplyScalar(light * mix(1, 2.2, day) * (inDock ? 0.55 : mix(mix(0.42, 1, ease(ramp(cam.p.distanceTo(W.sun.value), 95, 190))), 1, day)));
    W.glow.value = mix(1, 1.25, day);
    if (inDock) { W.sun.value.copy(DOCKED); W.speed.value = 0; W.spin.value = -0.34; W.tilt.value = 0; }
    W.shafts.value = inDock ? 0.55 * fill : b === 'ship' && S.under ? 1.6 : b === 'pull' || b === 'hold' ? 0.3 : 0.3 * (1 - day);
    W.dry.value = inDock ? 1 : 0; W.afloat.value = inDock ? 0 : 1;
    S.spill = near(S.spill, S.flow && S.world - pour.on.value > 0.9 ? 1 : 0, 0.15, dt); W.spill.value = inDock ? S.spill : 0;
    dock.hang.visible = dock.plank.visible = inDock;
    dock.hot.value = S.flow; dock.setLadle(b === 'pour' ? S.tip * (S.fullAt > 0 ? 1 - ease(ramp(S.fullAt, 0, 1.2)) : 1) : 0); pour.group.visible = b === 'pour';
    // the hatch at the top: open for the pour, shut with a clunk
    const hatch = b === 'pour' ? ease(ramp(S.t, 0.6, 2.0)) * (S.fullAt > 2.9 ? 1 - ramp(S.fullAt, 2.9, 3.3) ** 2 : 1) : 0;
    W.hatch.value = hatch; W.open.value = 0;
    if (out) W.open.value = 1.06 * ease(ramp(S.riseT, 1.3, 7.5));
    // ripples of light from the rope round the hull
    for (let k = 0; k < 4; k++) if (S['r' + k] !== undefined) {
      S['r' + k] += dt * S.rate; const a = S['r' + k], u = (k < 2 ? W.rip : W.rip2).value, st = 0.62 * Math.exp(-a * 1.3) * clamp(a / 0.05);
      if (k % 2) { u.z = a * 2.1; u.w = st; } else { u.x = a * 2.1; u.y = st; }
    }
    W.under.value = b === 'ship' && S.under ? 1 : 0;
    spark.update(dt, b === 'door' ? 1 / DARK : 1, b === 'door' || b === 'lights');
    const e = b === 'ship' ? S.enter : -1, breaking = e > 1.5 && e < GATE.white;
    burst.group.visible = breaking; burst.rate.value = S.rate; burst.wall.value = S.wall || 0; burst.sea.visible = e > 4.3; if (e < 0) burst.born.value = 1e6;
    dock.leaves[0].rotation.y = -0.2 + (S.swing || 0); dock.leaves[1].rotation.y = 0.2 - (S.swing || 0);
    // foam takes the whole picture, then clears under water; later the sea runs off the lens
    const white = e - GATE.white, up1 = e - GATE.white - GATE.up;
    look.foam.value = e < 0 ? 0 : white < 0 ? ease(ramp(white, -0.52, -0.16)) : Math.exp(-Math.max(0, white - 0.12) * 2.6) * (white > 2.4 ? 0 : 1);
    look.wet.value = b === 'ship' && up1 > 0 ? Math.exp(-up1 * 1.5) : b === 'pull' ? Math.exp(-(S.t + 1.3) * 1.5) : white < 0 && e > 4.6 ? 0.55 * ramp(e, 4.6, GATE.white) : 0;
    if (b === 'ship' && S.enter >= GATE.white) { const t = S.enter - GATE.white; W.sun.value.set(mix(40, BALL0, 1 - (1 - ramp(t, -0.4, GATE.up + 1.8)) ** 1.7), AFLOAT, 0); W.speed.value = 5 * (1 - ramp(t, GATE.up - 1, GATE.up + 1.5)); }
    drops.group.visible = (b === 'pull' && S.skid > 0) || b === 'hold' || (b === 'rise' && S.letAt < 2.2);
    veil.group.visible = b === 'rise' && S.riseT > 0 && W.sun.value.y < 270;
    under.group.visible = b === 'ship' && !!S.under; under.t.value = Math.max(0, S.enter - GATE.white);
    pier.group.visible = !(b === 'ship' && S.under); dock.group.visible = city.group.visible = !(b === 'ship' && S.under);
    // the city wakes window by window while he works, and so do its landmarks
    S.wake = near(S.wake, 0.12 + 0.016 * S.lit + (i >= 4 ? 0.10 + 0.004 * Math.min(S.n, 36) : i === 3 ? 0.06 : 0), 0.5, dt);
    if (!out) W.awake.value = S.wake;
    if (out) { setMood(S.mood); W.reach.value = mix(1, 0, ease(ramp(S.riseT, 2.6, 8.5))) * 620 - 40; W.awake.value = mix(S.wake, 0.5, ease(ramp(S.riseT, 1, 5))) * (1 - 0.6 * ramp(S.riseT, 7, 12));
      A.subVectors(W.sun.value, cam.p).normalize(); W.keyDir.value.copy(A); W.east.value.set(A.x, A.z).normalize(); }

    // the lens
    const k = S.blend > 0 ? ease5(S.blendT / S.blend) : 1;
    camera.position.copy(cam.p); D.copy(cam.d); let f = cam.f;
    if (k < 1) { camera.position.lerpVectors(from.p, cam.p, k); D.copy(from.d).lerp(cam.d, k).normalize(); f = mix(from.f, cam.f, k); }
    const t = S.real, sh = S.kick * Math.exp(-S.kickT * 4.2) * 0.008, hand = 0.0011;
    A.crossVectors(D, up).normalize(); B.crossVectors(A, D);
    // the picture leans a little towards the mouse
    const lean = inDock && b !== 'ship' ? 0.014 : b === 'pull' ? 0.018 : 0; S.px = near(S.px, input.mx * lean, 0.5, dt); S.py = near(S.py, -input.my * lean * 0.5, 0.5, dt);
    const nx = S.px + hand * (Math.sin(t * 0.71) + 0.6 * Math.sin(t * 1.37 + 1)) + sh * Math.sin(S.kickT * 41), ny = S.py + hand * (Math.sin(t * 0.83 + 2) + 0.6 * Math.sin(t * 1.61)) + sh * Math.cos(S.kickT * 47);
    D.addScaledVector(A, nx).addScaledVector(B, ny);
    if (!S.under && camera.position.y < 1.1 && !inDock) camera.position.y = 1.1;
    if (camera.aspect < 1.6) f = (Math.atan(Math.tan((f * RAD) / 2) * (1.6 / Math.max(camera.aspect, 0.9)) ** 0.8) * 2) / RAD;      // a narrow window sees as much from side to side
    camera.up.set(0, 1, 0); camera.lookAt(C.copy(camera.position).add(D)); if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    discover(dt);
    look.exposure.value = b === 'door' ? DARK : mix(mix(1.0, 1.12, ease(ramp(S.fullAt, 1, 4))), 1.24, day); look.bloom.value = mix(0.17, 0.10, day);
    look.vignette.value = mix(0.28, 0.10, day);
    look.zoom.value = b === 'lights' && S.lit > 1 ? 0.30 * clamp((Math.max(0, S.lit - 1) - S.k) * 1.25) ** 1.3 : 0;
  }

  // ---------------------------------------------------------------- the small things: shooting stars, stars that wake under the mouse, the landmarks, the birds
  // the direction of a place in the picture: x and y from -1 to 1
  const ray = (x, y, out) => out.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
  // a shooting star across the picture, from one place to another
  function shoot(x0, y0, x1, y1, life = 1.3, ago = 0) {
    const a = S.slot ? W.metA1 : W.metA0, b = S.slot ? W.metB1 : W.metB0; S.slot = 1 - S.slot;
    ray(x0, y0, A); a.value.set(A.x, A.y, A.z, S.world - ago); ray(x1, y1, A); b.value.set(A.x, A.y, A.z, life); S.next = S.real + 11 + 7 * ((S.real * 7.77) % 1);
  }
  const P = new Vector3(), Q = new Vector3();
  function discover(dt) {
    const b = S.beat, night = 1 - S.mood, open = b === 'lights' || b === 'pull' || b === 'hold' || b === 'rise';
    // planned: the sixth lamp, the first look at the sea, one in the middle of the run (and one that hangs still while the world does)
    if (b === 'lights' && S.lit >= 6 && S.sinceLight > 0.55) once('star1', () => shoot(0.28, 0.93, 0.80, 0.56, 1.2));
    if (b === 'pull' && S.t > 2.5) once('star2', () => shoot(0.98, 0.90, 0.56, 0.52, 1.5));
    if (b === 'pull' && S.running && S.ran > 5) once('star3', () => shoot(-0.90, 0.94, -0.62, 0.50, 1.1));
    if (open && night > 0.9 && S.real > S.next && b !== 'hold' && !(b === 'lights' && S.lit < 2)) { const s = (S.real * 13.7) % 1, x = s < 0.5 ? -0.95 + s * 0.5 : 0.5 + (s - 0.5) * 0.9; shoot(x, 0.95, x + (s < 0.5 ? 0.3 : -0.3), 0.6, 1.0); }
    // while he holds on, the world stands still and the sky goes on turning
    const held = b === 'hold' ? (S.held ? S.heldFor : S.selfHold ? S.t - S.selfHold : 0) || 0 : 0;
    S.trail = near(S.trail, Math.min(0.16, 0.045 * Math.max(0, held - 0.3)), held ? 0.5 : 0.28, dt); W.trail.value = S.trail < 0.002 ? 0 : S.trail;
    // the stars near the mouse wake up
    const moving = S.real - input.moved < 2.5; S.point = near(S.point, moving && open ? 1 : 0, moving ? 0.25 : 0.8, dt); W.pointed.value = S.point;
    if (S.point > 0.01) { ray(input.mx, -input.my, P); W.point.value.lerp(P, 1 - Math.exp(-dt / 0.10)).normalize(); }
    // the landmarks light up one after the other as he pulls; the mouse finds their names
    let found = '', fx = 0, fy = 0;
    const seen = city.group.visible && b !== 'door' && !(b === 'ship') && !(b === 'pour');
    city.marks.forEach((m, i) => {
      let to = 0.34 + (b === 'lights' ? 0.05 * S.lit : 0.3); if ((b === 'pull' || b === 'hold' || b === 'rise')) { const at = ORDER_LIT.find((o) => o[0] === i); if (at && S.n >= at[1]) to = 1.0; }
      if (seen && moving) {
        P.copy(m.mid).project(camera); Q.copy(m.mid); Q.y = m.top; Q.project(camera);
        const half = (m.r / camera.position.distanceTo(m.mid)) / Math.tan((camera.fov * RAD) / 2), w = Math.max(half / camera.aspect, 0.018) * 1.12, h = Math.max(Math.abs(Q.y - P.y), 0.03) * 1.35;
        if (P.z < 1 && Math.abs(P.x) < 0.97 && Math.abs(input.mx - P.x) < w && Math.abs(-input.my - P.y) < h && !hidden(m.mid)) { found = m.name; fx = P.x; fy = Q.y; to = 1.9; }
      }
      S.marks[i] = near(S.marks[i], to, to > S.marks[i] ? 0.22 : 0.7, dt); m.on.value = S.marks[i];
    });
    if (found && found !== S.mark) sound?.found?.(city.marks.findIndex((m) => m.name === found));
    if (found !== S.mark || found) { S.mark = found; on.mark?.(found, fx, fy); }
    // the birds come over his shoulder with the day and go round the sun; after that they follow the mouse
    if (birds && (b === 'rise' || b === 'morning')) {
      if (S.riseT > 7.2 && !birds.on) { ray(-1.5, 0.05, P); P.multiplyScalar(95).add(camera.position); ray(0.6, 0.35, Q); birds.start(P, Q.clone().multiplyScalar(150).add(camera.position).sub(P).normalize()); }
      if (birds.on) {
        const t = S.riseT - 7.2, a = t * 0.17 - 1.2; let x = -0.05 + 0.85 * Math.sin(a), y = 0.22 + 0.16 * Math.sin(a * 2.1), far = 125 + 30 * Math.cos(a);
        if (tall()) { x *= 0.7; y = 0.02 + (y - 0.22) * 0.3; }       // under the sun, clear of the words
        if (b === 'morning' && moving && -input.my > -0.02) { x = input.mx; y = -input.my; far = 110; }
        ray(x, tall() ? y : Math.max(0.05, y), P); P.multiplyScalar(far).add(camera.position); if (birds.lead.distanceTo(P) < 12) P.addScaledVector(Q.set(Math.sin(t), 0.1, Math.cos(t)), 30); P.y = Math.max(9, P.y); birds.update(dt, P);
      }
    }
  }
  // behind the ball?
  const hidden = (p) => { Q.subVectors(p, camera.position).normalize(); P.subVectors(W.sun.value, camera.position); const k = P.dot(Q); return k > 0 && P.lengthSq() - k * k < R * R && k * k < p.distanceToSquared(camera.position); };

  function hear() {
    const b = S.beat, d = Math.exp(through(LIGHTS, Math.max(0, S.k), row)[0]);
    return {
      scene: b, near: b === 'lights' || b === 'door' ? clamp(1 - (Math.log(d) - 2) / 3.2) : 0.1, flow: S.flow, level: ramp(S.level, -1, 1), flood: S.flood, under: S.under ? 1 : 0,
      speed: clamp(W.speed.value / 22), run: S.run * clamp((S.ran || 0) / 9), slow: S.slow, rise: S.rise, dawn: S.mood,
    };
  }

  // straight to the morning
  function skip() {
    if (S.beat === 'morning') return;
    const lit = S.lit; reset('rise'); S.lit = lit || 6; S.level = 1.1; S.letAt = QUIET + CLIMB - 0.4; S.riseT = CLIMB - 0.4; S.relX = BALL1; S.seat = true; S.surfaced = true; fixed.set = false; S.brace = 1; S.skid = 1;
    for (const k of ['seat', 'cup', 'sip']) S.cues[k] = true; S.cup = 4;
    hint.now = ''; on.hint?.(''); on.beat?.('rise');
  }

  // for pictures: play alone to the second t, in steps of a sixtieth
  function playTo(t, { keys } = {}) {
    for (let i = 0, n = Math.round(t * 60); i < n; i++) { if (S.beat === 'door') press('any'); update(1 / 60); keys?.(S); }
  }
  return { S, input, press, release, update, reset, skip, playTo, on, cam, hint, go };
}

const FROZEN = [0.97, 0.98, 0.62, 0.25, 1.5];       // the shooting star that stops with the world: where it starts and ends in the picture
const ORDER_LIT = [[1, 3], [2, 5], [3, 7], [4, 9]];   // which landmark wakes at which step
const DARK = 0.03;      // before the first lamp: nothing but the sparks of his hammer
const GATE = { cut: 1.72, white: 5.45, up: 5.4 };
const QUIET = 3.2, CLIMB = 12.5;
const UNDER = [
  // seconds after the water has the lens: place, look, lens
  [0, 97, -58, 12, 60, -16, 0, 66],
  [1.2, 103, -58, 11, 78, -18, 0, 68],
  [2.2, 111, -57, 16, 100, -18, -2, 68],
  [3.2, 126, -48, 42, 122, -12, -2, 64],
  [4.5, 158, -17, 116, 142, 4, 6, 56],
  [5.4, 176, 1.3, 172, 148, 15, 10, 48],
  [6.7, 200, 7.0, 250, 190, 18, 20, 39],
];
