// What a project page says on top of the Work page's own words (content.js) and of how each
// project was made (detail.js). Three designs read from here.
//
// PIECES: what stands behind each of the three things that were built. key is a working element
// of the library (src/library/elements/<project>/<key>.js); phone is another one for a small
// screen. Where the library has none yet, the drawn scene of the same name plays (parts/).
// wide: it is a whole page and wants the full width. how: one line on the way it works, never
// saying again what the gain on the Work page says.
// MORE: further elements to open, one at a time. zoom: a small thing, shown larger.
// low: on a phone it needs no more height than this many times its width.
// REST: what is in it besides, in words.
export const PAGE = {
  hint: 'Its first screen, working. Press anything.', hintFilm: 'Its first screen. Press the buttons further down.',
  built: 'What we built', also: 'Also in it', and: 'And', behind: 'The work behind it',
  end: 'Want one like this?', next: 'Next project', back: 'All work', enter: 'Go in',
};

// The dashboard's page has its own order: the result, the demo in the visitor's hands, what it
// saves, how it was made, and the same first line for five other trades (words: daybreak.words.js).
export const DASH = {
  line: 'The morning report writes itself before the first meeting.', hint: 'The numbers in this demo are made up.', saves: 'What it saves you',
  list: [
    ['Planning on half the numbers', 'If a channel has not sent its file, the page says so and marks the days that are missing.'],
    ['Guessing why sales fell', 'Press a product that dropped and it gives the reason, such as ads that ran out or two best sellers out of stock.'],
    ['Writing the Monday report', 'The week is already written up when you open it, with the figures behind every line.']],
  hop: ['dashboards', 'about yours'], // what the lime button says once the demo, or a morning, has been tried
};


export const PIECES = {
  'khadi-india': {
    bar: { key: 'sticky-cart', wide: true, how: 'It waits until the button on the page has gone, and both keep the same count.' },
    cart: { key: 'cart-drawer', wide: true, how: 'Change how many, or take one out, and the total follows.' },
    quick: { key: 'product-card', how: 'Size, price and button sit on the card, and the count at the top goes up by one.' },
  },
  'shiva-opticals': {
    colour: { key: 'colour-picker', wide: true, how: 'Each colour has a code of its own, so two browns that look alike stay two products.' },
    shape: { key: 'filters', wide: true, how: 'Every filter says how many frames it leaves before anyone presses it.' },
    compare: { how: 'Any frame in the list can be added, and one table lines up lens, bridge and temple.' },
  },
  tanjore: {
    menu: { key: 'search', how: 'It matches any part of a name, so ghee brings up the ghee roast and the ghee podi dosa.' },
    chat: { key: 'chat', how: 'The first questions are there to press: opening hours, catering, my enquiry.' },
    whatsapp: { key: 'floating-tray', how: 'It shares a small tray with the chat and the way back to the top.' },
  },
  'chothu-ram-sant-ram': {
    search: { key: 'search', zoom: 1.25, low: 1.12, how: 'It looks through names and codes at once and marks the part that matched.' },
    filter: { how: 'Family and brand come first. The specs then leave only the tools that fit.' },
    tray: { key: 'one-enquiry', wide: true, how: 'Each tool keeps its code and its quantity, and the buyer types their details once.' },
  },
  'woodizm-studio': {
    moved: { how: 'Names, photos and prices come straight from the old store’s product data.' },
    bag: { key: 'cart-drawer', wide: true, how: 'It slides in over the page with the piece, the quantity and the sum.' },
    sort: { how: 'One menu picks the type and the other the order. The page never reloads.' },
  },
};

export const MORE = {
  'khadi-india': [
    { key: 'mega-menu', phone: 'phone-menu', name: 'Menu by herb', line: 'By problem, by herb or by best seller, from any page.' },
    { key: 'garland', name: 'Best sellers on a thread', line: 'Push one and the whole thread swings.' },
    { key: 'ingredients', name: 'Herbs by name', line: 'Every herb is drawn for this store and stands beside its Latin name.' },
    { key: 'kits', zoom: 1.45, name: 'Kits', line: 'Three bottles tied together and bought with one press.' }],
  'shiva-opticals': [
    { key: 'sticky-cart', name: 'Sticky buy bar', line: 'The frame, its colour code and the price stay at the foot of the page.' },
    { key: 'mega-menu', phone: 'phone-menu', name: 'Menu by wearer and brand', line: 'Men, women, nine shapes and the brands people ask for by name.' },
    { key: 'day-night', name: 'Day and night looks', line: 'One press turns the whole store dark.' },
    { key: 'cart-drawer', name: 'Cart drawer', line: 'Every frame keeps its colour code all the way in.' }],
  tanjore: [
    { key: 'mega-menu', phone: 'phone-menu', name: 'Mega menu', line: 'Food, cafés, catering and franchise in one panel.' },
    { key: 'header', name: 'Header that makes room', line: 'It gets smaller on the way down, so the food keeps the screen.' },
    { key: 'tabs', zoom: 1.5, name: 'Dishes by group', line: 'One press goes from the dosas to breakfast.' },
    { key: 'whatsapp', zoom: 1.5, name: 'A message, started', line: 'Pick what it is about, and WhatsApp opens with the first line written.' },
    { key: 'form-fields', zoom: 1.4, name: 'Catering form', line: 'A mistake is pointed out next to the field it is in, before anything is sent.' }],
  'chothu-ram-sant-ram': [
    { key: 'mega-menu', phone: 'phone-menu', name: 'Menu by family and brand', line: 'Drills, inserts and taps, one press from any page.' },
    { key: 'product-card', zoom: 1.12, name: 'Specs on the card', line: 'Material, size, pack and grade can be read before opening anything.' },
    { key: 'floating-tray', name: 'WhatsApp button', line: 'WhatsApp, the enquiry list and compare share one corner.' }],
  'woodizm-studio': [
    { key: 'product-row', name: 'The range in one row', line: 'Drag it along, and the picture under the pointer leans in.' },
    { key: 'added-note', zoom: 1.5, name: 'Added to bag', line: 'A small note with the piece on it and the way to the bag.' }],
};

export const REST = {
  'khadi-india': ['search', 'wishlist', 'policy pages'],
  'shiva-opticals': ['home testing requests'],
  tanjore: ['an 80 dish menu, loaded', 'a franchise form'],
  'chothu-ram-sant-ram': ['compare', 'form consent and policies'],
  'woodizm-studio': ['two looks to choose from', 'search', 'a gifting page'],
};

// Title and description of each page (the content thread's PAGES, for the browser and for Google).
export const HEAD = {
  'khadi-india': ['Khadi India, herbal and beauty store · Daybreak Labs', 'A Shopify store with a menu by herb and need, quick add, a cart that opens over the page and a buy bar that follows the shopper down.'],
  'daybreak-dashboard': ['Daybreak Dashboard, sales dashboard · Daybreak Labs', 'Every sales channel on one screen, the day in one sentence and the reason a number moved. Weekly reports went from 60 hours to 5.'],
  'shiva-opticals': ['Shiva Opticals, eyewear store · Daybreak Labs', '520 frames to browse by shape and compare side by side. The exact colour stays with the shopper from the list to the cart.'],
  tanjore: ['Tanjore, restaurant website · Daybreak Labs', 'A WordPress website with a menu you can search, a chat that answers from the café’s own FAQs, and forms for catering and franchise.'],
  'chothu-ram-sant-ram': ['Chothu Ram Sant Ram, industrial catalogue · Daybreak Labs', 'Buyers search by product code, filter by seven specifications and send one enquiry for everything they need.'],
  'woodizm-studio': ['Woodizm Studio, home and decor store · Daybreak Labs', 'Wood and resin pieces with filters, sorting and a bag that adds up. All 27 products came across from the old store.'],
};
