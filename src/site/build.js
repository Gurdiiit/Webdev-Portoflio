// How one of the three sites is put together. Every page of it is written by frame.js and given to
// the builder as if it were a file. The code names addresses as the finished site has them (/work/,
// /contact/?need=store …); while three sites stand beside each other each one has a folder, and its
// name is put in front of every address here, in the pages and in the scripts. Once one site is
// chosen it is built with no folder, and nothing else has to change.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { minifySync } from 'rolldown/utils';
import { PAGES, SITES } from './table.js';
import { early, write } from './frame.js';

const root = resolve(import.meta.dirname, '../..').replaceAll('\\', '/');
/** first.js as it stands in every page, and the line that lets it run: nothing else that is written into a page may (public/_headers) */
const FIRST = minifySync('first.js', readFileSync(resolve(root, 'src/site/first.js'), 'utf8')).code.trim();
export const MAY = `'sha256-${createHash('sha256').update(FIRST).digest('base64')}'`;
const NAMES = 'work|solutions|elements|about|contact';
const inPages = new RegExp(`((?:href|data-talk-href)=")/(?="|(?:${NAMES})/(?![\\w./-]*\\.\\w+"))`, 'g');
const inCode = new RegExp(`(["'\`=])/(${NAMES})/(?![\\w./-]*\\.(?:js|css|webp|png|svg)\\b)`, 'g');

/** Every piece of the library is fetched by name, so the builder writes a file for each that only says
 *  which parcel it is in. Whoever asks for one is sent to the parcel itself: a hundred files and a
 *  hundred requests less. */
function straight(bundle) {
  const js = Object.values(bundle).filter((f) => f.type === 'chunk'), signs = new Map(), name = (f) => f.split('/').pop();
  for (const c of js) { const m = /^export\{([\w$]+) as ([\w$]+)\}from"\.\/([\w.-]+)";\s*$/.exec(c.code); if (m && !c.isEntry) signs.set(name(c.fileName), m); }
  if (!signs.size) return;
  for (const c of js) {
    if (signs.has(name(c.fileName)) || !/import/.test(c.code)) continue;
    c.code = c.code.replace(/import\(([`"'])\.\/([\w.-]+)\1\)/g, (all, q, to) => { const m = signs.get(to); return m ? `import(${q}./${m[3]}${q}).then(m=>({${m[2]}:m.${m[1]}}))` : all; })
      .replace(/"\.\/([\w.-]+)"/g, (all, to) => (signs.has(to) ? `"./${signs.get(to)[3]}"` : all));
  }
  for (const k of signs.keys()) if (!js.some((c) => name(c.fileName) !== k && c.code.includes(k))) delete bundle[Object.keys(bundle).find((f) => name(f) === k)];
}

/** folder: where the site stands: '/first-light', or '' once it is the only one. */
export function site(which, folder) {
  const made = new Map(PAGES.map((p) => [`${root}${folder}/${p.at.endsWith('.html') ? p.at : `${p.at}index.html`}`, p]));
  const input = Object.fromEntries([...made].map(([file, p]) => [`${which}-${p.id}`, file]));
  return {
    name: 'one-site', enforce: 'pre',
    config: () => ({ build: { rollupOptions: { input: { ...input, shell: resolve(root, `src/site/look/${which}.css`), arrive: resolve(root, `src/site/arrive/${which}.js`) } } }, define: { __BASE__: JSON.stringify(folder) } }),
    resolveId(id) { const at = id.replaceAll('\\', '/'); return made.has(at) ? at : null; },
    async load(id) { const p = made.get(id); return p ? (await write(which, p)).replace(inPages, `$1${folder}/`) : null; },
    transform(code, id) {
      const file = id.split('?')[0].replaceAll('\\', '/'); if (!file.startsWith(root) || !file.endsWith('.js') || file.includes('/node_modules/')) return null;
      let out = folder ? code.replace(inCode, `$1${folder}/$2/`) : code;
      if (out.includes('khadi.html')) out = out.replace(/(['"`])\.\.?\/khadi\.html\1/g, '$1/khadi.html$1'); // the theme's own first screen, one for all sites
      return out === code ? null : { code: out, map: null };
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        straight(bundle);
        const all = Object.values(bundle), shell = all.find((f) => /(^|\/)shell-[\w-]+\.css$/.test(f.fileName)), start = all.find((f) => f.type === 'chunk' && f.isEntry && f.name === 'arrive');
        if (!shell || !start) this.error('the shell or the arrival is missing');
        const first = new Set(), walk = (f) => { if (first.has(f)) return; first.add(f); bundle[f]?.imports?.forEach(walk); }; walk(start.fileName);
        for (const [file, p] of made) {
          const at = file.slice(root.length + 1), page = bundle[at]; if (!page) this.error(`${at} was not built`);
          const up = p.kind === 'missing' ? '/' : '../'.repeat(at.split('/').length - 1) || './';
          let html = String(page.source).replace('<!--shell-->\n', '');
          // A page that draws itself is not shown before its script has drawn it: the builder forgets the word for that.
          if (early(p)) html = html.replaceAll('<script type="module" crossorigin', '<script type="module" blocking="render" crossorigin');
          const has = (f) => html.includes(f.split('/').pop());
          // what puts up again what the page before had up (src/site/arrive), and what that needs and this page does not
          const cover = early(p) ? '' : ` data-cover="${[...first].filter((f, i) => !i || !has(f)).map((f) => up + f).join(' ')}"`;
          html = html.replace('<!--first-->', () => `<script${cover}>${FIRST}</script>`).replace('</head>', `<link rel="stylesheet" crossorigin href="${up}${shell.fileName}">\n</head>`);
          if (p.kind === 'missing') html = html.replace(/(src|href)="(?:\.\.?\/)+assets\//g, '$1="/assets/'); // it is shown at whatever address was asked for
          page.source = html;
        }
      },
    },
  };
}
export { SITES };
