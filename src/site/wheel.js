// The wheel feels the same on every page of a site: with a mouse the page glides after it. A finger
// moves a page itself, and so it is with everything that scrolls inside a page. A press ends the
// glide, so a page that moves by itself after a press is not pulled back.
const MOUSE = matchMedia('(hover: hover) and (pointer: fine)').matches;

/** how: { autoRaf: true } where the page has no loop of its own to drive it (glide.raf(now), once a frame). Nothing without a mouse. */
export async function glide(how) {
  if (!MOUSE) return null;
  const { default: Lenis } = await import('lenis'), it = new Lenis({ lerp: .11, wheelMultiplier: 1, allowNestedScroll: true, ...how });
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (it.isScrolling === 'smooth') it.reset(); }, { capture: true, passive: true });
  return it;
}
