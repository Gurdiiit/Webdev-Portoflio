// The header, the footer and the button are the shared ones, and their links are the addresses
// the finished site will have (/work/, /contact/ ...). Until the three sites are joined, each
// look is previewed next to its own home page, at /v2/<look>/elements/, and this sends every
// link to the place on that home page that stands for it. WHEN THE SITES ARE JOINED: give back
// `html` as it is and delete the rest.
const PLACE = {
  plain: { solutions: '', work: '#work', about: '#about', contact: '#contact' },
  light: { solutions: '#solutions', work: '#work', about: '#end', contact: '#end' },
  sides: { solutions: '#tools', work: '#websites', about: '#end', contact: '#end' },
  drop: { solutions: '#solutions', work: '#work', about: '#end', contact: '#end' },
};
export const preview = (html, look) => html
  .replace(/href="\/(solutions|work|about|contact)\/[^"]*"/g, (_, page) => `href="../${PLACE[look][page]}"`)
  .replaceAll('href="/elements/"', 'href="./"')
  .replaceAll('href="/"', 'href="../"');
