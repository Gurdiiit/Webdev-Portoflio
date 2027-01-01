// The parcel that unties itself. This is the theme's own first screen running its own code, in
// a page of its own (khadi.html); while that loads, and wherever it can't, the tied parcel
// stands here. Touch screens get a film of it: it is a heavy piece for a phone's memory.
import { css, html } from '../../kit.js';
import store from './_store.js';
import { homeCss, parcel } from './_home.js';
import { header, headerCss } from './_header.js';
import film from '../../films/khadi-parcel.mp4?url';
import still from '../../films/khadi-parcel.webp?url';

// Found from the script and not from the page, so it works on a page of any depth: the built
// scripts lie one folder below the site's own.
const UP = '../khadi.html', PAGE = import.meta.env.DEV ? '/khadi.html' : new URL(UP, import.meta.url).href;

export default {
  store,
  css: headerCss + homeCss + css`
.page { padding-top: 116px; } .parcel { height: 700px; }
.real { position: absolute; z-index: 20; inset: 0; width: 100%; height: 100%; border: 0; opacity: 0; transition: opacity .35s; } .real.is-on { opacity: 1; }
video.real { object-fit: cover; object-position: 50% 0; }`,
  html: html`<div class="page">${parcel}</div>${header()}`,
  start(c) {
    const all = c.$('.all');
    const touch = matchMedia('(hover: none)').matches;
    if (touch) {
      const v = document.createElement('video');
      for (const name of ['muted', 'playsinline', 'loop', 'disablepictureinpicture', 'disableremoteplayback']) v.setAttribute(name, '');
      v.muted = true; v.className = 'real'; v.poster = still; v.setAttribute('aria-label', 'The parcel comes undone, thread by thread, and its herbs are drawn on the cloth inside');
      all.append(v);
      c.after(60, () => v.classList.add('is-on')); // its first frame is a picture, so it can show at once
      // Safari plays a film only from an address that hands it over in pieces; the host sends it whole
      fetch(film, { signal: c.signal }).then((r) => r.blob()).then((b) => { const at = URL.createObjectURL(b); v.src = at; c.signal.addEventListener('abort', () => { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(at); }); if (!c.calm) v.play().catch(() => {}); }).catch(() => {});
      c.press('.all', () => { v.currentTime = 0; v.play().catch(() => {}); });
      return;
    }
    const f = document.createElement('iframe');
    f.className = 'real'; f.title = 'The first banner of the Khadi India store'; f.src = PAGE;
    f.addEventListener('load', () => c.after(250, () => { try { if (f.contentWindow.__hd) f.classList.add('is-on'); } catch { /* the drawn parcel stays */ } }), { signal: c.signal });
    all.append(f);
  },
};
