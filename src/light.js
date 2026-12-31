// The one way things arrive on this page: each block comes up out of the dark as soon as it
// is scrolled to, and a heading comes up line by line. It has to be over quickly, because it
// is what is being read, so nothing waits long and nothing is painted twice (see "arriving"
// in style.css).
const NEXT = 40; // ms between blocks that arrive together
const LINE = 50; // ms between the lines of a heading

// The lines a heading has broken into, as the browser has set it.
function linesOf(heading) {
  const node = heading.firstChild, range = document.createRange(), lines = [];
  let top = null;
  for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
    range.setStart(node, index); range.setEnd(node, index + word.length);
    const y = range.getBoundingClientRect().top;
    if (top === null || Math.abs(y - top) > 2) { lines.push([]); top = y; }
    lines[lines.length - 1].push(word);
  }
  return lines.map((words) => words.join(' '));
}

function arrive(el, after) {
  el.style.setProperty('--after', `${after}ms`);
  let last = el, whole = null;
  if (/^H[12]$/.test(el.tagName) && el.childNodes.length === 1 && el.firstChild.nodeType === Node.TEXT_NODE) {
    const lines = linesOf(el);
    if (lines.length > 1) {
      whole = el.textContent;
      el.replaceChildren(...lines.map((text, i) => {
        last = document.createElement('span');
        last.textContent = `${text} `;
        last.style.setProperty('--after', `${after + i * LINE}ms`);
        return last;
      }));
      el.classList.add('is-lines');
    }
  }
  el.classList.add('is-lit');
  // once it is there it is plain text again, free to break anew when the window changes
  let over = false;
  const rest = () => {
    if (over) return;
    over = true;
    if (whole !== null) el.textContent = whole;
    el.classList.remove('is-lines', 'is-lit');
    delete el.dataset.dark;
    el.style.removeProperty('--after');
  };
  last.addEventListener('animationend', (e) => { if (e.target === last && e.animationName === 'arrive') rest(); });
  setTimeout(rest, 1500);
}

export function light(blocks, root = null) {
  const seen = new IntersectionObserver((entries) => {
    let order = 0; // blocks that arrive together come up one after another
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      arrive(target, Math.min(order++, 5) * NEXT);
    }
  }, { root });
  for (const el of blocks) { el.dataset.dark = ''; seen.observe(el); }
  return seen;
}
