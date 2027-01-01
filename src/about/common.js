// What every version of the About page shares: the visitor's business name, kept for the
// Work page and the contact form too.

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
      // how many letters go beside each other: on one line, on two, and with one word on each
      const word = Math.max(...text.split(' ').map((w) => w.length));
      el.style.setProperty('--len', Math.max(6, text.length));
      el.style.setProperty('--two', Math.max(6, word, Math.ceil(text.length / 2) + 1));
      el.style.setProperty('--word', Math.max(6, word));
    });
  });
  root.querySelectorAll('input[data-brand-field]').forEach((el) => {
    el.value = name;
    el.addEventListener('input', () => setBrand(el.value));
    onBrand((n) => { if (document.activeElement !== el) el.value = n; });
  });
}
