// Puts the contact form on pages that have a "Let's talk" button but don't open the form yet:
//
//   node tools/wire-talk.mjs                                      the three home and three About pages
//   node tools/wire-talk.mjs src/work/main.js first-light ...     any other page script, and its look
//
// It adds two lines (see src/talk/README.md): the import, and setup() straight after the button
// is made, by createTalk() or by the About pages' shell(). A page that has them is left alone.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative } from 'node:path';

const PAGES = ['src/v2/first-light/main.js', 'first-light', 'src/v2/both-sides/main.js', 'both-sides', 'src/v2/one-drop/main.js', 'one-drop',
  'src/about/floors.js', 'first-light', 'src/about/sides.js', 'both-sides', 'src/about/drop.js', 'one-drop'];
const list = process.argv.length > 2 ? process.argv.slice(2) : PAGES;

// the end of the statement that begins at `i`, brackets and strings included
function end(s, i) {
  for (let deep = 0, quote = ''; i < s.length; i++) {
    const c = s[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (`'"\``.includes(c)) quote = c; else if ('([{'.includes(c)) deep++; else if (')]}'.includes(c)) deep--; else if (c === ';' && deep <= 0) return i + 1;
  }
  return -1;
}

for (let i = 0; i < list.length; i += 2) {
  const [file, look] = [list[i], list[i + 1]];
  if (!existsSync(file) || !existsSync(`src/talk/looks/${look}.js`)) { console.log(`no such page or look: ${file} ${look}`); process.exitCode = 1; continue; }
  let s = readFileSync(file, 'utf8');
  if (/talk\/index\.js/.test(s)) { console.log(`already there: ${file}`); continue; }
  const made = s.match(/^.*?\btalk\b[^;\n]*=\s*(?:createTalk|shell)\(/m), at = made ? end(s, made.index + made[0].length - 1) : -1;
  if (at < 0) { console.log(`no "talk = createTalk(" found, please add it by hand: ${file}`); process.exitCode = 1; continue; }
  const to = relative(dirname(file), 'src/talk').replaceAll('\\', '/');
  s = `${s.slice(0, at)} setup({ look: () => import('${to}/looks/${look}.js'), button: talk });${s.slice(at)}`;
  const last = [...s.matchAll(/^import\b[^;]*;[^\n]*\n/gm)].at(-1), after = last ? last.index + last[0].length : 0;
  writeFileSync(file, `${s.slice(0, after)}import { setup } from '${to}/index.js';\n${s.slice(after)}`);
  console.log(`done: ${file} (${look})`);
}
