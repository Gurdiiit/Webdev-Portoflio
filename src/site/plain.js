// The words of the pages that draw themselves (Work, Solutions, a project, page not found), written
// into the page as plain HTML. Their script puts the drawn page in their place before anything is
// shown, so a visitor never sees these: they are for search engines, for what reads a link that was
// sent to somebody, and for whoever has scripts switched off. They are read from the files the
// drawn pages are made from, so there is nothing to keep in step.
import { rolldown } from 'rolldown';
import { resolve } from 'node:path';
import { SMALL } from '../v2/shared/words.js';

const src = resolve(import.meta.dirname, '..').replaceAll('\\', '/'), START = 'the-words', PICTURE = '\0picture';
/** those files as they are, only without the pictures and films they name */
async function gather() {
  const all = await rolldown({ input: START, logLevel: 'silent', plugins: [{
    name: 'words-only',
    resolveId: (id) => (id === START ? id : /\.(webp|mp4|png|jpe?g|svg)(\?|$)/.test(id) ? PICTURE : null),
    load: (id) => (id === PICTURE ? 'export default ""' : id !== START ? null : `export * from '${src}/browse/content.js'; export * from '${src}/browse/detail.js'; export * from '${src}/browse/project/words.js'; export { default as DAY } from '${src}/sites/daybreak.words.js';`),
    transform: (code, id) => (id.endsWith('/content.js') ? code.replace(/import\.meta\.glob\([^)]*\)/g, '({})').replace(/\binnerWidth\b/g, '0') : null),
  }] });
  const { output } = await all.generate({ format: 'esm' }); await all.close();
  return import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`);
}
let words; // once for all pages

const list = (lines) => `<ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>`, and = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
const link = (w) => `<a href="/work/${w.id}/">${w.client}</a>`, href = (to) => to.replaceAll('&', '&amp;');

const PLAIN = {
  work: ({ WORK, WORK_PAGE: T }) => `<h1>${T.title}</h1><p>${T.line}</p>
${WORK.map((w) => `<h2>${link(w)}</h2><p>${w.trade}, ${w.kind}. ${w.line}</p>${list(w.built.map((b) => `${b.name}. ${b.gain}`))}<p>${T.also}: ${w.also.join(', ')}.${w.note ? ` ${w.note}` : ''}</p>`).join('\n')}
<h2>${T.yours.title}</h2><p>${T.end.text} <a href="/solutions/">${T.end.link}</a></p>`,

  solutions: ({ SOLUTIONS, SOLUTIONS_PAGE: T, got, project, talkTo }) => `<h1>${T.title}</h1><p>${T.line}</p>
${T.groups.map((g) => `<h2>${g.name}</h2><p>${g.line}.</p>${SOLUTIONS.filter((s) => s.group === g.id).map((s) => `<h3>${s.name}</h3><p>${s.pain} ${s.line}</p>${s.result ? `<p>${s.result}</p>` : ''}${list(s.gets.map(got))}<p>${s.proof.length ? `${T.like} ${and(s.proof.map((id) => link(project(id))))}. ` : ''}<a href="${href(talkTo({ need: s.id }))}">${T.about} ${s.talk}</a></p>`).join('\n')}`).join('\n')}
<p>${T.first}</p><h2>${T.other.title}</h2><p>${T.other.text} <a href="${talkTo({ need: 'other' })}">${T.other.link}</a></p>`,

  project({ WORK, DETAIL, DETAIL_PAGE: D, PAGE: T, DASH, PIECES, MORE, REST, DAY, project, talkTo }, { id }) {
    const w = project(id), dash = id === 'daybreak-dashboard', made = dash ? DAY.behind : DETAIL[id], next = WORK[(WORK.indexOf(w) + 1) % WORK.length];
    const part = ({ name, title, line, gain, how }) => `<h3>${name || title}</h3><p>${[gain || line, how].filter(Boolean).join(' ')}</p>`;
    return `<p><a href="/work/">${T.back}</a></p><h1>${w.client}</h1><p>${w.trade}, ${w.kind}. ${dash ? DASH.line : w.line}</p>
${dash ? `<p>${DAY.result.line.join('')}</p>${DAY.steps.map(part).join('')}<p>${DAY.note}</p><h2>${DASH.saves}</h2>${DASH.list.map(([title, line]) => part({ title, line })).join('')}`
    : `<h2>${T.built}</h2>${w.built.map((b) => part({ ...b, ...PIECES[id]?.[b.id] })).join('')}<h2>${T.also}</h2>${(MORE[id] || []).map(part).join('')}${REST[id] ? `<p>${T.and} ${and(REST[id])}.</p>` : ''}`}
<h2>${T.behind}</h2><p>${made.job}</p>${made.how.map((h) => (typeof h === 'string' ? `<p>${h}</p>` : part(h))).join('')}<h3>${D.did}</h3>${list(made.did)}<h3>${D.made}</h3>${list(made.made)}
<h2>${T.end}</h2><p><a href="${href(talkTo({ need: w.need, kind: w.needKind, from: id }))}">Let’s talk</a></p><p>${T.next}: ${link(next)}</p>`;
  },

  missing: () => `<h1>${SMALL.missing.title}</h1><p>${SMALL.missing.line}</p><p><a href="/">${SMALL.missing.home}</a> <a href="/work/">${SMALL.missing.work}</a></p>`,
};

export async function plain(page) { words ||= gather(); return `<div data-plain>${PLAIN[page.kind](await words, page)}</div>`; }
