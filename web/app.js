// Story maker wiring. The book itself comes from web/lib/preview.js (the CLI's engine, run in the browser).
// Values are inserted with textContent; the preview runs in a sandboxed iframe without scripts.
// The live covers (hero and form) use the engine's own cover art (src/art.js), which never contains user text.
// Claude (optional): the visitor's own key, kept by lib/key-store.js, goes only to the story server in
// config.js, only with the request that writes a story (lib/api.js). No server configured = template mode.
import { makePreview, FIELDS } from './lib/preview.js';
import { createKeyStore, checkKey } from './lib/key-store.js';
import { hasServer, checkServer, writeStory, fetchPdf } from './lib/api.js';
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

// ---- Claude key (bring your own) ----
const keys = createKeyStore();
let serverReady = false; // the story server answered /api/health (it can also make PDFs)

function mode() {
  if (!keys.get()) return 'template';
  return hasServer() ? 'claude' : 'no-server';
}

function showMode() {
  const m = mode();
  const chip = m === 'claude' ? 'Using your key' : 'Template mode';
  $('key-chip-text').textContent = chip;
  $('key-open').dataset.mode = m;
  $('key-state-text').textContent = m === 'claude' ? 'Using your key' : m === 'no-server' ? 'Key saved, template mode' : 'Template mode';
  $('key-state').dataset.mode = m;
  $('key-server').hidden = hasServer();
  $('key-remove').hidden = !keys.get();
  $('writer').dataset.mode = m;
  $('writer-status').textContent = {
    claude: 'Claude writes this story with your key. The pictures are StoryNest\'s own.',
    'no-server': 'Template mode: this copy has no story server connected, so your key is not used.',
    template: 'Template mode: add your Claude key for AI-written results.',
  }[m];
  $('writer-key').textContent = keys.get() ? 'Change your Claude key' : 'Add your Claude key';
}

let keyOpener = null;
function openKeyDialog(ev) {
  keyOpener = ev?.currentTarget ?? document.activeElement;
  $('key-input').value = ''; // never prefilled
  $('key-remember').checked = keys.remembered();
  $('key-error').textContent = '';
  $('key-input').removeAttribute('aria-invalid');
  $('key-status').textContent = keys.get() ? 'A key is saved. Paste a new one to replace it.' : '';
  showMode();
  $('key-dialog').showModal();
  $('key-input').focus();
}
function closeKeyDialog() {
  $('key-dialog').close();
}
$('key-dialog').addEventListener('close', () => { $('key-input').value = ''; keyOpener?.focus?.(); });
for (const id of ['key-open', 'writer-key', 'free-key']) $(id).addEventListener('click', openKeyDialog);
$('key-close').addEventListener('click', closeKeyDialog);
$('key-input').addEventListener('input', () => {
  if ($('key-error').textContent && !checkKey($('key-input').value)) { $('key-error').textContent = ''; $('key-input').removeAttribute('aria-invalid'); }
});
$('key-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const problem = checkKey($('key-input').value);
  if (problem) {
    $('key-error').textContent = `${problem}.`;
    $('key-input').setAttribute('aria-invalid', 'true');
    $('key-input').focus();
    return;
  }
  const kept = keys.save($('key-input').value, $('key-remember').checked);
  $('key-input').value = '';
  showMode();
  $('key-status').textContent = !kept ? 'Key saved for this page only: this browser does not allow storage.'
    : $('key-remember').checked ? 'Key saved on this device.' : 'Key saved until you close this tab.';
  $('make-status').textContent = mode() === 'claude' ? 'Claude key saved. Your next book is written by Claude.' : '';
  closeKeyDialog();
});
$('key-remove').addEventListener('click', () => {
  keys.forget();
  $('key-input').value = '';
  showMode();
  $('key-status').textContent = 'Key removed from this browser.';
  $('make-status').textContent = 'Claude key removed. Books use the templates.';
  $('key-input').focus();
});
showMode();
checkServer().then((ok) => { serverReady = ok; });

// ---- Making the book ----
const AI_NOTE = {
  key_refused: 'Claude did not accept your key, so this book uses the templates. Check the key and save it again.',
  busy: 'Claude is busy right now, so this book uses the templates. Try again in a minute.',
  not_safe: 'Claude\'s text did not pass the check for young readers, so this book uses the templates.',
  unreachable: 'The story server could not be reached, so this book uses the templates.',
  bad_key: 'That Claude key does not look right, so this book uses the templates. Save it again.',
};
let current = null; // { input, book, html, printHtml, pages }

function fileName(ext) {
  const slug = (current?.book.childName || 'book').normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  return `storynest-${slug || 'book'}.${ext}`;
}
function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

$('book-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const btn = $('make-btn');
  if (btn.getAttribute('aria-busy') === 'true') return;
  const data = Object.fromEntries(new FormData(ev.target));
  for (const f of FIELDS) { const e = $(`${f}-error`); if (e) e.textContent = ''; $(f)?.removeAttribute?.('aria-invalid'); }
  $('make-status').textContent = '';
  let result = await makePreview(data);
  $('summary').hidden = result.ok;
  if (!result.ok) {
    for (const [f, msg] of Object.entries(result.errors)) {
      const e = $(`${f}-error`); if (e) e.textContent = `${cap(msg)}.`;
      $(f)?.setAttribute?.('aria-invalid', 'true');
    }
    $('summary').focus?.();
    return;
  }
  let note = '';
  if (mode() === 'claude') {
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = 'Claude is writing…';
    $('make-status').textContent = 'Claude is writing your story. This takes up to a minute, or about two if the free story server was asleep.';
    const story = await writeStory(Object.fromEntries(FIELDS.map((f) => [f, String(data[f] ?? '')])), keys.get());
    btn.removeAttribute('aria-busy');
    btn.textContent = 'Make my book';
    if (story.ok && story.source === 'anthropic') {
      const written = await makePreview(data, story.pages);
      if (written.ok && written.book.source === 'anthropic') result = written;
      else note = AI_NOTE.not_safe;
    } else {
      note = AI_NOTE[story.ok ? story.ai?.problem : story.error] || AI_NOTE.unreachable;
    }
  }
  current = { input: Object.fromEntries(FIELDS.map((f) => [f, String(data[f] ?? '')])), ...result, pages: result.book.source === 'anthropic' ? result.book.pages.map((p) => p.text) : null };
  $('make-status').textContent = note;
  $('preview').srcdoc = result.html;
  $('preview-wrap').hidden = false;
  $('keep').classList.remove('done');
  $('keep-status').textContent = '';
  $('keep-sub').textContent = result.book.source === 'anthropic'
    ? 'Story text written by Claude with your key. Free to keep, print and share.'
    : 'Free to keep, print and share.';
  $('download-pdf').hidden = !serverReady;
  $('print-book').classList.toggle('rose', !serverReady);
  $('print-book').classList.toggle('ghost', serverReady);
  $('preview-h').focus({ preventScroll: true });
  $('preview-wrap').scrollIntoView({ behavior: 'smooth' });
});

$('download-html').addEventListener('click', () => {
  if (!current) return;
  download(new Blob([current.html], { type: 'text/html;charset=utf-8' }), fileName('html'));
  $('keep').classList.add('done');
  $('keep-status').textContent = 'Downloaded. Open the file in any browser to read the book, even offline.';
});

$('print-book').addEventListener('click', () => {
  if (!current) return;
  // The print copy runs no scripts: the frame is sandboxed without allow-scripts.
  const frame = $('print-frame');
  frame.onload = () => {
    frame.onload = null;
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
      $('keep-status').textContent = 'In the print window, choose your printer, or "Save as PDF" to keep a PDF.';
    } catch {
      $('keep-status').textContent = 'This browser could not open the print window. Use "Download book" and print the file instead.';
    }
  };
  frame.srcdoc = current.printHtml;
});

$('download-pdf').addEventListener('click', async () => {
  if (!current) return;
  const btn = $('download-pdf');
  if (btn.getAttribute('aria-busy') === 'true') return;
  btn.setAttribute('aria-busy', 'true');
  btn.textContent = 'Making the PDF…';
  $('keep-status').textContent = 'Making your PDF. This takes a few seconds.';
  const pdf = await fetchPdf(current.input, current.pages);
  btn.removeAttribute('aria-busy');
  btn.textContent = 'Download PDF';
  if (pdf) {
    download(pdf, fileName('pdf'));
    $('keep').classList.add('done');
    $('keep-status').textContent = 'PDF downloaded: the cover and ten pages, ready to print.';
  } else {
    $('keep-status').textContent = 'The PDF could not be made right now. Try again, or use "Print or save as PDF".';
  }
});
