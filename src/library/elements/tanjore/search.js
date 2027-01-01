// The menu, searched as you type. Each letter is matched anywhere in a dish's name, and the
// letters that matched are marked.
import { css, html } from '../../kit.js';
import store, { kolam } from './_store.js';
import { MENU } from './_dishes.js';

export default {
  store,
  css: css`
.wrap { position: absolute; inset: 0; padding: 26px 26px 0; overflow: hidden; } h4 { margin-bottom: 18px; font-size: 38px; } h4 em { display: block; }
label { display: block; margin-bottom: 8px; font-size: 13.5px; } .f { position: relative; } input { width: 100%; height: 50px; padding: 0 44px 0 16px; border: 1px solid var(--field, #737d73); border-radius: 9px; background: #fdfdfc80; font-size: 16px; outline: none; transition: box-shadow .25s; -webkit-appearance: none; } input:focus { box-shadow: 0 0 0 3px #7b1c1326; border-color: var(--red); } input::-webkit-search-cancel-button { display: none; }
.x { position: absolute; right: 4px; top: 3px; width: 44px; height: 44px; font-size: 22px; line-height: 1; color: var(--muted); }
.list { position: relative; margin-top: 14px; } .list li { position: absolute; left: 0; right: 0; top: 0; display: flex; justify-content: space-between; height: 38px; padding: 0 4px; border-bottom: 1px solid var(--line); line-height: 37px; font-size: 15.5px; transition: transform .45s var(--e), opacity .25s; } .list span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .list small { flex: none; margin-left: 14px; color: var(--muted); font-size: 12.5px; } mark { background: none; color: var(--red); font-weight: 700; }
.none { position: absolute; left: 4px; top: 8px; color: var(--muted); opacity: 0; visibility: hidden; transition: opacity .2s; } .is-none .none { opacity: 1; visibility: visible; }
.kolam { position: absolute; right: -34px; top: -34px; width: 150px; opacity: .28; }`,
  html: html`<div class="wrap">${kolam('is-red')}<h4 class="serif">Find your <em>favourites.</em></h4><label for="q">Search the menu</label><div class="f"><input id="q" type="search" placeholder="Search dosa, idli, coffee…" autocomplete="off" spellcheck="false"><button class="x" aria-label="Clear" hidden>×</button></div>
<div class="list"><ul>${MENU.map(([d, k], i) => `<li data-i="${i}"><span>${d}</span><small>${k}</small></li>`).join('')}</ul><p class="none">Nothing by that name. Ask us, we may still make it.</p></div></div>`,
  start(c) {
    const q = c.$('#q'), rows = c.$$('.list li'), list = c.$('.list');
    const look = () => {
      const s = q.value.trim().toLowerCase();
      let n = 0;
      rows.forEach((li, i) => {
        const [dish, kind] = MENU[i], at = dish.toLowerCase().indexOf(s), on = !s || at >= 0 || kind.toLowerCase().startsWith(s);
        li.style.opacity = +on; li.toggleAttribute('inert', !on);
        if (on) li.style.transform = `translateY(${38 * n++}px)`;
        li.firstChild.innerHTML = s && at >= 0 ? `${dish.slice(0, at)}<mark>${dish.slice(at, at + s.length)}</mark>${dish.slice(at + s.length)}` : dish;
      });
      list.classList.toggle('is-none', !n);
      c.$('.x').hidden = !s;
    };
    c.on(q, 'input', look);
    c.press('.x', () => { q.value = ''; look(); q.focus(); });
    look();
    c.demo(async (d) => { await d.type(q, 'ghee', 170); await d.wait(1500); q.value = ''; look(); });
  },
};
