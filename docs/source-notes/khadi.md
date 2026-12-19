# Khadi India: values read from the live theme (Herbarium Liquid theme, local replay, 2026-12-19)

Fonts: display 'Fraunces' (500, opsz + SOFT axes), body 'Figtree', labels 'Geist Mono' (uppercase, ls .08em), Devanagari 'Tiro Devanagari Hindi'.
Motion stack on the real site: GSAP + ScrollTrigger + DrawSVG + MotionPath + CustomEase (hero-d.js 37 KB, hero-d.css 35 KB).

## Colours and cloth
neem green #1a3c27 (texture tex-khadi-neem-l.jpg), haldi #e9a21b (tex-haldi.jpg) with text #2a1703, red thread #a3122a (dark red #651d1c-ish: color(srgb .397 .051 .11) = #650d1c),
ivory cloth #fbf8f2 (tex-khadi-ivory.jpg), raw cloth (tex-khadi-raw.jpg), page #faf8f3, ink #10231a, link green #1f4d36, cream text #fbf3df, gold stitch #e9b949 / #f0c156, badge text #fff3ec.
Stitch lines (CSS): repeating-linear-gradient(90deg, #a3122a80 0 5px, transparent 5px 9.5px), 1.5px tall rows.
Stitched frames (SVG rect inside a component, class sw): stroke-width 1.5, dasharray 4.4 4.2; red rgba(163,18,42,.62) on ivory, gold #e9b949 on green; rect inset about 6px, rx = radius - 6.

## Marquee strip
haldi cloth, 38px tall, two stitched rows (top and bottom). Text Geist Mono 12px/500 uppercase ls .96px #2a1703: "Handmade in Kashipur, Uttarakhand" separated by small red X marks.

## Header
ivory cloth, 116px, stitched row along the bottom. Logo image ph-logo.png (288x72 box). Nav: Hair, Skin, Bath & Body, Ranges & Gifts, Our Story, Best Sellers (Figtree 14px).
Icon buttons 44x44 radius 14. Cart pill: haldi cloth, text #2a1703, radius 14, 13.5px/700, height 42, bag icon + count.
"Pull" tab under header: green cloth, radius 0 0 18 18, gold stitch row, Geist Mono 11px.

## Hero (the parcel)
Ivory cloth stage. Red cords cross it: two horizontal, one vertical (cord 5px red #a3122a with diagonal twist stripes repeating-linear-gradient(115deg, transparent 0 4.4px, #650d1c 4.4px ...), on a cream 11px wrap).
Wide green cloth band with a red band and a pinked hem. A red bow at the crossing (3-layer thread: cream 11.3px under, dark red 7.8px, red 5.5px; knot rect 26x20 rx 8 red with dark outline 1.7).
Big Devanagari wordmark "खादी" in red, a label "Herbal care, handmade in Kashipur" (ivory patch, stitched, Fraunces).
CTA patch (ivory cloth, radius 26, 1px ink ring, red stitched frame): green cloth button "Shop Best Sellers ->" (radius 19, 16.5px/700 cream, gold stitched frame, height 60) + charkha gauge (wheel turns with scroll).
Scroll: cords are pulled, the bow unties (DrawSVG), the cloth wraps fold away to reveal an ivory sheet with 17+ herb drawings and labels and a seal; a needle sews a red hem line along the bottom (the scroll thread).

### Bow SVG (viewBox -150 -90 300 330)
tail left: "M-3,8 C-10,28 -32,36 -30,60 C-29,72 -37,82 -40,92", fray "M-40,92 l-5,9 M-40,92 l-.5,11 M-40,92 l4.5,9"
tail right: "M3,8 C12,34 37,48 35,76 C34,88 39,96 37,104" + bead rect x-5 y-8 10x16 rx5 with "M-2,-3.5 V3"
knot: rect x-13 y-10 26x20 rx8, wrinkles "M-4,-9 C-8,-3 -8,3 -4,9 M5,-9 C1,-3 1,3 5,9"
loops: <use href="#hd-bl"> drawn 4 times (see defs in source-notes), smaller copy scale(.62)

### Charkha gauge SVG (viewBox 0 0 84 64), strokes ink #10231a 1.25
base "M5,60 H81 M13,60 V38 M70,60 V49"; belt (dashed 2.2 1.8, .8px) "M28,9 L71,42 M28,51 L71,46";
wheel: circle 28,30 r21; circle r17.5; spokes "M28,9 V51 M7,30 H49 M13.2,15.2 L42.8,44.8 M42.8,15.2 L13.2,44.8"; hub circle r3.4 fill #e9b949;
spindle "M59,44 H82"; cop = 5 ellipses at 70,44 rx7.5 ry 1.9/3/4.1/5.2/6.3 fill #a3122a stroke #6e0c1c .8

### Needle (group), fill steel: "M-8,0 C-8,-3.4 -3,-3.5 4,-3 L62,-1.2 L82,0 L62,1.2 L4,3 C-3,3.5 -8,3.4 -8,0 Z" + eye ellipse rx4.4 ry1.2
Hem stitch: red 2.6px dashed line drawn as the page scrolls.

## Section header
Number tab (green cloth 61x65 radius 16, gold stitched, "No." Geist Mono 8.5px #f0c156 + number 19px/600) | label Geist Mono 11.5px red uppercase "Best sellers · 8 products" + h2 Fraunces 32px/500 "Best results" | ruler line with ticks every 8px and a red bead at the progress point | "View all" pill (ivory cloth, radius 15, 1px inset ring, 14.5px/700, count in red mono, green square arrow button radius 11).

## Product window card (on green cloth panel, gold stitched)
Arched doorway 284x358: outer haldi cloth arch, inner cream radial-gradient(circle at 50% 78%, #fffdf8, #f1e7d2 70%), product photo ph-sh-reetha.jpg, small hanging lamp, red "Best seller" pennant (Fraunces italic 12px "Best" + 6.5px caps "SELLER", gold stitches).
Sill: haldi cloth bar radius 6 with dark red stitches. Name Fraunces 19px/500 cream. Price 17px/700 cream "Rs 185" + "210 ml" Geist Mono 11.5px #f0c156.
Ingredient chips: bg #fbf3df14, radius 9, inset 1px #f0c1568c, 12.5px/600, haldi dot: Reetha, Amla, Tulsi. Button "Add to cart": haldi cloth, radius 14, 42px.
Products: Reetha & Honey Herbal Shampoo Rs 185 210 ml; Heena-Amla & Honey Herbal Shampoo Rs 185; Kesar, Aloe Vera & Honey Moisturising Cream Rs 195; Rose Sandal & Honey.

## Floating tray
Green cloth pill, radius 18, padding 5: haldi cart button (87x42 radius 13, bag icon, "Rs 0", red count badge radius 7 11px/800) + wishlist heart (cream) with red count.

## Cart drawer
"Your basket" Fraunces; line item card; discount code + "Apply" stitched; "Checkout · Rs 185" red stitched button; note "Taxes included · Cash on delivery available".

## Bow and arch paths (added after the first pass)

- Bow loops in the hero parcel (`#hd-bl`): `M-8,-3 C-44,-60 -134,-62 -137,-12 C-139,32 -58,29 -8,5 M8,-3 C46,-62 131,-56 135,-10 C138,34 56,28 8,5`
- Bow knot (`#hd-bo`): `M0,-17 C-17,-14 -17,12 0,13 C17,14 17,-13 0,-17`
- Product arch, outer clip: `M 0 358 V 140 C 0 70 63 29 142 0 C 221 29 284 70 284 140 V 358 Z`
- Product arch, inner clip: `M 0 330 V 128 C 0 64 58 26 130 0 C 202 26 260 64 260 128 V 330 Z`

## Round 4: the mini site frames the real hero

The Khadi India mini site on the home page no longer redraws the hero. It shows the theme's real hero, the Khadi Parcel, running the theme's own script, inside an `<iframe>` of 1280 x 800 scaled to half size over the mini site's first screen (`src/sites/khadi.js`, and the classes `kh-real`, `kh-proxy` and `has-real` in `src/sites/khadi.css`).

The page in the frame is `khadi.html` at the repo root, a second Vite entry listed in `vite.config.js`. It is generated, not hand-written. `tools/render-khadi-hero.cjs` renders the theme's `sections/hero-d.liquid` with liquidjs, using the schema defaults and the herb blocks from `templates/index.json`. liquidjs is not a project dependency, and the tool's header says how to install it for a run. The command is `NODE_PATH=<folder with liquidjs>/node_modules node tools/render-khadi-hero.cjs <path to the unpacked theme> khadi.html`.

The theme's own files are copied unchanged into `src/khadi/theme/` (`base.css`, `theme.css`, `hero-d.css`, `hero-d.js`). `src/khadi/globals.js` puts GSAP and its plugins on `window` the way the theme expects, and `src/khadi/page.css` adds the fonts and the four textures in `src/khadi/tex/`.

The mini site drives the real hero through what the theme exposes: `window.__hd.phase()` tells it where the story is, and a click on the theme's own replay control (`.hd-replay`) plays it again. If the frame cannot load, the earlier drawn hero underneath is shown instead.

The framed page adds roughly 370 KB, and it loads only when the Khadi card comes near the screen. The theme files are the site owner's own code, read from his theme zip.
