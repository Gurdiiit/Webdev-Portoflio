// The one way things arrive on this page: the light comes down over them. Every block
// waits in the dark until it is scrolled to, then is lit from its top edge downward.
export function light(blocks, root = null) {
  const seen = new IntersectionObserver((entries) => {
    let order = 0; // blocks that arrive together are lit one after another
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      target.style.setProperty('--after', `${Math.min(order++, 5) * 70}ms`);
      target.classList.add('is-lit');
      // the mask goes once it has done its work, so shadows and focus rings are not cut off
      target.addEventListener('transitionend', (e) => { if (e.target === target && e.propertyName === '--lit') target.classList.add('is-day'); });
      setTimeout(() => target.classList.add('is-day'), 2200);
    }
  }, { root, rootMargin: '0px 0px -10% 0px' });
  for (const el of blocks) { el.dataset.dark = ''; seen.observe(el); }
  return seen;
}
