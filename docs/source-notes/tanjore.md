# Tanjore: values read from the live theme (WordPress "Rich Materials v2", local copy, 2026-12-19)

Fonts: display 'Cormorant Garamond' (500; italic 400 for the second line), body 'DM Sans' 14px.
Ease cubic-bezier(0.16, 1, 0.3, 1). Radius 32.

## Tokens
clay (page) #f5f5f4 with clay-speckles.svg (320x288 tile of tiny dark ellipses, opacity .35-.4), surface #fdfdfc, pale #fafbf9, sand #e9ebe8,
ink #252825, muted #5b605c, line #c8cec8, field-line #737d73, red (terracotta) #7b1c13, leaf #354d2c, stone #414644.
Materials (1024px tiles, shown at 512px): terracotta-material.webp, banana-leaf-material.webp, stone-material.webp.

## Header
Sticky terracotta bar: bg #7b1c13 + terracotta material, 1px border #edc1a66b, radius 28, shadow inset 0 1px 1px #ffd8b933, 0 9px 25px #25282529, padding 6px 24px.
Height 92px, compacts to 58px with scroll (header-travel 34px, driven by a --header-progress variable).
Logo: kolam symbol (50x48) + wordmark-ivory.svg (150x44) "tanjore / veg. dosa cafe". Links (ivory, 14px): Menu, Visit, Catering.
"Your enquiries" leaf pill 12px/600 + circled arrow. "Explore Tanjore" outline pill: 1px #fafbf98c, radius 26, padding 8px 16px, chevron.
Mega menu card: clay + speckles, 1.6px solid #7b1c13, radius 30, shadow 0 18px 38px #25282529, padding 28; columns "At the café" (Explore the menu, Find a café, Our story) and "In good company" (Catering enquiries, Franchising, Your enquiries) with arrow rows, photo "A warm welcome, in Delhi.", red kolam in the corner.

## Leaf button (signature)
Shape = mask leaf-contour.svg (viewBox 0 0 300 80, preserveAspectRatio none): path "M1 44C21 11 79 2 144 6c68 3 124 16 155 30-23 30-79 43-148 39C84 72 29 61 1 44Z"
Fill = banana-leaf material + leaf-veins.svg on top:
 midrib "M7 13C88 27 206 51 292 66" stroke #b6ca79 opacity .68 width 1.7;
 veins (stroke #b6ca79 opacity .34 width .8) "M33 18 36 3m15 19L58 3m14 23L81 5m12 25 12-24m10 29 14-27m7 31 17-29m7 33 19-28m3 32 21-24m1 28 22-20m0 25 20-15M37 19 18 29m40-6L32 42m46-15L52 52m48-21L75 60m47-24-22 30m45-25-19 30m41-26-15 30m36-26-10 28m32-23-5 23m27-19v20m22-15 3 13";
 highlight "M15 12C91 9 209 20 267 51" stroke #f1f4bc opacity .12 width 1.2.
Text ivory #fafbf9 13px/600, padding 10px 25px 10px 30px, radius 7px 38px; the ::before leaf extends -5px -7px beyond the box; circled arrow (20px, 1px ivory ring).
Transition box-shadow, border-radius, background-position 180ms (the leaf material shifts on hover).
"Explore the menu" 203x52.

## Terracotta button
"Visit Tanjore": bg #7b1c13 + terracotta material, ivory text 13px/600, radius 25, padding 9px 16px,
shadow inset 0 1px #fff4ee57, inset 0 -2px 2px #3b0d0c4d, 0 5px 14px #25282516; circled arrow.

## Hero
h1 Cormorant 39px/500 ls -.97px "A taste of the South." + em italic red "A table at Tanjore."
Lead muted: "Crisp dosas, familiar favourites and filter coffee, with a little time to linger in GK1."
Footnote 12.5px muted: "100% vegetarian · GK1 M Block · Filter coffee".
Photo dosa.webp with border 5.6px solid #7b1c13 and radius 100px 40px 85px (organic), inset card (terracotta, radius 24, padding 6, shadow 0 12px 24px #25282526) holding the dining photo and "Your South Delhi table." Cormorant 19px ivory.

## Menu page
"Find your favourites." search field "Search dosa, idli, coffee..." (radius 8, 1px field-line); chips (1px red outline, radius 10, red text 11px): Breakfast, Dosa, Starters & accompaniments, Rice & thali, Uttapam, Sweet bites, Coffee, Juices & smoothies, Specials & beverages.
Lists: "Breakfast": Idli, Pongal, Upma, Vada. "Dosa": Plain dosa, Masala dosa, Paper plain dosa, Ghee roast dosa, Ghee podi dosa. Heading Cormorant, rows with 1px line.
Home food line: "Podi. Chettinad. Murugan." (em italic red).

## Guest dock (stone tray)
Stone material pill bottom-right: three 48px buttons (WhatsApp, chat, back to top), ivory icons 24px stroke 1.5, radius 16px 20px each, tooltip chip bg #303831.
 WhatsApp "M20 11.5a8 8 0 0 1-12 7l-5 1 1-5A8 8 0 1 1 20 11.5Z" + "M8 7c-3 3 4 10 7 7l-2-2-1 1-3-3 1-1Z"; chat "M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 18 0Z" + "M7 10h9M7 14h6"; top "M12 19V5m-6 6 6-6 6 6".
Chat panel "Vanakkam! Ask Tanjore" (terracotta header, kolam watermark, chips Opening hours / Catering / My enquiry, input "Ask about Tanjore...").
Footer: stone material, "Tanjore. A table worth returning to."
