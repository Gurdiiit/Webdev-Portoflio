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
7. The page's look is a set of tokens in one place (`look.css`), so each of the three directions can dress it without touching the elements.
8. No status words, no made-up figures. The project's name is the credit.

## Groups

Buttons and controls · First look · Menus · Finding a product · Product page · Trust · Buying · Asking first · Always in reach · Materials and drawings.

## Left out on purpose

Daybreak Dashboard's pieces wait for their own thread. Yes'No, Pummy Wears and Bon-Ton are not shown. What exists only on Gurdit's computer is listed in `docs/ui-elements-inventory.md`.
