// The sky over the street: it goes from night towards morning as you walk.
import { drawing, clamp } from '../springs.js';
import { make } from '../kit.js';

export function sky() {
  const el = make('<div class="sky" aria-hidden="true"><i class="sky__blue"></i><i class="sky__grain"></i></div>');
  document.body.prepend(el);
  // a little grain keeps the long gradients from showing steps
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const g = c.getContext('2d'), im = g.createImageData(160, 160);
  for (let i = 0; i < im.data.length; i += 4) { const v = 110 + Math.random() * 40; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 46; }
  g.putImageData(im, 0, 0); el.lastElementChild.style.backgroundImage = `url(${c.toDataURL()})`;
  const blue = el.firstElementChild;
  const d = drawing(() => { const end = document.documentElement.scrollHeight - innerHeight; blue.style.opacity = clamp((scrollY - 300) / Math.max(1, end - 900)).toFixed(3); });
  addEventListener('scroll', d.ask, { passive: true }); d.ask();
  return el;
}
