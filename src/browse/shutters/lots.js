// A plot of land beside each row of shutters, and on it the small building of whichever
// problem in that row is being looked at. These are the nine of the home page (src/v2/city):
// solid blocks that jump, stretch and sink until they are the next building.
//
// One drawing context that is not on the page draws all three, and each picture is copied to
// the canvas in its own row. So a plot travels with its row, and one where nothing moves costs
// nothing.
import { Plots, PITCH, NINE } from '../../v2/city/plots.js';
import { context, shape, texture, params } from '../../v2/lib/gl.js';
import { every, clamp, drawing, after, FEEL } from '../springs.js';

const APART = 1.12, ROOM = [7.4, 5.6]; // how far apart the plots lie when they are drawn one at a time, and how much ground a picture of one shows
const LARGE = { store: new URL('../../v2/city/plates/store-s.webp', import.meta.url).href, tanjore: new URL('../../v2/city/plates/tanjore-s.webp', import.meta.url).href, crsr: new URL('../../v2/city/plates/crsr-s.webp', import.meta.url).href, woodizm: new URL('../../v2/city/plates/woodizm-s.webp', import.meta.url).href };
const SMALL = { store: new URL('../../v2/city/plates/store-xs.webp', import.meta.url).href, tanjore: new URL('../../v2/city/plates/tanjore-xs.webp', import.meta.url).href, crsr: new URL('../../v2/city/plates/crsr-xs.webp', import.meta.url).href, woodizm: new URL('../../v2/city/plates/woodizm-xs.webp', import.meta.url).href };

// What the plots expect from the city they normally stand in: somewhere to draw, and a map of the shadows.
function land(canvas) {
  const gl = context(canvas, { alpha: true }); if (!gl) return null;
  const shadeSize = 1024, shadeBuf = gl.createFramebuffer();
  const shadeTex = texture(gl, 2, gl.TEXTURE_2D, (t) => {
    gl.texStorage2D(t, 1, gl.DEPTH_COMPONENT24, shadeSize, shadeSize); params(gl, t);
    gl.texParameteri(t, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(t, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadeBuf);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadeTex.t, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { gl, shadeSize, shadeTex, shadeBuf, quad: shape(gl, [[0, 2, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])]]), look: { ground: [0, 0, 0] }, canvas: { width: 1, height: 1, clientHeight: 1 } };
}

// Where nothing can be drawn in 3D: a picture of each building, which is squashed flat and springs up as the next.
const STILL = import.meta.glob('../../v2/city/models/*.webp', { eager: true, query: '?url', import: 'default' });
function stills(hosts) {
  const rows = hosts.map((el) => {
    const i = new Image(); i.alt = ''; i.style.transformOrigin = '50% 88%'; i.style.transform = 'scaleY(0)'; i.onload = () => y.go(1, FEEL.pop); el.append(i);
    const d = drawing(() => { i.style.transform = `scale(${(1 + (1 - y.x) * 0.1).toFixed(3)},${Math.max(0, y.x).toFixed(3)})`; }), y = d.spring(0, FEEL.pop); return { i, y, id: '' };
  });
  const o = { show(row, id) { const r = rows[row]; if (r.id === id) return o; r.id = id; r.y.go(0, FEEL.press); after(0.12, () => { r.i.src = STILL[`../../v2/city/models/${id}.webp`]; }); return o; }, light: () => o, of: (row) => rows[row].id, fit: () => o };
  return o;
}

/** hosts: one element for each row */
export async function lots(hosts, { phone = false, turn = -0.24 } = {}) {
  const cv = document.createElement('canvas'), city = land(cv); if (!city) return stills(hosts);
  const plots = new Plots(city, { phone: true, clear: true });
  const pictures = Object.entries(phone ? SMALL : LARGE).map(async ([n, src]) => { const i = new Image(); i.src = src; await i.decode(); return [n, i]; });
  const [pics] = await Promise.all([Promise.all(pictures), document.fonts.load("560 20px 'DL Wide'"), document.fonts.load("500 20px 'DL Text'")]);
  plots.paint(Object.fromEntries(pics), phone ? 0.62 : 0.8);

  // left: how many seconds it still has to play. It plays its scene once, and again while it is looked at.
  const rows = hosts.map((el, i) => { const c = document.createElement('canvas'); el.append(c); return { el, c, x: c.getContext('2d'), p: plots.plots[i], i, left: 0, seen: false, fresh: false }; });
  let w = 1, h = 1, off = null, looked = -1;
  const draw = (r) => {
    plots.frame({ px: Math.min(w / ROOM[0], h / ROOM[1]) * PITCH, one: r.i, mid: 0.485, turns: [turn, turn, turn], pitch: 0.8 }); plots.pan.set((r.i - 1) * PITCH * APART);
    plots.draw(); r.x.clearRect(0, 0, r.c.width, r.c.height); r.x.drawImage(cv, 0, 0); r.fresh = false;
  };
  const tick = (dt) => {
    if (!plots.ready) return; let busy = false;
    for (const r of rows) {
      const play = r.left > 0 || r.i === looked, dim = Math.abs(r.p.sun.goal - r.p.sun.x) > 0.004;
      if (!r.seen || !r.p.id || !(play || dim || r.fresh)) continue;
      if (play) { r.left -= dt; r.p.step(dt); r.p.slab = (r.p.slab || 0) + (1 - (r.p.slab || 0)) * (1 - Math.exp(-dt * 9)); } else if (dim) r.p.sun.step(dt);
      draw(r); busy = true;
    }
    if (!busy) { off(); off = null; }
  };
  const wake = () => { if (!off) off = every(tick); };
  const o = {
    /** stand this building on the plot of a row; from: where on the plot the change begins, in blocks from its middle */
    show(row, id, from = [0, 2.3]) { const r = rows[row]; if (r.p.id === id) return o; r.p.show(id, from); r.left = NINE[id].again - 0.3; wake(); return o; },
    /** the one that is looked at keeps playing in full light; null lights them all */
    light(row = null) { looked = row === null ? -1 : row; rows.forEach((r) => { r.p.sun.goal = row === null || r.i === row ? 1 : 0.42; }); wake(); return o; },
    of: (row) => rows[row].p.id,
    fit() {
      const k = clamp(window.devicePixelRatio || 1, 1, 2), b = hosts[0]; w = b.clientWidth; h = b.clientHeight; if (!w) return o;
      const W = Math.round(w * k), H = Math.round(h * k); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; Object.assign(city.canvas, { width: W, height: H }); }
      city.canvas.clientHeight = h; rows.forEach((r) => { if (r.c.width !== W || r.c.height !== H) { r.c.width = W; r.c.height = H; } r.fresh = true; }); wake(); return o;
    },
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => { const r = rows.find((q) => q.el === e.target); r.seen = e.isIntersecting; r.fresh = true; if (r.seen) wake(); }), { rootMargin: '60px' }); hosts.forEach((el) => io.observe(el));
  return o.fit();
}
