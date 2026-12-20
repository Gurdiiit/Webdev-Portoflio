// The hero scene: a pile of Gurdit's own components that you can push, floating in front
// of the horizon. Scrolling sorts them by project onto five boards, the boards gather
// into a stack beside the statement, and each board then flies to its card and turns
// over into it. There is no card around the scene: f.panel is only the region it uses.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { World } from './physics.js';
import { seedWorld, GROUPS, BOARD, TALL_BOARD_SCALE } from './partspec.js';
import { buildParts, buildBoards, updateToggle } from './parts.js';

const FOV = 24;
const TAN = Math.tan((FOV * Math.PI) / 360);
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const outBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const smooth = (a, b, t) => { t = clamp01((t - a) / (b - a)); return t * t * (3 - 2 * t); };

const Z = new THREE.Vector3(0, 0, 1);
// The loose parts are drawn a little under full size, so the pile has air around it, and
// smaller again on a tall screen, where the pile shares the first screen with the name.
// The solver keeps its own units; this is only how large its world is shown.
const PILE = { wide: 0.86, tall: 0.74 };

// The stack the boards gather into after they are sorted, front board first. Beside the
// statement it steps up, right and back inside a 12 x 9 box; on a tall screen it climbs
// the panel inside a 9 x 16 box, leaning left and right in turn.
const STACK = {
  wide: { scale: 1.25, at: (i) => [-3 + i * 1.5, -2.2 + i * 1.1] },
  tall: { scale: 1.3, at: (i) => [i % 2 ? 1.3 : -1.3, -5.6 + i * 2.8] },
  dz: 0.9,
};

export class Hero {
  constructor(renderer, assets = {}) {
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 2, 240);
    this.W = 1; this.H = 1; this.k = 0.017; this.D = 36; this.pile = PILE.wide;

    const pmrem = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    this.scene.environmentIntensity = 0.72;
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
    this.key.layers.enable(1);
    this.rim.layers.enable(1);
    this.kick.layers.enable(1);
    this.scene.add(this.key, this.key.target, this.rim, this.kick);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.ShadowMaterial({ opacity: 0.26 }));
    this.wall.receiveShadow = true;
    this.root.add(this.wall);

    const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.boards = buildBoards(anisotropy, assets);
    for (const board of this.boards) {
      board.delay = board.index * 0.06;
      board.pos = new THREE.Vector3();
      board.quat = new THREE.Quaternion();
      board.scale = 1; board.full = 1; board.visible = false; board.layer = 0;
      board.obj.visible = false;
      this.root.add(board.obj);
    }
    const boardOf = Object.fromEntries(this.boards.map((b) => [b.name, b]));

    this.parts = buildParts(anisotropy, assets);
    this.world = new World();
    const bodies = seedWorld(this.world);
    // parts leave the pile project by project, top row first
    const order = this.parts
      .map((p, i) => ({ i, key: GROUPS.indexOf(p.spec.group) * 10 - p.spec.slot[1] + p.spec.slot[0] * 0.22 }))
      .sort((a, b) => a.key - b.key);
    order.forEach((o, rank) => { this.parts[o.i].delay = (rank / (order.length - 1)) * 0.42; });
    for (const part of this.parts) {
      part.body = bodies[part.name];
      part.seed = part.body.seed;
      part.seed2 = part.body.seed2;
      part.board = boardOf[part.spec.group];
      part.layer = 0;
      if (part.toggle) this.toggle = part;
      this.root.add(part.obj);
      part.obj.scale.setScalar(0.0001);
    }

    this.flips = this.boards.map(() => 0);
    // where the bottom edge of each board is on screen, for the captions under them
    this.marks = this.boards.map(() => ({ x: 0, y: 0, w: 0 }));
    this._m = new THREE.Vector3(); this._m2 = new THREE.Vector3();
    this.flying = false;
    this.started = false;
    this.time = 0;
    this.tilt = new THREE.Vector2();
    this.ray = new THREE.Raycaster();
    this.ray.layers.enableAll();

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
    this.pile = tall ? PILE.tall : PILE.wide;
    this.k = Math.max(12.4 / layoutH, 9.4 / Math.max(panelWidth, 1));
    this.D = (this.k * H) / (2 * TAN);
    this.camera.aspect = W / H;
    this.camera.position.set(0, 0, this.D);
    this.camera.near = Math.max(1, this.D - 30);
    this.camera.far = this.D + 40;
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.world.burst(1);
  }

  // Shiva's flip button: a press turns it over.
  get toggled() { return this.toggle.toggle.target > 0.5; }
  setToggle(on) {
    this.toggle.toggle.target = on ? 1 : 0;
  }

  // Is this viewport point on the toggle part?
  overToggle(px, py) {
    this._t.set((px / this.W) * 2 - 1, -((py / this.H) * 2 - 1), 0);
    this.camera.updateMatrixWorld();
    this.toggle.obj.updateWorldMatrix(true, true);
    this.ray.setFromCamera(this._t, this.camera);
    return this.ray.intersectObject(this.toggle.obj, true).length > 0;
  }

  shock(px, py) {
    const x = (px - this.W / 2) * this.k - this.root.position.x;
    const y = -(py - this.H / 2) * this.k - this.root.position.y;
    this.world.shock(x / this.pile, y / this.pile, 1);
  }

  update(dt, f) {
    const { W, H, k, pile } = this;
    const p = f.panel;
    this.time += dt;
    const time = this.time;
    const cx = (p.x + p.w / 2 - W / 2) * k, cy = -(p.y + p.h / 2 - H / 2) * k;
    this.root.position.set(cx, cy, 0);
    const pw = p.w * k, ph = p.h * k;
    const tall = this.tall;
    // room for the sorted boards (a 16 x 9 box, or 9 x 16 on a tall screen) and for the stack (12 x 9)
    const S = Math.max(0.2, tall ? Math.min((pw - 0.8) / 9, (ph - 1.2) / 16) : Math.min((pw - 1.4) / 16, (ph - 1.2) / 9));
    const SK = tall ? S : Math.max(0.2, Math.min((pw - 1.2) / 12, (ph - 1) / 9));
    const stack = tall ? STACK.tall : STACK.wide;

    // pointer, in the pile's own space
    const P = this.world.pointer;
    const lx = (f.pointer.x - W / 2) * k - cx, ly = -(f.pointer.y - H / 2) * k - cy;
    const on = f.pointer.inside && f.A < 0.6 && f.open >= 1;
    const wx = lx / pile, wy = ly / pile;
    if (on && P.on && dt > 0) {
      P.vx = THREE.MathUtils.clamp((wx - P.x) / dt, -22, 22);
      P.vy = THREE.MathUtils.clamp((wy - P.y) / dt, -22, 22);
    } else { P.vx = 0; P.vy = 0; }
    P.x = wx; P.y = wy; P.on = on;

    this.world.pull[0] = tall ? 4.5 : 0.95;
    this.world.pull[1] = tall ? 1.1 : 3.4;
    this.world.pull[2] = 22;
    this.world.bounds[0] = Math.max(2, pw / 2 / pile - 2.2);
    this.world.bounds[1] = Math.max(2, ph / 2 / pile - 1.6);
    if (this.started && f.A < 1) this.world.advance(dt);

    // the storefront faces the viewer and leans a little toward the pointer
    const tx = f.pointer.inside ? THREE.MathUtils.clamp(lx / (pw * 0.5), -1, 1) : 0;
    const ty = f.pointer.inside ? THREE.MathUtils.clamp(ly / (ph * 0.5), -1, 1) : 0;
    const ease = 1 - Math.exp(-dt * 5);
    this.tilt.x += (tx - this.tilt.x) * ease;
    this.tilt.y += (ty - this.tilt.y) * ease;
    this._e.set(Math.atan2(cy, this.D) * 0.85 - this.tilt.y * 0.05, -Math.atan2(cx, this.D) * 0.85 + this.tilt.x * 0.07, 0);
    const gq = this._gq.setFromEuler(this._e);

    const v1 = this._v1, v2 = this._v2, q1 = this._q1, q2 = this._q2, q3 = this._q3;
    const N = inOut(clamp01(f.N || 0)), apart = smooth(0, 0.5, f.N || 0);
    const lift = out3(clamp01(f.R * 2));
    let flying = false;
    let back = 0;

    // the boards: sorted grid, then the stack, then the flight to the cards
    for (const board of this.boards) {
      const i = board.index;
      const L = tall ? board.spec.tall : board.spec.wide;
      const pos = board.pos, quat = board.quat;
      const rise = clamp01((f.A - board.delay) / 0.36);
      const up = out3(rise);
      const full = lerp(S * (tall ? TALL_BOARD_SCALE : 1), stack.scale * SK, N);
      const depth = -i * STACK.dz * SK * apart;
      const K = stack.at(i);
      back = Math.min(back, depth - 0.3 * full);
      pos.set(
        lerp(L[0] * S, K[0] * SK, N),
        lerp(L[1] * S, K[1] * SK, N) - (1 - up) * 1.6,
        depth - (1 - up) * 4 + lift * 0.8,
      );
      pos.applyQuaternion(gq);
      quat.copy(gq);
      if (up < 1) { this._e.set((up - 1) * 0.9, 0, 0); quat.multiply(q3.setFromEuler(this._e)); }
      let scale = full * (rise > 0 ? Math.max(0.0001, outBack(rise)) : 0.0001);
      let size = full;
      let visible = rise > 0, layer = 0, flip = 0;

      const tl = f.tiles[i];
      const t = tl ? tl.t : 0;
      if (t > 0) {
        const e = inOut(t);
        const side = tl.side || 0;
        const land = (tl.w * k) / BOARD.w;
        const target = this._t.set((tl.x + tl.w / 2 - W / 2) * k - cx, -(tl.y + tl.h / 2 - H / 2) * k - cy, 0);
        if (tl.late) {
          // its card is far down the page: the board comes in from the side as the card arrives
          pos.set(side * (W * k * 0.5 + land * BOARD.w * 0.6 + 0.5) - cx, target.y - 1.2, 2.4);
          this._e.set(0.2, side * 1.05, side * 0.28);
          quat.setFromEuler(this._e);
          scale = size = land * 0.84;
        }
        const arc = Math.sin(Math.PI * e);
        pos.lerp(target, e);
        pos.z += arc * (tl.late ? 1.6 : 3.2);
        if (!tl.late) pos.x += arc * side * 1.1;
        scale = lerp(scale, land, e);
        size = lerp(size, land, e);
        flip = Math.PI * smooth(0.6, 1, t);
        quat.slerp(q3.identity(), e);
        this._e.set(arc * 0.45, flip, arc * side * 0.12);
        quat.multiply(q3.setFromEuler(this._e));
        visible = flip < Math.PI / 2;
        layer = 1;
        if (visible) flying = true;
      }
      this.flips[i] = flip;

      board.scale = scale; board.full = size; board.visible = visible;
      const obj = board.obj;
      obj.position.copy(pos);
      obj.quaternion.copy(quat);
      obj.scale.setScalar(scale);
      obj.visible = visible;
      if (layer !== board.layer) {
        board.layer = layer;
        obj.traverse((o) => o.layers.set(layer));
      }
    }

    // the captions under the boards
    this.root.updateMatrixWorld();
    for (const board of this.boards) {
      const m = this.marks[board.index];
      if (!board.visible) { m.w = 0; continue; }
      const a = this._m.set(-BOARD.w / 2, -BOARD.h / 2, 0).applyMatrix4(board.obj.matrixWorld).project(this.camera);
      const b = this._m2.set(BOARD.w / 2, -BOARD.h / 2, 0).applyMatrix4(board.obj.matrixWorld).project(this.camera);
      m.x = ((a.x + b.x) / 4 + 0.5) * W;
      m.y = (0.5 - (a.y + b.y) / 4) * H;
      m.w = Math.abs(b.x - a.x) * 0.5 * W;
    }

    // the parts: from the pile to their place on their project's board
    for (const part of this.parts) {
      const b = part.body, board = part.board, slot = part.spec.slot;
      const bs = board.full;
      v1.set(b.p[0] * pile, b.p[1] * pile, b.p[2] * pile);
      q1.set(b.q[0], b.q[1], b.q[2], b.q[3]);
      v2.set(slot[0] * bs, slot[1] * bs, (slot[2] + Math.sin(time * 1.1 + part.seed * 6.3) * 0.03) * bs).applyQuaternion(board.quat).add(board.pos);
      q2.setFromAxisAngle(Z, slot[3] || 0).premultiply(board.quat);

      const a = inOut(clamp01((f.A - part.delay) / 0.58));
      const obj = part.obj;
      obj.position.lerpVectors(v1, v2, a);
      obj.position.z += Math.sin(Math.PI * a) * 2.2 * (0.6 + part.seed);
      obj.quaternion.slerpQuaternions(q1, q2, a);
      obj.scale.setScalar(lerp(pile, bs * slot[4], a) * outBack(clamp01(f.open * 1.5 - part.seed * 0.4)));
      obj.visible = a < 1 || board.visible;
      const layer = a >= 1 ? board.layer : 0;
      if (layer !== part.layer) {
        part.layer = layer;
        obj.traverse((o) => o.layers.set(layer));
      }
    }
    this.flying = flying;

    updateToggle(this.toggle.toggle, dt);

    // The boards lie on a wall that only shows as their shadows. The loose pile has no
    // wall: it floats in front of the horizon, so the wall arrives as the horizon docks.
    const A = inOut(clamp01(f.A));
    const dock = f.dock === undefined ? 1 : f.dock;
    this.wall.position.z = Math.min(lerp(-3.4, -0.36 * S, A), back - 0.25);
    this.wall.quaternion.copy(gq);
    this.wall.material.opacity = lerp(0.26, 0.17, N) * smooth(0.45, 1, dock);
    this.wall.visible = dock > 0.45;
    this.key.position.set(cx - 7, cy + 10, 16);
    this.key.target.position.set(cx, cy, 0);
    this.key.target.updateMatrixWorld();
    this.swing(cx, cy, dock);
  }

  // The cool edge light is the moon. While the line is a horizon it comes up from under
  // the pile; as the line rises into the header it swings round to where the boards are lit from.
  swing(cx, cy, dock) {
    this.rim.position.set(cx + lerp(1.5, 9, dock), cy + lerp(-11, -5, dock), lerp(1.5, 7, dock));
    this.rim.intensity = lerp(2.1, 1.35, dock);
    this.kick.position.set(cx + lerp(-7, -10, dock), cy + lerp(-6, 6, dock), lerp(-1, 5, dock));
    this.kick.intensity = lerp(1.0, 0.7, dock);
    this.key.intensity = lerp(2.0, 2.3, dock);
  }

  render(f) {
    const r = this.renderer, p = f.panel, H = this.H;
    const seen = p.y + p.h > 0 && p.y < H && f.open > 0;
    if (seen) {
      this.camera.layers.set(0);
      r.shadowMap.needsUpdate = true;
      r.render(this.scene, this.camera);
    }
    if (this.flying) {
      // boards in flight are lit from over the middle of the screen and shade themselves
      this.key.position.set(-7, 10, 16);
      this.key.target.position.set(0, 0, 0);
      this.key.target.updateMatrixWorld();
      this.swing(0, 0, 1);
      this.camera.layers.set(1);
      r.clearDepth();
      r.shadowMap.needsUpdate = true;
      r.render(this.scene, this.camera);
    }
  }
}
