// Builds the three sites and the page to choose between them into dist-group.
//   node tools/build-sites.mjs                 all of it, from nothing (what the preview runs)
//   node tools/build-sites.mjs first-light     only that one, into what is there already
//   SITE=first-light node tools/build-sites.mjs    that one alone, at the root, as the finished site
import { build } from 'vite';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { one, rest } from '../vite.sites.js';
import { SITES } from '../src/site/table.js';
import { MAY } from '../src/site/build.js';

const asked = process.argv.slice(2).filter((n) => SITES[n]), alone = process.env.SITE, t = Date.now();
if (alone && !SITES[alone]) throw new Error(`There is no site called ${alone}. There are: ${Object.keys(SITES).join(', ')}`);
if (!asked.length) { await build(rest(!alone)); if (existsSync('dist-group/index.sites.html')) renameSync('dist-group/index.sites.html', 'dist-group/index.html'); }
for (const name of alone ? [alone] : asked.length ? asked : Object.keys(SITES)) { const s = Date.now(); await build(one(name, alone ? '' : `/${name}`)); console.log(`${name}: ${((Date.now() - s) / 1000).toFixed(1)} s`); }
// The one script that is written into the pages is let through by its fingerprint. And a page may be
// kept for a minute: it is fetched when a finger comes near its link, and opens without asking again.
const rules = readFileSync('public/_headers', 'utf8').replace("script-src 'self'", `script-src 'self' ${MAY}`);
writeFileSync('dist-group/_headers', `${rules.trimEnd()}\n${alone ? '' : Object.keys(SITES).map((n) => `\n/${n}/*\n  Cache-Control: public, max-age=60\n`).join('')}`);
console.log(`done in ${((Date.now() - t) / 1000).toFixed(1)} s`);
