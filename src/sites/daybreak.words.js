// Everything the site says about the dashboard, in one place, so a new name is one change.
// The words follow /mnt/project-files/v2/content/dashboard.md.
export default {
  site: 'daybreak',
  name: 'Daybreak Dashboard',
  kind: 'Sales dashboard',
  line: 'The morning report writes itself before the first meeting.',
  note: 'The numbers in this demo are made up.',
  picture: 'Daybreak Dashboard, a sales dashboard, shown as a working miniature',
  // what the demo shows, scene by scene; `yours` is the same step when the visitor has it
  steps: [
    { title: 'The day in one sentence', line: 'The first line says who carried the week and who has not reported yet.', yours: 'Read the first line. You are about to change it.' },
    { title: 'A brief that plays itself', line: 'The Monday meeting in three short chapters, with no slides to make.', yours: 'Press Play the brief.' },
    { title: 'Every product on one map', line: 'Bigger sells more. Orange is falling, and one press tells you why.', yours: 'Press anything orange to see why it fell.' },
    { title: 'A late file, dropped in', line: 'The missing days fill in, and every page counts them at once.', yours: 'Drag the file into the box, then go back to the first page.' },
  ],
  // measured on the real one, hours of reporting a week. Gurdit cleared this line on 1 January 2027,
  // word for word and with no company named: change neither (hours.js)
  result: { from: 60, to: 5, line: ['Weekly reports went from ', '60 hours', ' to ', '5', '.'], key: 'Each one is an hour, every week.' },
  // how it was made, for the reader who wants to know (behind.js; the pictures are in
  // daybreak.pictures.js). All of it is on Gurdit's own résumé. No company, no hosting, no sign-in.
  behind: {
    job: 'Sales came in as files, one from every channel, and someone built the weekly report from them by hand.',
    how: [
      'One person took it from the first questions to a working pilot.',
      'Files are reviewed before they count.',
      { picture: 'screens', title: 'Five screens, one set', line: 'Buttons, menus and charts are made once and used on all five, in light and in dark.', by: 'React, TypeScript, Radix, design tokens' },
      { picture: 'filter', title: 'One filter', line: 'Pick a brand or a product and the charts follow.', by: 'Interactive charts, typed FastAPI contracts' },
      { picture: 'load', title: 'No blank screens', line: 'Each page loads only what it needs and keeps what it already has.', by: 'Pages in chunks, skeletons, TanStack Query cache' },
      { picture: 'thumb', title: 'Made for a thumb', line: 'Nine kinds of button were too small on a phone. All nine were fixed.', by: 'Touch targets, Playwright checks' },
      { picture: 'pilot', title: 'A test copy first', line: 'A change passes browser tests, agreed checks and real people before the pilot gets it.', by: 'Acceptance criteria, separate test and pilot' },
    ],
    did: ['Requirements', 'Architecture', 'Interface design', 'React front end', 'APIs and database', 'Testing', 'Pilot'],
    made: ['React', 'TypeScript', 'TanStack Query', 'Radix', 'Motion', 'FastAPI', 'PostgreSQL', 'Playwright'],
  },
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
