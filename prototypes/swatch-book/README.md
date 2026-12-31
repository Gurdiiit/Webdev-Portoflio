# Swatch book intro (prototype 01)

The loading-in and first screen for the portfolio, built to test direction A
from the research: every client is a material in a swatch book, and one red
thread carries loading, navigation and scrolling.

Nothing here is public. It is a prototype for review.

## What happens

1. The name, the offer and the menu are on screen from the first frame. Nothing waits for the intro.
2. A red seam is stitched under the name. Its 24 stitches are the real loading
   progress: fonts, six materials and the first site capture each hold a ticket,
   and the seam can never run ahead of them.
3. Six swatches are dealt onto the table as their images arrive.
4. The thread is pulled. The name draws together (the font's width axis), the
   needle flies to the right edge and becomes the scroll thread.
5. Five swatches drop into the floating tray. The top one, Khadi India, unfolds
   twice into a book-matched sample, and the site capture is tacked onto it.

Other versions of the same opening:

| Version | When | What plays |
| --- | --- | --- |
| First visit | no `sb-seen` in session storage | all of the above, about 3.5 seconds |
| Return visit | `sb-seen` is set | only the unfold |
| Slow connection | replay menu | swatches arrive late; the page opens at 3.5 s with whatever has loaded |
| Reduced motion | the device asks for less motion | a cross-fade with no travel |
| No JavaScript | scripts blocked or failed | the finished page |

The "Replay intro" control in the header is a prototype control and is not part of the site.

## Run it

It is plain HTML, CSS and ES modules. There is no build step.

```
cd prototypes/swatch-book
python3 -m http.server 8123
```

Then open http://127.0.0.1:8123/. It must be served; opening the file directly will not load the modules.

## Files

- `index.html`: the finished page as markup. The intro only moves what is already there.
- `css/site.css`: tokens, both grounds (kora for day, neel for night), layout, phone rules.
- `js/main.js`: the order of the opening and the wiring of the controls.
- `js/loader.js`: tickets and real progress.
- `js/seam.js`: the stitched seam, the needle and the gather.
- `js/thread.js`: the needle's flight and the scroll thread.
- `js/stage.js`: dealing, the tray exchange, folding and unfolding.
- `js/tray.js`, `js/theme.js`, `js/util.js`: the tray, the day and night switch, helpers.
- `js/data.js`: the six projects, their labels and each material's own motion.
- `tools/`: the scripts that generated the material images and the ground weave.

## Weight

The first screen downloads about 435 KB with text compressed: 226 KB of
materials, 70 KB for the first capture, 80 KB of fonts, 29 KB of GSAP and
about 30 KB of page code. The other five captures (about 250 KB) load after the
intro has finished.

## Materials and captures

The six material images were generated for this prototype by
`tools/make_swatches.py`. Each is one quarter of a twice-folded sample and is
mirrored across the folds, so none of them carries lettering.

The site captures come from the Portfolio Capture Pack. Each project keeps the
status given in its handoff notes (archived local replay, local copy,
unpublished theme review, design exploration). The page makes no launch,
revenue or ownership claims.

## Licences

- GSAP 3.15.1 and CustomEase (`vendor/`): GSAP standard "no charge" licence, https://gsap.com/standard-license
- Anek Latin, by Ek Type: SIL Open Font License 1.1 (`assets/fonts/OFL-Anek-Latin.txt`)
- DM Mono, by Colophon Foundry: SIL Open Font License 1.1 (`assets/fonts/OFL-DM-Mono.txt`)

The fonts are subset to the Latin characters the page uses.
