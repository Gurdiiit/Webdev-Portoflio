// Where is day breaking right now? Returns a city where the sun is just about to come up, and the
// time on its clocks. No network, no tracking, nothing invented.
//   import { daybreakNow } from './daybreak-now.js'
//   const d = daybreakNow()            { city: 'Lisbon', time: '07:47', height: -1.5 }
//   label.textContent = d ? `It’s daybreak in ${d.city}, ${d.time}.` : ''
// `new Date()` can be replaced for tests: daybreakNow(new Date('2027-01-01T07:50:00Z')).

const CITIES = `Auckland -36.85 174.76 Pacific/Auckland|Suva -18.14 178.44 Pacific/Fiji|Nouméa -22.27 166.45 Pacific/Noumea|Sydney -33.87 151.21 Australia/Sydney|Brisbane -27.47 153.03 Australia/Brisbane|Melbourne -37.81 144.96 Australia/Melbourne|Tokyo 35.68 139.69 Asia/Tokyo|Osaka 34.69 135.5 Asia/Tokyo|Adelaide -34.93 138.6 Australia/Adelaide|Seoul 37.57 126.98 Asia/Seoul|Darwin -12.46 130.84 Australia/Darwin|Manila 14.6 120.98 Asia/Manila|Taipei 25.03 121.57 Asia/Taipei|Shanghai 31.23 121.47 Asia/Shanghai|Perth -31.95 115.86 Australia/Perth|Hong Kong 22.32 114.17 Asia/Hong_Kong|Bali -8.65 115.22 Asia/Makassar|Singapore 1.35 103.82 Asia/Singapore|Jakarta -6.2 106.85 Asia/Jakarta|Hanoi 21.03 105.85 Asia/Ho_Chi_Minh|Bangkok 13.76 100.5 Asia/Bangkok|Yangon 16.87 96.2 Asia/Yangon|Guwahati 26.14 91.74 Asia/Kolkata|Dhaka 23.81 90.41 Asia/Dhaka|Kolkata 22.57 88.36 Asia/Kolkata|Kathmandu 27.72 85.32 Asia/Kathmandu|Varanasi 25.32 82.97 Asia/Kolkata|Bengaluru 12.97 77.59 Asia/Kolkata|Hyderabad 17.39 78.49 Asia/Kolkata|Chennai 13.08 80.27 Asia/Kolkata|Colombo 6.93 79.86 Asia/Colombo|Delhi 28.61 77.21 Asia/Kolkata|Jaipur 26.91 75.79 Asia/Kolkata|Mumbai 19.08 72.88 Asia/Kolkata|Chandigarh 30.73 76.78 Asia/Kolkata|Ahmedabad 23.03 72.57 Asia/Kolkata|Tashkent 41.3 69.24 Asia/Tashkent|Muscat 23.59 58.41 Asia/Muscat|Dubai 25.2 55.27 Asia/Dubai|Baku 40.41 49.87 Asia/Baku|Riyadh 24.71 46.68 Asia/Riyadh|Tbilisi 41.72 44.79 Asia/Tbilisi|Nairobi -1.29 36.82 Africa/Nairobi|Mauritius -20.16 57.5 Indian/Mauritius|Amman 31.95 35.93 Asia/Amman|Cairo 30.04 31.24 Africa/Cairo|Istanbul 41.01 28.98 Europe/Istanbul|Johannesburg -26.2 28.05 Africa/Johannesburg|Athens 37.98 23.73 Europe/Athens|Cape Town -33.92 18.42 Africa/Johannesburg|Warsaw 52.23 21.01 Europe/Warsaw|Vienna 48.21 16.37 Europe/Vienna|Berlin 52.52 13.4 Europe/Berlin|Rome 41.9 12.5 Europe/Rome|Lagos 6.52 3.38 Africa/Lagos|Paris 48.86 2.35 Europe/Paris|Barcelona 41.39 2.17 Europe/Madrid|London 51.51 -0.13 Europe/London|Accra 5.6 -0.19 Africa/Accra|Lisbon 38.72 -9.14 Europe/Lisbon|Casablanca 33.57 -7.59 Africa/Casablanca|Dakar 14.72 -17.47 Africa/Dakar|Madeira 32.65 -16.91 Atlantic/Madeira|Reykjavik 64.15 -21.94 Atlantic/Reykjavik|the Azores 37.74 -25.67 Atlantic/Azores|Recife -8.05 -34.88 America/Recife|Rio de Janeiro -22.91 -43.17 America/Sao_Paulo|São Paulo -23.55 -46.63 America/Sao_Paulo|Nuuk 64.18 -51.72 America/Nuuk|Montevideo -34.9 -56.16 America/Montevideo|Buenos Aires -34.6 -58.38 America/Argentina/Buenos_Aires|St John’s 47.56 -52.71 America/St_Johns|Barbados 13.1 -59.61 America/Barbados|Halifax 44.65 -63.58 America/Halifax|San Juan 18.47 -66.11 America/Puerto_Rico|Santiago -33.45 -70.67 America/Santiago|Boston 42.36 -71.06 America/New_York|New York 40.71 -74.01 America/New_York|Bogotá 4.71 -74.07 America/Bogota|Lima -12.05 -77.04 America/Lima|Toronto 43.65 -79.38 America/Toronto|Miami 25.76 -80.19 America/New_York|Atlanta 33.75 -84.39 America/New_York|Chicago 41.88 -87.63 America/Chicago|New Orleans 29.95 -90.07 America/Chicago|Houston 29.76 -95.37 America/Chicago|Mexico City 19.43 -99.13 America/Mexico_City|Denver 39.74 -104.99 America/Denver|Phoenix 33.45 -112.07 America/Phoenix|Las Vegas 36.17 -115.14 America/Los_Angeles|Los Angeles 34.05 -118.24 America/Los_Angeles|San Francisco 37.77 -122.42 America/Los_Angeles|Vancouver 49.28 -123.12 America/Vancouver|Juneau 58.3 -134.42 America/Juneau|Anchorage 61.22 -149.9 America/Anchorage|Tahiti -17.54 -149.57 Pacific/Tahiti|Honolulu 21.31 -157.86 Pacific/Honolulu|Samoa -13.83 -171.76 Pacific/Apia|Kiritimati 1.87 -157.43 Pacific/Kiritimati|Tonga -21.14 -175.2 Pacific/Tongatapu`
  .split('|').map((l) => { const m = l.match(/^(.+) (-?[\d.]+) (-?[\d.]+) (\S+)$/); return { city: m[1], lat: +m[2], lon: +m[3], zone: m[4] }; });

const R = Math.PI / 180;

// Height of the sun in degrees, and whether it is on the way up (to about a tenth of a degree).
export function sun(lat, lon, now) {
  const d = (now.getTime() / 86400000) + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * d) * R;
  const l = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R;
  const e = (23.439 - 0.00000036 * d) * R;
  const dec = Math.asin(Math.sin(e) * Math.sin(l));
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l));
  const st = (18.697374558 + 24.06570982441908 * d) * 15 * R;
  const h = Math.atan2(Math.sin(st + lon * R - ra), Math.cos(st + lon * R - ra));
  const up = Math.asin(Math.sin(lat * R) * Math.sin(dec) + Math.cos(lat * R) * Math.cos(dec) * Math.cos(h));
  return { height: up / R, rising: h < 0 };
}

// Daybreak is the stretch from first light (sun 6 degrees under the horizon) to the moment the sun
// shows. A city counts only while it is inside that stretch, so the sentence is always true.
export function daybreakNow(now = new Date()) {
  let best = null;
  for (const c of CITIES) {
    const s = sun(c.lat, c.lon, now);
    if (!s.rising || s.height < -6 || s.height > 0) continue;
    const off = Math.abs(s.height + 1.5);
    if (!best || off < best.off) best = { ...c, off, height: s.height };
  }
  if (!best) return null;                            // no city at first light: show no label
  try {
    const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: best.zone }).format(now);
    return { city: best.city, time, height: best.height };
  } catch { return null; }
}
