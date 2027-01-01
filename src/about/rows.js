// Rows of which one is open at a time. Opening one makes room with a spring, and everything on
// the page below goes along. In the HTML these are ordinary <details>, and without this script
// they still work as those.
import { run, slide } from '../spring.js';

// `head()` is how much of the top of the screen is covered.
export function rows(root, head = () => 72) {
  const all = [...root.querySelectorAll('details')];
  all.forEach((d) => d.removeAttribute('name'));
  // whatever stands beside them and under them, on the page as well
  const rest = () => {
    const out = [...root.parentElement.children].filter((n) => n !== root);
    for (let n = root.parentElement; n && n !== document.body; n = n.parentElement) for (let s = n.nextElementSibling; s; s = s.nextElementSibling) out.push(s);
    return out.filter((n) => n.offsetHeight && !/fixed|absolute/.test(getComputedStyle(n).position));
  };
  all.forEach((d) => d.querySelector('summary').addEventListener('click', (e) => {
    e.preventDefault();
    const open = !d.open;
    let box;
    slide([...all, ...rest()], () => { all.forEach((o) => { o.open = o === d && open; }); box = d.getBoundingClientRect(); });
    if (open) [...d.children].slice(1).forEach((p) => run(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 150, delay: 70 }));
    // all of it is brought into view, its first line above all
    const high = head() + 16, low = window.innerHeight - 96, by = Math.min(box.top - high, Math.max(0, box.bottom - low));
    if (Math.abs(by) > 2 && (by > 0 ? open : true)) scrollBy({ top: by, behavior: 'smooth' });
  }));
}
