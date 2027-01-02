// The print: the visitor's own sunrise, with its number, place, day and time, as a picture to keep.
import { shoot } from './still.js';

const PW = 1200, PH = 1500, M = 54, IW = PW - M * 2, IH = 1170;
export async function takePicture(stage) {                        // now, from where the camera is, in the shape of the print
  const { camera } = stage, w = 936, h = Math.round((936 * IH) / IW), aspect = camera.aspect, fov = camera.fov, size = stage.now();
  camera.fov = 52; stage.size(w, h, 1);
  const png = shoot(stage, w, h, true);
  camera.aspect = aspect; camera.fov = fov; stage.size(...size);
  return png;                                                     // a promise of a canvas
}
export async function makePrint(picture, { no, where, day, time, took }) {
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const g = cv.getContext('2d');
  g.fillStyle = '#f5f2e8'; g.fillRect(0, 0, PW, PH);
  g.imageSmoothingQuality = 'high'; g.drawImage(picture, M, M, IW, IH);
  const ink = '#0a1b25', y0 = M + IH; g.fillStyle = ink; g.textBaseline = 'alphabetic'; try { g.fontStretch = 'expanded'; } catch (e) { /* older browsers draw it narrower */ }
  g.letterSpacing = '-3px'; g.font = '640 104px Archivo, sans-serif'; g.fillText(`No. ${no}`, M - 4, y0 + 128);
  g.letterSpacing = '-0.4px'; g.font = '560 31px Archivo, sans-serif'; g.fillText(took, M, y0 + 196);
  g.textAlign = 'right'; g.font = '640 31px Archivo, sans-serif'; [where, day, time].filter(Boolean).forEach((t, i) => g.fillText(t, PW - M, y0 + 76 + i * 40));
  g.font = '560 31px Archivo, sans-serif'; g.fillText('Daybreak Labs', PW - M, y0 + 196);
  return cv;
}
