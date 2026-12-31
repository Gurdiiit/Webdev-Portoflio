// Everything the site says about the dashboard, in one place, so a new name is one change.
// The words follow /mnt/project-files/v2/content/dashboard.md.
export default {
  site: 'daybreak',
  name: 'Daybreak Dashboard',
  kind: 'Sales dashboard',
  label: 'Design proposal, sample data',
  line: 'Every sales channel on one screen, and the day told in a sentence.',
  picture: 'Sales dashboard for Daybreak Dashboard, shown as a working miniature',
  // what the demo shows, scene by scene; `yours` is the same step when the visitor has it
  steps: [
    { title: 'The day in one sentence', line: 'Open it, and the first line says who carried the week and what is missing.', yours: 'Read the first line. You are about to change it.' },
    { title: 'A brief you can play', line: 'The week told like a story, in three short chapters.', yours: 'Press Play the brief.' },
    { title: 'One map of everything sold', line: 'Bigger means more sales. Orange means falling. Press one to see why.', yours: 'Press anything orange to see why it fell.' },
    { title: 'Drop a file, everything updates', line: 'The missing days fill in, and every page counts them at once.', yours: 'Drag the missing file into the box, then go back to the first page.' },
  ],
  take: 'Try it yourself', give: 'Watch it play', again: 'Start again',
  end: (seconds) => (seconds ? `That was the whole morning, done in ${seconds} seconds.` : 'That was the whole morning, done.'),
};
