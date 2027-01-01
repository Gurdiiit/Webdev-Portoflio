# Daybreak Labs

Gurdit Singh's portfolio site.

The first screen is a WebGL scene over one line of light. It comes in two versions, built
from the same code: a loose group of real components from five client sites that can be
pushed around, or a single button that turns over into each shop's material. Scrolling sets
the parts onto five boards, one per project; the boards stack, drop, and each one turns over
into its project card. Every card carries a live miniature of the site, built in HTML from
the site's own parts. Phones and tablets are shown a film of it instead. A card opens a page
for that project.

## Run it

```
npm install
npm run dev          # version 1, local preview with live reload (one button)
npm run dev:group    # the same, with the group of parts
npm run build        # version 1, one button, into dist/
npm run build:group  # version 2, the three sites below, into dist-group/ (this is what Cloudflare runs)
```

## Version 2: three complete sites

`npm run build:group` builds First light, Both sides and One drop, one folder each, and a page to
choose between them. `node tools/serve-sites.mjs 5400` serves the result the way Cloudflare does.
`SITE=first-light node tools/build-sites.mjs` builds one of them alone at the root, as the
finished site.

- `src/site/`: what joins them. `table.js` lists the sites and their pages, `frame.js` writes each
  page (head, header, page, footer), `build.js` gives them to the builder, `head.js` is what every
  page's script calls first, `first.js` with `ways.js` and `arrive/` is the change from one page to
  the next, `look/` the shared styles, `choose/` the page to choose on.
- `src/v2/`: the three home pages and their scenes, and in `shared/` the words, header, menu and footer.
- `src/browse/`: Work, Solutions, the project pages and page not found, one folder per look.
- `src/library/`: the Elements page. `about/` and `src/about/`: About. `contact/` and `src/talk/`:
  Contact and the short form that opens from "Let's talk" (`src/talk/README.md`).
- `src/brand/`: the logos. `src/let-go.js`: gives a page's graphics memory back when it is left.
- `tools/visit.mjs`, `tools/seams.mjs`, `tools/button.mjs`: go through the built sites as a visitor
  would and say what is wrong. Each says at its top how it is started.

The sections below describe version 1, which `main` serves, and the springs, button and menu that
both versions use.

## Put it online

Set up for Cloudflare Pages, on its free plan:

| Setting | Value |
| --- | --- |
| Project name | `daybreaklabs` |
| Production branch | `main` |
| Framework preset | None |
| Build command | `npm run build:group` |
| Build output directory | `dist-group` |

No environment variables are needed. The Node version comes from `.nvmrc`. `public/_headers`
holds the security headers and the caching, and asks search engines not to list the site
until that line is removed. Once the site has its own domain, set `SITE_URL` to it so link
previews use it. On the live site the accent colour panel is hidden; add `?options` to the
address to see it.

## Where things are

- `index.html`: the page and all of its text.
- `src/main.js`: loader, scroll timeline, card geometry, pointer.
- `src/gl/`: the 3D scene. `partspec.js` lists the 22 parts and where each sits on its
  project's board, `parts.js` builds and paints them, `group.js` and `physics.js` run the
  loose group (that build only), `hero.js` runs the opening, the boards and the drop,
  `stage.js` ties them to one renderer.
- `src/sites/`: the five live miniatures. One file and one stylesheet per site, `kit.js`
  for the shared stage and the scripted demo, `img/` for their textures and photos.
  `film.js` plays the recordings in `films/` on touch screens: five live pages take more
  memory than an iPhone gives one page, and Safari closes a page that takes more. After
  changing a miniature, record it again with `node tools/film-minis.mjs <name>` (needs
  ffmpeg and Chrome's headless shell, see the top of that file).
- `src/projects.js`, `src/pages.js`, `src/pages.css`: the project pages and their content.
- `src/spring.js`: the springs, all of them. Everything that bounces takes one by name (`tap`,
  `pop`, `land`, `turn`, `travel`, `jelly`), in CSS as `--tap` and so on. `feel('heavy')`,
  `feel('light')` or `feel('soft')` changes the whole site's hand at once.
- `src/talk-button.js`: the travelling "Let's talk" button. It knows nothing about the hero or
  the sections; the page tells it where it may sit and what it says (top of the file).
- `src/talk-looks.css`: that button dressed for each of the three new directions: a block that
  goes into the ground, a disc, a drop of gel. `feel('heavy' | 'light' | 'soft')` picks one.
- `src/panel.js`: how the wide menu and the phone's menu screen move, for all three directions.
  The page's own script says what is open; this gets it there.
- `src/press.js`: everything that can be pressed gives under the finger and springs back.
- `src/glow.css`: the look. Graphite ground, moonlight glow, lime on one thing per screen.
- `src/study.js`: a small panel for trying three accent colours, until one is chosen.
- `dev/minis.html`: the five miniatures on one page, for working on them.
- `docs/source-notes/`: the values read from each client theme (colours, type, components).
- `docs/superpowers/specs/`: the design note for this build.
