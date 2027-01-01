// A canvas for a scene: sharp on every screen, drawn only while something in it moves and
// only while it can be seen.
// `kind` can be 'webgl2'; where the browser has none, ctx is null and the look draws nothing.
export function stage(root, { size, frame, kind = '2d', most = 3 }) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext(kind, kind === '2d' ? undefined : { alpha: true, antialias: false, depth: false, premultipliedAlpha: true });
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  root.append(canvas);
  let raf = 0, last = 0, seen = true, wide = 0;
  const loop = (now) => {
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now; raf = 0;
    if (frame(dt) && seen) wake();
  };
  const wake = () => { if (!raf && seen && wide) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const fit = () => {
    const w = root.clientWidth, h = root.clientHeight, dpr = Math.min(most, window.devicePixelRatio || 1);
    if (!w || (w === wide && canvas.height === Math.round(h * dpr))) return;
    wide = w;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    size(w, h, dpr);
    wake();
  };
  const grown = new ResizeObserver(fit), watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
  grown.observe(root); watch.observe(root);
  return { canvas, ctx, wake, gone() { cancelAnimationFrame(raf); grown.disconnect(); watch.disconnect(); canvas.remove(); } };
}
