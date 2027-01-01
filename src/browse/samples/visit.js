// The visitor's own visit, counted for the tracking sample. It never leaves the page.
const t0 = performance.now(), seen = new Set(), asked = new Set();
export const visit = {
  steps: { read: 0, pressed: 0, list: 0 }, at: {},
  on: new Set(),
  tell() { for (const f of visit.on) f(visit); },
  read(id) { if (seen.has(id)) return; seen.add(id); visit.steps.read = seen.size; visit.at.read ??= visit.now(); visit.tell(); },
  press() { visit.steps.pressed++; visit.at.pressed ??= visit.now(); visit.tell(); },
  list(n) { visit.steps.list = n; if (n) visit.at.list ??= visit.now(); visit.tell(); },
  now: () => Math.round((performance.now() - t0) / 1000), asked,
};
addEventListener('click', (e) => { if (e.isTrusted && e.target.closest('a, button')) visit.press(); }, true);
