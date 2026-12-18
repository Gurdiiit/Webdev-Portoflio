# Portfolio rebuild on the Lusion model: design

Date: 18 December 2026. Status: proposed, awaiting Gurdit's answer on the reference pick.

## Intent

Gurdit's words: the first prototype "looks nothing like the websites you scraped". He asked
for one reference site to copy, a first section that is "a beyond impressive motion showcase
fitting a design agency, modern saas, portfolio vibe", nothing in it that resembles his client
sites ("no threadwork etc"), and a second section that shows his work as materials, where
"even the material motion for each material could be something entirely different". Three.js
or any other technology is welcome. He does not want a reduced-motion version.

The reference is [Lusion](https://lusion.co/) (runners-up: Igloo Inc, Active Theory). We copy
its structure, layout rhythm and motion rules. Code, objects, colours, type and copy are ours.

## Goals

- Open in about 3 seconds on a normal connection, with the name and menu on screen from the
  first frame.
- One rule carries the whole page, as on Lusion: nothing cuts. Every state is the previous
  shape, moved.
- The hero shows what he sells (stores, put together from considered parts) without using
  any client's look.
- Each project card moves in its own way, true to its material.
- Project labels stay accurate (see the handoff brief in the capture pack).

## Not goals

- Case-study pages. Cards carry the story line and status; full case pages come next.
- A reduced-motion variant.
- Copying Lusion's assets, colours or wording.

## What must not happen

- Thread, cloth, stitching or swatches in the hero.
- A heavy first load (Lusion's own is about 11 MB). Budget: under 1.5 MB before the hero
  opens, no video.
- Claims of launches, sales or ownership that the handoff brief marks unverified.
- Bon-Ton in the authored-work grid.

## Approaches considered

1. **Lusion model, original objects (chosen).** Pill loader that becomes the hero panel, a
   panel of physical interface parts you can push, parts that assemble into a storefront on
   scroll, tiles that leave the storefront and become the project cards, a two-column grid of
   material cards. Reads as agency, software product and portfolio at once.
2. **Igloo model.** One cinematic 3D world with each project frozen in a block. Strongest
   single image, but cold, and little room for project stories.
3. **Active Theory model.** Dark glass, a spine whose material changes per project card.
   Good cards, but the hero is a mood piece with nothing to do, and it does not read as a
   software product.

## The page, top to bottom

### Loading

The page ground, the name and the menu paint first. In the centre is one dark pill button.
It fills with the accent colour as real work finishes (fonts, the 3D code, the lighting, the
parts, the first three captures). At 100 the label changes from the percentage to "Open",
the button presses itself, and the pressed button grows into the hero panel. The interface
parts burst out of the point where the button was. Hard limit: if 3D is not ready after 7
seconds, or WebGL is missing, the panel opens with a flat composition and the rest of the
page works with plain captures in the cards.

### Hero panel

A dark rounded panel under the navigation, as on Lusion. Inside, about two dozen interface
parts as solid glossy objects: pill buttons (Add to cart, Buy now, Enquire), a toggle, a
slider, a search field, a cart pill with a count badge, a quantity stepper, a checkbox, a
radio ring, a price tag, a cursor arrow, a star, a heart, a percent sign, an avatar disc,
pagination dots, three product tiles, a banner slab and a floating tray. Colours: white,
black, one violet, one lime.

- The parts are pulled gently to the middle and collide. The pointer pushes them. A click
  sends a shock through the pile.
- The toggle is real. Clicking it flips the knob and switches the whole site between day
  and night. A small toggle in the navigation does the same and stays in step.
- Physics is our own small solver (spheres per part, fixed time step), so it is light and
  repeatable in tests.

### First scroll: the parts assemble

The panel is pinned. Over the first half of the pin, every part leaves the pile and flies to
its place in a storefront, facing the viewer: a navigation row (avatar, search, toggle,
cart), a banner with the Buy now button and the cursor about to click it, filters (checkbox,
radio, slider, stepper), a row of three product tiles with the price tag, heart, star and
their buttons, and the floating tray at the bottom. Scrolling back undoes it. While the
parts assemble, the panel turns from dark to light as a disc that opens from its middle,
and it narrows to a browser-shaped window on the right. Then a short hold while the
statement reads beside it: "Every part, considered. Then put together."

### Bridge: tiles become the work

The remaining parts let go and drop. The three product tiles lift off, leave the panel,
travel down the page and land on the first three project cards, turning over as they land.
The turned face is the project's material.

### Work

Two columns of rounded cards, the right column set lower, as on Lusion. Each card is a slab
of the project's material holding the site capture, with its own entrance and its own answer
to the pointer:

| Project | Material | Motion |
| --- | --- | --- |
| Khadi India | Woven cloth | The capture is printed on cloth that ripples from the pointer |
| Tanjore | Clay | The pointer presses dents that slowly recover |
| Shiva Opticals | Dark glass | A lens follows the pointer and brings the capture into focus |
| Chothu Ram Sant Ram | Brushed steel | A band of light sweeps the plate with the pointer |
| Woodizm Studio | Poured resin | Resin flows around the capture and the pointer stirs it |
| Pummy Wears | Cut paper | Paper layers shift against each other with the pointer |

Lead work is Khadi India, Tanjore, Shiva Opticals and Chothu Ram Sant Ram. Woodizm Studio and
Pummy Wears sit under "Design explorations". Bon-Ton appears only as a one-line live
reference. Every card carries its platform and its true status.

### Close

A short about line and a contact panel. Contact details are placeholders until Gurdit
supplies what he wants public.

## Look

- Day: cool porcelain ground, near-black type, violet accent, lime for small highlights.
  Night: the same reversed.
- Type: Geist for everything, Geist Mono for small labels (both open licence, self-hosted).
- Pills for buttons, large rounded panels, plus-sign markers on the grid lines.

## How it is built

- Vite, plain JavaScript modules, three.js 0.187, GSAP 3.15, Lenis for smooth scrolling on
  desktop (native scrolling on touch). No paid services.
- One fixed full-screen WebGL canvas. The hero scene is drawn clipped to the panel's
  rectangle, then a mask pass wipes what falls outside its rounded corners, so the panel is
  a normal page element that can pin and scroll. Tiles in flight draw in a second pass
  without the clip, and the work cards draw last. Card planes follow cached page positions,
  so no layout is read during a frame.
- All motion is a function of time, scroll position and pointer, advanced by one `tick`, so
  tests can step the clock and render single frames.
- Phones: same scene at a lower pixel ratio, a portrait storefront layout, one column of
  cards. The panel keeps its full size (it does not narrow) and the statement follows the
  hero as its own block.
- If frames run slow on a dense screen, the canvas drops to a lower pixel ratio by itself.

## Build order

1. Scaffold, fonts, tokens, navigation, page skeleton, day and night.
2. Renderer, lighting, parts and labels.
3. Physics pile with pointer push and the real toggle.
4. Loader button and the open.
5. Assemble on scroll, statement, release.
6. Card planes, six material shaders, entrances.
7. Bridge: tiles to cards.
8. Phone layout, fallback without WebGL, weight check.
9. Film in headless Chromium, fix, publish a private preview, open the pull request.

## Open points for Gurdit

- Contact details and any line about where he works.
- Whether he wants sound (Lusion has a sound toggle). Left out for now.
