# Shiva Opticals: values read from the live theme (Option A 0.8.2, local replay, 2026-12-19)

Fonts: display 'Cormorant Garamond' (500), body 'IBM Plex Sans'.
Ease: cubic-bezier(.16, 1, .3, 1); duration 180ms; island 380ms.

## Dark theme tokens (default in the replay)
bg #0d2325, surface #163234, ink #f5f3e9, muted #b3c1ba, line #3c5350, control-line #819c94,
action (gold) #d4bb8a, action-hover #e6cc9b, on-action #102b2d, selection #365c59, focus #b6dedb, photo-bg #fff
glass: color-mix(in srgb, #163234 88%, transparent) + blur(22px) saturate(1.25)
glass-rim #d7ead94d; glass-highlight inset 0 1px 0 #ebffe447, inset 0 -1px 0 #06171880; glass-shadow 0 16px 40px #0314164d
radius lg 24, md 16, sm 12
button-fill linear-gradient(140deg, #d4bb8a, color-mix(in srgb, #d4bb8a 96%, #163234))

## Light theme tokens
bg #f6f5ef, surface #fffefa, ink #173d3d, muted #526563, line #d6ddd4, control-line #7e9188,
action #c5ab78, hover #d3bc8e, accent #a48653, accent-ink #6b532d, selection #d4e5dc, focus #225e69
glass linear-gradient(132deg, #fffefac9, #e6eee5b3 48%, #fffdf5c2); rim #ffffffdd; highlight inset 0 1px 0 #fffffff0, inset 0 -1px 0 #8d9f8d30; shadow 0 14px 34px #173d3d1a

## Island (header)
Sticky glass bar, top 12px, width calc(100% - 32px). Height 104px, compact 80px once scrollY >= 64 (back at <= 24).
Radius 30 -> 24. Transition height/radius/shadow 380ms ease. Logo 248x80 -> 225x66.
::after sheen linear-gradient(115deg,#ffffff18,transparent 34%,transparent 76%,#d4bb8a0b), inset 0 1px #ffffff21.
Nav links 14px, radius 12, hover bg surface 58%. Actions cluster: glass pill radius 18, padding 2, icon buttons 44x44 radius 14.
Mega menu: radius 24, arrives 240ms (opacity .65->1, translate 0 -5px -> 0, clip-path inset), links stagger 18ms each, 220ms.
Nav: Eyeglasses, Sunglasses, Contact lenses, Brands, Our story.

## Action dock (the floating tray)
Fixed bottom-left, glass, padding 5, radius 22. Items 46x52, radius 16, icon 21px stroke 1.5, label 12px/500, gap 4.
Count badge: 9px, gold bg, on-action text, radius 20, top right.
Items: Compare (icon path "M9 4H4v16h5M15 4h5v16h-5M9 8h6M9 16h6M12 5v14"), Cart ("M5 7h14l1 14H4L5 7Z" + "M8 8V6a4 4 0 0 1 8 0v2"),
theme toggle (sun: circle r4 + "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"; moon "M20.3 14.8A8.8 8.8 0 0 1 9.2 3.7a8.8 8.8 0 1 0 11.1 11.1Z"),
Top: lens-shaped reading progress, viewBox 0 0 40 40, path "M20 3.5C28.2 3.5 35.5 6.1 35.5 13.5c0 10.2-6.4 23-15.5 23S4.5 23.7 4.5 13.5C4.5 6.1 11.8 3.5 20 3.5Z"
 track stroke control-line .72, fill stroke gold (dasharray 100, offset = 100*(1-progress)), glint "M11 10.4c2.3-2 5.3-3 8.3-3.1" ink .32, arrow "M12 20V4m-6 6 6-6 6 6" (15px).
Hover: translateY(-1px); active translateY(1px) scale(.98). Dock arrives with so-panel-arrive 450ms.
Back to top: duration 420..760ms, ease out cubic.

## Hero
h1 "See beyond style." Cormorant 60px/500, ls -1.5px. p muted "Sunglasses that redefine everyday luxury."
Button "Explore sunglasses" + arrow ("M4 12h16m-6-6 6 6-6 6"): gold gradient, text #102b2d, 14px/600, padding 12px 23px, radius 16,
 shadow inset 0 1px #ffffff38, inset 0 -1px #0000001a, 0 5px 12px #173d3d0d. Text link "Find your frame" 14px/500 underlined.
Note chip (glass, radius 20, padding 15px 18px): pin icon + "A familiar place. A personal approach." / "Visit us in Malviya Nagar, New Delhi."
Image caption bar (glass, radius 20): "Selected at Shiva Opticals" 12px ... "Sunglasses ->" 13px.
Utility bar text: "Malviya Nagar, New Delhi · Eyewear, with a personal touch" ... "Visit the boutique ->"

## Brand strip
Cormorant 20px/600 uppercase ls .7px, muted: BURBERRY CARTIER GUCCI MARC JACOBS MASUNAGA MAYBACH MIU MIU MONT BLANC

## Shape discovery ("Find your frame of mind.")
Tabs pill: bg surface, 1px line, radius 999, padding 5; tab 14px/500 padding 9px 20px; active = gold fill, dark text.
Shape card 177x160: bg surface, 1px line, radius 24, padding 18px 16px 14px; svg viewBox 0 0 160 76, stroke ink 2.4, no fill; label 14px/500 + small arrow.
Round: <circle cx="43" cy="39" r="23"/><circle cx="117" cy="39" r="23"/><path d="M66 35c7-5 21-5 28 0M20 31l-9-4m129 4 9-4"/>
Oval: <ellipse cx="43" cy="40" rx="27" ry="20"/><ellipse cx="117" cy="40" rx="27" ry="20"/><path d="M70 36c5-4 15-4 20 0M16 32l-8-3m136 3 8-3"/>
Rectangle: <rect x="13" y="23" width="58" height="34" rx="9"/><rect x="89" y="23" width="58" height="34" rx="9"/><path d="M71 32c5-3 13-3 18 0M13 29l-7-2m141 2 7-2"/>
Square: <path d="M20 17h43c5 0 8 3 8 8l-3 29c-1 5-4 8-9 8H26c-5 0-8-3-9-8l-4-29c0-5 3-8 7-8Zm77 0h43c5 0 8 3 8 8l-5 29c-1 5-4 8-9 8h-32c-5 0-8-3-9-8l-4-29c0-5 3-8 8-8ZM71 28c5-4 13-4 18 0M14 24l-7-2m140 2 7-2"/>
Aviator: <path d="M14 25c4-7 42-9 51 0 8 9-3 37-16 39-13 1-33-18-35-31v-8Zm132 0c-4-7-42-9-51 0-8 9 3 37 16 39 13 1 33-18 35-31v-8ZM65 29c7-5 23-5 30 0M51 17h58M14 26l-7-2m139 2 7-2"/>
Cat-eye: <path d="m12 20 9 31c3 11 30 15 40 3 7-8 11-21 8-26-7-9-31-4-57-8Zm136 0-9 31c-3 11-30 15-40 3-7-8-11-21-8-26 7-9 31-4 57-8ZM69 32c6-5 16-5 22 0M12 20l-5-3m141 3 5-3"/>

## Product card (catalogue)
Card 227x431: bg surface, 1px line, radius 24, shadow inset 0 1px #d7ead94d, 0 5px 15px #071e2110.
Photo: white, radius 20 20 0 0. Kind label "Optical" 12px #3a5551 top-left. Compare chip top-right: bg #fffefae8, text #173d3d, 1px #8ca399, radius 14, 12px/500, icon 18.
Info padding 11px 12px: brand h3 17px/600; model 13px muted; price 16px/600 + "Frame only" 12px muted; specs 12px muted "Cat Eye · Acetate";
measurements row (1px line top/bottom, 3 cols): dt 12px muted (Lens, Bridge, Temple), dd 14px/500 "54 mm";
"Colour  Black" 13px; add button full width 44px: "+ Add frame" gold fill when in stock (sold out: surface, muted, 1px line), radius 14, 14px/600.
Sample: Burberry 2431 4161 54, Rs 18,690.00; Prada 18ZV 18I1O1 56, Rs 25,210.00; Prada 02V, Rs 20,330.00.

## Product page
h1 "Prada" Cormorant 38px/500; model "02V" 15px muted; "Category: Optical"; price 19px/500 "Rs 20,330.00".
Named variant chips (54px tall, radius 14, 1px control-line; selected = 1px gold + 0 0 0 1px gold ring): "Brown · 2581/O1", "Brown · 2AU1/O1", chip with thumbnail (58x40 white radius 9) "Grey".
Thumbs 84x72 white radius 12, selected 2px gold. Select + quantity inputs: surface, 1px control-line, radius 12.
CTA "Add frame to tray" gold. Cart drawer title "Your tray" (Cormorant), panels surface radius 16 1px line, CTA "Review your tray".
Images (cdn.shopify.com, allowed host): files/02v-gem-opticians-2.jpg (Prada 02V), files/BURBERRY_2431_4161_54_3045.jpg, files/18zv-18i1o1-56-gem-opticians-2.jpg under https://cdn.shopify.com/s/files/1/0599/0154/2478/
Local assets: /assets/so-logo.png (472x78, white lettering), /assets/so-source-campaign.webp (1600x667 hero photo).
