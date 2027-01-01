// The site's home page, as far as the elements that stand on a page need it.
import { css, html, pic } from '../../kit.js';
import { red } from './_store.js';

export const hero = html`<section class="hero"><div class="copy"><p class="eye">Ludhiana / Precision tool traders</p><h4>The right tool.<em>The right detail.</em></h4><p>Explore industrial cutting and drilling tools by product family, brand and listed specification. Send the exact requirement to our team.</p><div class="row">${red('Explore the catalogue', 'data-shop')}<button class="quiet" data-note="Opens the brands">Browse brands <i>↗</i></button></div></div>
<figure class="steel"><img src="${pic('crsr-drill')}" alt=""><i class="shine"></i></figure></section>`;
export const FAMILIES = ['Drilling inserts', 'Milling inserts', 'Taps & threading', 'Turning inserts', 'Twist drills'];
export const more = html`<section class="since"><b>Since 1947.</b><span>Chothu Ram Sant Ram · A Ludhiana family business, looking ahead.</span><a href="#">Our story ↗</a></section>
<section class="fam"><p class="eye">Find your fit</p><h4>Product families</h4><div class="five">${FAMILIES.map((f, i) => `<a class="glass" href="#"><span>0${i + 1}</span><b>${f}</b><i>↗</i></a>`).join('')}</div></section>
<section class="tool"><figure><img src="${pic('crsr-deskar')}" alt=""></figure><div><p class="eye">SPMG 060204 TG LF6018</p><h4>DESKAR SPMG 060204 TG LF6018</h4><p class="cost">₹90.00 <small>Indicative price</small></p>${red('Enquire about this tool', 'data-note="Opens the enquiry form"')}</div></section>`;

export const homeCss = css`
.hero { position: relative; height: 480px; margin: 0 24px; border: 1px solid var(--line); border-radius: 18px; overflow: hidden; background: var(--surface); }
.copy { position: absolute; left: 60px; top: 66px; width: min(470px, 50% - 70px); }
h4 { font-weight: 600; letter-spacing: -.035em; line-height: 1.04; }
.copy h4 { margin: 16px 0 18px; font-size: min(62px, 4.6cqw); white-space: nowrap; } .copy h4 em { display: block; font-style: normal; color: var(--red); }
.copy > p:not(.eye) { color: var(--soft); font-size: 16px; } .row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; } .row > * { flex: none; } .row .quiet { height: 46px; padding: 0 18px; border-radius: 14px; }
.steel { position: absolute; right: 0; top: 0; bottom: 0; left: 50%; overflow: hidden; } .steel img { width: 100%; height: 100%; object-fit: cover; } .steel::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, var(--surface), transparent 26%); }
.shine { position: absolute; inset: 0; background: linear-gradient(105deg, transparent 38%, #ffffff66 50%, transparent 62%); mix-blend-mode: overlay; transform: translateX(var(--sx, -60%)); }
.since { display: flex; align-items: center; gap: 28px; margin: 14px 24px 0; padding: 24px 34px; border: 1px solid #445351; border-radius: 20px; background: linear-gradient(115deg, #202a29, #2b3835 68%, #25302e); } .since b { color: #ffb9b1; font-size: 26px; font-weight: 700; } .since span { flex: 1; padding-left: 28px; border-left: 1px solid #f17c7180; } .since a { font-weight: 650; }
.fam { padding: 60px 24px 0; } .fam h4 { margin: 8px 0 22px; font-size: 44px; }
.five { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; } .five a { display: grid; grid-template-columns: 1fr auto; align-content: space-between; height: 170px; padding: 18px; border-radius: 16px; } .five span { grid-column: 1 / -1; color: var(--soft); font-size: 12px; } .five b { font-size: 18px; font-weight: 600; } .five i { align-self: end; color: var(--red); }
.tool { display: grid; grid-template-columns: 1fr 1.3fr; gap: 50px; align-items: center; padding: 60px 24px 130px; } .tool figure { height: 320px; border-radius: 18px; background: #f4f7f8; display: grid; place-items: center; } .tool img { height: 280px; mix-blend-mode: multiply; } .tool h4 { margin: 8px 0 14px; font-size: 38px; } .cost { margin-bottom: 20px; font-size: 28px; font-weight: 700; } .cost small { font-size: 13px; font-weight: 400; color: var(--soft); }
@container stage (min-width: 750px) and (max-width: 940px) { .copy { left: 36px; top: 52px; width: calc(50% - 46px); } }
@container stage (max-width: 749px) {
  .hero { height: 500px; margin: 0 12px; } .copy { left: 18px; right: 18px; top: 24px; width: auto; } .copy h4 { margin: 12px 0; font-size: 38px; } .copy > p:not(.eye) { font-size: 14.5px; } .row { margin-top: 18px; flex-wrap: wrap; }
  .steel { left: 0; top: 330px; } .steel::after { background: linear-gradient(180deg, var(--surface), transparent 30%); } .row .quiet { display: none; }
  .since { display: grid; gap: 8px; margin: 12px 12px 0; padding: 20px; } .since span { padding: 0; border: 0; }
  .fam { padding: 40px 12px 0; } .fam h4 { font-size: 32px; } .five { grid-template-columns: 1fr 1fr; gap: 8px; } .five a { height: 120px; padding: 14px; } .five b { font-size: 15px; }
  .tool { grid-template-columns: 1fr; gap: 20px; padding: 40px 12px 120px; } .tool figure { height: 240px; } .tool img { height: 210px; } .tool h4 { font-size: 26px; }
}
`;
