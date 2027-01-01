// How far a page's own clock goes from one picture to the next.
//
// One late picture (a photo is being read, a shader built) is swallowed, so that nothing jumps.
// Where every picture is late the clock keeps real time instead. Otherwise a slow phone plays
// everything in slow motion: at five pictures a second an opening of three seconds took thirteen,
// and the headline and the button only come at its end.
const STEP = 0.05;

/** A clock of one's own: feed it the seconds since the last picture, it says how far to go. */
export function stride() {
  let late = 0;
  return (gone) => { late = gone > STEP ? late + 1 : 0; return Math.max(0, Math.min(late > 2 ? 0.34 : STEP, gone)); };
}
/** The same time in steps of a twentieth of a second at most: a spring that is fed more at once flies off. */
export function steps(dt, step) { for (let left = dt; left > 1e-6; left -= STEP) step(Math.min(STEP, left)); }
