// Two small alphabets of dots: seven dots high for a name, five dots high for small print.
// Each letter is written column by column, the lowest bit at the top.
const tall = {
  ' ': '000000', '!': '5F', '"': '070007', '#': '147F147F14', $: '242A7F2A12', '%': '2313086462', '&': '3649552250', "'": '07',
  '(': '1C2241', ')': '41221C', '*': '14083E0814', '+': '08083E0808', ',': '5030', '-': '080808', '.': '6060', '/': '2010080402',
  0: '3E5149453E', 1: '427F40', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E',
  ':': '3636', ';': '5636', '?': '0201510906', '@': '324979413E', _: '4040404040', '|': '7F',
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941', F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '417F41', J: '2040413F01',
  K: '7F08142241', L: '7F40404040', M: '7F020C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101',
  U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807', Z: '6151494543',
};
const small = {
  ' ': '0000', '-': '0404', '.': '10', '/': '180403', "'": '03', '&': '0A151A', '+': '040E04', ':': '0A',
  0: '1F111F', 1: '121F10', 2: '1D1517', 3: '15151F', 4: '07041F', 5: '17151D', 6: '1F151D', 7: '01011F', 8: '1F151F', 9: '17151F',
  A: '1F051F', B: '1F150A', C: '1F1111', D: '1F110E', E: '1F1515', F: '1F0505', G: '1F111D', H: '1F041F', I: '1F', J: '08101F', K: '1F041B', L: '1F1010', M: '1F0206021F',
  N: '1F011E', O: '1F111F', P: '1F0507', Q: '0F0917', R: '1F051A', S: '121509', T: '011F01', U: '1F101F', V: '0F100F', W: '1F080C081F', X: '1B041B', Y: '031C03', Z: '191513',
};
const cols = (font, ch) => (font[ch] || '').match(/../g)?.map((h) => parseInt(h, 16));

// Capitals without their accents; a letter that is not in the alphabet gives null.
const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").replace(/[–—]/g, '-').toUpperCase();

// The columns of a word, with one empty column between letters.
export function word(text, size = 7) {
  const font = size === 7 ? tall : small, out = [];
  for (const ch of plain(text)) {
    const c = cols(font, ch);
    if (!c) return null;
    if (out.length) out.push(0);
    out.push(...c);
  }
  return out;
}

// The best way to set a name in a box of `wide` by `high` dots: as big as it fits on one
// line, then on two, then small. Gives { lines: [columns], tall, step }.
export function setName(text, wide, high) {
  const name = plain(text.trim()).replace(/\s+/g, ' ');
  const one = word(name);
  if (!one) return null;
  if (one.length * 2 <= wide && high >= 14) return { lines: [one], tall: 7, by: 2 };
  if (one.length <= wide) return { lines: [one], tall: 7, by: 1 };
  const words = name.split(' ');
  const wrap = (size, most) => {
    const rows = [];
    for (const w of words) {
      const last = rows.at(-1), both = last && word(`${last} ${w}`, size);
      if (both && both.length <= wide) rows[rows.length - 1] = `${last} ${w}`; else rows.push(w);
    }
    if (rows.length > most) return null;
    const set = rows.map((r) => word(r, size));
    return set.every((c) => c && c.length <= wide) ? set : null;
  };
  const two = high >= 16 && wrap(7, 2);
  if (two) return { lines: two, tall: 7, by: 1 };
  const little = wrap(5, Math.floor((high + 2) / 7));
  if (little) return { lines: little, tall: 5, by: 1 };
  return { lines: [(word(name, 5) || one).slice(0, wide)], tall: 5, by: 1 };
}
