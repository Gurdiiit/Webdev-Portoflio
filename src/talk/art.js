// The small drawings: one on each of the ten keys, and one for each line of work, which
// the scene on the contact page puts on its products. Solid shapes (f) and faint ones (s)
// over an outline. The pieces marked m move when a key is switched on; see talk.css.
const svg = (inner, w = 48, h = 36) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;

export const art = {
  // a shopping bag, whose handle swings
  store: svg('<path class="s" d="M12.5 13h23l2.3 18.3a1.7 1.7 0 0 1-1.7 1.9H11.9a1.7 1.7 0 0 1-1.7-1.9z"/><path class="m1" d="M17.5 13.2c0-10.4 13-10.4 13 0"/><path class="m2 k" d="M19 20.5c1 5.4 9 5.4 10 0"/>'),
  // one tall page, whose button goes down
  landing: svg('<rect class="s" x="13" y="2.5" width="22" height="31" rx="3.6"/><path d="M18 9.5h12M18 14h7.5"/><rect class="m1 f" x="17.5" y="22" width="13" height="6.6" rx="3.3"/>'),
  // a window whose tiles change places
  website: svg('<rect class="s" x="4" y="4" width="40" height="28.5" rx="4"/><path d="M4 11.5h40"/><rect class="m1 f" x="9" y="16" width="13" height="12" rx="2"/><rect class="m2 f" x="26" y="16" width="13" height="4.4" rx="1.6"/><rect class="m3 f" x="26" y="23.6" width="13" height="4.4" rx="1.6"/>'),
  // four columns that rise
  dashboard: svg('<path d="M5 32.5h38"/><rect class="m1 s" x="8.5" y="19" width="6.4" height="13.5" rx="1.8"/><rect class="m2 s" x="17.5" y="12.5" width="6.4" height="20" rx="1.8"/><rect class="m3 s" x="26.5" y="16" width="6.4" height="16.5" rx="1.8"/><rect class="m4 f" x="35.5" y="4.5" width="6.4" height="28" rx="1.8"/>'),
  // three lists, and a card that moves from one to the next
  systems: svg('<rect class="s" x="3.5" y="3.5" width="12" height="29.5" rx="3.2"/><rect class="s" x="18" y="3.5" width="12" height="29.5" rx="3.2"/><rect class="s" x="32.5" y="3.5" width="12" height="29.5" rx="3.2"/><rect class="m1 f" x="6.5" y="7" width="6" height="7.5" rx="1.6"/><path d="M36 9h5M36 14h5M21.5 24.5h5M21.5 28.5h5M7 24.5h5"/>'),
  // steps on a line, with a point running through them
  automation: svg('<path d="M15.5 18h4M28.5 18h4"/><rect class="s" x="3" y="11.5" width="12.5" height="13" rx="3.6"/><rect class="s" x="19.5" y="13.5" width="9" height="9" rx="4.5"/><rect class="s" x="32.5" y="11.5" width="12.5" height="13" rx="3.6"/><circle class="m1 f" cx="9.25" cy="18" r="2.7"/>'),
  // a search, and the first answer under it
  seo: svg('<g class="m1"><circle class="s" cx="19" cy="14.5" r="10.5"/><path class="k" d="M26.8 22.300l8.2 8.7"/></g><path d="M14.5 12.500h9M14.5 17h5.5"/>'),
  // a dial whose needle swings up
  speed: svg('<path class="s" d="M7.5 31a17.5 17.5 0 1 1 33 0z"/><path d="M13.5 22.500l1.8 1M24 11.200v2.200M34.5 22.500l-1.8 1"/><path class="m1 k" d="M24 27.500l7-9.5"/><circle class="f" cx="24" cy="27.5" r="2.6"/>'),
  // what goes in at the top, and what is left at the foot
  conversion: svg('<rect class="m1 s" x="5" y="4" width="38" height="7.4" rx="3"/><rect class="m2 s" x="11.5" y="14.5" width="25" height="7.4" rx="3"/><rect class="m3 f" x="17.5" y="25" width="13" height="7.4" rx="3"/>'),
  // anything at all
  other: svg('<path class="m1" d="M24 4.5v27M12.3 11.25l23.4 13.5M35.7 11.25L12.3 24.75"/>'),
};

export const trades = {
  fashion: svg('<path class="s" d="M17 8l7 3.5L31 8l9 6.5-4 6.5-3.5-2V34h-17V19l-3.5 2-4-6.5z"/><path d="M19.5 9.3c1.5 3.6 7.5 3.6 9 0"/>', 48, 40),
  food: svg('<path class="s" d="M8 19h32c0 8-6 13-11.5 14h-9C14 32 8 27 8 19z"/><path d="M4.5 19h39M18.5 12c-2-2.5 2-4 0-7M26 12c-2-2.5 2-4 0-7"/>', 48, 40),
  home: svg('<path class="s" d="M15 5h18v15H15z"/><path class="s" d="M11 20h26v6.5H11z"/><path d="M14 26.5V36M34 26.5V36M11 20v-5M37 20v-5"/>', 48, 40),
  beauty: svg('<path class="s" d="M16 17h16v16.5a2.5 2.5 0 0 1-2.5 2.5h-11a2.5 2.5 0 0 1-2.5-2.5z"/><path class="s" d="M20 17V9.5L28 6v11z"/><path d="M16 24h16"/>', 48, 40),
  retail: svg('<path class="s" d="M9 18v17h30V18"/><path class="s" d="M10 6h28l4 9a4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0z"/><path d="M27 35V25h7v10M14 25h8v5h-8z"/>', 48, 40),
  supply: svg('<path class="s" d="M6 35V18l10 6v-6l10 6v-6l10 6V8h6v27z"/><path d="M14 30h3M22 30h3M30 30h3"/>', 48, 40),
  services: svg('<rect class="s" x="7" y="12" width="34" height="22" rx="4"/><path d="M18 12V8.5A2.5 2.5 0 0 1 20.5 6h7A2.5 2.5 0 0 1 30 8.5V12M7 21.5h34M24 19.5v4"/>', 48, 40),
  property: svg('<path class="s" d="M10 35V12l14-7 14 7v23z"/><path d="M20 35v-8h8v8M17.5 18h3M27.5 18h3"/>', 48, 40),
  teach: svg('<path class="s" d="M24 10.5C19 6.5 11 6.5 6 8.5V32c5-2 13-2 18 2 5-4 13-4 18-2V8.5c-5-2-13-2-18 2z"/><path d="M24 10.5V34"/>', 48, 40),
  another: svg('<path class="s" d="M24 5l16 9v14l-16 9-16-9V14z"/><path d="M8 14l16 9 16-9M24 23v14"/>', 48, 40),
};
export const icon = {
  bag: svg('<path d="M12.5 14h23l2.3 17.3a1.7 1.7 0 0 1-1.7 1.9H11.9a1.7 1.7 0 0 1-1.7-1.9z"/><path d="M17.5 14.2c0-10.4 13-10.4 13 0"/>'),
  search: svg('<circle cx="21" cy="16" r="9.5"/><path d="M28 23.5l8 8"/>'),
  chat: svg('<path d="M9.5 32l2-6.5a13.5 13.5 0 1 1 5 4.7z"/><path d="M19 11.5c-1.5 1-1.5 3-.5 5 1.5 3.2 4 5.5 7 6.8 2 .8 3.6.2 4-1.3l-3.2-2.3-1.7 1.3c-1.7-.8-3.2-2.2-4-4l1.3-1.5z"/>'),
  sheet: svg('<rect x="10" y="4.5" width="28" height="27" rx="4"/><path d="M10 13.5h28M10 22.5h28M20.5 13.5v18"/>'),
  spark: svg('<path d="M24 5c1.5 8.5 4.5 11.5 13 13-8.5 1.5-11.5 4.5-13 13-1.5-8.5-4.5-11.5-13-13 8.5-1.5 11.5-4.5 13-13z"/>'),
  tick: svg('<path d="M12 18.5l8 8L36 10"/>'),
  person: svg('<circle cx="24" cy="12" r="6.5"/><path d="M11 32c1.5-8 6.5-11 13-11s11.5 3 13 11"/>'),
  calendar: svg('<rect x="9" y="7" width="30" height="25" rx="4.5"/><path d="M9 15h30M17 4v6M31 4v6"/>'),
};
