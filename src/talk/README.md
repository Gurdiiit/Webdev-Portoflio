# The contact form

Two forms, one set of answers. The **short form** opens out of the "Let's talk" button on every
page, in three steps. The **contact page** has the same questions in view at once, beside a scene
that takes shape while they are answered. What is answered in one is already there in the other,
for as long as the tab is open.

Both come in three looks: `first-light`, `both-sides` and `one-drop`. What they ask, how they
behave and how a message leaves is written once; a look only dresses them.

See it: `npx vite`, then `/dev/talk/index.html?look=first-light` and `/contact/first-light/`.

## Put it on a page

Two lines, next to where the page makes its button:

```js
import { setup } from '../../talk/index.js';
setup({ look: () => import('../../talk/looks/first-light.js'), button: talk }); // talk = createTalk(…)
```

Nothing else. The page loads about 1 KB. The form and its look (37 KB compressed) follow a few
seconds after the page is there, or as soon as a pointer, a finger or the keyboard reaches one of
its links. Somebody who presses before that sees the button knock until the form is there.

- Call `setup()` straight after `createTalk()`, before the page's opening runs.
- The contact pages don't need it: they have the whole form in view.
- Without a script, or without a connection, the same links open the contact page.
- `prepare()` fetches it early, `openTalk(element, '?need=seo')` opens it from your own code.

`node tools/wire-talk.mjs` puts the lines on the three home pages and the three About pages, and
`node tools/wire-talk.mjs src/work/main.js first-light` on any other page script. Pages that have
them are left alone. Tried on all six, phone and computer.

## Links that open it

| Link | What happens |
|---|---|
| `<a data-talk href="/contact/">` | opens the short form |
| `/contact/?need=store` | opens it with that answer given, at the second step. Several: `?need=store,seo` |
| `/contact/?need=other` | "not sure": asks for the problem first, in the visitor's own words |
| `/contact/?side=tools` | answers nothing, but shows that group first: `websites`, `tools` or `marketing` |
| `&kind=redesign` | the follow-up answer of that need (the ids are in `options.js`) |
| `&trade=food` | what they do: `fashion food home beauty retail supply services property teach another`, or `clinic restaurant wholesaler agency shop store` |
| `?need=store&from=khadi-india` | "one like this": the answer reads "A new store, like Khadi India", and the message "Something like your Khadi India store". The projects are in `options.js` |
| `/contact/#whatsapp`, `#email`, `#call` | straight to WhatsApp, mail or the phone, from any page |
| `/contact/#privacy` | "Your details", at the end of the contact page |
| `/contact/` without `data-talk`, or `data-talk="no"` | a plain link to the page |

Needs: `store landing website dashboard systems automation seo speed conversion`, and `other`.
Anything not on a list is ignored, so an address can't put words in the form. A page that answers
a click itself calls `preventDefault()`, and the form stays shut.

`sessionStorage.brand` is the visitor's business name, shared with the Work and About pages.

The page hears what goes on: `talk:open`, `talk:step`, `talk:send` and `talk:close` on `document`.

## Where things are

| File | What it holds |
|---|---|
| `options.js` | every word and every choice. Change the offer, the budgets or a sentence here |
| `brief.js` | the answers, what is still missing, and the message that is written from them |
| `deliver.js` | how a message leaves |
| `person.js` | name, email, number, LinkedIn, GitHub. Nowhere else |
| `place.js` | country, currency and the visitor's own clock, from their time zone |
| `markup.js`, `controls.js`, `fields.js` | the keys, switch, slider, drop-downs and text fields |
| `sheet.js`, `page.js` | the short form and the contact page |
| `motion.js`, `moves.js` | the springs, and the moves a look may replace |
| `looks/` | the three looks; `*.page.js` adds the scene for the contact page |
| `../../contact/` | the three contact pages: header, menu, logo, heading, footer, and the sunrise each one ends in (`skyline.js`, `sunrise.js`, `sundrop.js`) |

## How a message leaves

One line in `deliver.js` decides it for every page:

```js
export const ways = { kind: 'apps' };
```

- `apps` (today): WhatsApp opens with the message written, or the visitor's mail app does. They
  press send there. Nothing passes through the site.
- `web3forms` with `key`: a message to be answered by email or a call goes straight from the page.
  Also add `https://api.web3forms.com` to `connect-src` in `public/_headers`. Free for 250 messages
  a month; the service keeps copies (up to three years unless he sets it shorter). He fetches the
  key himself with his own email address. "Your details" on the page changes its words with it.
- `post` with `url`: the same fields as JSON to an address of our own.
- `preview`: sends nothing and says so.

WhatsApp always opens WhatsApp. If sending fails, the form says so and offers the mail app; the
message is not lost. Gurdit decides which one it is; until then it stays `apps`.

## Dress it

The styles are in three layers, `@layer tk.base, tk.look, tk.dress`. A design only writes in the
last one:

```css
@layer tk.dress {
  .tk { --tk-face: #1a1e29; --tk-on: #ffb27d; }      /* the values: see the top of talk.css */
  .tk-key { border-radius: 10px; }
}
```

- The page's own rules for `button`, `h2`, `p` and so on can't get into the form: one rule without
  a layer at the top of `talk.css` keeps them out. So a page's ordinary rule for something inside
  `.tk` does nothing. Put it in `tk.dress`.
- Room for a fixed header is `--tk-clear`, the side margin `--tk-edge-x`. On the contact pages they
  come from the site's `--top` and `--edge`.
- A look is `export default { name, springs, moves, art }`. `springs` are `[seconds, bounce]` for
  `tap`, `pop`, `land`, `turn` and `travel`. `moves` replaces any of `turn press release unfold
  write post leave enter carry` from `moves.js`. `art` brings its own drawings for the keys.
- A scene is `scene(root, brief)` and returns `{ sent(state), gone() }`.
- One lime thing on the screen, the button. No blur and no soft shadows: they made the first
  picture late on phones. Text is never squashed, and colours never bounce.
- Motion always plays, also for visitors whose device asks for less: Gurdit's choice of 18 December.

## Joining it into a finished site

1. Merge the branch, don't copy files: it also repairs `src/panel.js` (phones fetched the wide
   menu's pictures).
2. `contact/<look>/` becomes `/contact/` of that site. It imports that look's whole
   `src/v2/<look>/style.css`, takes its header and menu from that look's home page (everything
   before `<main` in `src/v2/<look>/page.js`) and the footer from `src/v2/shared/blocks.js`, so it
   follows by itself when those change. `contact/build.js` and `src/talk/build.js` are the two Vite
   plugins that write everything in.
3. Put the two lines on every other page, with the look of that site: `tools/wire-talk.mjs`, above.
4. `<meta name="robots" content="noindex">` in the three pages goes when the site may be found.
5. Scripts inside a page do nothing online (`script-src 'self'`): keep them in files.
6. The wide menu's pictures (210 to 630 KB) come with every home page on a computer. Here they wait
   until somebody is near the header: `is-near` in `contact/page.js` and `contact/page.css`. Worth
   having on every page.

## Test it

- `node --test test/talk.test.js`: the questions, the links and the written messages.
- `python3 /mnt/project-files/v2/content/slop-check.py --quoted src/talk/options.js`: the words.
- By hand, on each page: open from the button, the menu, a solution and the end of the page; close
  it; press Back. Then the same with the keyboard alone.
- Scroll to the end half a second after loading, reload there, leave and come back: the button and
  the scene have to be there each time.
- `npx vite build --config dev/talk/preview/vite.config.js` builds the private preview into
  `dist-talk/`.

Checked in Chromium and in WebKit, at window widths from 320 to 1920. Not yet tried: a real phone,
autofill on a device, and One drop on a device without WebGL 2. The budgets outside India are
converted from the rupee steps and rounded, and the list under "What matters most" for business
software is a first draft: Gurdit should read both.
