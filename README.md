# Webdev-Portoflio

Gurdit Singh's portfolio site.

The first screen is a WebGL scene: a pile of interface parts that can be pushed around,
which assembles into a storefront as you scroll. Its product tiles then fly down the page
and become the project cards, each one a slab of a different material with its own motion.

## Run it

```
npm install
npm run dev      # local preview with live reload
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Where things are

- `index.html`: the page and all of its text.
- `src/main.js`: loader, scroll timeline, panel geometry, pointer, day and night.
- `src/gl/`: the 3D scene. `parts.js` and `partspec.js` build the interface parts,
  `physics.js` moves the pile, `hero.js` runs the hero scene, `cards.js` and `shaders.js`
  draw the six material cards, `stage.js` ties them to one renderer.
- `public/captures/`: one capture per project.
- `docs/superpowers/specs/`: the design note for this build.

Built with Vite, three.js, GSAP and Lenis. Fonts are Geist and Geist Mono (Open Font
License), served from this repo.
