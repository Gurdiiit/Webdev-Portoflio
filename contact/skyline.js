// The end of "First light"'s contact page: the city in the morning, standing on the footer.
// Two rows of roofs as SVG paths, drawn when the site is built (contact/build.js) and the same
// every time. They are lower in the middle, where the sun comes up (contact/first-light.css).
const WIDE = 1600, HIGH = 200;
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

function roofs(seed, { low, high, wide: [least, most], floor, flat }) {
  const r = dice(seed), all = [];
  let d = `M0 ${HIGH}`;
  for (let x = 0; x < WIDE;) {
    let w = Math.round(least + r() * (most - least));
    if (WIDE - x - w < least) w = WIDE - x;
    const out = Math.min(1, Math.max(0, (Math.abs(x + w / 2 - WIDE / 2) / (WIDE / 2) - flat) * 3.2));
    const h = Math.round(floor + (low + r() * (high - low)) * (0.34 + 0.66 * out)), y = HIGH - h, kind = r(), third = Math.round(w * 0.3);
    if (kind < 0.24) d += `V${y}h${w - third}v${Math.round(7 + r() * 13)}h${third}`; // a lower side
    else if (kind < 0.42) { const up = Math.round(6 + r() * 7); d += `V${y}h${third}v-${up}h${third}v${up}h${w - 2 * third}`; } // a lift house
    else if (kind < 0.52) { const at = Math.round(w * (0.3 + r() * 0.4)); d += `V${y}h${at}v-${Math.round(14 + r() * 16)}h2V${y}h${w - at - 2}`; } // a mast
    else d += `V${y}h${w}`;
    all.push([x, y, w, h]); x += w;
    if (r() < 0.2 && x < WIDE - 40) { const gap = Math.round(5 + r() * 9); d += `V${HIGH - floor}h${gap}`; x += gap; }
  }
  return [`${d}V${HIGH}z`, all];
}

// the crane from the page's scene, with a floor on its hook
function crane(x, top, arm, back, rope) {
  let d = `M${x - 3} ${HIGH}V${top}h6V${HIGH}`;
  for (let y = HIGH, s = -3; y > top; y -= 9, s = -s) d += `M${x + s} ${y}L${x - s} ${Math.max(top, y - 9)}`;
  const hook = x + Math.round(arm * 0.7), end = top + rope;
  return `${d}M${x - back} ${top}H${x + arm}M${x - back + 3} ${top}L${x} ${top - 14}V${top}M${x} ${top - 14}L${x + arm - 7} ${top}M${hook} ${top}V${end - 7}L${hook - 11} ${end}M${hook} ${end - 7}l11 7`;
}

export function skyline() {
  const [far] = roofs(77, { low: 40, high: 122, wide: [24, 58], floor: 12, flat: 0.03 });
  const [near, all] = roofs(31, { low: 26, high: 96, wide: [34, 82], floor: 10, flat: 0.09 }), r = dice(99);
  let lit = '';
  for (const [x, y, w, h] of all) for (let b = y + 8; b < y + h - 12 && h > 24; b += 10) for (let a = x + 7; a < x + w - 9; a += 9) if (r() < 0.085) lit += `M${a} ${b}h4v5h-4z`;
  const svg = (name, inner) => `<svg class="dawn__${name}" viewBox="0 0 ${WIDE} ${HIGH}" preserveAspectRatio="xMidYMax slice">${inner}</svg>`;
  return svg('far', `<path d="${far}"/>`) + svg('near', `<path class="dawn__crane" d="${crane(918, 78, 82, 26, 42)}"/><path d="M965 120h20v7h-20z${near}"/><path class="dawn__lit" d="${lit}"/>`);
}
