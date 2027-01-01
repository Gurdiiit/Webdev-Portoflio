// Which of the elements that stand have to go again, so that a phone does not run out of memory.
//
// standing: [{ off, shown, used }], where off is how far its middle is from the middle of the
// screen (below is more than 0), shown says that it is on the screen, and used that somebody is
// in the middle of something there. way is 1 when the page is going down and -1 going up.
//
// What can be seen always stays, and so do the two that come next. Otherwise a frame could be
// empty right in the middle of the screen: it came near, had to go because others were nearer,
// and nothing put it up again on its way in.
export function surplus(standing, most, way = 1) {
  const over = standing.length - Math.max(most, standing.filter((s) => s.shown).length + 2);
  if (over <= 0) return [];
  const far = (s) => Math.abs(s.off) * (s.off * way < 0 ? 3 : 1); // what has gone past goes first
  return standing.filter((s) => !s.shown && !s.used).sort((a, b) => far(b) - far(a)).slice(0, over);
}
