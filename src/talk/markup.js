// The form as HTML, written once and used twice: the build writes it into the contact page,
// so the page is whole before any script has run, and the short form writes it into its
// window when it is first opened. Only structure and names here; the look is in talk.css.
import { needs, sides, today, trade, matters, when, budget, reply, hours, fields, words, page } from './options.js';
import { person, reach } from './person.js';
import { art as drawings } from './art.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// `id` keeps the two forms apart if they are ever on one page.
export function kit(id = 'tk', art = drawings) {
  // Each key is drawn twice, off and on, and the lit one is uncovered from under the finger.
  const key = (need, wide = false) => {
    const inner = `<span class="tk-key__art" data-art="${need}" aria-hidden="true">${art[need] || ''}</span><span class="tk-key__name">${esc(needs[need].short || needs[need].name)}</span>`;
    return `
    <button type="button" class="tk-key${wide ? ' tk-key--wide' : ''}" data-key="${need}" data-tk-press="0.05" aria-pressed="false">
      <span class="tk-key__face" data-face>
        <span class="tk-key__off">${inner}</span>
        <span class="tk-key__on" aria-hidden="true">${inner}<i class="tk-tick"></i></span>
      </span>
    </button>`;
  };

  const keys = () => `
    <div class="tk-keys" data-keys role="group" aria-labelledby="${id}-need">
      ${sides.map((s) => `
      <div class="tk-keys__side" data-side="${s.id}" role="group" aria-labelledby="${id}-${s.id}">
        <p class="tk-keys__for"><b id="${id}-${s.id}">${esc(s.name)}</b><span>${esc(s.for)}</span></p>
        ${s.needs.map((n) => key(n)).join('')}
      </div>`).join('')}
      ${key('other', true)}
    </div>`;

  // up to four choices are all in view, with one thumb that slides between them
  const pick = (name, def, short = false) => `
    <fieldset class="tk-pick" data-pick="${name}" style="--n:${def.choices.length}">
      <legend class="tk-label">${esc(def.label)}</legend>${name === 'when' ? '<span class="tk-months" data-months aria-live="polite"></span>' : ''}
      <div class="tk-pick__track">
        <i class="tk-pick__thumb" aria-hidden="true"></i>
        ${def.choices.map((c) => `
        <label class="tk-pick__one"><input type="radio" name="${id}-${name}" value="${c.id}"><span>${esc(short && c.short ? c.short : c.name)}</span></label>`).join('')}
        <div class="tk-pick__lit" aria-hidden="true">${def.choices.map((c) => `<span class="tk-pick__one">${esc(short && c.short ? c.short : c.name)}</span>`).join('')}</div>
      </div>
    </fieldset>`;

  // five to ten choices go in a drop-down. The list is filled when it is first opened.
  const drop = (name, label, { multi = false } = {}) => `
    <div class="tk-drop" data-drop="${name}"${multi ? ' data-multi' : ''}>
      <div class="tk-drop__lid" data-tk-press="0.035">
        <div class="tk-drop__face" data-face>
          <span class="tk-label" id="${id}-${name}-l">${esc(label)}</span>
          <button type="button" class="tk-drop__button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-${name}-list" aria-labelledby="${id}-${name}-l" id="${id}-${name}">
            <span class="tk-drop__value is-empty" data-value>${words.choose}</span>
            <i class="tk-beads" aria-hidden="true"><b></b><b></b></i>
          </button>
        </div>
      </div>
      <div class="tk-drop__box" data-box hidden>
        <div class="tk-drop__skin" data-skin aria-hidden="true"><i class="tk-ray"></i></div>
        <div class="tk-drop__scroll" data-scroll>
          <i class="tk-drop__light" data-light aria-hidden="true"></i>
          <ul class="tk-drop__list" role="listbox" id="${id}-${name}-list" aria-labelledby="${id}-${name}-l"${multi ? ' aria-multiselectable="true"' : ''}></ul>
          ${multi ? `<button type="button" class="tk-drop__done" data-done tabindex="-1">${words.done}</button>` : ''}
        </div>
      </div>
    </div>`;

  const slider = () => `
    <div class="tk-budget" data-budget>
      <div class="tk-budget__top">
        <span class="tk-label" id="${id}-budget-l">${esc(budget.label)}</span>
        <button type="button" class="tk-small" data-unsure data-tk-press aria-pressed="false"><span data-face>${esc(budget.unsure)}</span></button>
      </div>
      <output class="tk-budget__value is-empty" data-amount for="${id}-budget">${words.choose}</output>
      <div class="tk-budget__rail" data-rail>
        <i class="tk-budget__line" aria-hidden="true"></i><i class="tk-budget__lit" data-lit aria-hidden="true"></i>
        ${[0, 1, 2, 3].map((n) => `<i class="tk-budget__stop" style="--at:${n}" aria-hidden="true"></i>`).join('')}
        <i class="tk-budget__bead" data-bead aria-hidden="true"></i>
        <input type="range" min="0" max="3" step="1" value="0" id="${id}-budget" aria-labelledby="${id}-budget-l">
      </div>
    </div>`;

  // what the browser needs to fill a field in by itself, and to show the right keyboard
  const input = {
    name: 'type="text" autocomplete="name" autocapitalize="words" spellcheck="false"',
    business: 'type="text" autocomplete="organization" autocapitalize="words" spellcheck="false"',
    site: 'type="text" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false"',
    phone: 'type="tel" inputmode="tel" autocomplete="tel"',
    email: 'type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false"',
  };
  const slot = (name, { last = false } = {}) => `
    <div class="tk-slot" data-slot="${name}">
      <label class="tk-label" for="${id}-${name}">${esc(fields[name].label)}</label>
      ${name === 'phone' ? `<span class="tk-slot__dial" data-dial aria-hidden="true"></span>` : ''}
      <input class="tk-slot__input" id="${id}-${name}" name="${name}" ${input[name]} enterkeyhint="${last ? 'send' : 'next'}"${fields[name].hint ? ` placeholder="${esc(fields[name].hint)}"` : ''} aria-describedby="${id}-${name}-e">
      ${name === 'email' ? '<button type="button" class="tk-slot__end" data-ending hidden></button>' : ''}
      <i class="tk-ray" aria-hidden="true"></i>
      <span class="tk-slot__why" id="${id}-${name}-e" data-why></span>
    </div>`;

  // room for a few lines, with starters to press
  const area = (name) => `
    <div class="tk-slot tk-slot--area" data-slot="${name}"${name === 'problem' ? ' hidden' : ''}>
      <label class="tk-label" for="${id}-${name}">${esc(fields[name].label)}</label>
      <textarea class="tk-slot__input" id="${id}-${name}" name="${name}" rows="2" placeholder="${esc(fields[name].hint)}" aria-describedby="${id}-${name}-e"></textarea>
      <div class="tk-starters" data-starters>${fields[name].starters.map((s) => `<button type="button" class="tk-small" data-tk-press data-starter="${esc(s)}"><span data-face>${esc(s)}</span></button>`).join('')}</div>
      <i class="tk-ray" aria-hidden="true"></i>
      <span class="tk-slot__why" id="${id}-${name}-e" data-why></span>
    </div>`;

  const letter = () => `
    <section class="tk-letter" data-letter aria-labelledby="${id}-letter-l">
      <header class="tk-letter__top"><h3 class="tk-label" id="${id}-letter-l">${words.letter}</h3><button type="button" class="tk-letter__edit" data-edit>${words.edit}</button></header>
      <div class="tk-letter__text" data-text><p class="is-hint">${words.empty}</p></div>
      <textarea class="tk-letter__own" data-own aria-labelledby="${id}-letter-l" hidden></textarea>
    </section>`;

  // stands beside the button while it says Send, in the place a problem would take
  const still = () => `<p class="tk-still" id="${id}-still" data-still hidden>${esc(words.still)}</p>`;

  const go = (label) => `
    <button type="submit" class="tk-go" data-go data-tk-press="0.08"><span class="tk-go__face" data-face><span class="tk-go__roll"><span class="tk-go__say" data-say>${esc(label)}</span></span><i class="tk-go__dot" aria-hidden="true"></i></span></button>`;

  const icon = {
    whatsapp: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.6 20.4l1.2-4.3a8.4 8.4 0 1 1 3.2 3.1z"/><path d="M9.1 8.3c-.9.5-1 1.7-.4 2.9 1 2.2 2.6 3.7 4.7 4.5 1.1.4 2.2.1 2.6-.8l-2-1.5-1.1.9c-1.2-.5-2.1-1.4-2.7-2.6l.9-1z"/></svg>',
    email: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/></svg>',
    call: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.2 4H5.4A1.9 1.9 0 0 0 3.5 6.1 15.6 15.6 0 0 0 17.9 20.5a1.9 1.9 0 0 0 2.1-1.9v-2.8l-4.2-1.7-1.7 2a12 12 0 0 1-6.2-6.2l2-1.7z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
  };

  /* ---------- the short form: three questions in a window ---------- */
  const sheet = () => `
    <div class="tk-sheet__skin" data-skin aria-hidden="true"><i class="tk-rim" data-rim><b></b><b></b></i></div>
    <form class="tk-sheet__form" data-form novalidate>
      <header class="tk-sheet__top" data-top>
        <button type="button" class="tk-round" data-back data-tk-press aria-label="${words.back}"><span data-face>${icon.back}</span></button>
        <p class="tk-sheet__count" data-count aria-live="polite"></p>
        <a class="tk-quick" data-quick data-tk-press href="${reach.whatsapp}" target="_blank" rel="noopener" aria-label="${words.quickLabel}"><span data-face>${icon.whatsapp}${words.quick}</span></a>
        <button type="button" class="tk-round" data-close data-tk-press aria-label="${words.close}"><span data-face>${icon.close}</span></button>
      </header>
      <div class="tk-sheet__steps" data-steps>
        <section class="tk-step" data-step="need" aria-labelledby="${id}-need">
          <h2 class="tk-title" id="${id}-need" tabindex="-1" data-title>${words.need}</h2>
          ${keys()}
        </section>
        <section class="tk-step" data-step="plan" aria-labelledby="${id}-plan" hidden>
          <h2 class="tk-title" id="${id}-plan" tabindex="-1" data-title>${words.plan}</h2>
          <ul class="tk-sofar" data-sofar aria-label="${words.sofar}"></ul>
          <div class="tk-stack">
            ${area('problem')}
            ${pick('when', when, true)}
            ${slider()}
          </div>
        </section>
        <section class="tk-step" data-step="who" aria-labelledby="${id}-who" hidden>
          <h2 class="tk-title" id="${id}-who" tabindex="-1" data-title>${words.who}</h2>
          <ul class="tk-sofar" data-sofar aria-label="${words.sofar}"></ul>
          <div class="tk-stack">
            ${slot('name')}
            ${pick('reply', reply)}
            <div class="tk-where" data-where>
              <p class="tk-carried" data-for="whatsapp" hidden>${words.carried}</p>
              <p class="tk-carried" data-for="email-app" hidden>${words.carriedMail}</p>
              <div data-for="email" hidden>${slot('email', { last: true })}</div>
              <div data-for="call" hidden>${slot('phone', { last: true })}</div>
            </div>
            ${letter()}
          </div>
        </section>
        <section class="tk-step tk-after" data-step="after" aria-labelledby="${id}-after" hidden>${after()}</section>
      </div>
      <footer class="tk-sheet__foot" data-foot>
        <p class="tk-problem" data-problem role="alert"></p>
        ${still()}
        <a class="tk-all" data-all href="/contact/">${words.allInOne}</a>
        ${go(words.next)}
      </footer>
    </form>`;

  function after() {
    return `
      <h2 class="tk-title" id="${id}-after" tabindex="-1" data-title></h2>
      <p class="tk-after__text" data-after-text></p>
      <div class="tk-after__more" data-after-more>
        <a class="tk-small" data-again data-tk-press href="/contact/" target="_blank" rel="noopener" hidden><span data-face></span></a>
        <button type="button" class="tk-small" data-copy data-tk-press><span data-face>${words.copy}</span></button>
        <button type="button" class="tk-small" data-restart data-tk-press><span data-face>${words.after.restart}</span></button>
      </div>`;
  }

  /* ---------- the contact page: the same questions, all in view ---------- */
  const group = (name, inner, more) => `
    <section class="tk-group" data-group="${name}" aria-labelledby="${id}-${name}">
      <div class="tk-group__head"><h2 class="tk-group__name" id="${id}-${name}">${esc(page.groups[name])}</h2>${more ? `<span class="tk-group__more">${more}</span>` : ''}</div>
      ${inner}
    </section>`;
  const full = () => `
    <form class="tk-page" data-form novalidate>
      <div class="tk-page__form">
        <header class="tk-intro">
          <h1 class="tk-intro__title">${esc(page.title)}</h1>
          <p class="tk-intro__line">${esc(page.line)}</p>
          ${direct()}
        </header>
        <div class="tk-watch">
        <div class="tk-scene tk-scene--in" data-scene aria-hidden="true"></div>
        ${group('need', `${keys()}<div class="tk-grid" data-kinds></div>${area('problem')}`, words.more)}
        ${group('about', `<div class="tk-grid">${slot('business')}${drop('trade', trade.label)}${drop('today', today.label)}${drop('size', needs.store.size.label)}${drop('matters', matters.label, { multi: true })}${slot('site')}</div>`, page.optional)}
        ${group('plan', `<div class="tk-grid">${drop('when', when.label)}${slider()}</div>`, page.optional)}
        </div>
        ${group('who', `<div class="tk-grid">${slot('name')}${pick('reply', reply)}
          <div class="tk-where" data-where>
            <p class="tk-carried" data-for="whatsapp" hidden>${words.carried}</p>
            <p class="tk-carried" data-for="email-app" hidden>${words.carriedMail}</p>
            <div data-for="email" hidden>${slot('email')}</div>
            <div class="tk-grid" data-for="call" hidden>${slot('phone')}${drop('hours', hours.label)}</div>
          </div>
          ${area('note')}</div>`)}
      </div>
      <div class="tk-page__side">
        <div class="tk-scene tk-scene--side" data-scene aria-hidden="true"></div>
        ${letter()}
        <section class="tk-step tk-after" data-step="after" aria-labelledby="${id}-after" hidden>${after()}</section>
      </div>
      <div class="tk-dock" data-dock>
        <p class="tk-problem" data-problem role="alert"></p>
        ${go(words.missing.need)}
      </div>
      ${still()}
    </form>`;

  const next = () => `
    <section class="tk-next" aria-labelledby="${id}-next">
      <h2 class="tk-group__name" id="${id}-next">${esc(page.next.title)}</h2>
      <ol>${page.next.steps.map((s) => `<li><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
      <ul class="tk-found">
        <li><span class="tk-label">Email</span><a href="${reach.email}">${person.email}</a></li>
        <li><span class="tk-label">Phone and WhatsApp</span><a href="${reach.call}">${person.phoneShown}</a></li>
        <li><span class="tk-label">Elsewhere</span><a href="${person.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="${person.github}" target="_blank" rel="noopener">GitHub</a></li>
      </ul>
    </section>
    <section class="tk-details" id="privacy" aria-labelledby="${id}-privacy">
      <h2 id="${id}-privacy">${esc(page.details.title)}</h2>
      <p data-details>${esc(page.details.apps)}</p>
    </section>`;

  const direct = () => `
    <ul class="tk-direct" aria-label="${esc(page.direct)}">
      <li><a class="tk-small" id="whatsapp" data-tk-press href="${reach.whatsapp}" target="_blank" rel="noopener"><span data-face>${icon.whatsapp}WhatsApp</span></a></li>
      <li><a class="tk-small" id="email" data-tk-press href="${reach.email}"><span data-face>${icon.email}Email</span></a></li>
      <li><a class="tk-small" id="call" data-tk-press href="${reach.call}"><span data-face>${icon.call}Call</span></a></li>
    </ul>`;

  return { key, keys, pick, drop, slider, slot, area, letter, go, sheet, full, direct, next, after, icon };
}
