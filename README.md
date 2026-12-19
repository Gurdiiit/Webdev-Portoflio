# Webdev-Portoflio

Gurdit Singh's portfolio site.

The first screen is a WebGL scene: a pile of real components from five client sites
(buttons, chips, docks, a bow, a leaf) that can be pushed around. Scrolling sorts them by
project onto five boards, the boards stack beside the statement, and each board then flies
down the page and turns over into its project card. Every card is a slab of that project's
material with a live miniature of the site on it, built in HTML from the site's own parts
and playing its own interactions. A card opens a page for that project.

## Run it

```
npm install
npm run dev      # local preview with live reload
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Where things are

- `index.html`: the page and all of its text.
- `src/main.js`: loader, scroll timeline, panel geometry, pointer, night and day.
- `src/gl/`: the 3D scene. `partspec.js` lists the 22 hero parts and where each sits on its
  project's board, `parts.js` builds and paints them, `physics.js` moves the pile, `hero.js`
  runs the pile, the sort, the stack and the flight, `cards.js` and `shaders.js` draw the
  five material slabs, `stage.js` ties them to one renderer.
- `src/sites/`: the five live miniatures. One file and one stylesheet per site, `kit.js`
  for the shared stage and the scripted demo, `img/` for their textures and photos.
- `src/projects.js`, `src/pages.js`, `src/pages.css`: the project pages and their content.
- `src/glow.css`, `src/glow.js`: the look. Graphite ground, lime on the important buttons,
  and the glow. The glow's colour is still being chosen, so five are on a switch; once one
  is chosen the switch and the other four go.
- `dev/minis.html`: the five miniatures on one page, for working on them.
- `docs/source-notes/`: the values read from each client theme (colours, type, components).
- `docs/superpowers/specs/`: the design note for this build.

Add `?glow=ultraviolet` (or `cobalt`, `moon`, `magenta`, `aurora`) to the address to open
the page in one glow colour.

Built with Vite, three.js, GSAP and Lenis. Page fonts are Geist and Geist Mono; the
miniatures use the fonts of the sites they show (Fraunces, Figtree, Cormorant Garamond,
DM Sans, IBM Plex Sans, Tiro Devanagari Hindi). All are under the Open Font License and
served from this repo.
