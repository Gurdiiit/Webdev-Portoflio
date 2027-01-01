// The parcel that unties itself. This is the theme's own first screen running its own code, in
// a page of its own (khadi.html); while that loads, and wherever it can't, the tied parcel
// stands here. Touch screens get a film of it: it is a heavy piece for a phone's memory.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { homeCss, parcel } from './_home.js';
import { header, headerCss } from './_header.js';
import film from '../../films/khadi-parcel.mp4?url';
import still from '../../films/khadi-parcel.webp?url';

// at the top of the site, one step up from the built files, however deep the page is that shows this
const PAGE = import.meta.env?.DEV ? '/khadi.html' : '../khadi.html';

export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 116px; } .parcel { height: 700px; }
.real { position: absolute; z-index: 20; inset: 0; width: 100%; height: 100%; border: 0; opacity: 0; transition: opacity .35s; } .real.is-on { opacity: 1; }
video.real { object-fit: cover; object-position: 50% 0; }
/* it is a film of a phone: on a tablet it plays in a phone's shape, in front of the wide page */
@container stage (min-width: 560px) { video.real { inset: 26px 7% 26px auto; width: auto; height: calc(100% - 52px); aspect-ratio: 376 / 680; border-radius: 30px; box-shadow: 0 0 0 7px #10231a, 0 26px 60px #10231a66; } .is-film :is(.word, .patch, .acts) { visibility: hidden; } }`,
  html: html`<div class="page">${parcel}</div>${header()}`,
  start(c) {
    const all = c.$('.all');
    const touch = matchMedia('(hover: none)').matches;
    if (touch) {
      const v = document.createElement('video');
      for (const name of ['muted', 'playsinline', 'loop', 'disablepictureinpicture', 'disableremoteplayback']) v.setAttribute(name, '');
      v.muted = true; v.className = 'real'; v.poster = still; v.setAttribute('aria-label', 'The parcel comes undone, thread by thread, and its herbs are drawn on the cloth inside');
      all.append(v); all.classList.add('is-film');
      c.after(60, () => v.classList.add('is-on')); // its first frame is a picture, so it can show at once
      // Safari plays a film only from an address that hands it over in pieces; the host sends it whole
      fetch(film, { signal: c.signal }).then((r) => r.blob()).then((b) => { const at = URL.createObjectURL(b); v.src = at; c.signal.addEventListener('abort', () => { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(at); }); if (!c.calm) v.play().catch(() => {}); }).catch(() => {});
      c.press('.all', () => { v.currentTime = 0; v.play().catch(() => {}); });
      return;
    }
    const f = document.createElement('iframe');
    f.className = 'real'; f.title = 'The first banner of the Khadi India store'; f.src = new URL(PAGE, import.meta.url).href;
    // the wheel over this page in a page moves the one around it, glide and all (src/site/wheel.js)
    const pass = (e) => { const { deltaX, deltaY, deltaMode, ctrlKey, shiftKey } = e; if (!f.dispatchEvent(new WheelEvent('wheel', { deltaX, deltaY, deltaMode, ctrlKey, shiftKey, bubbles: true, composed: true, cancelable: true }))) e.preventDefault(); };
    f.addEventListener('load', () => { try { f.contentWindow.addEventListener('wheel', pass, { passive: false }); } catch { /* not our own */ } }, { signal: c.signal });
    f.addEventListener('load', () => c.after(250, () => { try { if (f.contentWindow.__hd) f.classList.add('is-on'); } catch { /* the drawn parcel stays */ } }), { signal: c.signal });
    all.append(f);
  },
};
