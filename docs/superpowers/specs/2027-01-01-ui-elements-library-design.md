# The Elements page

1 January 2027. Branch `claude/project-thread-j0f7ae`, cut from the version 2 base.

## What it is for

Gurdit: "I also want to maintain a library of all my ui elements that i have made properly categorised and laid out on a page."

Two readers:

- **A store owner** who wants to know what they would get. They look for a cart, a menu, a filter, press it, and read one sentence on what it does for a customer.
- **Gurdit**, who wants one place that holds everything he has made and stays tidy when he adds to it.

## The idea

**Press anything.** Every element on the page works. Nothing is a screenshot unless the element itself is a picture.

**Sorted by the path a customer takes**, from first load to checkout, because that is how an owner thinks about a store. Not by widget type.

**One job, made in several stores.** A sticky cart is one entry. Under it stand Khadi India's (cloth, stitched) and Shiva Opticals' (dark glass). The job is said once; the stores show it is never the same skin twice. No other library found in the research does this: most show one neutral style, and the two rivals that list store features show static cards.

**Quiet page, loud elements.** The page is the site's own dark ground. Each element stands on its own store's ground.

## How it stays maintained

`src/library/list.js` is the list. One entry says the name, the group, what it does for the customer and which projects have it. The page takes its order, counts, index, search, store filter and addresses from that list. The code of an element is one file, found by its name: `elements/<project>/<element>.js`. A build with a missing file, an unknown group or a missing sentence stops and says which.

## Approaches weighed

| Way | Good | Bad |
|---|---|---|
| Each element in a frame (iframe) of its own | Styles cannot clash | About 100 small documents; far too heavy for a phone |
| All elements in the page with prefixed styles | Lightest | Khadi India's real stylesheet cannot be used as it is; clashes appear with every new store |
| **Each element in a shadow root, put in when it comes near and taken out when it is far** (picked) | Real store stylesheets work unchanged, nothing leaks, few are alive at once | Page-wide rules (`:root`, `body`, window widths) need rewriting once per stylesheet |

## Rules of the page

1. The words are in the HTML from the build. Search engines and slow phones get them before any script.
2. An element is alive only near the screen. Far away it is taken out, unless it has the focus.
3. An element answers to the width of its stage, not of the window. That is why it can be dragged from computer to phone width.
4. An element that reacts to scrolling follows its own way up the window. No scroll box inside the page, so a thumb never gets stuck.
5. Each element shows its main move once when it arrives, one at a time, and stops as soon as it is touched.
6. Buttons that would leave the page say where they would go instead.
7. The page's look is separate from its contents: each of the three directions dresses it from a folder of its own (`looks/light`, `looks/sides`, `looks/drop`) without touching the elements.
8. No status words: the project's name is the credit. No made-up figures either, except where a demo cannot do without them (the dashboard, the offers), and there the group's own line says they are made up.

## Groups

Buttons and controls · First look · Menus · Finding a product · Product page · Trust · Buying · Asking first · Always in reach · Behind the counter · Materials and drawings.

## The three looks

One page, three ways to open and dress it. The words, the list, the addresses and the elements are the same in all three.

- **First light**, `looks/light`. A model city under one lamp. A street for each group, a building for each element, a floor for each project that has it. The lamp follows the pointer, and a press goes to that element. Drawn with the small WebGL helpers of version 2 (`src/v2/lib/gl.js`) in four draw calls: the ground, the buildings, the walkers, the lamp.
- **Both sides**, `looks/sides`. The wall of discs, with a small picture of every element on them. The cards below turn over: the element in front, how it works behind.
- **One drop**, `looks/drop`. PRESS ANYTHING in soft letters that go down under a finger. The drop jumps to whatever is pressed and bursts into that group's elements. Each group stands in a soft tray.

The pictures in the openings are photographs of the elements themselves, taken by `tools/library-pics.mjs`.

An opening never holds the page up: the words are there before any script, and a device without 3D gets the same page without the moving opening.

## Left out on purpose

Yes'No, Pummy Wears and Bon-Ton are not shown. The full inventory, with what was left out and why, is in the project's own files (`v2/elements/inventory.md`), not in this repository.
