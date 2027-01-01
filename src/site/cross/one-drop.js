import { leave, limeNow } from '../../browse/carry.js';
export function go(it, a, e, { talk } = {}) { leave(it.href, (on) => on({ page: it.page, id: it.id, lime: limeNow(talk) })); }
