// Reads the list the way a careful colleague would, and says in plain words what is wrong.
// The build runs it and stops on the first problem; so does `npm test`.
import { GROUPS, ELEMENTS } from './list.js';
import { PROJECTS } from './projects.js';

export const LAYS = ['tiles', 'cards', 'wide', 'pan', 'phones', 'band'];

// `there(project, id)` says whether the file for that version exists.
export function problems(there, { groups = GROUPS, elements = ELEMENTS, projects = PROJECTS } = {}) {
  const out = [], seen = new Set();
  const g = new Set(groups.map((x) => x.id)), p = new Set(projects.map((x) => x.id));
  for (const e of elements) {
    const who = `"${e.id || e.name || '?'}" in the list`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id || '')) out.push(`${who}: the id should be small letters and dashes, such as sticky-cart`);
    if (seen.has(e.id)) out.push(`${who}: there are two with this id`);
    if (g.has(e.id)) out.push(`${who}: a group already has this name, so its address would clash`);
    seen.add(e.id);
    if (!g.has(e.group)) out.push(`${who}: there is no group called "${e.group}"`);
    if (!e.name) out.push(`${who}: it needs a name`);
    if (!e.does || !/[.?]$/.test(e.does)) out.push(`${who}: "does" should be one sentence with a full stop`);
    if ((e.does || '').length > 120) out.push(`${who}: "does" is ${e.does.length} letters long, keep it under 120`);
    if (!LAYS.includes(e.lay || 'tiles')) out.push(`${who}: "lay" can be ${LAYS.join(', ')}`);
    if (!Array.isArray(e.tall) || e.tall.length !== 2 || !e.tall.every((n) => n >= 60 && n <= 900)) out.push(`${who}: "tall" should be two heights, such as [320, 420]`);
    if (!e.in?.length) out.push(`${who}: "in" should name at least one project`);
    if (e.more && (!Array.isArray(e.more) || e.more.length > 3)) out.push(`${who}: "more" takes one to three facts`);
    if (e.added && !/^\d{4}-\d\d-\d\d$/.test(e.added)) out.push(`${who}: "added" should look like 2027-03-14`);
    if (e.show === false) continue;
    for (const store of e.in || []) {
      if (!p.has(store)) out.push(`${who}: there is no project called "${store}"`);
      else if (!there(store, e.id)) out.push(`${who}: the file src/library/elements/${store}/${e.id}.js is missing`);
    }
  }
  return out;
}
