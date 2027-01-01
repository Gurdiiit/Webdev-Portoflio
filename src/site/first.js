// The first thing every page runs, before any of it is drawn: build.js writes it into the page. Does
// the visitor come from another page of this site? Then what that one left up is kept for
// src/browse/carry.js, `is-arriving` is set on the root element and stays there, and the file that
// shows it again is asked for. It is part of the page's very first picture. Somebody who opens the
// site here waits for none of that.
(function () {
  // a page change that the browser cuts short is no fault: nothing of it goes to the console
  ['pageswap', 'pagereveal'].forEach(function (when) { addEventListener(when, function (e) { var t = e.viewTransition; if (t) [t.ready, t.finished, t.updateCallbackDone].forEach(function (p) { if (p) p.catch(function () {}); }); }); });
  // Chrome gives one of these promises to nobody: a page that it has revealed without the change still hears that the change was cut short
  addEventListener('unhandledrejection', function (e) { if (/ViewTransition|Transition was/.test(e.reason && e.reason.message)) e.preventDefault(); });
  var root = document.documentElement, me = document.currentScript, it = null, how = (performance.getEntriesByType('navigation')[0] || {}).type;
  try { it = JSON.parse(sessionStorage.getItem('carry')); sessionStorage.removeItem('carry'); } catch (e) { /* a private window */ }
  if (!it || it.look !== root.dataset.look || it.to !== location.href || how === 'reload' || how === 'back_forward' || Date.now() - it.at > 9000) return;
  window.carried = it; root.classList.add('is-arriving');
  if (me.dataset.cover) me.dataset.cover.split(' ').forEach(function (f, i) { document.write(i ? '<link rel="modulepreload" crossorigin href="' + f + '">' : '<script type="module" crossorigin blocking="render" src="' + f + '"><\/script>'); });
})();
