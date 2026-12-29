// Shop page wiring. The book itself comes from web/lib/preview.js (the CLI's engine, run in the browser).
// Values are inserted with textContent; the preview runs in a sandboxed iframe without scripts.
import { makePreview, FIELDS } from './lib/preview.js';
import { PRODUCTS, formatRupees } from './lib/products.js';
import { ANIMALS, COLOURS, COLOUR_HEX, THEMES, PRONOUNS, LANGUAGES, LIMITS, DEFAULT_CITY } from './src/sanitize.js';
import { THEME_LABEL, THEME_HINT, LANG_LABEL, PRONOUN_LABEL } from './src/labels.js';

const $ = (id) => document.getElementById(id);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function chip(name, value, labelText, { checked = false, hint, swatch } = {}) {
  const label = document.createElement('label');
  label.className = 'chip' + (swatch ? ' swatch' : '') + (hint ? ' theme' : '');
  const input = Object.assign(document.createElement('input'), { type: 'radio', name, value, checked });
  const span = document.createElement('span');
  span.textContent = labelText;
  if (swatch) span.style.setProperty('--c', swatch);
  if (hint) { const s = document.createElement('small'); s.textContent = hint; span.append(s); }
  label.append(input, span);
  return label;
}

$('name').maxLength = LIMITS.name;
$('city').maxLength = LIMITS.city;
Object.assign($('age'), { min: LIMITS.minAge, max: LIMITS.maxAge });
$('city-hint').textContent = `A real or made-up place. Left empty, the story happens in ${DEFAULT_CITY}.`;
$('pronoun').append(...PRONOUNS.map((p) => chip('pronoun', p, PRONOUN_LABEL[p], { checked: p === 'they' })));
$('animal').append(...ANIMALS.map((a) => chip('animal', a, cap(a), { checked: a === 'fox' })));
$('colour').append(...COLOURS.map((c) => chip('colour', c, cap(c), { checked: c === 'teal', swatch: COLOUR_HEX[c] })));
$('theme').append(...THEMES.map((t) => chip('theme', t, THEME_LABEL[t], { checked: t === 'kindness', hint: THEME_HINT[t] })));
$('language').append(...LANGUAGES.map((l) => chip('language', l, LANG_LABEL[l], { checked: l === 'en' })));

const pdf = PRODUCTS.find((p) => p.id === 'pdf');
$('pdf-price').textContent = formatRupees(pdf.price);
$('tiers').append(...PRODUCTS.map((p) => {
  const li = document.createElement('li');
  li.className = 'tier' + (p.ready ? ' ready' : '');
  const h = document.createElement('h3'); h.textContent = p.name;
  const price = document.createElement('p'); price.className = 'price'; price.textContent = formatRupees(p.price);
  const what = document.createElement('p'); what.textContent = p.what;
  const state = document.createElement('p'); state.className = 'state'; state.textContent = p.ready ? 'Ready' : 'Planned for launch';
  li.append(h, price, what, state);
  return li;
}));

$('book-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const data = Object.fromEntries(new FormData(ev.target));
  for (const f of FIELDS) { const e = $(`${f}-error`); if (e) e.textContent = ''; $(f)?.removeAttribute?.('aria-invalid'); }
  const result = await makePreview(data);
  $('summary').hidden = result.ok;
  if (!result.ok) {
    for (const [f, msg] of Object.entries(result.errors)) {
      const e = $(`${f}-error`); if (e) e.textContent = msg;
      $(f)?.setAttribute?.('aria-invalid', 'true');
    }
    $('summary').focus?.();
    return;
  }
  $('preview').srcdoc = result.html;
  $('preview-wrap').hidden = false;
  $('request-status').textContent = '';
  $('preview-wrap').scrollIntoView({ behavior: 'smooth' });
});

$('request').addEventListener('click', () => {
  $('request-status').textContent = 'Thank you. Ordering is not open yet: no payment was taken and nothing was sent.';
});
