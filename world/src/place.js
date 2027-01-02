// Where the visitor is, roughly, and when the sun comes up there. Only the clock of their own computer is asked;
// nothing is looked up and nothing leaves the page.
import table from './places.js';

const OLD = { // names some browsers still use
  'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Asia/Rangoon': 'Asia/Yangon', 'Europe/Kiev': 'Europe/Kyiv',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires', 'America/Cordoba': 'America/Argentina/Cordoba', 'America/Mendoza': 'America/Argentina/Mendoza', 'America/Jujuy': 'America/Argentina/Jujuy', 'America/Catamarca': 'America/Argentina/Catamarca',
  'America/Indianapolis': 'America/Indiana/Indianapolis', 'America/Louisville': 'America/Kentucky/Louisville', 'America/Godthab': 'America/Nuuk', 'America/Coral_Harbour': 'America/Atikokan',
  'Africa/Asmera': 'Africa/Asmara', 'Atlantic/Faeroe': 'Atlantic/Faroe', 'Pacific/Truk': 'Pacific/Chuuk', 'Pacific/Ponape': 'Pacific/Pohnpei', 'Pacific/Enderbury': 'Pacific/Kanton', 'Asia/Dacca': 'Asia/Dhaka', 'Asia/Thimbu': 'Asia/Thimphu',
  'US/Pacific': 'America/Los_Angeles', 'US/Mountain': 'America/Denver', 'US/Central': 'America/Chicago', 'US/Eastern': 'America/New_York', 'America/Calgary': 'America/Edmonton',
};
const SAY = { Kolkata: 'Delhi', Ho_Chi_Minh: 'Ho Chi Minh City', St_Johns: "St. John's", Port_of_Spain: 'Port of Spain', DumontDUrville: "Dumont d'Urville", Sao_Paulo: 'São Paulo', Bogota: 'Bogotá', Asuncion: 'Asunción', Reykjavik: 'Reykjavík', Zurich: 'Zürich', Cancun: 'Cancún', Merida: 'Mérida', Mazatlan: 'Mazatlán', Noumea: 'Nouméa', Chisinau: 'Chișinău', Urumqi: 'Ürümqi', 'Bahia_Banderas': 'Bahía de Banderas' };

export function place(zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } })()) {
  const z = OLD[zone] || zone || '', i = z.indexOf('/'), area = z.slice(0, i), rest = z.slice(i + 1);
  const row = (table.split('|').find((r) => r.startsWith(area + ':')) || '').slice(area.length + 1).split(',').find((r) => r.startsWith(rest + ' '));
  if (i < 0 || !row) return { name: '', lat: 28.6, lon: 77.2, zone: 'Asia/Kolkata' };
  const [id, lat, lon] = row.split(' '), last = id.split('/').pop();
  return { name: SAY[last] || last.replace(/_/g, ' '), lat: +lat, lon: +lon, zone };
}

const RAD = Math.PI / 180;
// moment of sunrise on the day that holds the noon of `date` there; null when the sun stays down, or up
export function sunrise(date, lat, lon) {
  const n = Math.round(date / 864e5 - 10957.5 + 0.0009 + lon / 360), J = n + 0.0009 - lon / 360;               // days since 1 Jan 2000, noon, and the mean solar noon there
  const M = ((357.5291 + 0.98560028 * J) % 360) * RAD, C = 1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M);
  const l = (((M / RAD + C + 180 + 102.9372) % 360) + 360) % 360 * RAD, noon = J + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * l);
  const s = Math.sin(l) * Math.sin(23.4397 * RAD), c = Math.cos(Math.asin(s)), w = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * s) / (Math.cos(lat * RAD) * c);
  if (w > 1 || w < -1) return null;
  return new Date((noon - Math.acos(w) / (2 * Math.PI) + 10957.5) * 864e5);
}
// the next two
export function rises(where, now = new Date()) {
  const out = [];
  for (let d = -1; d < 4 && out.length < 2; d++) { const s = sunrise(new Date(+now + d * 864e5), where.lat, where.lon); if (s && s > now && (!out.length || s - out[out.length - 1] > 6 * 36e5)) out.push(s); }
  return out;
}
export const clock = (date, zone) => { const f = (o) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: zone }).format(date); try { return f({ hour: 'numeric', minute: '2-digit' }).replace(/^0/, ''); } catch (e) { return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`; } };
export const day = (date, zone) => { const o = { day: 'numeric', month: 'long', year: 'numeric' }; try { return new Intl.DateTimeFormat('en-GB', { ...o, timeZone: zone }).format(date); } catch (e) { return new Intl.DateTimeFormat('en-GB', o).format(date); } };
// every sunrise has a number: days since the first of January 1970, by the calendar of the place
export const number = (date, zone) => { let d = [date.getFullYear(), date.getMonth() + 1, date.getDate()]; try { d = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric' }).format(date).split('-').map(Number); } catch (e) { /* the computer's own calendar, then */ } return Math.round(Date.UTC(d[0], d[1] - 1, d[2]) / 864e5).toLocaleString('en-GB'); };
