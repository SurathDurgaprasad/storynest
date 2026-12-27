// Local-only preview server (binds to 127.0.0.1). No accounts, no storage:
// every request regenerates the book from the query string.
//   GET /           form
//   GET /book?...   HTML preview
//   GET /book.pdf?  PDF download (cover + 10 pages)

import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateBook } from './story.js';
import { renderBookHtml, escapeHtml } from './render.js';
import { renderPdf } from './pdf.js';
import { selectProvider } from './providers/index.js';
import { ANIMALS, COLOURS, COLOUR_HEX, THEMES, LIMITS, DEFAULT_CITY } from './sanitize.js';
import fs from 'node:fs';
import os from 'node:os';

const FIELDS = ['name', 'age', 'pronoun', 'animal', 'colour', 'city', 'theme', 'language'];
const DEFAULTS = { name: '', age: '5', pronoun: 'they', animal: 'fox', colour: 'teal', city: '', theme: 'kindness', language: 'en' };

const THEME_LABEL = { kindness: 'Kindness', courage: 'Courage', sharing: 'Sharing' };
const THEME_HINT = {
  kindness: 'A stuck kite, a dropped basket of mangoes and a new friend at school.',
  courage: 'Crossing the stepping stones to help a friend find the way home.',
  sharing: 'A new paint box, a blank page and a picnic for everyone.',
};
const LANG_LABEL = { en: 'English', te: 'తెలుగు Telugu', hi: 'हिन्दी Hindi' };
const PRONOUN_LABEL = { she: 'she / her', he: 'he / him', they: 'they / them' };

function radios(name, options, current, label = (o) => o, extra = () => '') {
  return options.map((o) => `<label class="chip"><input type="radio" name="${name}" value="${o}"${o === current ? ' checked' : ''}><span${extra(o)}>${label(o)}</span></label>`).join('');
}

export function renderFormHtml(values = DEFAULTS, errors = {}) {
  const v = { ...DEFAULTS, ...values };
  const err = (f) => (errors[f] ? `<p class="error" id="${f}-error">${escapeHtml(errors[f])}</p>` : '');
  const inv = (f) => (errors[f] ? ` aria-invalid="true" aria-describedby="${f}-error"` : '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>storynest: make a picture book</title>
<style>
:root { --ink: #22305E; --paper: #F3F7F4; --sun: #F4C430; --berry: #A62C5B; --line: #C9D6E3; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: Bahnschrift, "Segoe UI", "Nirmala UI", sans-serif; font-size: 17px; line-height: 1.5; }
.wrap { max-width: 44rem; margin: 0 auto; padding: 3rem 1.25rem 4rem; }
h1 { font-weight: 700; font-stretch: 87.5%; font-size: clamp(2.4rem, 7vw, 3.6rem); line-height: 1; margin: 0 0 0.6rem; }
.lede { font-family: "Sitka Text", Cambria, Georgia, serif; font-size: 1.1rem; max-width: 34em; margin: 0 0 2.5rem; }
fieldset { border: 0; padding: 0; margin: 0 0 1.8rem; }
legend, .field > label { display: block; font-weight: 700; margin-bottom: 0.5rem; }
.hint { font-size: 0.9rem; margin: -0.3rem 0 0.6rem; opacity: 0.8; }
input[type=text], input[type=number] { font: inherit; color: inherit; width: 100%; max-width: 22rem; padding: 0.65rem 0.8rem; border: 2px solid var(--line); border-radius: 8px; background: #FFFFFF; }
input[type=number] { max-width: 7rem; }
input[type=text]:focus-visible, input[type=number]:focus-visible { outline: none; border-color: var(--ink); box-shadow: 0 0 0 3px var(--sun); }
.field { margin-bottom: 1.8rem; }
.row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.chip { position: relative; }
.chip input { position: absolute; opacity: 0; inset: 0; margin: 0; }
.chip span { display: inline-block; padding: 0.5rem 0.95rem; border: 2px solid var(--line); border-radius: 999px; background: #FFFFFF; cursor: pointer; }
.chip input:checked + span { background: var(--ink); border-color: var(--ink); color: #FFFFFF; }
.chip input:focus-visible + span { box-shadow: 0 0 0 3px var(--sun); }
.swatch span { padding-left: 2.2rem; }
.swatch span::before { content: ""; position: absolute; left: 0.6rem; top: 50%; width: 1.1rem; height: 1.1rem; margin-top: -0.55rem; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.6); }
.themes { display: grid; gap: 0.6rem; }
.theme span { display: block; border-radius: 12px; padding: 0.8rem 1rem; }
.theme small { display: block; font-family: "Sitka Text", Cambria, Georgia, serif; font-size: 0.92rem; opacity: 0.85; }
.note { font-size: 0.9rem; border-left: 4px solid var(--berry); padding: 0.2rem 0 0.2rem 0.8rem; margin: 0.6rem 0 0; }
.error { color: var(--berry); font-weight: 700; margin: 0.4rem 0 0; }
.summary { background: #FFFFFF; border: 2px solid var(--berry); border-radius: 10px; padding: 0.8rem 1rem; margin-bottom: 2rem; }
button { font: inherit; font-weight: 700; font-size: 1.1rem; padding: 0.85rem 1.6rem; border: 0; border-radius: 999px; background: var(--ink); color: #FFFFFF; cursor: pointer; }
button:hover { background: #31437F; }
button:focus-visible { outline: 3px solid var(--sun); outline-offset: 3px; }
</style>
</head>
<body>
<main class="wrap">
<h1>Make a picture book</h1>
<p class="lede">Ten illustrated pages and a cover, starring your child and their favourite animal. Everything stays on this computer.</p>
${Object.keys(errors).length ? '<div class="summary" role="alert">Some answers need a change before the book can be made. They are marked below.</div>' : ''}
<form action="/book" method="get" novalidate>
  <div class="field"><label for="name">Child's first name</label>
    <input type="text" id="name" name="name" maxlength="${LIMITS.name}" autocomplete="off" value="${escapeHtml(v.name)}"${inv('name')} required>${err('name')}</div>
  <div class="field"><label for="age">Age</label>
    <input type="number" id="age" name="age" min="${LIMITS.minAge}" max="${LIMITS.maxAge}" value="${escapeHtml(v.age)}"${inv('age')}>${err('age')}</div>
  <fieldset><legend>Pronouns used in the story</legend><div class="row">${radios('pronoun', ['she', 'he', 'they'], v.pronoun, (o) => PRONOUN_LABEL[o])}</div>${err('pronoun')}</fieldset>
  <fieldset><legend>Favourite animal</legend><div class="row">${radios('animal', ANIMALS, v.animal, (o) => o.charAt(0).toUpperCase() + o.slice(1))}</div>${err('animal')}</fieldset>
  <fieldset><legend>Favourite colour</legend><div class="row">${COLOURS.map((c) => `<label class="chip swatch"><input type="radio" name="colour" value="${c}"${c === v.colour ? ' checked' : ''}><span style="--c:${COLOUR_HEX[c]}">${c.charAt(0).toUpperCase() + c.slice(1)}</span></label>`).join('')}</div>${err('colour')}</fieldset>
  <div class="field"><label for="city">Home town</label><p class="hint">A real or made-up place. Left empty, the story happens in ${DEFAULT_CITY}.</p>
    <input type="text" id="city" name="city" maxlength="${LIMITS.city}" autocomplete="off" value="${escapeHtml(v.city)}"${inv('city')}>${err('city')}</div>
  <fieldset><legend>What the story is about</legend><div class="themes">${THEMES.map((t) => `<label class="chip theme"><input type="radio" name="theme" value="${t}"${t === v.theme ? ' checked' : ''}><span>${THEME_LABEL[t]}<small>${THEME_HINT[t]}</small></span></label>`).join('')}</div>${err('theme')}</fieldset>
  <fieldset><legend>Language</legend><div class="row">${radios('language', ['en', 'te', 'hi'], v.language, (o) => LANG_LABEL[o])}</div>
    <p class="note">Telugu and Hindi books are draft translations that have not yet been checked by a native speaker.</p>${err('language')}</fieldset>
  <button type="submit">Make the book</button>
</form>
</main>
</body>
</html>
`;
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'Connection': 'close', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'self'" });
  res.end(body);
}

export function createServer({ env = process.env } = {}) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const raw = Object.fromEntries(FIELDS.map((f) => [f, url.searchParams.get(f) ?? '']));
    try {
      if (req.method !== 'GET') return send(res, 405, 'text/plain; charset=utf-8', 'Method not allowed');
      if (url.pathname === '/') return send(res, 200, 'text/html; charset=utf-8', renderFormHtml());
      if (url.pathname === '/book' || url.pathname === '/book.pdf') {
        let book;
        try {
          book = await generateBook(raw, { provider: selectProvider(env) });
        } catch (e) {
          if (!e.errors) throw e;
          return send(res, 400, 'text/html; charset=utf-8', renderFormHtml(raw, e.errors));
        }
        if (url.pathname === '/book') {
          return send(res, 200, 'text/html; charset=utf-8', renderBookHtml(book, { pdfHref: `/book.pdf?${url.searchParams}`, formHref: '/' }));
        }
        const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'storynest-')), 'book.pdf');
        await renderPdf(renderBookHtml(book, { mode: 'print' }), tmp);
        const bytes = fs.readFileSync(tmp);
        fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
        res.setHeader('Content-Disposition', 'attachment; filename="storynest-book.pdf"');
        return send(res, 200, 'application/pdf', bytes);
      }
      return send(res, 404, 'text/plain; charset=utf-8', 'Not found');
    } catch (e) {
      return send(res, 500, 'text/plain; charset=utf-8', 'The book could not be made. Check the server log.');
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.env.PORT) || 5178;
  createServer().listen(port, '127.0.0.1', () => console.log(`storynest running at http://127.0.0.1:${port}/  (Ctrl+C to stop)`));
}
