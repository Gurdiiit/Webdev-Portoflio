// Everything the site says about the dashboard, in one place, so a new name is one change.
// The words follow /mnt/project-files/v2/content/dashboard.md.
export default {
  site: 'daybreak',
  name: 'Daybreak Dashboard',
  kind: 'Sales dashboard',
  line: 'The morning report reads itself out before the first meeting.',
  note: 'The numbers here are made up.',
  picture: 'Daybreak Dashboard, a sales dashboard, shown as a working miniature',
  // what the demo shows, scene by scene; `yours` is the same step when the visitor has it
  steps: [
    { title: 'The day in one sentence', line: 'The first line says who carried the week and who has not reported yet.', yours: 'Read the first line. You are about to change it.' },
    { title: 'A brief that plays itself', line: 'The Monday meeting in three short chapters, with no slides to make.', yours: 'Press Play the brief.' },
    { title: 'Every product on one map', line: 'Bigger sells more. Orange is falling, and one press tells you why.', yours: 'Press anything orange to see why it fell.' },
    { title: 'A late file, dropped in', line: 'The missing days fill in, and every page counts them at once.', yours: 'Drag the file into the box, then go back to the first page.' },
  ],
  // the same first line for other trades (morning.js): what matters, the press that deals with
  // it, and what it says then. The sun is how far along things are, before and after.
  mornings: [
    { trade: 'Clinic', lines: ['Fourteen booked today.', 'Two rooms are free\u00a0after\u00a03.'], goal: 'A full day', part: 74, of: 'booked', press: 'Ask the waiting list', done: 'Eight people have been\u00a0asked.', better: 88 },
    { trade: 'Restaurant', lines: ['Saturday ran out of dosa\u00a0by\u00a09.', 'The batter was short\u00a0again.'], goal: 'Best Saturday', part: 86, of: 'of it', press: 'Order more batter', done: 'Double batter for\u00a0Saturday.', better: 97 },
    { trade: 'Wholesaler', lines: ['Rice runs out on\u00a0Thursday.', 'Nobody has reordered\u00a0it.'], goal: 'Stock you need', part: 46, of: 'in stock', press: 'Reorder rice', done: 'Forty bags are on\u00a0their\u00a0way.', better: 90 },
    { trade: 'Agency', lines: ['Two projects are late.', 'One developer is free\u00a0today.'], goal: 'All on time', part: 62, of: 'on time', press: 'Move the work', done: 'Both are back on\u00a0schedule.', better: 95 },
    { trade: 'Shop', lines: ['Sunday was your best\u00a0day.', 'Blue has sold\u00a0out.'], goal: "This month's goal", part: 78, of: 'there', press: 'Restock blue', done: 'Blue is back on\u00a0Tuesday.', better: 90 },
  ],
  take: 'Try it yourself', give: 'Watch it play', again: 'Start again',
  end: (seconds) => (seconds ? `That was the whole morning, done in ${seconds} seconds.` : 'That was the whole morning, done.'),
};
