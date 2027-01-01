// The header, the footer and the button are the shared ones, and their links are the addresses
// the finished site will have (/work/, /about/ ...). Until the three sites are joined, each look
// is previewed next to its own home page, at /v2/<name>/elements/, and this sends every link to
// what stands for it: a place on that home page, or the About and the contact page in the same
// look. Links that open the contact form stay as they are. WHEN THE SITES ARE JOINED: give back
// `html` as it is and delete the rest.
const PLACE = {
  plain: { solutions: '../', work: '../#work', about: '../#about', contact: '../#contact' },
  light: { solutions: '../#solutions', work: '../#work', about: '../../../about/floors/', contact: '../../../contact/first-light/' },
  sides: { solutions: '../#tools', work: '../#websites', about: '../../../about/sides/', contact: '../../../contact/both-sides/' },
  drop: { solutions: '../#solutions', work: '../#work', about: '../../../about/drop/', contact: '../../../contact/one-drop/' },
};
const form = /^\/contact\/(\?|#(whatsapp|email|call)$)/; // answered by src/talk
export const preview = (html, look) => html
  .replace(/href="(\/(solutions|work|about|contact)\/[^"]*)"/g, (whole, to, page) => (look !== 'plain' && form.test(to) ? whole : `href="${PLACE[look][page]}${to.endsWith('#privacy') && look !== 'plain' ? '#privacy' : ''}"`))
  .replaceAll('href="/elements/"', 'href="./"')
  .replaceAll('href="/"', 'href="../"');
