/* Hero D, the Khadi Parcel: the hero's script, as in the design. GSAP 3 (Standard "No Charge" licence) loads before it. */
(function () {
  var comp = {
    state: { scrolled: false },
    onScroll: null,
  heroMount() {
    // The Khadi Parcel. Ported patterns and their licences are listed at the top of the hero logic (HERO LOGIC START, below).
    const root = document.querySelector('.hd');
    if (!root || this.hd) return;
    const gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) { window.__hd = { err: 'no gsap' }; return; }
    gsap.registerPlugin(ST, window.DrawSVGPlugin, window.MotionPathPlugin, window.CustomEase);
    ST.config({ ignoreMobileResize: true });
    const H = this.hd = { root: root };
    // the page around the hero redraws itself on every scroll event (its progress ring). While the story is being scrubbed that is the largest script cost in a frame,
    // so on this page it is held to about ten times a second; the header's own switch (shrink, grow) is never delayed
    const shell = this.onScroll;
    if (typeof shell === 'function') {
      let st = 0, lastT = 0;
      const run = () => { st = 0; lastT = performance.now(); shell(); };
      const slow = this.onScroll = () => {
        const y = window.scrollY, flip = this.state.scrolled ? y <= 24 : y > 140;
        if (flip || performance.now() - lastT > 100) { clearTimeout(st); run(); } else if (!st) st = setTimeout(run, 100);
      };
      window.removeEventListener('scroll', shell);
      window.addEventListener('scroll', slow, { passive: true });
      H.unshell = () => { clearTimeout(st); window.removeEventListener('scroll', slow); if (this.onScroll === slow) this.onScroll = shell; };
    }
    const stage = root.querySelector('.hd-stage');
    const q = (s) => root.querySelector(s);
    const qa = (s) => Array.prototype.slice.call(root.querySelectorAll(s));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    // the layout decides the mode (see the CSS): a sticky stage means the visitor's scroll drives the story
    const modeNow = () => (root.closest('.still') || reduce.matches) ? 'still' : getComputedStyle(stage).position === 'sticky' ? 'scroll' : 'play';
    const inner = q('.hd-in'), patch = q('.hd-patch');
    const sig = () => [modeNow(), stage.offsetWidth, stage.offsetHeight, patch.offsetWidth, patch.offsetTop, root.className, inner.className, root.getAttribute('data-play'), root.getAttribute('data-fx')].join('|');
    const pinTop = () => parseFloat(getComputedStyle(stage).top) || 0;
    // two things are placed from the layout in every mode: the half of the thread tail that hangs outside the stage, and the running stitch from the button's patch to the seal
    const place = () => {
      const s = stage.getBoundingClientRect(), a = q('.hd-tin'), b = q('.hd-tail'), run = q('.hd-runp'), seal = q('.hd-seal');
      if (a && b && b.firstElementChild) { const r = a.getBoundingClientRect(); b.style.left = (r.left - s.left).toFixed(1) + 'px'; b.firstElementChild.style.top = (r.top - s.bottom).toFixed(1) + 'px'; }
      if (run && seal) {
        const p = patch.getBoundingClientRect(), z = seal.getBoundingClientRect();
        const xa = p.right - s.left + 12, xb = z.left - s.left - 10, ya = p.top - s.top + p.height / 2, yb = z.top - s.top + z.height / 2;
        if (z.width > 40 && xb - xa > 60 && Math.abs(yb - ya) < p.height) run.setAttribute('d', 'M' + xa.toFixed(1) + ',' + ya.toFixed(1) + ' C' + (xa + (xb - xa) * 0.4).toFixed(1) + ',' + ya.toFixed(1) + ' ' + (xa + (xb - xa) * 0.6).toFixed(1) + ',' + yb.toFixed(1) + ' ' + xb.toFixed(1) + ',' + yb.toFixed(1));
        else run.removeAttribute('d');
      }
      placeX(s);
    };
    // the extra herbs: each takes a free cell of the same grid as the ten (same size, same spacing, rows and columns lined up with theirs), nearest
    // the grid first. A cell is used only when the herb and its label sit wholly on the ivory (between the side strips, the rolled band and the hem)
    // and clear of the button's patch, the play again button and the seal; the bow and the thread may cross them
    const placeX = (s) => {
      const xs = qa('.hd-ivory .hd-herb.hd-xh');
      qa('.hd-xh').forEach((el) => { ['display', '--hx', '--hy'].forEach((k) => el.style.removeProperty(k)); });
      if (!xs.length) return;
      const R = (el, pad) => { if (!el) return null; const r = el.getBoundingClientRect(); if (!r.width && !r.height) return null; pad = pad || 0; return [r.left - s.left - pad, r.top - s.top - pad, r.right - s.left + pad, r.bottom - s.top + pad]; };
      const probe = (v) => { const d = document.createElement('i'); d.style.cssText = 'position:absolute;left:0;top:0;height:0;visibility:hidden;width:var(' + v + ')'; inner.appendChild(d); const w = d.offsetWidth; d.remove(); return w; };
      const W = s.width, Hh = s.height, strip = probe('--d-strip'), lo = probe('--d-lo'), gp = probe('--d-gp'), gr = probe('--d-gr');
      const x0 = strip + 4, x1 = W - strip - 4, y0 = probe('--d-rest') + 4, y1 = Hh - probe('--d-hz') - 6;   // between the rolled band and the turned-up hem
      const cs = (el, k) => parseFloat(getComputedStyle(el).getPropertyValue(k));
      const grid = qa('.hd-ivory .hd-herb:not(.hd-xh)'), ref = grid[0];   // its box as laid out (the layers share the stage's corner), not as drawn mid-motion
      const hw = ref ? ref.offsetWidth : 0, hh = ref ? ref.offsetHeight : 0;
      if (!hw || !(gp > 0) || !(gr > 0)) { window.__hdX = 0; return; }
      const ox = ref.offsetLeft + hw / 2 - gp * cs(ref, '--hx'), oy = ref.offsetTop - gr * cs(ref, '--hy');
      const lh = q('.hd-ivory .hd-lbl').offsetHeight || 26;
      const used = {}; let c0 = 1e9, c1 = -1e9, r0 = 1e9, r1 = -1e9;
      grid.forEach((el) => { const x = Math.round(cs(el, '--hx')), y = Math.round(cs(el, '--hy')); used[x + ',' + y] = 1; c0 = Math.min(c0, x); c1 = Math.max(c1, x); r0 = Math.min(r0, y); r1 = Math.max(r1, y); });
      const obs = [R(patch, 8), R(q('.hd-replay'), 6), R(q('.hd-seal'), 4)].filter(Boolean);   // the seal would hide a herb whole
      const cells = [];
      for (let y = r0 - 2; y <= r1 + 2; y++) for (let x = c0 - 8; x <= c1 + 8; x++) {
        if (used[x + ',' + y]) continue;
        const dx = x < c0 ? c0 - x : x > c1 ? x - c1 : 0, dy = y < r0 ? r0 - y : y > r1 ? y - r1 : 0;
        cells.push([x, y, dy * 100 + dx * 2 + (x > c1 ? 1 : 0) + (y - r0) * 0.01]);   // rows of the grid first, then the nearest column, the left side before the right
      }
      cells.sort((a, b) => a[2] - b[2]);
      // the labels are measured once, shown but invisible
      const lws = {};
      xs.forEach((h) => { const id = h.getAttribute('data-x'), l = q('.hd-ivory .hd-lbl.hd-xh[data-x="' + id + '"]'); if (!l) return; l.style.visibility = 'hidden'; l.style.display = 'flex'; lws[id] = l.offsetWidth; l.style.removeProperty('display'); l.style.removeProperty('visibility'); });
      let k = 0, ci = 0;
      for (let n = 0; n < xs.length; n++) {
        const id = xs[n].getAttribute('data-x'), lw = lws[id] || 108;
        let got = null;
        for (; ci < cells.length && !got; ci++) {
          const c = cells[ci], cx = ox + gp * c[0], ty = oy + gr * c[1];
          const b = [cx - Math.max(hw, lw) / 2, ty, cx + Math.max(hw, lw) / 2, ty + hh - lo + lh];
          if (b[0] < x0 || b[2] > x1 || b[1] < y0 || b[3] > y1) continue;
          if (obs.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
          got = c;
        }
        if (!got) break;
        qa('.hd-xh[data-x="' + id + '"]').forEach((el) => { el.style.setProperty('--hx', String(got[0])); el.style.setProperty('--hy', String(got[1])); el.style.display = el.classList.contains('hd-lbl') ? 'flex' : 'block'; });
        k++;
      }
      window.__hdX = k;
    };
    const mm = H.mm = gsap.matchMedia(root);
    mm.add({ any: '(min-width: 0px)', low: '(max-height: 1300px)', narrow: '(max-width: 749px)', reduce: '(prefers-reduced-motion: reduce)' }, () => {
      // what the hero looks like untouched is kept, and put back by hand after GSAP's own revert: quick setters, measured dash lengths and path data leave nothing behind
      const kept = qa('.hd-stage *, .hd-tail, .hd-tail *').map((el) => [el, el.getAttribute('style'), el.getAttribute('transform')]);
      const sewn = [];
      const restore = () => {
        kept.forEach((k) => { const el = k[0]; ['style', 'transform'].forEach((a, i) => { const v = k[i + 1]; if (el.getAttribute(a) !== v) { if (v === null) el.removeAttribute(a); else el.setAttribute(a, v); } }); el.removeAttribute('data-svg-origin'); if (el._gsap) el._gsap.uncache = 1; });   // (and GSAP reads each element afresh next time)
        sewn.forEach((el) => el.removeAttribute('pathLength'));
        qa('.hd-hemst, .hd-pullo, .hd-pullp, .hd-backo, .hd-backp').forEach((el) => el.removeAttribute('d'));
        qa('.hd-nq, .hd-haldi').forEach((el) => el.setAttribute('data-f', '1'));
        stage.removeAttribute('data-go'); stage.removeAttribute('data-end');
      };
      H.sig = sig();
      const mode = modeNow();
      window.__hd = { mode: mode };
      H.replay = H.pause = null;
      place();
      if (mode === 'still') return restore;   // the base CSS is the finished frame
      const fx = (root.getAttribute('data-fx') || '').split('|')[0];   // "v" velocity effects, "s" gentle snap (the herb set follows the bar, only so that a change of set rebuilds)
      const W = stage.offsetWidth, Hs = stage.offsetHeight;
      const sr = stage.getBoundingClientRect();
      const box = (r) => ({ x: r.left - sr.left + r.width / 2, y: r.top - sr.top + r.height / 2, w: r.width, h: r.height, l: r.left - sr.left, t: r.top - sr.top });
      const at = (el) => box(el.getBoundingClientRect());
      window.CustomEase.create('hdCloth', 'M0,0 C0.3,1.35 0.45,1 1,1');   // cloth settling: overshoots a little
      // ---- the master timeline: the whole story, 0 to 100. Only the mode decides what drives it ----
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      [['untie', 0], ['open', 8], ['fold', 27], ['roll', 49], ['print', 70], ['hem', 77], ['sew', 82], ['end', 100]].forEach((l) => tl.addLabel(l[0], l[1]));
      const on = (el, t) => tl.set(el, { autoAlpha: 1 }, t);     // hard cuts, both reversible
      const off = (el, t) => tl.set(el, { autoAlpha: 0 }, t);
      const land = (el, t) => { on(el, t); tl.fromTo(el, { scale: 1.07, xPercent: -50, x: 0 }, { scale: 1, xPercent: -50, x: 0, duration: 1.3, ease: 'hdCloth' }, t); };   // a label landing (it is centred on its herb by -50%, kept as a percentage)
      // a layer is promoted only while it moves
      const lift = (els, t0, t1) => { tl.set(els, { willChange: 'transform' }, t0); tl.set(els, { willChange: 'auto' }, t1); };
      // the stitch counter: a sewn line has pathLength = its stitch count and a dash list of n stitches then one long gap; the offset steps from n to 0, so stitches land one at a time and never slide
      const sew = (el, n, t0, t1, a) => {
        el.setAttribute('pathLength', String(n)); sewn.push(el);
        el.style.strokeDasharray = (new Array(n)).join(a + ' ' + (1 - a).toFixed(2) + ' ') + a + ' ' + (n + 1 - a).toFixed(2);
        tl.fromTo(el, { strokeDashoffset: n }, { strokeDashoffset: 0, duration: t1 - t0, ease: 'steps(' + n + ')' }, t0);
      };
      // a herb is inked stroke by stroke over its pricked pattern, then tacked down one stitch at a time. Each stroke's length is measured once here
      // (on screen: the strokes do not scale with the drawing), so nothing is measured while scrolling
      const ink = (sel, t0, t1, ghosts) => {
        const g = typeof sel === 'string' ? q(sel) : sel, ps = Array.prototype.slice.call(g.querySelectorAll('.hd-ikl')), d = t1 - t0, k = g.offsetWidth / 120 * 1.07;
        const lens = ps.map((p) => Math.ceil(p.getTotalLength() * k) + 2);
        ps.forEach((p, i) => { p.style.strokeDasharray = lens[i] + 'px ' + lens[i] + 'px'; });
        tl.fromTo([g].concat(!ghosts ? [] : typeof ghosts === 'string' ? qa(ghosts) : [ghosts]), { scale: 1.05 }, { scale: 1, transformOrigin: '50% 90%', duration: d, ease: 'power1.inOut' }, t0);
        tl.fromTo(ps, { strokeDashoffset: (i) => lens[i] }, { strokeDashoffset: 0, duration: d * 0.34, ease: 'power1.inOut', stagger: { amount: d * 0.66 } }, t0);
      };
      const tack = (sel, t0, t1) => qa(sel).forEach((g) => { const ts = Array.prototype.slice.call(g.querySelectorAll('.hd-tk')); ts.forEach((el, i) => on(el, t0 + (t1 - t0) * i / ts.length)); });
      const dip = (els, t) => tl.to(els, { y: 2, duration: 0.3, ease: 'power2.out' }, t).to(els, { y: 0, duration: 1.1, ease: 'hdCloth' }, t + 0.3);
      // the gauge: the charkha turns twice over the story; its cop fattens once per chapter
      tl.fromTo(q('.hd-whl'), { rotation: 0 }, { rotation: 720, svgOrigin: '28 30', duration: 100 }, 0);
      const cops = qa('.hd-cop');
      [10.5, 29, 51, 70, 96.6].forEach((t, i) => on(cops[i], t));
      // 1 · Untied (0 to 10.5): the bow slips in four cels, the cords run back into the knot, the thread is pulled out and wound onto the charkha, the flap springs
      const bow = q('.hd-bow'), bw = at(bow), bs = bw.w / 300, knot = { x: bw.l + 150 * bs, y: bw.t + 90 * bs };
      off(q('.hd-c1'), 2); on(q('.hd-c2'), 2); off(q('.hd-c2'), 4); on(q('.hd-c3'), 4); off(q('.hd-c3'), 6);
      tl.fromTo(qa('.hd-cw1.hd-cwl .hd-cord, .hd-cw2.hd-cwl .hd-cord'), { xPercent: 0 }, { xPercent: 101, duration: 4.5, ease: 'power1.in' }, 3);
      tl.fromTo(qa('.hd-cw1.hd-cwr .hd-cord, .hd-cw2.hd-cwr .hd-cord'), { xPercent: 0 }, { xPercent: -101, duration: 4.5, ease: 'power1.in' }, 3);
      tl.fromTo(q('.hd-cwt .hd-cord'), { yPercent: 0 }, { yPercent: 101, duration: 3.5, ease: 'power1.in' }, 4);
      tl.fromTo(q('.hd-cwb .hd-cord'), { yPercent: 0 }, { yPercent: -101, duration: 3.5, ease: 'power1.in' }, 4);
      const tailR = q('.hd-tailR.hd-s2');
      off(q('.hd-fray'), 5);
      tl.fromTo(qa('.hd-tailL, .hd-tailR'), { drawSVG: '0% 100%' }, { drawSVG: '0% 0%', duration: 2.5 }, 5);
      tl.to(q('.hd-beadA'), { motionPath: { path: tailR, start: 1, end: 0 }, duration: 2.5 }, 5);   // the bead rides the thread's end
      off(qa('.hd-cw, .hd-bow'), 7.5);
      const beadB = q('.hd-beadB'), gb = at(beadB), pr = at(patch);
      const sp = gb.w ? { x: gb.x, y: gb.y } : { x: pr.l + pr.w - 14, y: pr.y };
      const pulls = qa('.hd-pullo, .hd-pullp'), pull = q('.hd-pullp'), beadT = q('.hd-beadT');
      const pd = 'M' + knot.x.toFixed(1) + ',' + knot.y.toFixed(1) + ' C' + (knot.x - 16).toFixed(1) + ',' + (knot.y + (sp.y - knot.y) * 0.55).toFixed(1) + ' ' + (sp.x + (knot.x - sp.x) * 0.5).toFixed(1) + ',' + (sp.y - (sp.y - knot.y) * 0.5).toFixed(1) + ' ' + sp.x.toFixed(1) + ',' + sp.y.toFixed(1);
      pulls.forEach((p) => p.setAttribute('d', pd));
      on(q('.hd-pull'), 4.5);
      tl.fromTo(pulls, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 3 }, 4.5).to(pulls, { drawSVG: '100% 100%', duration: 3 }, 7.5);
      on(beadT, 7.5);
      tl.fromTo(beadT, { x: knot.x, y: knot.y }, { motionPath: { path: pull, autoRotate: 90 }, duration: 3 }, 7.5);
      off(q('.hd-pull'), 10.5); on(beadB, 10.5);
      const frC = qa('.hd-fr > *, .hd-fr .hd-fc, .hd-fr .hd-rc'), flC = qa('.hd-fl > *, .hd-fl .hd-fc, .hd-fl .hd-rc');
      tl.fromTo(frC, { '--hd-k1r': 0.05 }, { '--hd-k1r': 0.085, duration: 2.5, ease: 'hdCloth' }, 6);
      // 2 · Opened (8 to 29): the flaps fold back, right then left; the neem cloth's pattern is pricked, then the first herb is inked and sewn
      tl.fromTo(frC, { '--hd-k1r': 0.085 }, { '--hd-k1r': 1, duration: 12.5, immediateRender: false }, 8.5);
      tl.fromTo(flC, { '--hd-k1l': 0 }, { '--hd-k1l': 1, duration: 14 }, 10.5);
      off(qa('.hd-fr .hd-fw, .hd-fr .hd-hem'), 21.1); off(qa('.hd-fl .hd-fw, .hd-fl .hd-hem'), 24.6);
      on(qa('.hd-nf .hd-prk'), 8.4);
      qa('.hd-g1').forEach((g) => ink(g, 12.5, 22.5)); tack('.hd-g1', 21.5, 25.5); land(qa('.hd-lb1'), 25.5);   // every herb at once, done before the corner starts to fold
      // 3 · Folded (27 to 51): the neem cloth's corner folds back on the diagonal over the haldi cloth
      const nq = q('.hd-nq'), nf = q('.hd-nf'), haldi = q('.hd-haldi');
      on(haldi, 26.9); on(q('.hd-nr'), 27.1);
      tl.fromTo([nq, q('.hd-nqc'), q('.hd-nr'), haldi], { '--hd-k2': 0 }, { '--hd-k2': 1, duration: 18 }, 27);
      off(nf, 45.1); tl.set([nq, haldi], { attr: { 'data-f': '2' } }, 45.1);   // at rest only the corner triangle of the turned sheet is kept, over a haldi cloth that is no longer clipped
      // the first herb (cream ink on green) is never sliced by the turned corner's hem: it is taken off whole the moment that hem reaches it; the same herb, in ink, is on the haldi cloth beneath
      nq.style.setProperty('--hd-k2', '1');
      const tMax = parseFloat(getComputedStyle(nq).getPropertyValue('--hd-t')) || (W + Hs - 300);
      nq.style.removeProperty('--hd-k2');
      const kq = (t) => 27 + 18 * Math.max(0, Math.min(1, t / tMax));
      qa('.hd-nf .hd-herb').forEach((h) => {
        const l = q('.hd-nf .hd-lbl[data-x="' + h.getAttribute('data-x') + '"]'), a = box(h.querySelector('.hd-prk').getBoundingClientRect()), b = l ? at(l) : a;
        if (!a.w) { off([h].concat(l ? [l] : []), 27.2); return; }
        const xr = Math.max(a.l + a.w, b.l + b.w) + 14, yb = Math.max(a.t + a.h, b.t + b.h) + 14;
        off([h].concat(l ? [l] : []), Math.min(44.9, Math.max(27.2, kq(Math.max(W - xr, Hs - yb)))));
      });
      // 4 · Rolled (49 to 70): the haldi cloth rolls up to the top over the ivory
      const rollEls = qa('.hd-hw, .hd-hc, .hd-roll');
      lift(rollEls, 47, 63.5);   // promoted only once the diagonal's clip is gone
      on(q('.hd-ivory'), 48.9); on(q('.hd-roll'), 49);
      tl.fromTo(rollEls, { '--hd-k3': 0 }, { '--hd-k3': 1, duration: 14 }, 49);
      tl.fromTo(q('.hd-roll-in'), { scaleY: 0.46 }, { scaleY: 1, duration: 14, ease: 'steps(3)' }, 49);   // the roll thickens in three cels
      tl.fromTo(q('.hd-roll-l'), { y: 0 }, { y: 88, duration: 14 }, 49);                                    // its turns run past
      // 5 · Printed (70 to 77.5): the seal lands in two colours, gold first, then red a hair out of register; its ring of ticks is struck one by one
      const dips = qa('.hd-dip');
      on(q('.hd-sg'), 72); tl.fromTo(q('.hd-sg'), { scale: 1.07, rotation: -4 }, { scale: 1, rotation: 0, duration: 1.5, ease: 'hdCloth' }, 72);
      on(q('.hd-sr'), 74.5); tl.fromTo(q('.hd-sr'), { scale: 1.07 }, { scale: 1, duration: 1.5, ease: 'hdCloth' }, 74.5);
      sew(q('.hd-stk'), 24, 75.2, 77.4, 0.12);
      dip(dips, 72); dip(dips, 74.5);
      // 6 · Hemmed (77 to 84.5): the ivory's bottom edge turns up as a raw cuff and settles; a running stitch is sewn from the button's patch to the seal
      const k4 = qa('.hd-liftw, .hd-liftc, .hd-cuffw, .hd-cuff');
      lift(k4, 76.5, 84);
      tl.fromTo(k4, { '--hd-k4': 0 }, { '--hd-k4': 0.93, duration: 4.4 }, 77);
      tl.fromTo(k4, { '--hd-k4': 0.93 }, { '--hd-k4': 1, duration: 1.2, ease: 'hdCloth', immediateRender: false }, 81.4);
      const run = q('.hd-runp');
      if (run.getAttribute('d')) { on(q('.hd-runsv'), 78.4); sew(run, Math.max(4, Math.round(run.getTotalLength() / 9)), 78.5, 84.5, 0.53); }
      // 7 · Sewn (82.4 to 100): the needle rides the hem (MotionPath) and the stitches land behind it one at a time; as it goes the selvedge is printed letter by letter
      // and each label gets its gold cross stitch; the needle is parked with two back stitches and the thread drops off the hero to its bead
      const cuff = q('.hd-cuff'), parked = q('.hd-ndlp'), hem = q('.hd-hemst'), ndl = q('.hd-ndl');
      const x0 = 20, x1 = parked.getBoundingClientRect().left - cuff.getBoundingClientRect().left + 28;
      const n = Math.max(6, Math.round((x1 - x0) / 8.6)), T0 = 82.4, T1 = 95.5;
      const tn = (x) => T0 + (T1 - T0) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));   // when the needle passes a given x
      hem.setAttribute('d', 'M' + x0 + ',11 H' + x1.toFixed(1));
      sew(hem, n, T0, T1, 0.53);
      on(ndl, T0);
      tl.fromTo(ndl, { x: x0, y: 11 }, { motionPath: { path: hem, autoRotate: true }, duration: T1 - T0 }, T0);
      tl.fromTo(q('.hd-ndl-in'), { rotation: -8 }, { rotation: 6, transformOrigin: '11% 50%', duration: (T1 - T0) / 22, ease: 'sine.inOut', repeat: 21, yoyo: true }, T0);
      const sv = q('.hd-selv'), sa = at(sv), sn = Math.max(4, (sv.textContent || '').length);
      tl.fromTo(sv, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: Math.max(1.5, tn(sa.l + sa.w) - tn(sa.l)), ease: 'steps(' + sn + ')' }, tn(sa.l));
      qa('.hd-ivory .hd-lbl').forEach((lb, i) => { const t = Math.min(T1 - 0.4, Math.max(T0 + 0.6, tn(at(lb).x))); on(lb.querySelector('.hd-x'), t); if (dips[i]) dip(dips[i], t); });
      off(ndl, T1); on(parked, T1);
      const bks = qa('.hd-bk'); on(bks[0], 95.9); on(bks[1], 96.4);
      tl.fromTo(qa('.hd-tl'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 3.3 }, 96.4);   // the thread drops off the hero
      on(q('.hd-beadE'), 99.5);
      tl.progress(1).progress(0);   // render both ends once, so every tween is measured now and nothing is first met in reverse
      // ---- the lead-in: the scroll before the stage pins already loosens the parcel (the flap's edge lifts, the loops give, the bead drops and swings) ----
      const pre = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
      pre.fromTo(frC, { '--hd-pre': 0 }, { '--hd-pre': 1, duration: 1 }, 0)
        .fromTo(q('.hd-loops'), { scale: 1 }, { scale: 0.76, svgOrigin: '0 0', duration: 1 }, 0)
        .fromTo(q('.hd-tailp'), { y: 0 }, { y: 14, duration: 1 }, 0)
        .fromTo(q('.hd-tailp'), { rotation: 0 }, { rotation: -9, svgOrigin: '3 8', duration: 0.5, ease: 'sine.inOut', repeat: 1, yoyo: true }, 0);
      // ---- velocity: the hems lag behind the fold, the folded strips sway, the wheel leads, the needle and the bead swing; all settle like cloth ----
      let feed = () => {}, calm = () => {};
      if (fx.indexOf('v') >= 0 && !root.closest('.calm')) {
        // only the cloth that is in flight gets the lag (from, to in story time), so a resting cloth is never restyled or repainted by a scroll
        const lagGroups = [['.hd-fr > *, .hd-fr .hd-fc, .hd-fr .hd-rc', -1, 21.1], ['.hd-fl > *, .hd-fl .hd-fc, .hd-fl .hd-rc', 10.5, 24.6], ['.hd-nq, .hd-nqc', 27, 45.1], ['.hd-hw, .hd-hc, .hd-roll', 49, 63], ['.hd-cuff', 77, 84.5]].map((g) => ({ els: qa(g[0]), a: g[1], b: g[2], last: '0' }));
        const strips = qa('.hd-red'), whlv = q('.hd-whlv'), ndw = q('.hd-ndlw'), tsw = q('.hd-tsw');
        gsap.set(whlv, { svgOrigin: '28 30' }); gsap.set(ndw, { svgOrigin: '0 0' }); gsap.set(tsw, { svgOrigin: '3 8' });
        const lead = gsap.quickSetter(whlv, 'rotation', 'deg'), wob = gsap.quickSetter(ndw, 'rotation', 'deg'), swg = gsap.quickSetter(tsw, 'rotation', 'deg');
        const vel = { v: 0 };
        let last = '', lastSw = '0';
        const apply = () => {
          const s = vel.v.toFixed(3), t = tl.time();
          for (let i = 0; i < lagGroups.length; i++) { const g = lagGroups[i], val = (t > g.a && t < g.b) ? s : '0'; if (val !== g.last) { g.last = val; for (let j = 0; j < g.els.length; j++) g.els[j].style.setProperty('--hd-lag', val); } }
          const sw = (mode === 'scroll' && t > 24.6) ? (vel.v * 3).toFixed(2) : '0';   // the strips sway to the visitor's scroll only; a steady lean while the story plays by itself would read as a mistake
          if (sw !== lastSw) { lastSw = sw; for (let j = 0; j < strips.length; j++) strips[j].style.setProperty('--hd-sw', sw); }
          if (s !== last) { last = s; lead(+s * 25); wob(+s * 6); swg(+s * -10); }
        };
        const vTo = gsap.quickTo(vel, 'v', { duration: 0.35, ease: 'power3', onUpdate: apply });
        let back = null;
        const zero = () => { vel.v = 0; apply(); };
        const rest = gsap.delayedCall(0.16, () => { vTo.tween.pause(); back = gsap.to(vel, { v: 0, duration: 0.9, ease: 'elastic.out(1,0.45)', onUpdate: apply, onComplete: zero }); }).pause();
        feed = (v) => { if (back) { back.kill(); back = null; } vTo(gsap.utils.clamp(-1, 1, v), vel.v); rest.restart(true); };
        calm = () => { if (back) back.kill(); rest.kill(); vTo.tween.kill(); zero(); };
      }
      window.__hd.tl = tl; window.__hd.pre = pre;
      let io = null, onScr = null, onRef = null, onTap = null;
      if (mode === 'scroll') {
        // ---- scroll mode: the visitor's scroll scrubs the master; a second trigger scrubs the lead-in; a third only reads velocity ----
        // optional and gentle: only a stop that is already close to a finished picture settles onto it (from where the page is, never from where a flick was heading); anywhere else the page stays where the visitor left it
        const rests = [0, 0.305, 0.525, 0.715, 0.775, 1];
        const snap = fx.indexOf('s') >= 0 ? { snapTo: (v, self) => { const p = self && typeof self.progress === 'number' ? self.progress : v; let b = p, bd = 0.03; for (let i = 0; i < rests.length; i++) { const d = Math.abs(rests[i] - p); if (d < bd) { bd = d; b = rests[i]; } } return b; }, inertia: false, duration: { min: 0.25, max: 0.6 }, delay: 0.25, ease: 'power1.inOut' } : false;
        window.__hd.st = ST.create({ trigger: root, start: () => 'top ' + pinTop(), end: () => 'bottom ' + (pinTop() + stage.offsetHeight), scrub: 0.5, animation: tl, snap: snap });
        const preST = ST.create({ trigger: root, start: 0, end: () => 'top ' + pinTop(), scrub: 0.4, animation: pre });
        ST.create({ trigger: root, start: 'top bottom', end: 'bottom top', onUpdate: (self) => feed(self.getVelocity() / 1100) });
        // a refresh (the header changing height, a resize) pauses a scrub that is still easing; pick it up again, so the story never rests a hair off the scroll position
        onRef = () => [window.__hd.st, preST].forEach((s) => { const g = s && s.getTween(); if (g && !g.isActive() && Math.abs(s.animation.totalProgress() - s.progress) > 0.000001) { g.vars.totalProgress = s.progress; g.invalidate().restart(); } });
        ST.addEventListener('refresh', onRef);
        // the idle cue (the bead tugging on the bow's tail) stops at the first scrolled pixel
        onScr = () => { const go = window.scrollY > 0; if (go !== H.go) { H.go = go; stage.toggleAttribute('data-go', go); } };
        H.go = null; window.addEventListener('scroll', onScr, { passive: true }); onScr();
      } else {
        // ---- plays by itself: once, from the moment the hero is first seen (paused while it is out of view). Then the thread runs back from the parked needle
        // to where the bow was at the start and ties it again; the bow keeps bobbing, its tail swings and the charkha keeps turning (CSS, [data-end]).
        // Taps (anywhere on the hero, or the small button at the top left): while the story plays, it winds back and plays again; once the bow is tied,
        // the thread is drawn into the knot and the parcel folds itself back into the opening frame; from the opening frame, the two motions loop
        // (the story with its bow, then the fold back) until a tap lets the loop end at the opening frame ----
        const k = ((Number(root.getAttribute('data-play')) || 15) - 0.5) / 17.7;   // the setting is the length of the story in seconds; the bow takes about three more
        tl.progress(1); const nd = at(parked); tl.progress(0);   // the needle is measured where it is parked, at the end
        const pa = at(patch), ax = nd.l + nd.w * 0.25, ay = nd.y, lx = Math.max(10, pa.l * 0.5), kx = knot.x, ky = knot.y, f = (v) => v.toFixed(1);
        // its way back: along the hem to the left edge, up beside the button's patch, and in under the knot
        const back = 'M' + f(ax) + ',' + f(ay) + ' C' + f(ax - (ax - lx) * 0.45) + ',' + f(ay + 18) + ' ' + f(lx + 40) + ',' + f(ay + 12) + ' ' + f(lx) + ',' + f(ay - 34)
          + ' C' + f(lx - 6) + ',' + f(Math.min(ay - 60, pa.t - 30)) + ' ' + f(kx - bw.w * 0.42) + ',' + f(ky + bw.w * 0.32) + ' ' + f(kx) + ',' + f(ky);   // it rises beside the patch before it turns in
        const bk = qa('.hd-backo, .hd-backp'), bkp = q('.hd-backp');
        bk.forEach((el) => el.setAttribute('d', back));
        const end = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
        end.set(q('.hd-pull'), { autoAlpha: 1 }, 0)
          .fromTo(bk, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 1.4 }, 0.1)
          .set(beadT, { autoAlpha: 1 }, 0.1)
          .fromTo(beadT, { x: ax, y: ay }, { motionPath: { path: bkp, autoRotate: 90 }, duration: 1.4, immediateRender: false }, 0.1)
          .set(beadT, { autoAlpha: 0 }, 1.5)
          .set([bow, q('.hd-c3')], { autoAlpha: 1 }, 1.5)                                   // the bow is tied in the same four cels it slipped in, the other way
          .set(q('.hd-c3'), { autoAlpha: 0 }, 1.68).set(q('.hd-c2'), { autoAlpha: 1 }, 1.68)
          .set(q('.hd-c2'), { autoAlpha: 0 }, 1.86).set(q('.hd-c1'), { autoAlpha: 1 }, 1.86)
          .fromTo(q('.hd-loops'), { scale: 0.5 }, { scale: 1, svgOrigin: '0 0', duration: 1.1, ease: 'elastic.out(1,0.38)' }, 1.86)
          .fromTo(qa('.hd-tailL, .hd-tailR'), { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.6, ease: 'power2.out' }, 1.86)
          .to(q('.hd-beadA'), { motionPath: { path: tailR, start: 0, end: 1 }, duration: 0.6, ease: 'power2.out' }, 1.86)
          .set(q('.hd-fray'), { autoAlpha: 1 }, 2.46)
          .to({}, { duration: 0.5 }, 2.46);
        let lp = 0, lt = 0, phase = 'story', looping = false, stopReq = false, seen = true, rw = null, fold = null, hold = null;
        const cond = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' }, onUpdate: () => {
          const p = tl.progress(), t = cond.totalTime(), dt = t - lt;
          if (Math.abs(dt) > 0.001) { feed((p - lp) / dt / 0.16); lp = p; lt = t; }
          const go = pre.progress() > 0; if (go !== H.go) { H.go = go; stage.toggleAttribute('data-go', go); }
        }, onComplete: () => { if (!rw) { phase = 'tie'; end.restart(); } } });
        const T0 = 0.5;   // the story starts here; a replay winds back to this point
        cond.to({}, { duration: T0 })
          .to(pre, { progress: 1, duration: 0.8 * k })
          .to(tl, { progress: 0.105, duration: 1.6 * k })
          .to(tl, { progress: 0.305, duration: 2.9 * k }).to({}, { duration: 0.4 * k })
          .to(tl, { progress: 0.525, duration: 3.2 * k }).to({}, { duration: 0.4 * k })
          .to(tl, { progress: 0.715, duration: 2.9 * k }).to({}, { duration: 0.4 * k })
          .to(tl, { progress: 0.775, duration: 1.0 * k }).to({}, { duration: 0.5 * k })
          .to(tl, { progress: 1, duration: 3.6 * k }).to({}, { duration: 0.3 });
        H.go = null;
        // the opening frame again, from the finished one: the thread is drawn into the knot, the bow gives, and the parcel closes back over the herbs layer by
        // layer (the story's own timeline, run backwards); for the last stretch the bow is the story's own again, so it ties itself in its four cels as the cords wrap
        const foldBack = () => {
          phase = 'fold'; stage.removeAttribute('data-end');
          fold = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: () => {
            fold = null; H.go = false; stage.removeAttribute('data-go');
            if (looping && !stopReq) { phase = 'wait'; hold = gsap.delayedCall(1.2, () => { hold = null; startStory(); }); }
            else { looping = false; stopReq = false; phase = 'start'; }
          } });
          fold.to(bk, { drawSVG: '100% 100%', duration: 0.9, ease: 'power2.in' }, 0)
            .to(q('.hd-loops'), { scale: 0.76, svgOrigin: '0 0', duration: 0.6, ease: 'back.out(3)' }, 0)
            .to(tl, { progress: 0.0605, duration: 2.9 }, 0.35)
            .set([q('.hd-c1'), q('.hd-fray')], { autoAlpha: 0 }, 3.25)
            .to(tl, { progress: 0, duration: 1.2, ease: 'power1.inOut' }, 3.25)
            .to(pre, { progress: 0, duration: 0.7, ease: 'power2.out' }, 3.75);
        };
        const startStory = () => { if (!seen) { phase = 'due'; return; } phase = 'story'; stage.removeAttribute('data-end'); cond.restart(); };
        end.eventCallback('onComplete', () => {
          stage.setAttribute('data-end', '');
          if (looping && !stopReq) { phase = 'hold'; hold = gsap.delayedCall(2.4, () => { hold = null; foldBack(); }); }
          else if (looping) { phase = 'hold'; hold = gsap.delayedCall(1.2, () => { hold = null; foldBack(); }); }
          else phase = 'tied';
        });
        const go = () => {
          if (rw) return;
          if (phase === 'due' && seen) { startStory(); return; }
          if (phase === 'story') { if (seen && cond.progress() < 1) cond.play(); else cond.pause(); }
        };
        H.replay = () => {
          if (rw) return;
          if (looping) { stopReq = true; return; }   // a tap while the two motions loop lets the loop end at the opening frame
          if (phase === 'tied') { foldBack(); return; }
          if (phase === 'start') { looping = true; stopReq = false; startStory(); return; }
          if (phase !== 'story') return;               // while the bow is tied or the parcel folds, a tap waits for the motion to finish
          cond.pause();
          const t = cond.time();
          if (t <= T0 + 0.05) { go(); return; }
          rw = gsap.to(cond, { time: T0, duration: Math.min(1.6, 0.6 + t * 0.05), ease: 'power2.inOut', onComplete: () => { rw = null; if (seen) cond.play(); } });
        };
        onTap = (e) => { const el = e.target; if (el && el.closest && el.closest('a, button, input, select, textarea, label, [role="button"]')) return; H.replay(); };
        root.addEventListener('click', onTap); root.setAttribute('data-tap', '');
        if (typeof IntersectionObserver === 'function') { io = new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; go(); }); io.observe(stage); }
        go();
        H.stopPlay = () => { [rw, fold, hold, end, cond].forEach((x) => { if (x) x.kill(); }); };
        window.__hd.cond = cond; window.__hd.end = end; window.__hd.phase = () => phase + (looping ? '+loop' : '') + (stopReq ? '+stop' : '');
      }
      return () => { if (io) io.disconnect(); if (onScr) window.removeEventListener('scroll', onScr); if (onRef) ST.removeEventListener('refresh', onRef); if (onTap) { root.removeEventListener('click', onTap); root.removeAttribute('data-tap'); } if (H.stopPlay) { H.stopPlay(); H.stopPlay = null; } calm(); restore(); H.replay = H.pause = null; };
    });
    // rebuild when the stage really changes size or a setting changes; measure again when the header changes height
    let rt = 0, ht = 0;
    const check = () => { clearTimeout(rt); rt = setTimeout(() => { if (sig() !== H.sig) gsap.matchMediaRefresh(); }, 180); };
    if (typeof ResizeObserver === 'function') {
      H.ro = new ResizeObserver(check); H.ro.observe(stage); H.ro.observe(patch);
      const hdr = document.querySelector('.hdr');
      H.hro = new ResizeObserver(() => { clearTimeout(ht); ht = setTimeout(() => ST.refresh(), 120); });
      if (hdr) H.hro.observe(hdr);
    }
    if (typeof MutationObserver === 'function') {
      H.mo = new MutationObserver(check);
      H.mo.observe(root, { attributes: true, attributeFilter: ['class', 'style', 'data-play', 'data-fx'] });
      H.mo.observe(inner, { attributes: true, attributeFilter: ['class'] });
      const paper = root.closest('.paper');
      if (paper) H.mo.observe(paper, { attributes: true, attributeFilter: ['class'] });
    }
    H.kill = () => { if (H.unshell) H.unshell(); clearTimeout(rt); clearTimeout(ht); if (H.ro) H.ro.disconnect(); if (H.hro) H.hro.disconnect(); if (H.mo) H.mo.disconnect(); mm.revert(); };
  },
  heroUnmount() { if (this.hd) { this.hd.kill(); this.hd = null; window.__hd = null; } }
  };
  function boot() {
    var root = document.querySelector('.hd');
    if (!root) return;
    try { comp.heroMount(); } catch (e) { if (window.console) console.error(e); }
    var rp = root.querySelector('.hd-replay');
    if (rp && !rp.__kh) { rp.__kh = 1; rp.addEventListener('click', function () { if (comp.hd && comp.hd.replay) comp.hd.replay(); }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  document.addEventListener('shopify:section:unload', function (e) { if (e.target && e.target.querySelector && e.target.querySelector('.hd')) comp.heroUnmount(); });
  document.addEventListener('shopify:section:load', function (e) { if (e.target && e.target.querySelector && e.target.querySelector('.hd')) { comp.heroUnmount(); boot(); } });
})();
