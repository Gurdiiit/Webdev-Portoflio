// Leaving a page, and coming back to it. Import it once in a page, before anything draws.
//
// Safari keeps the textures and buffers of a page somebody has left until it gets round to tidying
// up. After a few pages an iPhone is paying for all of them at once, and closes the tab. Dropping
// the 3D context is not enough (tried in Safari's engine: 450 MB of textures stayed until the third
// page); each thing has to be deleted by name. So whatever is made here, by our own code or by
// three.js, is written down, and deleted when the page goes.
//
// A page the browser had kept whole for its back button has then lost its pictures, so it is loaded
// again. That is why this is only for phones, tablets and Safari: everywhere else going back is
// instant, and stays so.
const root = document.documentElement, KINDS = ['Texture', 'Renderbuffer', 'Framebuffer', 'Buffer', 'VertexArray', 'Program', 'Shader'];
const P = globalThis.WebGL2RenderingContext?.prototype, here = P && globalThis.WeakRef && ('GestureEvent' in globalThis || matchMedia('(pointer: coarse)').matches);
const made = new WeakMap(), all = new Set(); // context → [kind, thing] of all it has made, and the contexts themselves. Nothing here keeps any of them alive
const note = (name, what) => { try { const was = sessionStorage.getItem(name); if (what !== undefined) sessionStorage.setItem(name, what); return was; } catch { return null; /* a private window */ } };

/** Everything a 3D context holds is given back at once. Also for a canvas that is not needed any more while the page stays. */
export function letGo(gl) {
  for (const [kind, r] of made.get(gl) || []) { const it = r.deref(); if (it) gl[`delete${kind}`](it); }
  made.delete(gl);
  if (gl.canvas) gl.canvas.width = gl.canvas.height = 1;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
}

// ---------------------------------------------------------------- coming back
// Whoever comes back has seen the opening: `is-arriving` on the root element tells the page to stand
// at once. And they stand where they were. Safari looks for that place only once and early, when a
// page whose rows are written by a script is still too short, and then begins at the top.
const how = performance.getEntriesByType('navigation')[0]?.type, places = JSON.parse(note('places') || '{}'), y = places[location.pathname];
if (note('again', '') || how === 'back_forward') root.classList.add('is-arriving');
if (y > 0 && !location.hash && (how === 'reload' || how === 'back_forward')) {
  const end = performance.now() + 2500; let mine = true;
  for (const e of ['touchstart', 'pointerdown', 'wheel', 'keydown']) addEventListener(e, () => { mine = false; }, { once: true, passive: true });
  const look = () => {
    if (!mine || Math.abs(scrollY - y) < 2 || performance.now() > end) return;
    if (root.scrollHeight - innerHeight >= y - 1) scrollTo({ top: y, behavior: 'instant' }); else requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}
addEventListener('pagehide', () => { places[location.pathname] = Math.round(scrollY); note('places', JSON.stringify(places)); });

// ---------------------------------------------------------------- leaving
if (here) {
  for (const kind of KINDS) {
    const make = P[`create${kind}`];
    P[`create${kind}`] = function (...a) {
      const it = make.apply(this, a); if (!it) return it;
      if (!made.has(this)) { made.set(this, []); all.add(new WeakRef(this)); }
      const list = made.get(this); list.push([kind, new WeakRef(it)]);
      if (list.length % 1000 === 0) made.set(this, list.filter(([, r]) => r.deref()));
      return it;
    };
  }
  addEventListener('pagehide', () => {
    for (const r of all) { const gl = r.deref(); if (gl) letGo(gl); }
    for (const c of document.querySelectorAll('canvas')) c.width = c.height = 1;
  });
  addEventListener('pageshow', (e) => { if (e.persisted) { note('again', '1'); location.reload(); } });
}
