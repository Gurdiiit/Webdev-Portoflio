// What can be filled in for a visitor without asking: their dial code, their currency and
// the months behind "in 1 to 2 months". All of it comes from the clock of their own device.
// Nothing is looked up and nothing leaves the page.

const euro = { money: 'EUR' };
const zones = {
  'Asia/Kolkata': { dial: '+91', money: 'INR' }, 'Asia/Calcutta': { dial: '+91', money: 'INR' },
  'Asia/Dubai': { dial: '+971', money: 'AED' },
  'Europe/London': { dial: '+44', money: 'GBP' },
  'Asia/Singapore': { dial: '+65' }, 'Asia/Riyadh': { dial: '+966' }, 'Asia/Qatar': { dial: '+974' },
  'Asia/Kuwait': { dial: '+965' }, 'Asia/Muscat': { dial: '+968' }, 'Asia/Bahrain': { dial: '+973' },
  'Asia/Kathmandu': { dial: '+977' }, 'Asia/Katmandu': { dial: '+977' }, 'Asia/Dhaka': { dial: '+880' },
  'Asia/Colombo': { dial: '+94' }, 'Asia/Kuala_Lumpur': { dial: '+60' }, 'Asia/Hong_Kong': { dial: '+852' },
  'Pacific/Auckland': { dial: '+64' }, 'Africa/Johannesburg': { dial: '+27' }, 'Africa/Nairobi': { dial: '+254' },
  'Europe/Dublin': { dial: '+353', ...euro }, 'Europe/Paris': { dial: '+33', ...euro },
  'Europe/Berlin': { dial: '+49', ...euro }, 'Europe/Madrid': { dial: '+34', ...euro },
  'Europe/Rome': { dial: '+39', ...euro }, 'Europe/Amsterdam': { dial: '+31', ...euro },
  'Europe/Brussels': { dial: '+32', ...euro }, 'Europe/Lisbon': { dial: '+351', ...euro },
  'Europe/Vienna': { dial: '+43', ...euro }, 'Europe/Athens': { dial: '+30', ...euro },
  'Europe/Helsinki': { dial: '+358', ...euro }, 'Europe/Zurich': { dial: '+41' },
  'Europe/Stockholm': { dial: '+46' }, 'Europe/Oslo': { dial: '+47' }, 'Europe/Copenhagen': { dial: '+45' },
};
// The Americas share a prefix between countries, so only the zones of the United States and
// Canada are named. Anyone else sees no dial code and types their own.
const northAmerica = /^America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Indiana|Kentucky|North_Dakota)|^Pacific\/Honolulu/;

export function place(zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '') {
  const here = zones[zone]
    || (northAmerica.test(zone) && { dial: '+1' })
    || (zone.startsWith('Australia/') && { dial: '+61' })
    || {};
  return { dial: here.dial || '', money: here.money || 'USD' };
}

// "February or March", "March 2027 or later": the months a choice of time points at.
export function months(range, now = new Date()) {
  if (!range) return '';
  const [from, to] = range;
  const at = (n) => new Date(now.getFullYear(), now.getMonth() + n, 1);
  const name = (d) => d.toLocaleDateString('en-GB', { month: 'long' });
  const a = at(from);
  if (to === null) return `${name(a)}${a.getFullYear() === now.getFullYear() ? '' : ` ${a.getFullYear()}`} or later`;
  return `${name(a)} or ${name(at(to))}`;
}
