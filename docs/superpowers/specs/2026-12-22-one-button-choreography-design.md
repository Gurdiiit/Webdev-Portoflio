# One button: motion audit and new choreography

Asked for on 22 December 2026: the start after the loader is cluttered (second time it was
said), the project pages are too long, and the motion of the whole site should be audited as
one experience. Method and taste rules are read from the owner's own skills (website-studio
2.2 and gurdit-website-method).

## The idea

The first screen carries one thing: **a button**. It is the same button, turned over into
five materials: stitched cloth, banana leaf, gold, construction red, walnut. One part, made
five times, each time for the shop it belongs to. That is the whole pitch, and it replaces a
pile of 22 parts that said it all at once.

## What the audit found (filmed at 28 scroll stops, desktop and phone)

| # | Where | Finding | Change |
|---|---|---|---|
| 1 | Opening | Eight things arrive inside one second: line, bloom, 22 parts, name, offer, two buttons, menu, scroll cue, options pill. The parts overlap each other and hide their own lettering. | One button, then the name, then the words. Each starts as the last one settles. |
| 2 | Sort | Parts cross through one another and across empty boards. Half way, nothing can be read. | Boards swing down out of the line as it rises. Their parts push up out of them in place. Nothing crosses. |
| 3 | Hold | The boards rest but do not answer the pointer. | Parts lift under the pointer, a press sends a ripple and opens the project. |
| 4 | Gather | All five boards move at once. | They leave one after another. |
| 5 | Hand-off | Two boards fly across the heading "Selected work"; three more come in from the side, standing on edge over the card before. Two different moves for one job. | The stack drops out of the bottom of the screen. Every card then gets its board the same way: it swings down from the card's top edge, lies flat, turns over into the site. |
| 6 | After the cards | The 3D never comes back; About, Parts and Contact share one fade-up. | A sixth, blank button waits over the contact form. The visitor's brand name is painted onto it as they type. |
| 7 | Everywhere | 14 durations and three kinds of reveal. | Three gestures, three speeds (below). One reveal for every block (`src/light.js`), changed on 31 December, see the end. |
| 8 | Phone | The page is wider than the screen once it scrolls; the menu button is cut off. | The drifting lights spilled past the edge. They now sit in a clipped layer and the page itself is clipped. |

## Three gestures, used everywhere

1. **Open from the middle**: the line, section rules, row rules, form measure.
2. **Swing and turn**: a tile hangs from a line, swings flat, turns over. The hero button,
   the boards, the cards, the way into a project page, the blank button.
3. **Lights on**: things are lit from above rather than faded in. The button, the name, headings.

The speeds are tokens at the top of `src/style.css`; the numbers changed on 31 December, see the end.

## The opening, second by second

| Time | What moves | What is still |
|---|---|---|
| 0.0 to 1.2 | The full line bows into the horizon and its light comes up | everything else is dark |
| 0.55 to 1.9 | The button rises from behind the horizon, unlit, tipped back | line |
| 1.0 to 1.9 | The light reaches the button as it comes level | |
| 1.45 to 2.3 | The light falls down over the name under the line | button |
| 2.0 to 2.7 | One sentence, one lime button, the menu | name |
| 2.5 | The caption under the button: what it is, whose it is | |
| every 4 s | The button turns over into the next shop's. It holds while pointed at, turns when pressed | everything else |

The page can be scrolled from 1.2 s.

## The scroll

| Share of the hero | What happens |
|---|---|
| 0 to 0.30 | Dock: the horizon rises into the header's edge, the name shrinks after it |
| 0.09 to 0.44 | As the line passes, boards swing down out of it, lower row first. Parts click up out of each board |
| 0.44 to 0.58 | Hold, with captions. Pointer play |
| 0.58 to 0.80 | Gather, one board after another; the statement arrives |
| 0.86 to 1.0 | The stack drops, front board first |
| Each card | Board swings flat from the card's top edge, turns over into the live miniature |

## Into a project page and back

The tile that was pressed (a board in the hero, or a card) lifts off the page, turns over and
grows. Its back is the project page. Closing turns it over again and sets it down where it
came from. The address changes with it, so Back, Next, Escape and a shared link all work.

A project page is now one read: a line of facts, the live miniature, what was costing the shop
beside what was built for it (three pairs), one paragraph of craft, two pictures, the others in
the field and the room they leave, and a credit. The long market review and the six-step method
that stood on every page are gone from the site and stay in git history at `7135a09`, as does
the pile of parts from the old opening.

| | Before | After |
|---|---|---|
| Height at 1440 x 900 | 9.2 to 9.5 screens | 4.4 to 4.5 screens |
| Height on a 390 px phone | 11.7 to 12.7 screens | 3.2 to 3.3 screens |
| Words | 839 to 1,026 | 224 to 241 |

"How a project runs" moved to the home page, once, in the owner's own order: pain points, the
brand, the competition, the parts, an early preview, finishing the shop. "What comes with every
shop" lists what he said is included.

## The last button

A sixth, blank button waits over the contact form. The visitor's shop name is written on it as
they type, and it rolls over once for each step of the form.

## Weight (built site, simulated fast 4G)

| | Before | After |
|---|---|---|
| Until it opens | 739 KB, 20 requests | 729 KB, 20 requests |
| After a full scroll | 1.80 MB, 54 requests | 1.63 MB, 48 requests |
| Build folder | 4.0 MB | 3.2 MB |

## What has not been checked

Everything above was filmed in a headless Chromium without a graphics card, by stepping the
clock. Real frame rate, real phones, Safari and Firefox are still to do.

## Two openings, one site (30 December 2026)

The owner asked to keep a version with the earlier hero, "with the group of icons setting into
the tiles", and everything else as it is now. Both are built from the same code:

| Build | Opening | Folder |
|---|---|---|
| `npm run build` | One button over the horizon | `dist` |
| `npm run build:group` | The loose group of 22 parts | `dist-group` |

`src/gl/group.js` and `src/gl/physics.js` are only in the second build. The branches in
`main.js` and `gl/hero.js` are marked `__GROUP__` and are removed from the first one: its 3D
file is byte for byte what it was. A change to the copy, the form or a project page reaches both.

What the group version takes from the earlier hero: the parts burst open and gather over the
horizon, the pointer pushes them, a press knocks them, and on scroll they leave shop by shop and
settle onto five boards that come up in place. What it takes from today: the first screen's
layout, the order things arrive in (line, parts, light, name, words), the redrawn parts and
boards, and everything from the moment the parts have settled: the gather, the drop, the cards,
the project pages, the copy and the contact form.

| Share of the hero | Group version |
|---|---|
| 0 to 0.27 | Dock |
| 0.10 to 0.47 | Sort, shop by shop |
| 0.47 to 0.60 | Hold, with captions |
| 0.60 to 0.80 | Gather |
| 0.86 to 1.0 | The stack drops |

The group shrinks when the sky is short of room, so it stays clear of the menu and the name.

## Speed and text (31 December 2026)

The owner found the reveals and the work cards slow, wanted 60 frames a second, and asked for the
text to be tidied in size and placement only. The plan was approved as a whole.

**Speed**

| What | Before | Now |
|---|---|---|
| A block arriving | A mask swept down over 1.2 s, once 10% of the way up the window | Opacity and a 10 px rise over 0.45 s, as soon as it enters; headings line by line, 0.05 s apart |
| A work card's board | Turned into the site after the whole card was on screen | Starts with the card's top edge, shows the site at about half, faces you once the card is in |
| Controls | 0.7 s | 0.3 s |
| Menu links | 1.6 s | 0.9 s |
| A step of the form | 1 s | 0.55 s |

The mask was the expensive part: it was painted again on every frame, for every block. Opacity and
transform are moved by the graphics chip alone. Don't bring a mask, a filter or an animated size
back into anything that moves while the page scrolls. The opening keeps its own slower speed.

On a computer Khadi's window is a whole page and takes up to a third of a second to put in, so
`bringKhadi()` does it while the visitor rests on the first screen.

**Text**: ten sizes, as tokens (`--t-*`); the site's name and a project's name have their own.
Anything new takes one of these.

| | Phone | Computer (1440) |
|---|---|---|
| Section heading | 44 | 81 |
| A heading that is a sentence | 32 | 56 |
| Card names, questions, summaries | 24 | 32 |
| One of a list, menu links | 20 | 24 |
| Reading text, form fields | 17 | 17 |
| Hints, choices, facts, captions | 14 | 14 |
| Buttons | 13 | 13 |
| Capitals in the mono face | 12 | 12 |

**Placement**: words start at `--e` (20 px, 24 px on a computer), boxes at `--g` (12 px, 24 px). A
label sits 20 px above its heading, the text 28 px below it, a list 48 px below.
