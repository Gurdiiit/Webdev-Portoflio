// The hero scene. The page opens on one button over the horizon: the same part, turned
// over into five shops' materials. As the line rises into the header, five boards swing
// down out of it and their parts push up out of them. The boards gather into a stack,
// the stack drops, and every work card then gets its board the same way: it swings down
// from the card's top edge and turns over into the site. A sixth, blank button waits at
// the contact form. Everything hangs, swings and turns; nothing flies across the page.
//
// The site is also built with another opening (__GROUP__, see group.js): all the parts
// start as one loose group over the horizon and settle onto the boards. From the moment
// they have settled the two are the same.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BOARD, TALL_BOARD_SCALE, FACES } from './partspec.js';
import { buildParts, buildBoards, buildBlank, updateToggle } from './parts.js';
import { Group, outBack } from './group.js';
import { Spring, squash } from '../spring.js';

const FOV = 24;
const TAN = Math.tan((FOV * Math.PI) / 360);
const EDGE_ON = 1.52; // a tile hanging from a line, seen as a line itself
const clamp = (t, a, b) => Math.min(b, Math.max(a, t));
const clamp01 = (t) => clamp(t, 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a, b, t) => { t = clamp01((t - a) / (b - a)); return t * t * (3 - 2 * t); };
// arrives a touch past its place and comes back, like something with weight on a hinge
const settle = (t) => { const c = 1.15; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

const Z = new THREE.Vector3(0, 0, 1);
const TURN = 0.95; // seconds for the button to turn over
const TURN_MID = 0.42; // the share of that at which it is edge-on

// The stack the boards gather into, front board first. Beside the statement it steps up,
// right and back inside a 12 x 9 box; on a tall screen it climbs the panel inside a
// 9 x 16 box, leaning left and right in turn.
const STACK = {
  wide: { scale: 1.25, at: (i) => [-3 + i * 1.5, -2.2 + i * 1.1] },
  tall: { scale: 1.3, at: (i) => [i % 2 ? 1.3 : -1.3, -5.6 + i * 2.8] },
  dz: 0.9,
};
// When each board swings out of the line, as shares of the sort: the row nearest the
// horizon first, then upward with the line, left to right inside a row.
const ROWS = {
  wide: { row: [1, 1, 1, 0, 0], col: [0, 1, 2, 0, 1], step: 0.3 },
  tall: { row: [2, 2, 1, 1, 0], col: [0, 1, 0, 1, 0], step: 0.2 },
};
const SWING = 0.44; // how long one board takes to swing flat
// On a phone the boards leave the group on their own time (see `send`): seconds before each
// one lets go, and before each comes back. The first grows into the tile in front of you
// while the rest drop away from behind it, the bottom row first.
const LEAVE = [0.05, 0.075, 0.05, 0.025, 0], RETURN = [0, 0.01, 0.05, 0.09, 0.13];
const HOP = 0.8; // a dropped board jumps a little before it falls, in its own drops per second
const PULL = 22; // and then gathers speed, in drops per second squared
const LEAN = [0, 0.1, -0.13, 0.12, -0.08]; // how far each has turned by the time it is gone

export class Hero {
  constructor(renderer, assets = {}) {
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 2, 240);
    this.W = 1; this.H = 1; this.k = 0.017; this.D = 36;

    const pmrem = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    pmrem.dispose();

    this.key = new THREE.DirectionalLight(0xffffff, 2.3);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    const sc = this.key.shadow.camera;
    sc.left = -19; sc.right = 19; sc.top = 13; sc.bottom = -13; sc.near = 1; sc.far = 80;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.04;
    this.key.shadow.radius = 7;
    this.key.shadow.blurSamples = 14;
    // two edge lights carry the page's moonlight onto the parts: the cool white from the
    // lower right, the warm white from the upper left
    this.rim = new THREE.DirectionalLight(0xd7deff, 1.35);
    this.kick = new THREE.DirectionalLight(0xffeadb, 0.7);
    for (const light of [this.key, this.rim, this.kick]) { light.layers.enable(1); light.layers.enable(2); }
    this.scene.add(this.key, this.key.target, this.rim, this.kick);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.ShadowMaterial({ opacity: 0.26 }));
    this.wall.receiveShadow = true;
    this.root.add(this.wall);

    this.veil = horizonMask();
    this.scene.add(this.veil);

    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.boards = buildBoards(anisotropy, assets);
    for (const board of this.boards) {
      board.pos = new THREE.Vector3();
      board.quat = new THREE.Quaternion();
      board.full = 1; board.visible = false; board.layer = 0; board.flat = 0;
      board.sx = board.sy = 1; // squash and stretch
      // its flight on a phone: how far it has dropped, how far it is into its tile, how far
      // it has turned over there, and the squash as it lands
      board.trip = { told: false, clock: 9, drop: new Spring('land'), tile: new Spring('land'), turn: new Spring('turn'), hit: new Spring('tap') };
      board.now = { scale: 1, flip: 0, layer: 0, visible: false };
      board.obj.visible = false;
      this.root.add(board.obj);
    }
    const boardOf = Object.fromEntries(this.boards.map((b) => [b.name, b]));

    this.parts = buildParts(anisotropy, assets);
    for (const board of this.boards) {
      // parts push up out of a board from its top left to its bottom right
      this.parts.filter((p) => p.spec.group === board.name)
        .sort((a, b) => (a.spec.slot[0] - a.spec.slot[1] * 1.6) - (b.spec.slot[0] - b.spec.slot[1] * 1.6))
        .forEach((p, rank) => { p.rank = rank; });
    }
    for (const part of this.parts) {
      part.board = boardOf[part.spec.group];
      part.layer = 0;
      part.up = 0; part.speed = 0; // how far out of its board it is
      if (part.toggle) this.toggle = part;
      this.root.add(part.obj);
      part.obj.visible = false;
    }

    if (__GROUP__) this.group = new Group(this);

    // the button the page opens on, and which of its five faces is up
    this.faces = FACES.map((name) => this.parts.find((p) => p.name === name));
    this.face = 0;
    this.turn = null;
    this.press = 0;
    this.onFace = null;

    // the sixth one
    this.blank = buildBlank(anisotropy);
    this.blank.obj.traverse((o) => o.layers.set(2));
    this.blank.obj.visible = false;
    this.blank.roll = 1;
    this.scene.add(this.blank.obj);

    this.flips = this.boards.map(() => 0);
    // where each board is on screen: the captions sit under them, and a press opens one
    this.marks = this.boards.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
    this.ripples = [];
    this.away = -1; // the board that is out as a project page
    this.flying = false;
    this.time = 0;
    this.tilt = new THREE.Vector2();

    this._m = new THREE.Vector3(); this._m2 = new THREE.Vector3();
    this._v1 = new THREE.Vector3(); this._v2 = new THREE.Vector3(); this._t = new THREE.Vector3();
    this._q1 = new THREE.Quaternion(); this._q2 = new THREE.Quaternion(); this._q3 = new THREE.Quaternion();
    this._gq = new THREE.Quaternion(); this._e = new THREE.Euler();
  }

  // A phone gets a smaller, cheaper shadow. Set before the first frame is drawn.
  setQuality(small) {
    if (this.small === small) return;
    this.small = small;
    const s = this.key.shadow;
    s.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    s.radius = small ? 5 : 7;
    s.blurSamples = small ? 8 : 14;
    if (s.map) { s.map.dispose(); s.map = null; }
    if (s.mapPass) { s.mapPass.dispose(); s.mapPass = null; }
  }

  setSize(W, H, panelWidth, tall = false, layoutH = H) {
    this.W = W; this.H = H; this.tall = tall;
    this.k = Math.max(12.4 / layoutH, 9.4 / Math.max(panelWidth, 1));
    this.D = (this.k * H) / (2 * TAN);
    this.camera.aspect = W / H;
    this.camera.position.set(0, 0, this.D);
    this.camera.near = Math.max(1, this.D - 30);
    this.camera.far = this.D + 40;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(); // it never moves again, so where the boards land on screen can be read from it
  }

  // Shiva's flip button: a press turns it over.
  get toggled() { return this.toggle.toggle.target > 0.5; }
  setToggle(on) { this.toggle.toggle.target = on ? 1 : 0; }

  // Turn the button over to the next shop's.
  next() {
    if (this.turn) return false;
    this.turn = { t: 0, to: (this.face + 1) % this.faces.length };
    return true;
  }

  // The height of the button as it is drawn, for a given width, in the same units.
  faceHeight(w) { const s = this.faces[0].spec; return (w * s.h) / s.w; }

  // A press on the boards runs outward through their parts.
  ripple(px, py) { this.ripples.push({ x: px, y: py, t: 0 }); }

  // Which board is under this point of the screen, while they rest.
  boardAt(px, py) {
    return this.marks.findIndex((m) => m.w > 40 && Math.abs(px - m.x) < m.w / 2 && py < m.y && py > m.y - m.h);
  }

  // Hang a tile from a line: `hinge` is the middle of its top edge, `flat` runs from 0,
  // edge-on, to 1, facing the way `facing` does. It goes a little past flat and settles.
  hang(tile, hinge, scale, flat, facing) {
    const angle = (1 - settle(clamp01(flat))) * EDGE_ON;
    tile.quat.copy(facing).multiply(this._q3.setFromEuler(this._e.set(angle, 0, 0)));
    tile.pos.set(0, (-BOARD.h / 2) * scale, 0).applyQuaternion(tile.quat).add(hinge);
  }

  // A phone's boards, once the page says so. The first grows out of the group into the tile
  // under the heading and turns over into its site; the others hop, drop off the bottom of
  // the screen, and swing down from the top edge of their own tiles as those come up. The
  // scroll only says when. Springs do the rest, so it takes the same short time however the
  // page is scrolled, and can be turned round at any moment without a jolt.
  // `now` comes in as the board rests in the group, and goes out as it should be drawn.
  send(board, dt, f, card, now, toX, toY) {
    const { trip, pos, quat, index: i } = board, { drop, tile, turn, hit } = trip, { k } = this;
    const q = this._q3, e = this._e, size = (card.w * k) / BOARD.w;
    const straight = i === 0 && f.shared;
    if (f.handed !== trip.told) { trip.told = f.handed; trip.clock = 0; }
    trip.clock += dt;
    // one thing in front at a time: the first turns over once the others are out of its way,
    // and they come back up once it has its own face to them again
    const lead = this.boards[0].trip;
    const clear = this.boards.every((b) => !b.index || b.trip.drop.x > 0.7);
    if (!trip.told && !straight && f.shared && lead.turn.x > 0.45) trip.clock = 0;
    const go = trip.told ? trip.clock >= LEAVE[i] : trip.clock < RETURN[i];
    board.sx = board.sy = 1;

    // out of sight it is simply where it should be
    if (card.gone || !trip.told) {
      const there = trip.told && (straight || card.y < 0) ? 1 : 0;
      if (card.gone || !straight) { tile.set(there); turn.set(there); hit.set(0); }
    }

    if (straight) {
      // on the way back it shows its face again before it lets go of the tile
      const was = tile.x, a = tile.step(dt, go || turn.x > 0.6 ? 1 : 0);
      turn.step(dt, go && clear && (a > 0.9 || turn.x > 0) ? 1 : 0);
      if (was < 1 && a >= 1) hit.v -= Math.min(1.8, tile.v * 0.2);
      const s = hit.step(dt, 0), m = clamp01(a);
      if (a !== 0) {
        this._m.set(toX(card.x + card.w / 2), toY(card.y + card.h / 2), 0);
        pos.lerp(this._m, a);
        pos.z += Math.sin(Math.PI * m) * 1.6;
        // it leans back into its speed and comes level as it arrives
        quat.slerp(this._q2.identity(), m).multiply(q.setFromEuler(e.set(clamp(-tile.v * 0.05, -0.34, 0.34), 0, 0)));
        now.scale = lerp(now.scale, size, a);
        if (a > 0.25) now.layer = 1;
        [board.sx, board.sy] = squash(s);
      }
    } else {
      if (f.panel.y + f.panel.h < 0) drop.set(1);
      else if (trip.told) {
        if (go && drop.x < 1) {
          if (!drop.x && !drop.v) drop.v = -HOP;
          drop.v += PULL * dt;
          drop.x = Math.min(1, drop.x + drop.v * dt);
        }
      } else if (!go) { if (drop.x >= 1) drop.set(1); drop.step(dt, 0); }

      const u = drop.x;
      if (u !== 0) {
        const m = clamp01(u);
        pos.x = lerp(pos.x, toX(card.x + card.w / 2), m * 0.3);
        pos.y = lerp(pos.y, toY(this.H) - BOARD.h * now.scale * 0.65, u);
        pos.z += m * 1.5;
        quat.multiply(q.setFromEuler(e.set(-0.5 * m, 0, LEAN[i] * m)));
        [board.sx, board.sy] = squash(clamp(drop.v * 0.02, -0.04, 0.09));
        if (u >= 1) now.visible = false;
      }

      // at its tile, once it is away from the group
      const called = card.called && u >= 1;
      const a = tile.step(dt, called ? 1 : 0);
      turn.step(dt, called && a > 0.7 ? 1 : 0);
      if (a > 0) {
        quat.setFromEuler(e.set((1 - a) * EDGE_ON, 0, 0));
        pos.set(0, (-BOARD.h / 2) * size, 0).applyQuaternion(quat);
        pos.x += toX(card.x + card.w / 2); pos.y += toY(card.y);
        now.scale = size; now.layer = 1; now.visible = true;
        board.sx = board.sy = 1;
      }
    }

    now.flip = Math.PI * turn.x;
    if (now.flip) {
      quat.multiply(q.setFromEuler(e.set(0, now.flip, 0)));
      pos.z += Math.sin(clamp(now.flip, 0, Math.PI)) * 0.6;
      if (now.flip >= Math.PI / 2) now.visible = false;
    }
    // what the page needs to know: 1 once the site is square on, and how far it swung past
    card.t = turn.x === 1 && turn.still ? 1 : turn.x > 0 ? 0.5 : 0;
    card.past = turn.x - 1;
  }

  update(dt, f) {
    const { W, H, k } = this;
    const p = f.panel;
    this.time += dt;
    const time = this.time;
    const cx = (p.x + p.w / 2 - W / 2) * k, cy = -(p.y + p.h / 2 - H / 2) * k;
    this.root.position.set(cx, cy, 0);
    const pw = p.w * k, ph = p.h * k;
    const tall = this.tall;
    // room for the boards (a 16 x 9 box, or 9 x 16 on a tall screen) and for the stack (12 x 9)
    // (on a phone the three rows fill the room under the heading, about 11.6 high with captions)
    const S = Math.max(0.2, tall ? Math.min((pw - (f.phone ? 0.3 : 0.8)) / 9, f.phone ? ph / 11.6 : (ph - 1.2) / 16) : Math.min((pw - 1.4) / 16, (ph - 1.2) / 9));
    const SK = tall ? S : Math.max(0.2, Math.min((pw - 1.2) / 12, (ph - 1) / 9));
    const stack = tall ? STACK.tall : STACK.wide;
    const rows = tall ? ROWS.tall : ROWS.wide;
    const toX = (x) => (x - W / 2) * k - cx, toY = (y) => -(y - H / 2) * k - cy;

    // everything faces the viewer and leans a little toward the pointer
    const lx = toX(f.pointer.x), ly = toY(f.pointer.y);
    const tx = f.pointer.inside ? THREE.MathUtils.clamp(lx / (pw * 0.5), -1, 1) : 0;
    const ty = f.pointer.inside ? THREE.MathUtils.clamp(ly / (ph * 0.5), -1, 1) : 0;
    const ease = 1 - Math.exp(-dt * 5);
    this.tilt.x += (tx - this.tilt.x) * ease;
    this.tilt.y += (ty - this.tilt.y) * ease;
    this._e.set(Math.atan2(cy, this.D) * 0.85 - this.tilt.y * 0.05, -Math.atan2(cx, this.D) * 0.85 + this.tilt.x * 0.07, 0);
    const gq = this._gq.setFromEuler(this._e);

    const v1 = this._v1, v2 = this._v2, q1 = this._q1, q2 = this._q2, q3 = this._q3, hinge = this._t;
    const gathered = clamp01(f.N || 0), apart = smooth(0, 0.5, gathered);
    const lineY = toY(f.lineY);
    let flying = false, grouped = false;
    let back = 0;

    if (__GROUP__ && f.A < 1) this.group.update(dt, f, pw, ph, lx, ly);

    // ----- the boards -----
    for (const board of this.boards) {
      const i = board.index;
      const L = tall ? board.spec.tall : board.spec.wide;
      const { pos, quat } = board;
      const full = S * (tall ? TALL_BOARD_SCALE : 1);
      board.start = rows.row[i] * rows.step + rows.col[i] * 0.05;
      board.flat = clamp01((f.A - board.start) / SWING);
      let visible = board.flat > 0.001, layer = 0, flip = 0, scale = full;

      // out of the line: its top edge lets go of the light and finds its place
      const top = L[1] * S + (BOARD.h / 2) * full;
      hinge.set(L[0] * S, lerp(lineY, top, inOut(clamp01(board.flat * 1.25))), 0).applyQuaternion(gq);
      this.hang(board, hinge, full, board.flat, gq);

      // under the loose group a board comes up in its own place, for the parts to settle onto
      if (__GROUP__) {
        const rise = clamp01((f.A - i * 0.06) / 0.36), up = 1 - Math.pow(1 - rise, 3);
        board.flat = rise;
        visible = rise > 0;
        scale = full * Math.max(0.0001, outBack(rise));
        pos.set(L[0] * S, L[1] * S - (1 - up) * 1.6, -(1 - up) * 4).applyQuaternion(gq);
        quat.copy(gq).multiply(q3.setFromEuler(this._e.set((up - 1) * 0.9, 0, 0)));
      }

      // into the stack, one after another
      const n = inOut(clamp01(gathered * 1.28 - i * 0.07));
      if (n > 0) {
        const K = stack.at(i);
        scale = lerp(full, stack.scale * SK, n);
        v1.set(K[0] * SK, K[1] * SK, -i * STACK.dz * SK * apart).applyQuaternion(gq);
        pos.lerp(v1, n);
        pos.z += Math.sin(Math.PI * n) * 0.9;
        back = Math.min(back, -i * STACK.dz * SK * apart - 0.3 * scale);
      }

      const card = f.tiles[i];
      if (f.phone && card) {
        const now = board.now;
        now.scale = scale; now.flip = 0; now.layer = 0; now.visible = visible;
        this.send(board, dt, f, card, now, toX, toY);
        ({ scale, flip, layer, visible } = now);
        if (visible && layer) flying = true;
      }

      // the stack drops out of the bottom of the screen, each board toward its own card
      const drop = clamp01((f.R - i * 0.1) / 0.56);
      if (drop > 0) {
        const e = drop * drop;
        if (card) pos.x = lerp(pos.x, toX(card.x + card.w / 2), e * 0.7);
        pos.y -= e * (H * k * 0.62 + BOARD.h * scale);
        pos.z += e * 1.5;
        quat.multiply(q3.setFromEuler(this._e.set(-0.5 * e, 0, 0)));
        if (drop >= 1) visible = false;
      }

      // at its card: it swings down from the card's top edge, then turns over into the site
      const t = card && !f.phone ? card.t : 0;
      if (t > 0) {
        scale = (card.w * k) / BOARD.w;
        hinge.set(toX(card.x + card.w / 2), toY(card.y), 0);
        this.hang(board, hinge, scale, t / 0.32, q1.identity());
        flip = Math.PI * smooth(0.12, 1, t);
        if (flip > 0) {
          quat.multiply(q3.setFromEuler(this._e.set(0, flip, 0)));
          pos.z += Math.sin(flip) * 0.6;
        }
        visible = flip < Math.PI / 2;
        layer = 1;
        if (visible) flying = true;
      }
      this.flips[i] = flip;

      if (i === this.away) visible = false;
      if (visible && !layer) grouped = true;
      board.full = scale; board.visible = visible;
      const obj = board.obj;
      obj.position.copy(pos);
      obj.quaternion.copy(quat);
      obj.scale.set(scale * board.sx, scale * board.sy, scale);
      obj.visible = visible;
      if (layer !== board.layer) {
        board.layer = layer;
        obj.traverse((o) => o.layers.set(layer));
      }
    }

    // where the boards are on screen
    this.root.updateMatrixWorld();
    for (const board of this.boards) {
      const m = this.marks[board.index];
      if (!board.visible) { if (board.index !== this.away) m.w = 0; continue; }
      const a = this._m.set(-BOARD.w / 2, -BOARD.h / 2, 0).applyMatrix4(board.obj.matrixWorld).project(this.camera);
      const b = this._m2.set(BOARD.w / 2, -BOARD.h / 2, 0).applyMatrix4(board.obj.matrixWorld).project(this.camera);
      m.x = ((a.x + b.x) / 4 + 0.5) * W;
      m.y = (0.5 - (a.y + b.y) / 4) * H;
      m.w = Math.abs(b.x - a.x) * 0.5 * W;
      m.h = (m.w * BOARD.h) / BOARD.w;
    }

    // ----- the button in the sky -----
    if (this.turn) {
      const before = this.turn.t;
      this.turn.t = Math.min(1, before + dt / TURN);
      if (before < TURN_MID && this.turn.t >= TURN_MID) { this.face = this.turn.to; if (this.onFace) this.onFace(this.face); }
      if (this.turn.t >= 1) this.turn = null;
    }
    this.press *= Math.exp(-dt * 9);
    const sky = f.sky;
    const shown = this.faces[this.face];
    const rise = f.rise === undefined ? 1 : f.rise;
    // where it hangs: clear of the horizon, or still behind it
    const skyScale = (sky.w * k) / shown.spec.w;
    const skyH = shown.spec.h * skyScale;
    const spin = this.turn ? turnAngle(this.turn.t) : 0;
    v1.set(toX(sky.x), lerp(lineY - skyH * 1.1, toY(sky.y), rise) + Math.sin(time * 0.9) * 0.05 * rise, 1.2 - this.press * 0.5);
    q1.setFromEuler(this._e.set(
      0.1 - this.tilt.y * 0.22 + Math.sin(time * 0.6) * 0.03 - (1 - rise) * 1.15,
      -0.3 + this.tilt.x * 0.42 + Math.sin(time * 0.43) * 0.05,
      0.02,
    ));
    if (spin) q1.multiply(q3.setFromEuler(this._e.set(spin, 0, 0)));

    // ----- the parts -----
    for (const r of this.ripples) r.t += dt;
    this.ripples = this.ripples.filter((r) => r.t < 1.2);
    const playful = f.A >= 1 && gathered < 0.02;
    const steps = Math.max(1, Math.ceil(dt / 0.012)), h = dt / steps;
    for (const part of this.parts) {
      const { board, spec } = part;
      const { slot } = spec;
      const bs = board.full, bx = bs * board.sx, by = bs * board.sy;

      // a part clicks up out of its board once the board is nearly flat. The scroll only
      // says when: the click itself is a spring, so it lands the same at any scroll speed
      const out = __GROUP__ || f.A >= Math.min(0.995, board.start + SWING * 0.74 + part.rank * 0.018);
      let near = 0, nx = 0, ny = 0;
      v2.set(slot[0] * bx, slot[1] * by, 0).applyQuaternion(board.quat).add(board.pos);
      if (playful && f.pointer.inside) {
        nx = (lx - v2.x) / 1.5; ny = (ly - v2.y) / 1.5;
        near = Math.exp(-(nx * nx + ny * ny));
      }
      const goal = out ? 1 + near * 0.7 : 0;
      for (let s = 0; s < steps; s++) {
        part.speed += ((goal - part.up) * 300 - part.speed * 19) * h;
        part.up += part.speed * h;
      }
      if (!out && part.up < 0.002) { part.up = 0; part.speed = 0; }
      let wave = 0;
      for (const r of this.ripples) {
        const d = Math.hypot(toX(r.x) - v2.x, toY(r.y) - v2.y);
        const q = (d - r.t * 13) / 1.1;
        wave += Math.exp(-q * q) * Math.exp(-r.t * 2.2);
      }

      v2.set(slot[0] * bx, slot[1] * by, (lerp(-0.5, slot[2], part.up) - wave * 0.34) * bs).applyQuaternion(board.quat).add(board.pos);
      q2.setFromAxisAngle(Z, slot[3] || 0).premultiply(board.quat);
      if (near > 0.01) q2.multiply(q3.setFromEuler(this._e.set(-ny * near * 0.34, nx * near * 0.34, 0)));

      const obj = part.obj;
      let visible = board.visible && part.up > 0.02;
      if (__GROUP__ && f.A < 1) {
        // out of the group and onto its own shop's board, in an arc toward the viewer
        const size = S * (tall ? TALL_BOARD_SCALE : 1), a = inOut(clamp01((f.A - part.delay) / 0.58));
        this.group.at(part, v1, q1);
        v2.set(slot[0], slot[1], slot[2]).multiplyScalar(size).applyQuaternion(board.quat).add(board.pos);
        obj.position.lerpVectors(v1, v2, a);
        obj.position.z += Math.sin(Math.PI * a) * 2.2 * (0.6 + part.body.seed);
        obj.quaternion.slerpQuaternions(q1, q2, a);
        obj.scale.setScalar(Math.max(0.0001, lerp(this.group.scale, size * slot[4], a) * outBack(clamp01(f.grow * 1.5 - part.body.seed * 0.4))));
        visible = f.grow > 0;
      } else if (part === shown && f.A < 1) {
        // the one in the sky goes to its place on its own shop's board
        const land = board.start + SWING * 0.96;
        const a = inOut(clamp01((f.A - Math.max(0, land - 0.46)) / 0.46));
        obj.position.lerpVectors(v1, v2, a);
        obj.position.z += Math.sin(Math.PI * a) * 1.6;
        obj.quaternion.slerpQuaternions(q1, q2, a);
        obj.scale.setScalar(lerp(skyScale, bs * slot[4], a));
        if (a < 1) { part.up = 1; part.speed = 0; }
        visible = rise > 0;
      } else {
        obj.position.copy(v2);
        obj.quaternion.copy(q2);
        obj.scale.set(bx * slot[4], by * slot[4], bs * slot[4]);
      }
      obj.visible = visible;
      if (board.layer !== part.layer) {
        part.layer = board.layer;
        obj.traverse((o) => o.layers.set(board.layer));
      }
    }
    this.flying = flying; this.grouped = grouped;
    // on a phone: every board is back in the group, near enough for its caption
    this.home = this.boards.every((b) => Math.abs(b.trip.drop.x) + Math.abs(b.trip.tile.x) < 0.06);
    this.inSky = f.A < 1 && (__GROUP__ ? f.grow > 0 : rise > 0);

    updateToggle(this.toggle.toggle, dt);

    // while the button rises, the horizon it comes from behind hides what is under it
    this.veil.visible = !__GROUP__ && rise < 1 && f.horizon.on;
    if (this.veil.visible) {
      const u = this.veil.material.uniforms;
      u.uRes.value.set(W, H); u.uY.value = f.horizon.y; u.uSag.value = f.horizon.sag;
    }

    // ----- the sixth button, at the contact form -----
    this.updateBlank(dt, f, time);

    // ----- the light -----
    // The boards lie on a wall that only shows as their shadows. The button in the sky has
    // none, so nothing is cast until the first board is out.
    const sorted = smooth(0, 0.3, f.A);
    const dock = f.dock === undefined ? 1 : f.dock;
    this.lit = f.lit === undefined ? 1 : f.lit;
    this.wall.position.z = Math.min(-0.36 * S, back - 0.25);
    this.wall.quaternion.copy(gq);
    this.wall.material.opacity = lerp(0.26, 0.17, gathered) * sorted;
    this.wall.visible = f.A > 0;
    this.key.shadow.intensity = sorted;
    this.shade = f.A > 0 || !this.key.shadow.map;
    if (__GROUP__) {
      // the loose parts shade one another from the start; their wall comes with the boards.
      // While they only float, every second frame is often enough to redraw their shadows
      this.key.shadow.intensity = 1;
      this.odd = !this.odd;
      this.shade = f.A > 0 || this.odd || !this.key.shadow.map;
      this.wall.position.z = Math.min(lerp(-3.4, -0.36 * S, inOut(clamp01(f.A))), back - 0.25);
      this.wall.material.opacity = lerp(0.26, 0.17, gathered) * smooth(0.45, 1, dock);
      this.wall.visible = dock > 0.45;
    }
    // the boards take their shadows with them: the wall lets go of all of them at once
    if (f.phone) this.wall.material.opacity *= 1 - clamp01(this.boards.reduce((m, b) => Math.max(m, b.trip.drop.x, b.trip.tile.x), 0) * 4);
    this.key.position.set(cx - 11, cy + 13, 15);
    this.key.target.position.set(cx, cy, 0);
    this.key.target.updateMatrixWorld();
    this.swing(cx, cy, dock, this.lit);
  }

  // The cool edge light is the moon. While the line is a horizon it comes up from under
  // the button; as the line rises into the header it swings round to where the boards are
  // lit from. `lit` is the opening: at 0 only the edge catches the light.
  swing(cx, cy, dock, lit = 1) {
    this.rim.position.set(cx + lerp(1.5, 9, dock), cy + lerp(-11, -5, dock), lerp(1.5, 7, dock));
    this.rim.intensity = lerp(2.1, 1.35, dock) * lerp(1.5, 1, lit);
    this.kick.position.set(cx + lerp(-7, -10, dock), cy + lerp(-6, 6, dock), lerp(-1, 5, dock));
    this.kick.intensity = lerp(1.0, 0.7, dock);
    this.key.intensity = lerp(2.0, 2.45, dock) * lit;
    // facing the viewer square on, a board would mirror the room and go pale: less room then
    this.scene.environmentIntensity = lerp(0.72, 0.42, dock) * lerp(0.1, 1, lit);
  }

  // f.blank: { on, x, y, w, rise } in screen pixels. It comes up the way the first one did.
  updateBlank(dt, f, time) {
    const b = this.blank, at = f.blank, { W, H, k } = this;
    b.obj.visible = !!(at && at.on);
    if (!b.obj.visible) return;
    b.roll = Math.min(1, b.roll + dt / 1.1);
    const s = (at.w * k) / b.w, r = at.rise;
    b.x = (at.x - W / 2) * k; b.y = -(at.y - H / 2) * k;
    b.obj.position.set(b.x, b.y - (1 - r) * b.h * s * 1.4 + Math.sin(time * 0.9) * 0.05, 1);
    b.obj.scale.setScalar(s);
    const px = f.pointer.active && f.pointer.mouse ? clamp((f.pointer.x - at.x) / (W * 0.4), -1, 1) : 0;
    const py = f.pointer.active && f.pointer.mouse ? clamp((f.pointer.y - at.y) / (H * 0.5), -1, 1) : 0;
    b.tx = (b.tx || 0) + (px - (b.tx || 0)) * (1 - Math.exp(-dt * 5));
    b.ty = (b.ty || 0) + (py - (b.ty || 0)) * (1 - Math.exp(-dt * 5));
    b.obj.quaternion.setFromEuler(this._e.set(0.1 + b.ty * 0.2 - (1 - r) * 1.2, -0.26 + b.tx * 0.4 + Math.sin(time * 0.43) * 0.05, 0.02));
    if (b.roll < 1) b.obj.quaternion.multiply(this._q3.setFromEuler(this._e.set(Math.PI * 2 * inOut(b.roll), 0, 0)));
    b.lit = smooth(0.35, 1, r);
  }

  // Paint a name on the blank button; turn it over once.
  nameBlank(name) { this.blank.label(name); }
  rollBlank() { if (this.blank.roll >= 1) this.blank.roll = 0; }

  // whether the parts and boards of the hero are on the screen, and whether anything is
  inHero(f) { return f.panel.y + f.panel.h > 0 && f.panel.y < this.H && (this.inSky || (f.phone ? this.grouped : f.A > 0)); }
  shows(f) { return this.inHero(f) || !!this.flying || this.blank.obj.visible; }

  render(f) {
    const r = this.renderer;
    if (this.inHero(f)) {
      this.camera.layers.set(0);
      r.shadowMap.needsUpdate = this.shade;
      r.render(this.scene, this.camera);
    }
    if (this.flying) {
      // boards at their cards are lit from over the middle of the screen and shade themselves
      this.key.shadow.intensity = 1;
      this.key.position.set(-11, 13, 15);
      this.key.target.position.set(0, 0, 0);
      this.key.target.updateMatrixWorld();
      this.swing(0, 0, 1);
      this.camera.layers.set(1);
      r.clearDepth();
      r.shadowMap.needsUpdate = true;
      r.render(this.scene, this.camera);
    }
    if (this.blank.obj.visible) {
      const b = this.blank;
      this.key.shadow.intensity = 0;
      this.key.position.set(b.x - 7, b.y + 10, 16);
      this.key.target.position.set(b.x, b.y, 0);
      this.key.target.updateMatrixWorld();
      this.swing(b.x, b.y, 0, b.lit);
      this.camera.layers.set(2);
      r.clearDepth();
      r.render(this.scene, this.camera);
    }
  }
}

// The turn, as the angle of the face that is up: it tips away until it is edge-on, and
// the next one comes round from the other edge, a touch past level, and settles.
function turnAngle(t) {
  if (t < TURN_MID) return -(Math.PI / 2) * Math.pow(t / TURN_MID, 2.2);
  return (Math.PI / 2) * (1 - settle((t - TURN_MID) / (1 - TURN_MID)));
}

// Everything under the horizon's curve, written into the depth buffer only, so the
// button can come up from behind it. The curve is the one in horizon.js.
function horizonMask() {
  const n = 48, pos = new Float32Array((n + 1) * 2 * 3), index = [];
  for (let i = 0; i <= n; i++) {
    pos.set([(i / n) * 2 - 1, 0, 0, (i / n) * 2 - 1, 1, 0], i * 6);
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uY: { value: 0 }, uSag: { value: 0 } },
    vertexShader: /* glsl */ `
uniform vec2 uRes; uniform float uY; uniform float uSag;
void main() {
  float t = position.x * 0.5 / 0.7;
  float y = position.y > 0.5 ? uRes.y : uY + 1.9 * uSag * t * t - 1.0;
  gl_Position = vec4(position.x, 1.0 - 2.0 * y / uRes.y, -0.999, 1.0);
}`,
    fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }',
    // (depth is only written while the depth test is on, so the test is on and always passes)
    colorWrite: false, depthFunc: THREE.AlwaysDepth, side: THREE.DoubleSide,
  }));
  m.frustumCulled = false;
  m.renderOrder = -10;
  m.visible = false;
  return m;
}
