// The hero scene: a pile of interface parts that you can push, which assembles
// into a storefront as the page scrolls, then lets its product tiles go.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { World } from './physics.js';
import { seedWorld } from './partspec.js';
import { buildParts, updateToggle } from './parts.js';

const FOV = 24;
const TAN = Math.tan((FOV * Math.PI) / 360);
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out3 = (t) => 1 - Math.pow(1 - t, 3);
const outBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const smooth = (a, b, t) => { t = clamp01((t - a) / (b - a)); return t * t * (3 - 2 * t); };

const Z = new THREE.Vector3(0, 0, 1);

export class Hero {
  constructor(renderer) {
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 2, 240);
    this.W = 1; this.H = 1; this.k = 0.017; this.D = 36;

    const pmrem = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    this.scene.environmentIntensity = 0.8;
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
    this.rim = new THREE.DirectionalLight(0x9d8cff, 1.0);
    this.key.layers.enable(1);
    this.rim.layers.enable(1);
    this.scene.add(this.key, this.key.target, this.rim);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.ShadowMaterial({ opacity: 0.26 }));
    this.wall.receiveShadow = true;
    this.root.add(this.wall);

    this.parts = buildParts(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
    this.world = new World();
    const bodies = seedWorld(this.world);
    const order = this.parts
      .map((p, i) => ({ i, key: -p.spec.wide[1] + p.spec.wide[0] * 0.22 }))
      .sort((a, b) => a.key - b.key);
    order.forEach((o, rank) => { this.parts[o.i].delay = (rank / (order.length - 1)) * 0.42; });
    let tile = 0;
    for (const part of this.parts) {
      part.body = bodies[part.name];
      part.seed = part.body.seed;
      part.seed2 = part.body.seed2;
      part.layer = 0;
      if (part.spec.kind === 'tile') part.tile = tile++;
      if (part.toggle) this.toggle = part;
      this.root.add(part.obj);
      part.obj.scale.setScalar(0.0001);
    }
    this.byName = Object.fromEntries(this.parts.map((p) => [p.name, p]));

    this.flips = [0, 0, 0];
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

  setSize(W, H, panelWidth, tall = false) {
    this.W = W; this.H = H; this.tall = tall;
    this.k = Math.max(12.4 / H, 9.4 / Math.max(panelWidth, 1));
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
    this.world.shock(x, y, 1);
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
    const S = Math.max(0.2, tall ? Math.min((pw - 0.8) / 9, (ph - 1.2) / 16) : Math.min((pw - 1.4) / 16, (ph - 1.2) / 9));

    // pointer, in the pile's own space
    const P = this.world.pointer;
    const lx = (f.pointer.x - W / 2) * k - cx, ly = -(f.pointer.y - H / 2) * k - cy;
    const on = f.pointer.inside && f.A < 0.6 && f.open >= 1;
    if (on && P.on && dt > 0) {
      P.vx = THREE.MathUtils.clamp((lx - P.x) / dt, -22, 22);
      P.vy = THREE.MathUtils.clamp((ly - P.y) / dt, -22, 22);
    } else { P.vx = 0; P.vy = 0; }
    P.x = lx; P.y = ly; P.on = on;

    this.world.pull[0] = tall ? 4.5 : 0.95;
    this.world.pull[1] = tall ? 1.1 : 3.4;
    this.world.pull[2] = 22;
    this.world.bounds[0] = Math.max(2, pw / 2 - 2.2);
    this.world.bounds[1] = Math.max(2, ph / 2 - 1.6);
    if (this.started && f.A < 1) this.world.advance(dt);

    // the storefront faces the viewer and leans a little toward the pointer
    const tx = f.pointer.inside ? THREE.MathUtils.clamp(lx / (pw * 0.5), -1, 1) : 0;
    const ty = f.pointer.inside ? THREE.MathUtils.clamp(ly / (ph * 0.5), -1, 1) : 0;
    const ease = 1 - Math.exp(-dt * 5);
    this.tilt.x += (tx - this.tilt.x) * ease;
    this.tilt.y += (ty - this.tilt.y) * ease;
    this._e.set(Math.atan2(cy, this.D) * 0.85 - this.tilt.y * 0.05, -Math.atan2(cx, this.D) * 0.85 + this.tilt.x * 0.07, 0);
    const gq = this._gq.setFromEuler(this._e);

    // the cursor part clicks the Buy button every few seconds
    const u = (time % 3.6) / 3.6;
    const reach = smooth(0.5, 0.62, u) - smooth(0.74, 0.9, u);
    const press = smooth(0.62, 0.66, u) - smooth(0.7, 0.78, u);

    const v1 = this._v1, v2 = this._v2, q1 = this._q1, q2 = this._q2, q3 = this._q3;
    let flying = false;

    for (const part of this.parts) {
      const b = part.body;
      const L = tall ? part.spec.tall : part.spec.wide;
      v1.set(b.p[0], b.p[1], b.p[2]);
      q1.set(b.q[0], b.q[1], b.q[2], b.q[3]);

      let sx = L[0], sy = L[1], sz = (L[2] || 0) + Math.sin(time * 1.1 + part.seed * 6.3) * 0.035;
      if (part.name === 'cursor') { sx -= reach * 0.32; sy += reach * 0.2; sz -= press * 0.22; }
      if (part.name === 'buy') sz -= press * 0.16;
      v2.set(sx * S, sy * S, sz * S).applyQuaternion(gq);
      q2.setFromAxisAngle(Z, L[3] || 0).premultiply(gq);

      const a = inOut(clamp01((f.A - part.delay) / 0.58));
      const obj = part.obj;
      obj.position.lerpVectors(v1, v2, a);
      obj.position.z += Math.sin(Math.PI * a) * 2.2 * (0.6 + part.seed);
      obj.quaternion.slerpQuaternions(q1, q2, a);
      let s = lerp(1, S, a) * outBack(clamp01(f.open * 1.5 - part.seed * 0.4));
      let sZ = s;
      let layer = 0;
      let visible = true;

      if (part.tile === undefined) {
        let fall = clamp01(f.R * 1.4 - part.seed2 * 0.4);
        fall *= fall;
        if (fall > 0) {
          obj.position.y -= fall * (ph + 7);
          obj.position.x += (part.seed - 0.5) * fall * 3;
          obj.position.z += fall * 1.5;
          this._e.set(fall * 2.4 * (part.seed - 0.5), fall * 1.5 * (part.seed2 - 0.5), fall * 2.2 * (part.seed2 - 0.5));
          obj.quaternion.multiply(q3.setFromEuler(this._e));
        }
      } else {
        const tl = f.tiles[part.tile];
        const lift = out3(clamp01(f.R * 2));
        obj.position.z += lift * 1.1;
        const t = tl ? tl.t : 0;
        let flip = 0;
        if (t > 0) {
          const e = inOut(t);
          this._t.set((tl.x + tl.w / 2 - W / 2) * k - cx, -(tl.y + tl.h / 2 - H / 2) * k - cy, 0);
          obj.position.lerp(this._t, e);
          const arc = Math.sin(Math.PI * e);
          obj.position.z += arc * 3.2;
          obj.position.x += arc * (1 - part.tile) * 1.1;
          s = lerp(s, (tl.w * k) / part.spec.w, e);
          sZ = lerp(sZ, S, e);
          flip = Math.PI * smooth(0.6, 1, t);
          obj.quaternion.slerp(q3.identity(), e);
          this._e.set(arc * 0.45, flip, arc * (part.tile - 1) * 0.12);
          obj.quaternion.multiply(q3.setFromEuler(this._e));
          visible = flip < Math.PI / 2;
          layer = 1;
          if (visible) flying = true;
        }
        this.flips[part.tile] = flip;
      }

      obj.scale.set(s, s, sZ);
      obj.visible = visible;
      if (layer !== part.layer) {
        part.layer = layer;
        obj.traverse((o) => o.layers.set(layer));
      }
    }
    this.flying = flying;

    updateToggle(this.toggle.toggle, dt);

    const A = inOut(clamp01(f.A));
    this.wall.position.z = lerp(-3.4, -0.36 * S, A);
    this.wall.quaternion.copy(gq);
    this.key.position.set(cx - 7, cy + 10, 16);
    this.key.target.position.set(cx, cy, 0);
    this.key.target.updateMatrixWorld();
    this.rim.position.set(cx + 9, cy - 5, 7);
  }

  render(f, mask) {
    const r = this.renderer, p = f.panel, H = this.H;
    const seen = p.y + p.h > 0 && p.y < H && f.open > 0;
    if (seen) {
      r.setScissorTest(true);
      r.setScissor(p.x + 1, H - p.y - p.h + 1, Math.max(0, p.w - 2), Math.max(0, p.h - 2));
      this.camera.layers.set(0);
      r.shadowMap.needsUpdate = true;
      r.render(this.scene, this.camera);
      mask();
      r.setScissorTest(false);
    }
    if (this.flying) {
      this.camera.layers.set(1);
      r.clearDepth();
      r.render(this.scene, this.camera);
    }
  }
}
