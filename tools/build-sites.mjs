// Builds the three sites and the page to choose between them into dist-group.
//   node tools/build-sites.mjs                 all of it, from nothing (what the preview runs)
//   node tools/build-sites.mjs first-light     only that one, into what is there already
//   SITE=first-light node tools/build-sites.mjs    that one alone, at the root, as the finished site
import { build } from 'vite';
import { existsSync, renameSync } from 'node:fs';
import { one, rest } from '../vite.sites.js';
import { SITES } from '../src/site/table.js';

const asked = process.argv.slice(2).filter((n) => SITES[n]), alone = process.env.SITE, t = Date.now();
if (alone && !SITES[alone]) throw new Error(`There is no site called ${alone}. There are: ${Object.keys(SITES).join(', ')}`);
if (!asked.length) { await build(rest(!alone)); if (existsSync('dist-group/index.sites.html')) renameSync('dist-group/index.sites.html', 'dist-group/index.html'); }
for (const name of alone ? [alone] : asked.length ? asked : Object.keys(SITES)) { const s = Date.now(); await build(one(name, alone ? '' : `/${name}`)); console.log(`${name}: ${((Date.now() - s) / 1000).toFixed(1)} s`); }
console.log(`done in ${((Date.now() - t) / 1000).toFixed(1)} s`);
