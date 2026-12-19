# Portfolio rebuild on the Lusion model: design

Date: 18 December 2026, revised 19 December (see "Round 2" at the end, which replaces the hero parts, the cards and the project list below). Status: built; Gurdit approved the round 2 plan.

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

Lead work is Khadi India, Tanjore, Shiva Opticals and Chothu Ram Sant Ram.
Woodizm Studio sits under "Design exploration" (Pummy Wears was removed in round 2). Bon-Ton appears only as a one-line live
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
6. Card planes, material shaders (five after round 2), entrances.
7. Bridge: tiles to cards.
8. Phone layout, fallback without WebGL, weight check.
9. Film in headless Chromium, fix, publish a private preview, open the pull request.

## Open points for Gurdit

- Contact details and any line about where he works.
- Whether he wants sound (Lusion has a sound toggle). Left out for now.

## Round 2 (19 December 2026)

Gurdit's notes on the first build: "The motion on the work templates make the websites
underneath muddy and blurry", "instead of showing the website we should show a mini version
of the site highlighting the work done at depth like the ui elements, motion etc", "upon
clicking the website, it can open up into a page dedicated for each work", "remove pummy
wears", and "i want the ui elements in the motion hero to be actually my own designed
elements". He approved the plan with all five sites in the hero, which lifts the earlier
rule against stitched parts there.

What changed:

- **Hero parts.** The invented interface parts are gone. The pile is 22 of his own
  components, rebuilt as solid objects from the values in `docs/source-notes/`: Khadi's
  stitched buttons, number tab, bow and needle; Tanjore's leaf button, terracotta button,
  chip and stone dock; Shiva's gold button, variant chip, lens ring, dock and theme button
  (which still switches the page between day and night); Chothu Ram Sant Ram's mark, red
  button, enquiry button and dock; Woodizm's wood-and-resin button, note, photo and star.
- **Hero story.** Scrolling sorts the parts by project onto five boards, one per project in
  its card's material. As the panel narrows the boards gather into a stack. On release the
  first row's boards fly to their cards; the others arrive from the side as their cards
  come into view. Each board turns over and its far side is the card.
- **Cards.** No site capture sits under a shader any more. The shader draws only the
  material slab. The site is a live miniature in HTML laid over the slab, above the 3D
  layer, so it is always sharp. Each miniature is a 640 x 400 stage scaled to fit, with a
  scripted demo (scroll, add to cart, filter, switch variant, open the tray) that pauses
  when a visitor takes over.
- **Project pages.** Each card opens `#work-<id>`: facts, the miniature at full size and
  interactive, the problem and what was built, the colour, type and texture system, real
  page captures and the credit line. Content follows the handoff brief; nothing claims a
  launch, sale or ownership that is not verified.
- **Projects.** Five: Khadi India, Tanjore, Shiva Opticals, Chothu Ram Sant Ram, and
  Woodizm Studio as a design exploration. Pummy Wears is removed.
- **Colour.** The first palette (porcelain, ink, violet, lime) was rejected. Five researched
  palettes are on a switch for him to choose from: Blueprint (recommended), Stone, Gallery,
  Rani and Volt. Evidence: 104 reference sites measured (66 use neutrals only; light grounds
  are neutral or warm, never cool; violet and magenta accents are the rarest).

## Round 3: dark, glow and lime (19 December 2026)

Gurdit chose none of the five palettes and gave a direction instead: "I want that saas like
feel with glow etc on a dark but not completely deep black background i want the accent
colour for the glow options and i want the lime colour for important buttons".

Read as: a graphite page, never pure black; soft glows in the manner of dark SaaS sites;
several glow colours to choose from; lime on the buttons that matter.

What the reference sites do (read live from their own styles, notes in the project files
under `research/glow/`):

- Dark grounds that are not black sit between about #0d1117 and #1c1d20, and each leans a
  little toward the brand colour (Supabase toward green, Railway toward violet, GitHub
  toward blue, Cursor warm).
- Glow is three things: a large soft light behind the hero, a coloured halo on a few small
  elements (Raycast: two shadows of 16px and 48px at 12 to 14% alpha), and 1px rings of
  white at 8 to 10%.
- The newest versions (Linear, Resend, Huly) use near-white light and keep colour for one
  element.

What changed:

- **Ground.** The page is dark by default. Ground, cards and the hero stage are written in
  oklch at lightness 0.19, 0.235 and 0.145, leaning toward the chosen glow's hue. The light
  theme stays (the 3D theme button still works) as the same system with the lights down.
- **Lime.** `--lime` (#d2ff3a) is the fill of the loader, "Let's talk", "Open project" and
  "Next", each with its own lime halo. Every other button is glass with a ring and a light
  from below in the glow colour.
- **Glow.** One main light and one neighbour (`--glow`, `--glow-2`). They appear as: three
  far lamps fixed to the window, a pool of light that trails the pointer, a slow-moving
  aura inside the hero panel behind the parts with a bright seam on its top edge, a halo
  under each work card and around each live window on hover, hairlines that start in the
  glow colour, and a lit horizon in the contact panel. In the 3D scene the two edge lights
  take the same two colours, softened toward white, so the parts sit in the same light
  without losing their own colours. A click in the pile pulses the aura.
- **The five glows**, in the order recommended: Ultraviolet (violet into blue), Cobalt (blue
  into cyan), Moonlight (white light), Magenta (pink into violet), Aurora (teal into
  green). The switch at the bottom left changes the page and the 3D lights together;
  `?glow=name` opens one directly.
- The five light palettes of round 2 are removed from the code (they remain in history at
  commit 7c771e2).


## Round 4: Moonlight, a line of light and film minis (19 December 2026)

Gurdit's notes of 19 December: "Come up with a name for the website / I dont want my name on
it only in the about and contact section / I want to go with the moonlight and no dark mode /
I want slightly smaller than original scale of menu ui/uxs in the hero motion too / I want
the website times to be slightly less glossy satin finish like currently / Fix the motion and
jittering of the uiux of the website on mobile / All the mini websites to be in dark mode if
available / And not interactable / I want the khadi india mini site to have the complete
motion as in the original / I want the top of the website to be like in the contact card also
rendered in motion and not inside a card , then become smaller with a scroll and part of the
header i'm not sure about this it needs to be choreographed before you design it ask me if
any doubt".

He was shown three ways to do the top on a motion sketch and picked the first: "i like A"
(the line becomes the header), adding "for A i want the line to show scroll differently in a
way that its still center aligned". Of four ways for the centred line to show scroll he
picked the one that gets wider: "A but more expressive, i cant tell what its doing and the
glow from the ui elements itseld is confusing it and the glow down from the motion to sticky
header should be smooth".

Read as (these readings are ours; he has not confirmed all of them):

- "no dark mode": the dark graphite Moonlight page is the only look, and the light and dark
  switch goes. He was asked whether he meant a light page and has not answered.
- "website times": the 3D tiles (the parts). They get a satin finish, less glossy.
- "more expressive": the line must read as a measure.
- "the glow from the ui elements": the parts must not glow themselves. The line is the only
  glowing thing.
- "glow down ... should be smooth": the light dims in one continuous move from the horizon
  into the header.

What changed:

- **Look.** Moonlight is the only glow. The glow switch, the other four glows and the light
  theme are removed (`src/glow.js` is deleted). The aura behind the parts is removed. The
  round 3 text above describes the switch and the light theme as they were; it is left as
  history.
- **Name.** The site carries a working name, "Parts Dept.", as a placeholder until he picks.
  The candidates on his card are Parts Dept., Purza, Shopfitter and Kit of Parts; domains and
  trademarks are not checked. His own name appears only in About and Contact.
- **The top.** There is no card or panel around the pile. One line of light does four jobs.
  As the loader it is a short measure in the middle of the screen. Its two points of light
  travel apart as files arrive, with a "Loading 000" count. At open it bows into a moonlit
  horizon under the parts (a full-screen shader, `src/gl/horizon.js`). The site name is set
  large at the bottom left, with one line of offer ("Online stores and websites, designed and
  built part by part.") and two buttons ("Let's talk", "See the work"). On scroll, over the
  first 26 percent of the hero's pinned scroll, the name shrinks first and then rides up into
  the header corner. The horizon rises, flattens and condenses to a short dash at the middle
  of the header's bottom edge. The glass bar and the lime "Let's talk" arrive with it. Once
  docked, the line is a centred measure of the page: the two points move apart from the
  centre to the screen edges as the page is read, over a faint track with a pair of ticks for
  each section that light when passed. The glow grows with progress.
- **Handover.** The DOM line draws the loader and the docked measure. The shader draws the
  horizon in between. They swap while they coincide. Without WebGL the DOM line does all of
  it flat, and the hero shows flat buttons.
- **Hero beats.** Fractions of the pinned scroll, from `BEAT` in `src/main.js`: dock 0.26,
  sort 0.10 to 0.46, gather 0.54 to 0.78, statement 0.70, release 0.82, bridge 0.86. The pin
  is 2.9 screens on desktop and 2.3 on phones.
- **Parts.** Satin finish, and a slightly smaller pile (`PILE` in `src/gl/hero.js`). The
  lights swing from under-lit at the horizon to the normal key light once docked.
- **Phones.** The name is small before it leaves, rises ahead of the boards and thins while
  it passes the parts. Jitter fixes: heights come from stable viewport units, so the address
  bar hiding does not resize the hero mid-scroll; the canvas is glued after the pin on touch;
  and the device pixel ratio is capped at 1.5.
- **Mini sites.** They are films now, not interactive (the stage is inert). Tanjore and
  Chothu Ram Sant Ram play in their real dark modes and Shiva Opticals at night only.
  Khadi India and Woodizm have no dark mode and stay light. The Khadi mini frames the real
  theme hero: `khadi.html` is rendered from his theme by `tools/render-khadi-hero.cjs` and
  loaded in a frame only when the card is near the screen.
- **Preview options.** A small panel at the bottom right with an accent switch for him to
  compare: Lime #d2ff3a, Soft lime #d9f58a and Moon white #cdd6ff (`src/study.js`,
  `?accent=`). It goes once he picks.

Checked: headless Chromium with software WebGL at 1440 x 900 and 390 x 844 (loader, opening,
dock, sort, the header measure down the page, each work card, About, Contact, two project
pages), the page with WebGL refused, the accent switch, and the built site served locally
with no failed requests and the Khadi frame loading inside its card. The same build was
opened in the preview's own viewer: WebGL ran there, the first screen drew and the Khadi
frame loaded.

Weight (same script and network setting as round 3, 1 KB = 1000 bytes): 744 KB over 21
requests before the page opens, against 742 KB over 20 in round 3. After a full scroll it is
1758 KB over 53 requests, against 1360 KB; the difference is the Khadi page, which loads only
when its card comes near the screen. The build folder is 3.96 MB, against 3.29 MB.

Not checked: a real graphics card, real phones, Safari, Firefox, tablet portrait, and the
opening's timing in real time (software rendering stretches it).

Not built yet, waiting for his approval of the plan: rounds 5 to 8 (captions on boards,
statement after boards, project page polish, "Standard parts" with About and contact
details, fonts and textures trimmed, real device checks).
