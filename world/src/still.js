// Pictures for checking: still({ at, w, h }) plays the film alone to that second and draws one picture of it.
import { ORDER } from './film.js';
import { RGBAFormat, RenderTarget, UnsignedByteType } from 'three/webgpu';
export async function shoot(stage, w, h, raw = false) {
  const rt = new RenderTarget(w, h, { type: UnsignedByteType, format: RGBAFormat, depthBuffer: false });
  stage.renderer._nodes?.nodeFrame?.update();      // the scene is drawn once for each picture on the screen: this is another picture
  stage.renderer.setRenderTarget(rt); stage.draw(); stage.renderer.setRenderTarget(null);
  const px = await stage.renderer.readRenderTargetPixelsAsync(rt, 0, 0, w, h), stride = px.length / h;
  const copy = new OffscreenCanvas(w, h), im = new ImageData(w, h), flip = stage.kind === 'webgl2';
  for (let y = 0; y < h; y++) im.data.set(px.subarray((flip ? h - 1 - y : y) * stride, (flip ? h - 1 - y : y) * stride + w * 4), y * w * 4);
  for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
  copy.getContext('2d').putImageData(im, 0, 0); rt.dispose(); if (raw) return copy;
  const bytes = new Uint8Array(await (await copy.convertToBlob({ type: 'image/png' })).arrayBuffer());
  let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(bin);
}
export function installStill(stage, film, before) {
  let at = 0;
  window.still = async ({ t, beat, w = 480, h = 270 }) => {
    if (beat !== undefined) { let guard = 0; const k = ORDER.indexOf(beat); while ((ORDER.indexOf(film.S.beat) < k || (film.S.beat === beat && film.S.t < (t || 0) - 1e-6)) && guard++ < 20000) { film.playTo(1 / 60); at += 1 / 60; } t = at; }
    if (t < at) { film.reset(); at = 0; }
    film.playTo(t - at); at = t; stage.size(w, h, 1); before?.();
    const t0 = performance.now(), png = await shoot(stage, w, h);
    return { png, ms: Math.round(performance.now() - t0), beat: film.S.beat, bt: +film.S.t.toFixed(2), at: +at.toFixed(2), kind: stage.kind, hint: film.hint.now };
  };
}
