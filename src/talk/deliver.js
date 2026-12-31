// How a finished message leaves the page. WhatsApp always opens WhatsApp, with the message
// written in it. A message to be answered by email or by a call goes through the visitor's
// own mail app, or, once a service is set up for it, straight from the page.
import { message, subject, routes, number } from './brief.js';
import { words } from './options.js';

// kind: 'apps'       nothing is sent by the page (how the site works today)
//       'web3forms'  { key }  the free service at web3forms.com, sent from the browser
//       'post'       { url }  any address of our own that takes the same fields as JSON
//       'preview'    sends nothing and opens nothing, and says so
export const ways = { kind: 'apps' };
export const isDirect = () => ways.kind !== 'apps';

// Opened as a link that is pressed, not as a window: phones hand a link to the app.
function follow(href, blank) {
  const a = document.createElement('a');
  a.href = href;
  if (blank) { a.target = '_blank'; a.rel = 'noopener'; }
  document.body.append(a);
  a.click();
  a.remove();
}

const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

// Says what became of it: 'whatsapp' and 'mail' were handed to an app and still have to be
// sent there, 'sent' is really sent, 'failed' is not. Never says sent without knowing.
export async function deliver(b, here) {
  const to = routes(b, here);
  if (ways.kind === 'preview') { await wait(b.reply === 'whatsapp' ? 0 : 700); return { state: 'preview', ...(b.reply === 'whatsapp' && { again: to.whatsapp, text: words.after.preview.app }) }; }
  if (b.reply === 'whatsapp') { follow(to.whatsapp, true); return { state: 'whatsapp', again: to.whatsapp }; }
  if (ways.kind === 'apps') { follow(to.mail); return { state: 'mail', again: to.mail }; }
  const fields = {
    subject: subject(b), name: b.name.trim(), message: message(b, here),
    ...(b.email.trim() && { email: b.email.trim(), replyto: b.email.trim() }),
    ...(b.phone.trim() && { phone: number(b, here) }),
    ...(b.from && { page: b.from }),
  };
  if (ways.kind === 'web3forms') Object.assign(fields, { access_key: ways.key, from_name: 'Daybreak Labs', botcheck: '' });
  const quit = new AbortController(), timer = setTimeout(() => quit.abort(), 12000);
  try {
    const r = await fetch(ways.kind === 'web3forms' ? 'https://api.web3forms.com/submit' : ways.url, {
      method: 'POST', signal: quit.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(fields),
    });
    const answer = await r.json().catch(() => ({}));
    if (r.ok && answer.success !== false) return { state: 'sent' };
  } catch { /* no connection, blocked, or too slow: the message is still here to send another way */ } finally { clearTimeout(timer); }
  return { state: 'failed', again: to.mail };
}

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older phones, or a page inside another */ }
  const t = document.createElement('textarea');
  t.value = text; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
  (document.querySelector('dialog[open]') || document.body).append(t);
  t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* not allowed here */ }
  t.remove();
  return ok;
}
