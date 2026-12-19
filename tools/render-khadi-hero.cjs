// Writes khadi.html: the Khadi India hero ("the Khadi Parcel") as its own page, so the
// portfolio can show the real hero, running the real script, inside the Khadi mini site.
//
// The hero's markup is rendered from the theme's own Liquid (sections/hero-d.liquid and
// snippets/herb-path.liquid) with the theme's default settings and the home template's
// twenty herb blocks. The offer strip, header and tray around it are the theme's rendered
// markup with the menus left out and the links made inert: the page is a film, not a shop.
//
// The theme is not part of this repository. To render again:
//   npm i --no-save liquidjs
//   node tools/render-khadi-hero.cjs <folder of the unpacked khadi-herbarium-theme> khadi.html
const fs = require('fs');
const path = require('path');
const { Liquid } = require('liquidjs');

const [themeDir, outFile = 'khadi.html'] = process.argv.slice(2);
if (!themeDir) { console.error('usage: node tools/render-khadi-hero.cjs <themeDir> [outFile]'); process.exit(1); }
const read = (p) => fs.readFileSync(path.join(themeDir, p), 'utf8');
const json = (p) => JSON.parse(read(p).replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));

const source = read('sections/hero-d.liquid');
const schemaBlock = source.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
const schema = JSON.parse(schemaBlock[1]);
const defaultsOf = (list) => Object.fromEntries((list || []).filter((s) => s.id && 'default' in s).map((s) => [s.id, s.default]));

const home = Object.values(json('templates/index.json').sections).find((s) => s.type === 'hero-d');
const blockDefaults = Object.fromEntries((schema.blocks || []).map((b) => [b.type, defaultsOf(b.settings)]));
const section = {
  id: 'hero',
  shopify_attributes: '',
  settings: { ...defaultsOf(schema.settings), ...(home.settings || {}) },
  blocks: (home.block_order || Object.keys(home.blocks || {})).map((id) => {
    const b = home.blocks[id];
    return { id, type: b.type, shopify_attributes: '', settings: { ...(blockDefaults[b.type] || {}), ...(b.settings || {}) } };
  }),
};
const settings = Object.assign({}, ...json('config/settings_schema.json').map((g) => defaultsOf(g.settings)));
try { Object.assign(settings, json('config/settings_data.json').current || {}); } catch { /* the schema's defaults stand */ }

const icon = (d, size) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const stitch = '<svg class="sw" aria-hidden="true"><rect></rect></svg>';
const BAG = '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"></path><path d="M9 8V6a3 3 0 0 1 6 0v2"></path>';
const HEART = '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"></path>'.replace('5.600', '5.6');
const CHEVRON = icon('<path d="M6 9l6 6 6-6"></path>', 14);
const offer = '<span>Handmade in Kashipur, Uttarakhand</span><svg class="xst" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9"></path></svg>';

const strip = `<div class="fab-haldi marq st-h"><div class="kmarq" style="align-items: center">${offer.repeat(4)}</div></div>`;
const header = `<header class="hdr" data-header data-compact="false" data-side-preview="false">
  <div class="hdr-in">
    <a aria-label="Khadi India" style="display: block; text-decoration: none; --lw: 288px"><span class="logo" role="img" aria-label="Khadi India"></span></a>
    <nav aria-label="Main" class="nav">${['Hair', 'Skin', 'Bath &amp; Body', 'Ranges &amp; Gifts'].map((n) => `<button type="button" class="nl">${n}${CHEVRON}</button>`).join('')}<a class="nl">Our Story</a><a class="nl">Best Sellers</a></nav>
    <div class="acts">
      <a class="ib ib-plain" aria-label="Search">${stitch}${icon('<circle cx="11" cy="11" r="6.5"></circle><path d="M20 20l-4.2-4.2"></path>', 21)}</a><a class="ib ib-plain hide-sm" aria-label="Wishlist">${stitch}${icon(HEART, 21)}<span class="cnt cnt-abs" style="box-shadow: 0 0 0 2px #FBF8F2; top: -2px; right: -2px">0</span></a><a class="btn btn-haldi btn-sm" style="margin-left: 6px" aria-label="Cart, 0">${stitch}${icon(BAG, 18)}<span>0</span></a>
      <button type="button" class="ib menu-btn" aria-label="Menu" style="margin-left: 4px">${stitch}${icon('<path d="M4 7h16M4 12h16M4 17h10"></path>', 20)}</button>
    </div>
  </div>
  <span class="pull-w"><button type="button" class="pull" aria-label="Back to top"><svg class="pull-st" aria-hidden="true"><rect class="pk"></rect><rect class="sn"></rect></svg><span class="spool"><svg viewBox="0 0 34 34" aria-hidden="true"><circle class="fl" cx="17" cy="17" r="15.5"></circle><circle class="yarn" cx="17" cy="17" r="14.2"></circle><circle class="wind" cx="17" cy="17" r="12"></circle><path class="feed" d="M31.20 17 V 36.5"></path><g class="hub"><circle cx="17" cy="17" r="4.2"></circle><circle class="ho" cx="17" cy="14.6" r="0.9"></circle><circle class="ho" cx="19.1" cy="18.2" r="0.9"></circle><circle class="ho" cx="14.9" cy="18.2" r="0.9"></circle></g></svg></span><span class="pull-t">Top · <span>0</span>%</span></button></span>
</header>`;
const tray = `<nav aria-label="Quick links" class="tray">${stitch}
  <button type="button" class="tb tb-cart" aria-label="Cart, 0">${stitch}${icon(BAG, 19)}<span class="cart-txt">₹0</span><span class="cnt">0</span></button><a class="tb" aria-label="Wishlist">${stitch}${icon(HEART, 21)}<span class="cnt cnt-abs">0</span></a></nav>`;

const engine = new Liquid({ partials: path.join(themeDir, 'snippets'), extname: '.liquid', strictFilters: true });
engine.registerFilter('asset_url', (name) => name);
engine.registerFilter('stylesheet_tag', () => '');

engine.parseAndRender(source.replace(schemaBlock[0], ''), { section, settings }).then((rendered) => {
  // the theme's own <link> and <script> tags go: the page loads the same files through its module
  const hero = rendered.replace(/<script src="[^"]*" defer><\/script>\s*/g, '').replace(/ href="[^"]*"/g, '').trim();
  const count = (re) => (hero.match(re) || []).length;
  const page = `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Khadi India, the hero</title>
<!-- Written by tools/render-khadi-hero.cjs from the Khadi Herbarium theme. Do not edit by hand. -->
<link rel="stylesheet" href="./src/khadi/page.css">
</head>
<body class="tpl-index">
<div class="paper th-fr bf-fg lf-gm gs-l" style="color: #10231A; position: relative; min-width: 320px">
${strip}
${header}
<main id="main">
${hero}
</main>
${tray}
</div>
<script type="module" src="./src/khadi/main.js"></script>
</body>
</html>
`;
  fs.writeFileSync(outFile, page);
  console.log(JSON.stringify({ file: outFile, bytes: page.length, herbs: count(/class="hd-herb /g), labels: count(/class="hd-lbl/g), paths: count(/<path/g), mode: section.settings.mode, seconds: section.settings.play_sec }));
}).catch((e) => { console.error('render failed:', e.message); process.exit(1); });
