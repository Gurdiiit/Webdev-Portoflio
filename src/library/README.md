# The Elements page: how to look after it

Everything on the page comes from one list, `src/library/list.js`: the order, the counts, the
search, the project filter, the addresses and the three openings. You never touch the page itself
to add, change or remove an element.

## Add a store's version to something that is already there

Say Tanjore now has a quantity picker.

1. In `list.js`, find the entry with `id: 'quantity'` and add `'tanjore'` to its `in` line.
2. Write the element in `src/library/elements/tanjore/quantity.js` (see "Writing the file").
3. Take its picture (see "The small pictures").

## Add something new

1. **One entry in `list.js`**, in the place where it should stand:

   ```js
   {
     id: 'size-guide', group: 'product', name: 'Size guide', lay: 'cards', tall: [420, 480],
     does: 'Shows the size in hand, so the customer picks the right one first time.',
     also: 'measurements, chart, fit',
     more: ['The drawing is to scale on every screen, worked out from the width of a bank card.'],
     added: '2027-03-14',
     in: ['shiva-opticals', 'khadi-india'],
   },
   ```

   The top of `list.js` says what each line means. `does` is one sentence about the store's
   customer. `more` takes up to three short facts for another developer. `added` shows "New"
   beside the name for sixty days.

2. **One file per project** at `src/library/elements/<project>/<id>.js`.
3. **Its picture.**

Run `npm run dev` and open `/elements/#size-guide`. If something is missing, the page or the
build stops and says what, in plain words: a file that is not there, two entries with one id, a
group that does not exist, a sentence that is too long.

## Writing the file

```js
// What it is, and the one thing about it that is easy to get wrong.
import { css, html } from '../../kit.js';
import store from './_store.js';

export default {
  store,          // the project's own colours, fonts and stylesheet
  middle: true,   // stand it in the middle of the stage (leave out for things that fill it)
  css: css`
.guide { padding: 20px; }
@container stage (min-width: 750px) { .guide { padding: 40px; } }`,
  html: html`<button class="btn guide" data-note="Opens the size guide">Size guide</button>`,
  start(c) {
    c.press('.guide', (el) => el.classList.toggle('is-open'));
    c.demo(async (d) => { await d.tap('.guide'); });
  },
};
```

- It stands on a **stage** of its own (a shadow root), so its styles cannot reach the page or its
  neighbours, and a store's real stylesheet can be used as it is.
- The stage stands in for a window. Write `@container stage (min-width: 750px)` where you would
  write `@media`, and `cqw` / `cqh` for `vw` / `vh`. That is what makes the edge work that people
  drag from computer to phone width.
- Write `position: absolute` where you would write `position: fixed`. Safari paints a fixed part
  under everything that moves on a stage, so an open menu could not be seen. And give a drawing in
  a grid `position: absolute` with its `grid-area` instead of `height: 100%`, which Safari measures
  against the whole grid.
- Centre a box with `inset: 0; margin: auto; height: fit-content`, not with `translate: -50% -50%`.
  Half of an odd height puts it between two pixels, and Firefox then leaves out a line of a field.
  That is for blocks and flex boxes only: Safari stretches a grid to the height of the stage. Let
  `middle: true` centre a grid.
- Nothing with a `mix-blend-mode` over a row that moves: Safari paints the row black. Let the lit
  surface stand still, and move only what is drawn over it.
- A date field is `display: flex; align-items: center`, or its date sits at the top on an iPhone.
- `start(c)` runs when it is put up. Use what `c` offers instead of page-wide listeners, and
  everything is cleaned up by itself when the element is taken down again:

  | `c.` | does |
  |---|---|
  | `$(s)`, `$$(s)` | find one thing, or all of them, inside this element |
  | `on(s, type, fn)` | listen to an event |
  | `press(s, fn)` | a press, also on things that are put in later |
  | `after(ms, fn)`, `frame(fn)` | later, and every frame while it is on the screen |
  | `glide(spring, from, to, set)` | move a number on one of the site's springs: `tap pop land turn travel` |
  | `travel(fn)`, `pass(s, fn)` | follow the visitor's scrolling |
  | `size(fn)`, `narrow` | the width of the stage, now and whenever it changes |
  | `drag(el, { move, end })` | drag and throw |
  | `note(text)` | the line at the foot, for what a button would do in the real store |
  | `demo(async (d) => …)` | shows its main move once, by itself, when it comes into view: `d.tap(s)`, `d.over(s, ms)`, `d.type(s, text)`, `d.wait(ms)` |
  | `hold()` | keep it standing while something is half filled in |

- `kit.js` has the pieces that several elements need. The ones that save the most work:

  | from `kit.js` | does |
  |---|---|
  | `pic(name)` | the address of a picture in `pics/` or `src/sites/img/`. One name, one picture: a second file with the same name takes the place of the first without a word |
  | `spot(el, top)` | where something stands inside `top`. Use it instead of `getBoundingClientRect` in `start`, which measures a board that may still be turning over |
  | `goTo(e, el)` | moves the keyboard on to `el`, but only after a real press. Use it when the button that was pressed goes away. `el` has to be visible by then |
  | `shelf(c, s, fn)` | a row to drag and throw: `by(n)`, `go(i)`, and `set(x)` for a handle that pulls the row along |
  | `drawer`, `fold`, `slides`, `fields`, `basket` | side panel, fold-away, slides, a form that checks itself, a cart that counts |

- The materials (`strips.js`) can have several rows of strips, one element per row with the class `mats`.
- Khadi India's elements stand on the store's own stylesheet, which already has names such as `off`,
  `go`, `seal` and `tray`. Look there before you name a class: `off` is its red price badge.
- A button that would leave the page carries `data-note="Opens the cart"`.
- A button with a picture on it needs an `aria-label`. Put the number beside it in a tag of its own,
  `<b>2</b>`: then it is read out as "Cart 2", and follows by itself (`names` in `stage.js`).
- Files that start with `_` are shared between a project's elements. `_store.js` is the project.

## Widths to look at

| Window | The stage | What to watch |
|---|---|---|
| 360, 390, 430 | 302 to 398 | The phone's arrangement, `(max-width: 749px)`. What no longer fits on a small phone goes into `(max-width: 389px)` and `(max-width: 345px)`. |
| 768 | 736 | Still the phone's arrangement, but twice as wide. |
| 810, 900 | 786 to 868 | The computer's arrangement at its tightest, in the phone's height. |
| 1024, 1180 | 976 to 1148 | From a window of 1000 px on, a stage has the computer's height. The same width can be tall or low, so a rule that stacks things needs a `(min-height: …)` as well. |
| 1440 | 1392 | |

- `/elements/?store=tanjore` shows one project alone. A card then has the whole line to itself:
  786 wide in a window of 810, 1016 in a window of 1440. Look at cards there too.
- Columns are `minmax(0, 1fr)`, never a plain `1fr`, which a long word pushes out of its box.
- Shiva's campaign photo has words of its own in it. Show it whole, or only from 42% on.

## A new project

1. One line in `projects.js`: its id, name, ground colour and the colour of words on it.
2. `elements/<project>/_store.js`: its fonts, colours and stylesheet. `elements/tanjore/_store.js`
   is a short one to copy.
3. Its fonts go into `fonts.css`, its pictures into `pics/` as `.webp`.

The font files hold the plain letters only. `₹`, `←`, `→`, `↗` and `✓` have small files of their own
beside them (`…-signs.woff2`, the second half of `fonts.css`). A sign that is in neither comes from
each visitor's own machine, and an iPhone may turn it into an emoji. So a new sign is added there,
or drawn as an icon.

## The small pictures

Each of the three looks opens on small pictures of all the elements. They are photographs of the
real thing, taken by a script. With `npm run dev` running:

```
node tools/library-pics.mjs http://localhost:5173 size-guide/shiva-opticals size-guide/khadi-india
```

Without names it takes all of them, in about a minute. It finds the best part by itself. If it
picks badly, put a better place in `tools/library-pics.json`.

A phone begins with the light sheet, `all-s.webp`. Both sides gives it the sharp one, `all.webp`,
once everything stands.

## The looks

| Where | What |
|---|---|
| `page.js`, `page.css`, `markup.js` | the page itself: tray, search, filter, tabs, addresses |
| `stage.js`, `stage.css`, `turns.js` | putting elements up and down, and their turn to play |
| `looks/light/`, `looks/sides/`, `looks/drop/` | how the page opens, ends and is dressed in each direction |
| `looks/shell.js`, `looks/common.css` | what the three share: header, lime button, tray |
| `build.js`, `check.js` | writes the page into the HTML, and reads the list for mistakes |

`/elements/` is the page without a look, and the one `npm run dev` shows. `npm run build:group`
puts the three into the three sites: `/first-light/elements/`, `/both-sides/elements/` and
`/one-drop/elements/`. When one direction is picked, its folder stays and the other two can go.

Every page's script starts with `import '…/styled.js'`. Safari runs a script before the page's styles
are there, and whatever is measured then is wrong: the headline came out tiny and black.

How a look begins depends on how somebody gets there. It is settled once, in `looks/shell.js`:

- **First visit:** the whole opening. The headline and the logo are held back for the first 0.45
  seconds (`lb-late` in `common.css`), so nobody sees them twice.
- **From another page of the site:** put the class `is-arriving` on `<html>` before the page's
  script runs, and leave it there. Headline, button and scene then stand within half a second.
- **On a slow line:** whoever can read the headline before the script comes keeps it (`read`).
  One drop shows its first screen as plain text until the soft letters can be drawn.
- **An address with a `#`, or a page opened further down:** everything stands at once.

## Rules worth keeping

- **Never change an `id`** once the page is public. Other pages and shared links point to it.
- **Few at a time.** What is on the screen always stands, and so do the next two. Beyond that no
  more than 7 elements stand at once on a phone and 16 on a computer (`near.js`, `keepNear` in
  `page.js`). That limit keeps the page from running a phone out of memory.
- **Nothing made up.** No star ratings, review counts or customer names for a real store, and no
  offers that look like a real store's. The project's name is the only credit.
- **No project status** ("live", "concept") anywhere.

## Before you publish

```
npm test          the list, the files, the pictures and the words on the page
npm run build
```
