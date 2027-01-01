// An order typed once. The sheet, the stock and the reply fill themselves in as it is typed,
// and a person presses Send.
import { tick } from './icons.js';

const cap = (s) => s.replace(/(^|\s)\S/g, (m) => m.toUpperCase());
/** "2 oak chairs for Anil in Pune": how many, what, who and where */
export function read(t) {
  const n = (t.match(/\d+/) || [''])[0], who = (t.match(/\bfor\s+([a-zÀ-ž.' ]+?)(?=\s+in\b|\s*[,.]|$)/i) || [, ''])[1], city = (t.match(/\bin\s+([a-zÀ-ž.' ]+?)\s*[,.]?$/i) || [, ''])[1];
  const what = t.replace(/\d+/, '').split(/\bfor\b|\bin\b|,/i)[0].trim();
  return { n, what, who: cap(who.trim()), city: cap(city.trim()) };
}
const ORDER = '2 oak chairs for Anil in Pune', STOCK = 14;

export default {
  id: 'automation', label: 'Type an order once and three places fill in.',
  html: `<div class="au-in sm-card"><input type="text" value="" maxlength="46" spellcheck="false" autocomplete="off" aria-label="Type an order" placeholder="${ORDER}"></div>
    <div class="au-two"><div class="sm-card au-sheet"><small>Order sheet</small><ul><li><em>Name</em><b></b></li><li><em>Item</em><b></b></li><li><em>City</em><b></b></li></ul></div>
      <div class="sm-card au-stock"><small>Stock</small><b class="au-left">14</b><p>left</p><i><u></u></i></div></div>
    <div class="sm-card au-ai"><small>Reply, drafted by AI</small><p></p><button class="sm-key is-go" type="button"><span>Send</span><i>${tick}</i></button></div>
    <div class="au-old" aria-hidden="true">${['WhatsApp group', 'Order sheet', 'Stock register'].map((n) => `<div class="sm-card"><small>${n}</small><b></b></div>`).join('')}</div>`,
  ready(c) {
    c.p('.au-in', { y: -60, o: 0 }); c.p('.au-sheet', { s: 0.7, o: 0 }); c.p('.au-stock', { s: 0.7, o: 0 }); c.p('.au-ai', { y: 80, o: 0 }); c.p('.au-left', {}); c.p('.au-stock u', { sx: 1 });
    // three people, or one person three times, typing the same thing
    const slow = ['2 oak chairs, Anil, Pune', '2 oak chiar', '12 oak ch'], speed = [0.09, 0.13, 0.17]; c.$$('.au-old b').forEach((b, i) => { b.textContent = slow[i].slice(0, 8 - i * 3); const go = (n) => { if (c.fixed || n > slow[i].length) return; b.textContent = slow[i].slice(0, n); c.later(speed[i], () => go(n + 1)); }; c.later(0.2, () => go(8 - i * 3)); });
    const f = c.$('.au-in input'), send = c.$('.au-ai button'), cells = c.$$('.au-sheet b');
    c.put = (now) => {
      const o = read(f.value), left = Math.max(0, STOCK - (+o.n || 0)), put = (e, v) => { if (e.textContent !== v) { e.textContent = v; if (!now) c.p(e).hit(0.35); } };
      put(cells[0], o.who); put(cells[1], [o.n, o.what].filter(Boolean).join(' ')); put(cells[2], o.city);
      c.say('.au-left', left, now); c.p('.au-stock u').to({ sx: left / STOCK }, 'pop');
      c.$('.au-ai p').textContent = o.what ? `Hi${o.who ? ` ${o.who}` : ''}, ${o.n === '1' ? 'your' : `your ${o.n}`} ${o.what} ${o.n === '1' ? 'reaches' : 'reach'} ${o.city || 'you'} on Thursday.`.replace(/\s+/g, ' ') : 'Waiting for the order.';
      send.classList.remove('is-done'); send.firstElementChild.textContent = 'Send'; send.disabled = !(o.what && o.who);
    };
    f.addEventListener('input', () => c.put()); f.addEventListener('keydown', (e) => { if (e.key === 'Enter') f.blur(); });
    send.addEventListener('click', () => { if (send.classList.contains('is-done')) return; send.classList.add('is-done'); send.firstElementChild.textContent = 'Sent'; c.p('.au-ai p').hit(0.8); });
    c.put(true);
  },
  fix(c, now) {
    c.$('.au-old').classList.add('is-off'); c.$$('.au-old > div').forEach((e, i) => { const p = c.p(e); if (now) p.set({ o: 0, sy: 0 }); else c.later(i * 0.05, () => p.to({ y: -i * 40, sy: 0.1, o: 0 }, { response: 0.32, damp: 1 })); });
    ['.au-in', '.au-sheet', '.au-stock', '.au-ai'].forEach((q, i) => (now ? c.pop(q, true, { now }) : c.later(0.14 + i * 0.06, () => c.pop(q, true))));
    if (now) { c.$('.au-in input').value = ORDER; c.put(true); }
  },
  async play(c) {
    await c.wait(0.2); await c.point('.au-in input', 0.45, 0.2); const f = c.$('.au-in input'); if (f.value !== ORDER) await c.type(f, ORDER, 0.05); else { f.value = ''; await c.type(f, '6 brass lamps for Sana in Goa', 0.05); }
    await c.wait(0.4); await c.tap('.au-ai button', { t: 0.5 }); await c.wait(1);
  },
};
