// What every version of the About page shares: the visitor's business name, kept for the
// Work page and the contact form too, and the lime button's press.
import { squash } from './spring.js';

const KEY = 'brand';
const read = () => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
const listeners = new Set();
let name = read();

export const brand = () => name;
export function setBrand(value) {
  name = value.replace(/\s+/g, ' ').trim().slice(0, 40);
  try { if (name) sessionStorage.setItem(KEY, name); else sessionStorage.removeItem(KEY); } catch { /* private window */ }
  listeners.forEach((fn) => fn(name));
}
// Every element marked data-brand shows the name, or its own first words when there is none.
export function onBrand(fn) { listeners.add(fn); fn(name); }
export function wireBrand(root = document) {
  root.querySelectorAll('[data-brand]').forEach((el) => {
    const blank = el.dataset.brand || el.textContent;
    onBrand((n) => {
      const text = n || blank;
      el.textContent = text;
      el.style.setProperty('--len', Math.max(6, text.length));
    });
  });
  root.querySelectorAll('input[data-brand-field]').forEach((el) => {
    el.value = name;
    el.addEventListener('input', () => setBrand(el.value));
    onBrand((n) => { if (document.activeElement !== el) el.value = n; });
  });
}

document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.talk, .quiet');
  if (b) squash(b, 0.09);
});
