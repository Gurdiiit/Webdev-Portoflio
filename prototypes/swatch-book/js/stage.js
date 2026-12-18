// The stage: where swatches are dealt, and where the open one unfolds into a
// book-matched spread with the client's site tacked onto it.
//
// A swatch lives in one of three places. In the tray it is a chip. Open, it is
// the spread. In between it is a "flyer", a loose copy that travels and is then
// swapped for the chip or the spread on a frame where the two look the same.

import { $, $$, loadImage, sleep } from './util.js';
import { projects, pile } from './data.js';

export function createStage({ root, tray }) {
  const gsap = window.gsap;
  const spread = $('[data-spread]', root);
  const shadow = $('.spread__shadow', spread);
  const tileTL = $('.tile--tl', spread);
  const flapR = $('.flap--r', spread);
  const flapB = $('.flap--b', spread);
  const castR = $('.cast--r', spread);
  const castB = $('.cast--b', spread);
  const card = $('[data-card]', spread);
  const cardImg = $('.card__img', card);
  const cardFrame = $('.card__frame', card);
  const label = $('.wlabel', card);
  const tacks = $$('.tack', card);
  const shadesR = $$('.tile__shade', flapR);
  const shadesB = $$('.tile__shade', flapB);

  let tw = 0;
  let th = 0;
  let current = 0;
  let busy = false;
  let pending = null;
  let run = 0;                       // bumps on reset, so a cancelled sequence stops quietly
  const live = new Set();            // timelines in flight
  const captures = {};
  const flyers = [];

  const PILE_SCALE = () => (tw < 200 ? 0.6 : 0.62);
  const swatchUrl = (i) => projects[i].swatch;

  // ------------------------------------------------------------ set-up
  projects.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'swatch';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<span class="swatch__shadow"></span><span class="swatch__in"><span class="swatch__fill"></span><img alt="" decoding="async"><span class="swatch__tag"><b>No. ${p.no} · </b>${p.name}</span></span>`;
    el.style.display = 'none';
    $('.swatch__fill', el).style.background = p.base;
    root.appendChild(el);
    flyers.push({ el, inner: $('.swatch__in', el), img: $('img', el), fill: $('.swatch__fill', el), tag: $('.swatch__tag', el), shadow: $('.swatch__shadow', el) });
  });

  function layout() {
    root.style.removeProperty('--tw');
    root.style.removeProperty('--th');
    const w = root.getBoundingClientRect().width / 2;
    tw = Math.floor(w);
    th = Math.round((tw * 11) / 12);
    root.style.setProperty('--tw', tw + 'px');
    root.style.setProperty('--th', th + 'px');
    root.classList.toggle('is-small', tw < 300);    // the tags on the loose swatches are shortened to fit
  }

  // A material has arrived (or failed): give its flyer the real surface.
  function dress(i, ok) {
    const f = flyers[i];
    if (!ok) return;
    f.img.src = swatchUrl(i);
    f.fill.style.display = 'none';
  }

  function setMaterial(i) {
    const p = projects[i];
    const url = swatchUrl(i);
    $$('.tile img', spread).forEach((im) => { if (im.getAttribute('src') !== url) im.setAttribute('src', url); });
    spread.style.setProperty('--mask', `url("${new URL(url, document.baseURI).href}")`);
    $('[data-f="no"]', label).textContent = `No. ${p.no}`;
    $('[data-f="name"]', label).textContent = p.name;
    $('[data-f="meta"]', label).textContent = `${p.platform} · ${p.kind} · ${p.status}`;
    if (cardImg.getAttribute('src') !== p.capture) cardImg.setAttribute('src', p.capture);
    cardImg.alt = p.alt;
    cardFrame.style.background = p.base;
    // glass slides out from under the corner pane; everything else is folded over it
    const slide = p.open.style === 'slide';
    gsap.set(tileTL, { zIndex: slide ? 3 : 1 });
    gsap.set(flapR, { zIndex: 2 });
    gsap.set(flapB, { zIndex: slide ? 1 : 3 });
  }

  function capture(i) {
    if (!captures[i]) captures[i] = loadImage(projects[i].capture);
    return captures[i];
  }

  const play = (tl) => new Promise((resolve) => {
    live.add(tl);
    tl.eventCallback('onComplete', () => { live.delete(tl); resolve(); });
  });

  // ------------------------------------------------------------ flyers
  const cornerOf = (cx, cy) => ({ x: cx - tw / 2, y: cy - th / 2 });

  function slot(k) {
    const s = pile[k];
    return { ...cornerOf(s.x * tw * 2, s.y * th * 2), rotation: s.r, scale: PILE_SCALE() };
  }

  // where a chip sits, in the stage's own coordinates
  function chipSpot(i) {
    const box = tray.chipBox(i);
    const r = root.getBoundingClientRect();
    return { ...cornerOf(box.cx - r.left, box.cy - r.top), rotation: box.rot, scale: box.w / tw };
  }

  function deal(i, k) {
    const f = flyers[i];
    const p = projects[i].deal;
    const to = slot(k);
    const r = root.getBoundingClientRect();
    const offRight = document.documentElement.clientWidth - r.right;
    const from = { x: tw * 2 + offRight + tw * 0.4, y: to.y + th * 0.75 + 90 };
    const tl = gsap.timeline();
    tl.set(f.el, { display: 'block', zIndex: 3 + k, x: from.x, y: from.y, rotation: to.rotation + p.spin, scale: to.scale * 1.3, opacity: 1 }, 0);
    tl.set(f.tag, { opacity: 1 }, 0);
    tl.to(f.el, { x: to.x, y: to.y, duration: p.dur, ease: p.ease }, 0);
    tl.to(f.el, { rotation: to.rotation, duration: p.dur, ease: 'power2.out' }, 0);
    // it comes down onto the table: slowly at first, then all at once
    tl.to(f.el, { scale: to.scale, duration: p.dur * 0.96, ease: 'power2.in' }, 0);
    tl.fromTo(f.shadow, { x: 40, y: 56, opacity: 0.35, scale: 1.1 }, { x: 0, y: 0, opacity: 1, scale: 1, duration: p.dur * 0.96, ease: 'power2.in' }, 0);
    // soft materials rock once after they land; hard ones stop dead
    tl.to(f.el, { rotation: to.rotation - p.settle, duration: 0.13, ease: 'sine.out' }, p.dur);
    tl.to(f.el, { rotation: to.rotation, duration: 0.34, ease: 'sine.inOut' }, p.dur + 0.13);
    // the pile feels each landing
    tl.add(() => {
      for (let j = 0; j < k; j++) {
        const g = flyers[pile[j].i];
        gsap.fromTo(g.inner, { x: 0, y: 0, rotation: 0 }, { x: 1.8, y: 1.4, rotation: (j % 2 ? -0.5 : 0.5), duration: 0.07, ease: 'sine.out', yoyo: true, repeat: 1 });
      }
    }, p.dur * 0.95);
    live.add(tl);
    tl.eventCallback('onComplete', () => live.delete(tl));
    return p.dur;             // seconds until it touches the table
  }

  // show a flyer at rest in its pile slot (used when the page opens before a swatch could be dealt)
  function drop(i, k) {
    const f = flyers[i];
    gsap.set(f.el, { display: 'block', zIndex: 3 + k, ...slot(k), opacity: 1 });
  }

  function toChip(i, dur = 0.5, delay = 0) {
    const f = flyers[i];
    const to = chipSpot(i);
    const tl = gsap.timeline({ delay });
    tl.to(f.el, { x: to.x, y: to.y, rotation: to.rotation, duration: dur, ease: 'power3.inOut' }, 0);
    tl.to(f.el, { scale: to.scale, duration: dur, ease: 'power2.inOut' }, 0);
    tl.to(f.tag, { opacity: 0, duration: dur * 0.3 }, 0);
    tl.to(f.shadow, { opacity: 0.4, duration: dur }, 0);
    tl.add(() => { tray.setOut(i, false); gsap.set(f.el, { display: 'none' }); });
    return tl;
  }

  function fromChip(i) {
    const f = flyers[i];
    gsap.set(f.el, { display: 'block', zIndex: 12, ...chipSpot(i), opacity: 1 });
    gsap.set(f.tag, { opacity: 0 });
    gsap.set(f.shadow, { opacity: 0.4, x: 0, y: 0, scale: 1 });
    tray.setOut(i, true);
  }

  function toCorner(i, dur = 0.55) {
    const f = flyers[i];
    const tl = gsap.timeline();
    tl.set(f.el, { zIndex: 12 }, 0);
    tl.to(f.el, { x: 0, y: 0, rotation: 0, duration: dur, ease: 'power3.inOut' }, 0);
    // lifted off the table on the way, then laid down
    tl.to(f.el, { scale: 1.05, duration: dur * 0.6, ease: 'power2.out' }, 0);
    tl.to(f.el, { scale: 1, duration: dur * 0.4, ease: 'power2.in' }, dur * 0.6);
    tl.to(f.shadow, { x: 14, y: 22, opacity: 0.6, duration: dur * 0.6, ease: 'power2.out' }, 0);
    tl.to(f.shadow, { x: 0, y: 0, opacity: 1, duration: dur * 0.4, ease: 'power2.in' }, dur * 0.6);
    tl.to(f.tag, { opacity: 0, duration: dur * 0.5 }, 0);
    return tl;
  }

  // ------------------------------------------------------------ the spread
  function foldedState(i) {
    setMaterial(i);
    const slide = projects[i].open.style === 'slide';
    gsap.set(spread, { visibility: 'visible', opacity: 1 });
    gsap.set(tileTL, { visibility: 'visible' });
    gsap.set(shadow, { scaleX: 0.5, scaleY: 0.5, opacity: 1 });
    gsap.set([castR, castB], { opacity: 0 });
    gsap.set([...shadesR, ...shadesB], { opacity: 0 });
    if (slide) {
      gsap.set(flapR, { visibility: 'hidden', rotationY: 0, x: -tw, y: 0, skewY: 0, scaleY: 1 });
      gsap.set(flapB, { visibility: 'hidden', rotationX: 0, y: -th, x: 0, skewX: 0, scaleX: 1 });
    } else {
      gsap.set(flapR, { visibility: 'visible', rotationY: -180, x: 0, y: 0, skewY: 0, scaleY: 1 });
      gsap.set(flapB, { visibility: 'hidden', rotationX: 180, x: 0, y: 0, skewX: 0, scaleX: 1 });
    }
    gsap.set(card, { visibility: 'hidden' });
  }

  function openState(i) {
    setMaterial(i);
    gsap.set(spread, { visibility: 'visible', opacity: 1 });
    gsap.set(tileTL, { visibility: 'visible' });
    gsap.set(shadow, { scaleX: 1, scaleY: 1, opacity: 1 });
    gsap.set([castR, castB], { opacity: 0 });
    gsap.set([...shadesR, ...shadesB], { opacity: 0 });
    gsap.set(flapR, { visibility: 'visible', rotationY: 0, x: 0, y: 0, skewY: 0, scaleY: 1 });
    gsap.set(flapB, { visibility: 'visible', rotationX: 0, x: 0, y: 0, skewX: 0, scaleX: 1 });
    gsap.set(card, { visibility: 'visible', opacity: 1, yPercent: -54, y: 0, scale: 1, rotation: 0 });
    gsap.set(cardFrame, { opacity: 1, y: 0, scale: 1, rotation: 0 });
    gsap.set(label, { opacity: 1, y: 0 });
    gsap.set(tacks, { scale: 1, opacity: 1 });
  }

  // a flap in the air is darker the steeper it stands, and throws a shadow where it will land
  function lightFlap(flap, prop, shades, cast, axis) {
    const a = Math.abs(gsap.getProperty(flap, prop));           // 180 folded over, 0 flat
    const steep = Math.sin((a * Math.PI) / 180);
    const o = 0.5 * steep;
    for (const s of shades) s.style.opacity = o;
    // how far the flap reaches over the table: nothing until it passes upright
    const reach = a <= 90 ? Math.cos((a * Math.PI) / 180) : 0;
    if (a <= 90) {
      cast.style.opacity = 0.75 * steep;
      cast.style.transform = axis === 'x' ? `scaleX(${reach})` : `scaleY(${reach})`;
    } else {
      cast.style.opacity = 0;
    }
    // the shadow under the whole sample only ever covers what is lying on the table
    gsap.set(shadow, axis === 'x' ? { scaleX: 0.5 + 0.5 * reach } : { scaleY: 0.5 + 0.5 * reach });
  }

  function bounce(tl, flap, prop, sign, list) {
    (list || []).forEach((deg) => {
      tl.to(flap, { [prop]: sign * deg, duration: 0.085 + deg * 0.006, ease: 'sine.out' });
      tl.to(flap, { [prop]: 0, duration: 0.1 + deg * 0.008, ease: 'sine.in' });
    });
  }

  function unfold(i, speed = 1) {
    const o = projects[i].open;
    const d = o.dur / speed;
    const tl = gsap.timeline();
    if (o.style === 'slide') {
      // panes slide out from under the corner pane
      tl.set(flapR, { visibility: 'visible' }, 0);
      tl.to(flapR, { x: 0, duration: d, ease: o.ease }, 0);
      tl.to(shadow, { scaleX: 1, duration: d, ease: o.ease }, 0);
      tl.set(flapB, { visibility: 'visible' }, d * 0.45);
      tl.to(flapB, { y: 0, duration: d, ease: o.ease }, d * 0.45);
      tl.to(shadow, { scaleY: 1, duration: d, ease: o.ease }, d * 0.45);
      return tl;
    }
    const upR = () => lightFlap(flapR, 'rotationY', shadesR, castR, 'x');
    const upB = () => lightFlap(flapB, 'rotationX', shadesB, castB, 'y');
    // first fold: the top layer is turned over to the right
    tl.to(flapR, { rotationY: 0, duration: d, ease: o.ease, onUpdate: upR }, 0);
    if (o.billow) {
      tl.to(flapR, { skewY: -2.2 * o.billow, scaleY: 1 + 0.022 * o.billow, duration: d * 0.5, ease: 'sine.out' }, 0);
      tl.to(flapR, { skewY: 0, scaleY: 1, duration: d * 0.5, ease: 'sine.in' }, d * 0.5);
    }
    bounce(tl, flapR, 'rotationY', -1, o.bounce);
    tl.add(upR);
    // second fold: the doubled layer is turned down. Soft materials are still settling
    // when it starts, so the two turns read as one movement.
    const t2 = tl.duration() - d * (o.overlap || 0);
    tl.set(flapB, { visibility: 'visible' }, t2);
    tl.to(flapB, { rotationX: 0, duration: d * 1.06, ease: o.ease, onUpdate: upB }, t2);
    if (o.billow) {
      tl.to(flapB, { skewX: 1.6 * o.billow, scaleX: 1 + 0.016 * o.billow, duration: d * 0.53, ease: 'sine.out' }, t2);
      tl.to(flapB, { skewX: 0, scaleX: 1, duration: d * 0.53, ease: 'sine.in' }, t2 + d * 0.53);
    }
    bounce(tl, flapB, 'rotationX', 1, o.bounce);
    tl.add(upB);
    if (o.shake) {
      // a steel plate lands hard enough to be felt
      tl.fromTo(spread, { y: 0 }, { y: 2.5, duration: 0.05, yoyo: true, repeat: 3, ease: 'sine.inOut' }, t2 + d * 1.06);
    }
    return tl;
  }

  // closing is the same move backwards, and quicker: things leave faster than they arrive
  function fold(i) {
    const o = projects[i].open;
    const d = Math.min(o.dur, 0.5) * 0.5;
    const tl = gsap.timeline();
    if (o.style === 'slide') {
      tl.to(flapB, { y: -th, duration: d, ease: 'power2.in' }, 0);
      tl.to(shadow, { scaleY: 0.5, duration: d, ease: 'power2.in' }, 0);
      tl.set(flapB, { visibility: 'hidden' }, d);
      tl.to(flapR, { x: -tw, duration: d, ease: 'power2.in' }, d * 0.5);
      tl.to(shadow, { scaleX: 0.5, duration: d, ease: 'power2.in' }, d * 0.5);
      tl.set(flapR, { visibility: 'hidden' });
      return tl;
    }
    const upR = () => lightFlap(flapR, 'rotationY', shadesR, castR, 'x');
    const upB = () => lightFlap(flapB, 'rotationX', shadesB, castB, 'y');
    tl.to(flapB, { rotationX: 180, duration: d, ease: 'power2.inOut', onUpdate: upB }, 0);
    tl.set(flapB, { visibility: 'hidden' }, d);
    tl.to(flapR, { rotationY: -180, duration: d, ease: 'power2.inOut', onUpdate: upR }, d * 0.86);
    tl.add(() => { upR(); upB(); });
    return tl;
  }

  function cardIn() {
    const tl = gsap.timeline();
    tl.set(card, { visibility: 'visible', opacity: 1, yPercent: -54, y: 0, scale: 1 }, 0);
    // the capture is put down onto the material from above, then tacked at its corners
    tl.fromTo(cardFrame, { y: -16, scale: 1.075, rotation: -1.6 }, { y: 0, scale: 1, rotation: 0, duration: 0.52, ease: 'power3.out' }, 0);
    tl.fromTo(cardFrame, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'none' }, 0);
    tl.fromTo(tacks, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.26, ease: 'back.out(2.6)', stagger: 0.045 }, 0.3);
    tl.fromTo(label, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.2);
    return tl;
  }

  function cardOut() {
    const tl = gsap.timeline();
    tl.to(label, { opacity: 0, y: 6, duration: 0.14, ease: 'power1.in' }, 0);
    tl.to(tacks, { scale: 0, duration: 0.12, ease: 'power1.in' }, 0);
    tl.to(cardFrame, { opacity: 0, y: 12, scale: 0.975, duration: 0.2, ease: 'power2.in' }, 0.03);
    tl.set(card, { visibility: 'hidden' });
    return tl;
  }

  // the flyer at the corner and the folded spread are the same picture: trade one for the other
  function flyerToSpread(i) {
    foldedState(i);
    gsap.set(flyers[i].el, { display: 'none' });
  }
  function spreadToFlyer(i) {
    const f = flyers[i];
    gsap.set(f.el, { display: 'block', zIndex: 12, x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
    gsap.set(f.tag, { opacity: 0 });
    gsap.set(f.shadow, { opacity: 1, x: 0, y: 0, scale: 1 });
    gsap.set(spread, { visibility: 'hidden' });
    gsap.set([tileTL, flapR, flapB, card], { visibility: 'hidden' });
  }

  async function reveal(i, token, speed = 1) {
    capture(i);
    await play(unfold(i, speed));
    if (token !== run) return;
    // give a slow capture a moment, then show the card whether or not it has arrived
    await Promise.race([capture(i), sleep(0.9)]);
    if (token !== run) return;
    await play(cardIn());
  }

  // ------------------------------------------------------------ choosing another swatch
  async function select(j, { reduced = false } = {}) {
    if (busy) { pending = j; return; }
    if (j === current) return;
    busy = true;
    const token = run;
    const from = current;
    current = j;
    tray.setOn(j);
    capture(j);

    if (reduced) {
      await play(gsap.timeline().to(spread, { opacity: 0, duration: 0.18, ease: 'power1.in' }));
      if (token !== run) return;
      tray.setOut(from, false);
      tray.setOut(j, true);
      openState(j);
      await play(gsap.timeline().fromTo(spread, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' }));
    } else {
      // on a return visit nothing was dealt, so the loose copies may not have their surface yet
      dress(from, true);
      dress(j, true);
      await play(gsap.timeline().add(cardOut(), 0).add(fold(from), 0.06));
      if (token !== run) return;
      spreadToFlyer(from);
      fromChip(j);
      await Promise.all([play(toChip(from, 0.4)), play(toCorner(j, 0.42))]);
      if (token !== run) return;
      flyerToSpread(j);
      await reveal(j, token, 1.3);
    }
    if (token !== run) return;
    busy = false;
    if (pending !== null) { const next = pending; pending = null; if (next !== current) select(next, { reduced }); }
  }

  return {
    layout,
    dress,
    deal,
    drop,
    capture,
    select,
    get current() { return current; },
    get busy() { return busy; },
    get size() { return { tw, th }; },
    // screen position of the top of the pile, for the needle to cross
    pileTop() {
      const s = slot(pile.length - 1);
      const r = root.getBoundingClientRect();
      return { x: r.left + s.x + tw / 2, y: r.top + s.y + th / 2 };
    },

    // cancel everything and clear the table
    reset() {
      run++;
      live.forEach((tl) => tl.kill());
      live.clear();
      busy = false;
      pending = null;
      current = 0;
      flyers.forEach((f) => {
        gsap.killTweensOf([f.el, f.inner, f.tag, f.shadow]);
        gsap.set(f.el, { display: 'none' });
        gsap.set(f.inner, { x: 0, y: 0, rotation: 0 });
      });
      gsap.killTweensOf([spread, shadow, flapR, flapB, card, cardFrame, label, ...tacks]);
      gsap.set(spread, { y: 0, opacity: 1, visibility: 'hidden' });
      gsap.set([tileTL, flapR, flapB, card], { visibility: 'hidden' });
      setMaterial(0);
      return run;
    },

    // the last beat of the intro: the top swatch is carried to the corner, the rest go to the tray
    async openFromPile() {
      const token = run;
      busy = true;
      const top = pile[pile.length - 1].i;
      const rest = pile.slice(0, -1).map((s) => s.i).reverse();
      tray.setOn(top);
      rest.forEach((i, n) => play(toChip(i, 0.56, 0.05 + n * 0.045)));
      await play(toCorner(top, 0.55));
      if (token !== run) return;
      flyerToSpread(top);
      await reveal(top, token);
      if (token === run) busy = false;
    },

    // return visits: the swatch is already in its corner and only unfolds
    async openFolded() {
      const token = run;
      busy = true;
      foldedState(0);
      await sleep(0.12);
      if (token !== run) return;
      await reveal(0, token, 1.25);
      if (token === run) busy = false;
    },

    // reduced motion: the finished spread, faded in
    async openStill() {
      const token = run;
      openState(0);
      gsap.set(spread, { opacity: 0 });
      await Promise.race([capture(0), sleep(1.2)]);
      if (token !== run) return;
      await play(gsap.timeline().to(spread, { opacity: 1, duration: 0.45, ease: 'power1.out' }));
    },

    foldedState,
    openState,
  };
}
