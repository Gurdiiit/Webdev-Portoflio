// The work cards: one plane per project, drawn where its page element is, each with its
// own material shader. The site itself is a live window the page lays over the middle.
import * as THREE from 'three';
import * as S from './shaders.js';

const MATERIALS = {
  cloth: { vertex: S.clothVertex, fragment: S.clothFragment, seg: 56 },
  clay: { fragment: S.clayFragment },
  glass: { fragment: S.glassFragment },
  steel: { fragment: S.steelFragment },
  resin: { fragment: S.resinFragment },
};

const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const outBack = (t) => 1 + 1.9 * Math.pow(t - 1, 3) + 0.9 * Math.pow(t - 1, 2);

export class Cards {
  constructor(renderer, items) {
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
    this.W = 1; this.H = 1;
    this.time = 0;
    const blank = new THREE.DataTexture(new Uint8Array([40, 40, 46, 255]), 1, 1);
    blank.colorSpace = THREE.SRGBColorSpace;
    blank.needsUpdate = true;
    const loader = new THREE.TextureLoader();
    const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    this.cards = items.map((item, index) => {
      const def = MATERIALS[item.material];
      const uniforms = {
        uSize: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uIn: { value: 0 },
        uHit: { value: 100 },
        uRadius: { value: 24 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uVel: { value: new THREE.Vector2() },
        uShot: { value: blank },
        uInset: { value: new THREE.Vector2(100, 62) },
        uStir: { value: 0.3 },
        uTrail: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, 0, -100)) },
      };
      const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: def.vertex || S.plainVertex,
        fragmentShader: def.fragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, def.seg || 1, def.seg || 1), material);
      mesh.frustumCulled = false;
      mesh.visible = false;
      this.scene.add(mesh);
      const card = {
        index, item, mesh, uniforms, kind: item.material,
        hover: 0, enter: 0, entered: false, landed: false, hitAt: -100,
        last: new THREE.Vector2(0.5, 0.5), dentAt: new THREE.Vector2(1e5, 1e5), dent: 0,
        load: () => new Promise((resolve) => {
          if (card.loading || !item.ground) return resolve();
          card.loading = true;
          loader.load(item.ground, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = aniso;
            uniforms.uShot.value = tex;
            resolve();
          }, undefined, () => resolve());
        }),
      };
      return card;
    });
  }

  setSize(W, H) {
    this.W = W; this.H = H;
    const c = this.camera;
    c.left = -W / 2; c.right = W / 2; c.top = H / 2; c.bottom = -H / 2;
    c.updateProjectionMatrix();
  }

  press(card, x, y, time) {
    card.uniforms.uTrail.value[card.dent % 8].set(x, y, time);
    card.dent++;
  }

  // rects: [{x, y, w, h, t, flip}] in viewport px. t and flip are set for cards a tile lands on.
  update(dt, f) {
    const { W, H } = this;
    this.time += dt;
    const time = this.time;
    for (const card of this.cards) {
      const r = f.cards[card.index];
      const u = card.uniforms;
      const near = r && r.y < H + 200 && r.y + r.h > -200;
      if (!r || !near) { card.mesh.visible = false; continue; }
      if (r.y < H * 1.6) card.load();

      // pointer
      const px = f.pointer.x, py = f.pointer.y;
      const inside = f.pointer.active && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
      card.hover += ((inside ? 1 : 0) - card.hover) * (1 - Math.exp(-dt * 6));
      let mx, my;
      if (inside) {
        mx = (px - r.x) / r.w; my = 1 - (py - r.y) / r.h;
      } else if (card.kind === 'steel') {
        mx = 0.5 + 0.62 * Math.sin(time * 0.5); my = 0.5;
      } else {
        mx = 0.5 + 0.24 * Math.sin(time * 0.45 + card.index * 1.7);
        my = 0.5 + 0.17 * Math.cos(time * 0.37 + card.index * 2.3);
      }
      const follow = 1 - Math.exp(-dt * (inside ? 10 : 2.2));
      const m = u.uMouse.value;
      m.x += (mx - m.x) * follow; m.y += (my - m.y) * follow;
      if (dt > 0) {
        const vx = (m.x - card.last.x) / dt, vy = (m.y - card.last.y) / dt;
        u.uVel.value.x += (vx - u.uVel.value.x) * 0.2;
        u.uVel.value.y += (vy - u.uVel.value.y) * 0.2;
        const speed = Math.hypot(vx, vy);
        u.uStir.value = Math.min(2.6, u.uStir.value + speed * dt * 5) * Math.exp(-dt * 0.7);
        u.uStir.value = Math.max(u.uStir.value, 0.3);
      }
      card.last.copy(m);

      if (card.kind === 'clay' && inside) {
        const lx = (m.x - 0.5) * r.w, ly = (m.y - 0.5) * r.h;
        if (Math.hypot(lx - card.dentAt.x, ly - card.dentAt.y) > r.w * 0.085) {
          card.dentAt.set(lx, ly);
          this.press(card, lx, ly, time);
        }
      }

      // entrance
      let sx = 1, sy = 1, dx = 0, visible = true;
      if (r.t !== undefined) {
        // a tile from the hero lands here and turns over into this card
        visible = r.t >= 1 || r.flip >= Math.PI / 2;
        sx = r.t >= 1 ? 1 : Math.abs(Math.cos(r.flip));
        card.enter = 1;
        if (r.t >= 1 && !card.landed) {
          card.landed = true;
          card.hitAt = time;
          if (card.kind === 'clay') {
            this.press(card, -r.w * 0.36, r.h * 0.33, time);
            this.press(card, r.w * 0.38, -r.h * 0.35, time + 0.08);
          }
        }
        if (r.t < 0.98) card.landed = false;
      } else {
        if (!card.entered && r.y < H * 0.86) card.entered = true;
        if (card.entered) card.enter = Math.min(1, card.enter + dt / 1.5);
        if (card.kind === 'steel') dx = -(1 - outBack(ease(card.enter * 1.6))) * 120;
        if (card.kind === 'clay') { sx = sy = 0.94 + 0.06 * outBack(ease(card.enter * 1.8)); }
        visible = card.enter > 0;
      }

      card.mesh.visible = visible;
      card.mesh.position.set(r.x + r.w / 2 - W / 2 + dx, H / 2 - (r.y + r.h / 2), 0);
      card.mesh.scale.set(r.w * sx, r.h * sy, 1);
      u.uSize.value.set(r.w, r.h);
      u.uRadius.value = r.radius || 24;
      u.uInset.value.set((r.iw || r.w * 0.8) / 2, (r.ih || r.w * 0.5) / 2);
      u.uTime.value = time;
      u.uHover.value = card.hover;
      u.uIn.value = card.enter;
      u.uHit.value = time - card.hitAt;
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
