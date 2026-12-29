// Shop page wiring. The book itself comes from web/lib/preview.js (the CLI's engine, run in the browser).
// Values are inserted with textContent; the preview runs in a sandboxed iframe without scripts.
// The live covers (hero and form) use the engine's own cover art (src/art.js), which never contains user text.
import { makePreview, FIELDS } from './lib/preview.js';
import { PRODUCTS, formatRupees } from './lib/products.js';
import { ANIMALS, COLOURS, COLOUR_HEX, THEMES, PRONOUNS, LANGUAGES, LIMITS, DEFAULT_CITY, validateInput } from './src/sanitize.js';
import { THEME_LABEL, THEME_HINT, LANG_LABEL, PRONOUN_LABEL } from './src/labels.js';
import { buildTemplateBook } from './src/story.js';
import { renderCoverSvg, coverBackground } from './src/art.js';

const $ = (id) => document.getElementById(id);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const DEFAULTS = { name: 'Mira', age: '5', pronoun: 'they', animal: 'fox', colour: 'teal', city: '', theme: 'kindness', language: 'en' };
const LANG_EN = { en: 'English', te: 'Telugu', hi: 'Hindi' };

function chip(name, value, labelText, { checked = false, hint, swatch, lang } = {}) {
  const label = document.createElement('label');
  label.className = 'chip' + (swatch ? ' swatch' : '') + (hint ? ' theme' : '');
  const input = Object.assign(document.createElement('input'), { type: 'radio', name, value, checked });
  const span = document.createElement('span');
  if (lang) {
    // "తెలుగు Telugu": the script part gets its own lang so it is shaped with an Indic font.
    const [native, ...rest] = labelText.split(' ');
    span.append(Object.assign(document.createElement('span'), { lang, textContent: native }), ' ' + rest.join(' '));
  } else {
    span.textContent = labelText;
  }
  if (swatch) span.style.setProperty('--c', swatch);
  if (hint) { const s = document.createElement('small'); s.textContent = hint; span.append(s); }
  label.append(input, span);
  return label;
}

$('name').maxLength = LIMITS.name;
$('hero-name').maxLength = LIMITS.name;
$('city').maxLength = LIMITS.city;
Object.assign($('age'), { min: LIMITS.minAge, max: LIMITS.maxAge });
$('city-hint').textContent = `A real or made-up place. Left empty, the story happens in ${DEFAULT_CITY}.`;
$('pronoun').append(...PRONOUNS.map((p) => chip('pronoun', p, PRONOUN_LABEL[p], { checked: p === 'they' })));
$('animal').append(...ANIMALS.map((a) => chip('animal', a, cap(a), { checked: a === 'fox' })));
$('colour').append(...COLOURS.map((c) => chip('colour', c, cap(c), { checked: c === 'teal', swatch: COLOUR_HEX[c] })));
$('theme').append(...THEMES.map((t) => chip('theme', t, THEME_LABEL[t], { checked: t === 'kindness', hint: THEME_HINT[t] })));
$('language').append(...LANGUAGES.map((l) => chip('language', l, LANG_LABEL[l], { checked: l === 'en', lang: l === 'en' ? undefined : l })));

const pdf = PRODUCTS.find((p) => p.id === 'pdf');
$('pdf-price').textContent = formatRupees(pdf.price);
$('tiers').append(...PRODUCTS.map((p) => {
  const li = document.createElement('li');
  li.className = 'tier' + (p.ready ? ' ready' : '');
  const h = document.createElement('h3'); h.textContent = p.name;
  const price = document.createElement('p'); price.className = 'price'; price.textContent = formatRupees(p.price);
  const what = document.createElement('p'); what.className = 'what'; what.textContent = p.what;
  const state = document.createElement('p'); state.className = 'state'; state.textContent = p.ready ? 'Ready' : 'Planned for launch';
  li.append(h, price, what, state);
  return li;
}));

// Live cover: validate what is there and fall back to defaults for anything not (yet) valid.
function coverInput(raw, fallbackName) {
  const input = { ...DEFAULTS, ...raw };
  if (!String(input.name ?? '').trim()) input.name = fallbackName;
  const first = validateInput(input);
  if (first.ok) return first.input;
  for (const f of Object.keys(first.errors)) input[f] = f === 'name' ? fallbackName : DEFAULTS[f];
  const second = validateInput(input);
  return second.ok ? second.input : validateInput({ ...DEFAULTS, name: fallbackName }).input;
}

function drawCover(el, raw, fallbackName) {
  const book = buildTemplateBook(coverInput(raw, fallbackName));
  el.classList.add('live');
  el.style.setProperty('--cv-bg', coverBackground(book.colour));
  el.style.setProperty('--cv-acc', COLOUR_HEX[book.colour]);
  const title = Object.assign(document.createElement('p'), { className: 'cv-title', lang: book.language });
  const t = book.cover.title;
  if (t.startsWith(book.childName)) {
    title.append(Object.assign(document.createElement('span'), { className: 'cv-name', textContent: book.childName }), t.slice(book.childName.length).replace(/^[,\s]+/, ''));
  } else {
    title.textContent = t;
  }
  const art = document.createElement('div');
  art.className = 'cv-art';
  art.innerHTML = renderCoverSvg({ animal: book.animal, colour: book.colour, seed: book.seed });
  art.firstElementChild?.setAttribute('aria-hidden', 'true');
  el.replaceChildren(title, art);
  el.setAttribute('aria-label', `Book cover: ${t}`);
  el.classList.remove('inked'); void el.offsetWidth; el.classList.add('inked');
  return book;
}

function drawMini() {
  const book = drawCover($('mini-cover'), Object.fromEntries(new FormData($('book-form'))), 'Your child');
  $('mini-sum').textContent = `${cap(book.animal)} and ${book.colour}, a ${THEME_LABEL[book.theme].toLowerCase()} story in ${LANG_EN[book.language]}.`;
}

drawCover($('hero-cover'), {}, DEFAULTS.name);
drawMini();

$('hero-name').addEventListener('input', (ev) => drawCover($('hero-cover'), { name: ev.target.value }, DEFAULTS.name));
$('hero-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const typed = $('hero-name').value.trim();
  if (typed) $('name').value = typed;
  drawMini();
  $('make').scrollIntoView({ behavior: 'smooth' });
  (typed ? $('age') : $('name')).focus({ preventScroll: true });
});
$('book-form').addEventListener('input', drawMini);

$('book-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const data = Object.fromEntries(new FormData(ev.target));
  for (const f of FIELDS) { const e = $(`${f}-error`); if (e) e.textContent = ''; $(f)?.removeAttribute?.('aria-invalid'); }
  const result = await makePreview(data);
  $('summary').hidden = result.ok;
  if (!result.ok) {
    for (const [f, msg] of Object.entries(result.errors)) {
      const e = $(`${f}-error`); if (e) e.textContent = `${cap(msg)}.`;
      $(f)?.setAttribute?.('aria-invalid', 'true');
    }
    $('summary').focus?.();
    return;
  }
  $('preview').srcdoc = result.html;
  $('preview-wrap').hidden = false;
  $('order').classList.remove('done');
  $('request-status').textContent = '';
  $('preview-h').focus({ preventScroll: true });
  $('preview-wrap').scrollIntoView({ behavior: 'smooth' });
});

$('request').addEventListener('click', () => {
  $('order').classList.add('done');
  $('request-status').textContent = 'Thank you. Ordering is not open yet: no payment was taken and nothing was sent.';
});
