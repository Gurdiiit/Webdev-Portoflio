// The pictures on the backs of the panels: every piece as it stands in its window, very small,
// one sheet per project (tools in the repository's notes). Upper row: computer, lower row: phone.
// PART: what does the work in it, for the computer's picture and the phone's: boxes as shares of
// the picture [x, y, wide, high], or a circle [x, y, radius as a share of the width].
const files = import.meta.glob('./backs/*.webp', { query: '?url', import: 'default', eager: true });
export const W = 160, H = 96;
export const ORDER = {
  'khadi-india': ['bar', 'quick', 'garland', 'cart', 'mega-menu', 'ingredients', 'kits'],
  'shiva-opticals': ['colour', 'shape', 'compare', 'day-night', 'mega-menu', 'sticky-cart', 'cart-drawer'],
  tanjore: ['menu', 'chat', 'whatsapp', 'mega-menu', 'header', 'tabs', 'message', 'form-fields'],
  'chothu-ram-sant-ram': ['search', 'filter', 'tray', 'mega-menu', 'product-card', 'floating-tray'],
  'woodizm-studio': ['moved', 'sort', 'bag', 'product-row', 'added-note'],
};
const PART = {
  'khadi-india': {
    bar: [[[0.13, 0.87, 0.77, 0.13]], [[0, 0.88, 1, 0.12]]],
    quick: [[[0.29, 0.6, 0.42, 0.33], [0.75, 0.01, 0.24, 0.1]], [[0.14, 0.62, 0.74, 0.33], [0.62, 0.02, 0.35, 0.1]]],
    garland: [[[0, 0.03, 1, 0.165], [0.14, 0.195, 0.26, 0.37], [0.61, 0.195, 0.26, 0.435]], [[0, 0.03, 1, 0.17], [0.08, 0.2, 0.38, 0.34], [0.54, 0.2, 0.39, 0.4]]],
    cart: [[[0.685, 0, 0.315, 1]], [[0.28, 0.26, 0.3, 0.09], [0.28, 0.51, 0.3, 0.08], [0.08, 0.69, 0.9, 0.23]]],
    'mega-menu': [[[0.03, 0.17, 0.94, 0.5]], [[0.13, 0.13, 0.87, 0.53]]],
    ingredients: [[[0.33, 0.1, 0.34, 0.38], [0.74, 0.76, 0.24, 0.21]], [[0.3, 0.16, 0.42, 0.44], [0.74, 0.81, 0.22, 0.17]]],
    kits: [[[0.1, 0.38, 0.82, 0.2], [0.58, 0.7, 0.36, 0.14]], [[0.17, 0.38, 0.68, 0.15], [0.47, 0.65, 0.46, 0.12]]],
  },
  'shiva-opticals': {
    colour: [[[0.58, 0.39, 0.39, 0.35], [0.06, 0.35, 0.44, 0.34]], [[0.02, 0.665, 0.95, 0.18], [0.1, 0.16, 0.8, 0.22]]],
    shape: [[[0, 0.14, 0.185, 0.51]], [[0.02, 0.12, 0.78, 0.17]]],
    compare: [[[0.03, 0.64, 0.94, 0.34]], [[0.02, 0.77, 0.96, 0.22]]],
    'day-night': [[[0.9, 0.1, 0.46]], [[0.875, 0.08, 0.66]]],
    'mega-menu': [[[0.02, 0.26, 0.96, 0.55]], [[0.04, 0.28, 0.93, 0.47]]],
    'sticky-cart': [[[0.015, 0.77, 0.955, 0.21]], [[0.03, 0.82, 0.95, 0.17]]],
    'cart-drawer': [[[0.26, 0.37, 0.24, 0.12], [0.03, 0.68, 0.93, 0.28]], [[0.33, 0.29, 0.28, 0.09], [0.33, 0.61, 0.28, 0.09], [0.04, 0.76, 0.92, 0.21]]],
  },
  tanjore: {
    menu: [[[0.05, 0.265, 0.89, 0.115], [0.05, 0.84, 0.89, 0.16]], [[0.05, 0.28, 0.9, 0.11], [0.05, 0.9, 0.9, 0.08]]],
    chat: [[[0.05, 0.58, 0.76, 0.11], [0.06, 0.28, 0.84, 0.29]], [[0.04, 0.585, 0.88, 0.1], [0.06, 0.23, 0.78, 0.2]]],
    whatsapp: [[[0.53, 0.85, 0.45, 0.14]], [[0.48, 0.86, 0.5, 0.12]]],
    'mega-menu': [[[0.34, 0.165, 0.65, 0.36]], [[0.03, 0.18, 0.94, 0.37]]],
    header: [[[0, 0, 1, 0.12]], [[0, 0, 1, 0.14]]],
    tabs: [[[0.05, 0.03, 0.44, 0.1], [0.05, 0.15, 0.5, 0.42]], [[0.05, 0.03, 0.5, 0.1], [0.05, 0.15, 0.85, 0.43]]],
    message: [[[0.17, 0.1, 0.66, 0.11], [0.02, 0.82, 0.96, 0.17]], [[0.13, 0.115, 0.73, 0.1], [0.02, 0.76, 0.96, 0.23]]],
    'form-fields': [[[0.07, 0.35, 0.86, 0.28]], [[0.07, 0.34, 0.85, 0.3]]],
  },
  'chothu-ram-sant-ram': {
    search: [[[0.06, 0.27, 0.88, 0.12], [0.06, 0.4, 0.88, 0.15]], [[0.05, 0.19, 0.92, 0.11], [0.05, 0.305, 0.92, 0.11]]],
    filter: [[[0.03, 0.03, 0.94, 0.17], [0.11, 0.48, 0.36, 0.4]], [[0.02, 0.01, 0.96, 0.115], [0.1, 0.49, 0.38, 0.26]]],
    tray: [[[0.63, 0, 0.37, 1]], [[0.03, 0.14, 0.94, 0.25], [0.03, 0.83, 0.94, 0.11]]],
    'mega-menu': [[[0.02, 0.14, 0.97, 0.35]], [[0.03, 0.13, 0.95, 0.66]]],
    'product-card': [[[0.285, 0.56, 0.43, 0.2], [0.635, 0.84, 0.085, 0.1], [0.9, 0.01, 0.1, 0.11]], [[0.72, 0.855, 0.17, 0.11], [0.83, 0.01, 0.16, 0.11], [0.12, 0.575, 0.77, 0.19]]],
    'floating-tray': [[[0.61, 0.82, 0.37, 0.17]], [[0.52, 0.86, 0.47, 0.125]]],
  },
  'woodizm-studio': {
    moved: [[[0.39, 0.1, 0.6, 0.42]], [[0.39, 0.06, 0.6, 0.56]]],
    sort: [[[0.02, 0.12, 0.88, 0.17]], [[0.03, 0.08, 0.94, 0.11]]],
    bag: [[[0.68, 0, 0.32, 1]], [[0.06, 0.15, 0.92, 0.26], [0.08, 0.71, 0.88, 0.26]]],
    'product-row': [[[0.03, 0.205, 0.97, 0.58]], [[0.03, 0.3, 0.97, 0.46]]],
    'added-note': [[[0.05, 0.755, 0.9, 0.21]], [[0.03, 0.81, 0.94, 0.17]]],
  },
};
const sheets = new Map();
const open = (id) => { if (!sheets.has(id)) sheets.set(id, (async () => { const src = files[`./backs/${id}.webp`]; if (!src) return null; const im = new Image(); im.src = src; try { await im.decode(); return im; } catch { return null; } })()); return sheets.get(id); };
/** The picture of a piece, where it is on its sheet, and what to light in it. */
export async function BACKS(id, key, phone) {
  const im = await open(id), i = Math.max(0, (ORDER[id] || []).indexOf(key)), p = PART[id]?.[key];
  return { im, box: [i * W, phone ? H : 0, W, H], part: p ? p[phone ? 1 : 0] || p[0] : null };
}
