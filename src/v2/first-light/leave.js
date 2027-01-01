// How each product leaves its photo. Kept apart from the shapes (src/v2/city/things.js), which are
// only fetched once the opening stands: the story has to know this much from the start.
export { BOTTLE } from '../city/bottle.js';
// wait: how long after the sun is up. time and bounce: its spring. back: how fast it lies down again.
export const OUT = {
  bottle: { wait: 0, time: .62, bounce: .34, back: .50 },
  coffee: { wait: .30, time: .52, bounce: .40 },
  glasses: { wait: .52, time: .64, bounce: .30, back: .46 },
  coasters: { wait: .70, time: .44, bounce: .46 },
  drill: { wait: .84, time: .95, bounce: .16, back: .50 },
};
