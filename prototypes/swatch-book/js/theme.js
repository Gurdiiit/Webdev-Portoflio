// Day and night. Kora is the unbleached ground, neel the indigo one. The new
// ground spreads from the switch like dye where the browser can do that.

import { prefersReducedMotion } from './util.js';

export function initTheme({ button }) {
  const root = document.documentElement;
  const systemDark = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = () => {
    const set = root.getAttribute('data-theme');
    return set ? set === 'dark' : systemDark();
  };

  function label() {
    const dark = isDark();
    button.setAttribute('aria-pressed', dark ? 'true' : 'false');
    button.setAttribute('aria-label', dark ? 'Switch to the day ground' : 'Switch to the night ground');
  }

  function toggle(origin = button) {
    const next = isDark() ? 'light' : 'dark';
    const apply = () => {
      root.setAttribute('data-theme', next);
      label();
    };
    try { localStorage.setItem('sb-ground', next === 'dark' ? 'night' : 'day'); } catch (e) { /* private mode: the choice lasts for this visit */ }
    if (!document.startViewTransition || prefersReducedMotion()) { apply(); return; }
    const r = origin.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty('--dye-x', x + 'px');
    root.style.setProperty('--dye-y', y + 'px');
    root.style.setProperty('--dye-r', far + 'px');
    document.startViewTransition(apply);
  }

  button.addEventListener('click', () => toggle(button));
  // the host page or the system may change the ground too
  new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (typeof matchMedia === 'function') matchMedia('(prefers-color-scheme: dark)').addEventListener('change', label);
  label();
  return { toggle, isDark };
}
