// StoryNest server. Two jobs, no accounts and no storage: every request regenerates the book.
//
// 1. Local form (the original tool):
//   GET /           form
//   GET /book?...   HTML preview
//   GET /book.pdf?  PDF download (cover + 10 pages)
//
// 2. JSON API for the static story maker (web/, e.g. on GitHub Pages) when it is pointed at this
//    server with web/config.js (apiBase). Hosted free on Render (render.yaml, see README):
//   GET  /api/health    { ok, pdf }   pdf is false when PDF_ENABLED=0 (the light image, no Chromium)
//   POST /api/book      JSON story fields -> { ok, source, pages, ai }   (Claude writes the text when the
//                       request carries the visitor's own key in the X-Anthropic-Key header)
//   POST /api/book.pdf  JSON story fields (+ optional pages from /api/book) -> application/pdf
//                       (503 pdf_off when PDF_ENABLED=0: the page then offers the browser's "Save as PDF")
//
// Keys: the X-Anthropic-Key header is used for that one request and then dropped. It is never logged,
// stored or sent back. Without it the book uses the templates. A server-wide ANTHROPIC_API_KEY is used
// only when USE_SERVER_KEY=1 (off by default), so a public demo never spends the owner's money.
//
// Binds to 127.0.0.1 unless HOST is set (the Docker images set HOST=0.0.0.0 and listen on $PORT, default 7860).

import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateBook, buildTemplateBook, acceptLlmPages } from './story.js';
import { renderBookHtml, escapeHtml } from './render.js';
import { templateProvider } from './providers/index.js';
import { createAnthropicProvider } from './providers/anthropic.js';
import { validateInput } from './sanitize.js';
import { ANIMALS, COLOURS, COLOUR_HEX, THEMES, LIMITS, DEFAULT_CITY } from './sanitize.js';
import fs from 'node:fs';
import { THEME_LABEL, THEME_HINT, LANG_LABEL, PRONOUN_LABEL } from './labels.js';
import os from 'node:os';

const FIELDS = ['name', 'age', 'pronoun', 'animal', 'colour', 'city', 'theme', 'language'];
const DEFAULTS = { name: '', age: '5', pronoun: 'they', animal: 'fox', colour: 'teal', city: '', theme: 'kindness', language: 'en' };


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
:root { color-scheme: light dark; --lapis: #1F2A63; --rose: #F290A8; --moon: #FFF3CF;
  --bg: light-dark(#FCF6F1, #151C44); --ink: light-dark(#1F2A63, #F3F1FF); --soft: light-dark(#4B5488, #BCC3EC);
  --line: light-dark(#DCCFCB, #3A4682); --field: light-dark(#FFFFFF, #10163A); --accent: light-dark(#B23A60, #F7A8BC);
  --sel-bg: light-dark(#1F2A63, #F290A8); --sel-ink: light-dark(#FFFFFF, #1F2A63); --focus: light-dark(#B23A60, #FFD3DF); --bad: light-dark(#A8123E, #FF9DB8);
  --display: Grandstander, "Baloo 2", "Segoe UI Variable Display", Bahnschrift, "Segoe UI", sans-serif; }
* { box-sizing: border-box; min-width: 0; }
body { margin: 0; background: var(--bg); color: var(--ink); font-family: Andika, "Segoe UI", "Noto Sans", "Nirmala UI", sans-serif; font-size: 17px; line-height: 1.6; }
:lang(te) { font-family: "Noto Sans Telugu", "Nirmala UI", Gautami, sans-serif; line-height: 1.7; }
:lang(hi) { font-family: "Noto Sans Devanagari", "Nirmala UI", Mangal, sans-serif; line-height: 1.7; }
.sky { background: var(--lapis) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cg fill='%23FFF3CF' opacity='.13'%3E%3Cpath d='M20 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z'/%3E%3Ccircle cx='86' cy='40' r='2'/%3E%3Ccircle cx='54' cy='96' r='1.6'/%3E%3C/g%3E%3C/svg%3E"); color: #FFFFFF; }
.sky .wrap { padding-top: 2rem; padding-bottom: 2.6rem; }
.brand { margin: 0 0 1.6rem; font-family: var(--display); font-weight: 800; font-size: 1.4rem; color: var(--moon); }
.brand::before { content: ""; display: inline-block; width: 0.85em; height: 0.85em; margin-right: 0.45em; border-radius: 50%; background: var(--moon); vertical-align: -0.08em; }
.wrap { max-width: 44rem; margin: 0 auto; padding: 2.4rem 1.25rem 4rem; }
h1 { font-family: var(--display); font-weight: 800; font-size: clamp(2.4rem, 7vw, 3.6rem); line-height: 1.02; margin: 0 0 0.6rem; color: var(--moon); }
.lede { font-size: 1.15rem; max-width: 34em; margin: 0; color: #E6E4F7; }
fieldset { border: 0; padding: 0; margin: 0 0 1.8rem; }
legend, .field > label { display: block; font-family: var(--display); font-weight: 800; font-size: 1.2rem; margin-bottom: 0.5rem; }
.hint { font-size: 0.92rem; margin: -0.3rem 0 0.6rem; color: var(--soft); }
input[type=text], input[type=number] { font: inherit; font-size: 18px; color: inherit; width: 100%; max-width: 26rem; min-height: 52px; padding: 0 16px; border: 2px solid var(--line); border-radius: 14px; background: var(--field); }
input[type=number] { max-width: 8rem; }
input[type=text]:focus-visible, input[type=number]:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; border-color: var(--accent); }
[aria-invalid="true"] { border-color: var(--bad); }
.field { margin-bottom: 1.8rem; }
.row { display: flex; flex-wrap: wrap; gap: 10px; }
.chip { position: relative; display: inline-flex; }
.chip input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
.chip span { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 18px; border: 2px solid var(--line); border-radius: 999px; background: var(--field); font-weight: 700; cursor: pointer; }
.chip input:checked + span { background: var(--sel-bg); border-color: var(--sel-bg); color: var(--sel-ink); }
.chip input:focus-visible + span { outline: 3px solid var(--focus); outline-offset: 2px; }
.swatch span { padding-left: 12px; }
.swatch span::before { content: ""; flex: none; width: 24px; height: 24px; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.55); }
.themes { display: grid; gap: 10px; }
.theme { display: flex; }
.theme span { display: block; width: 100%; border-radius: 16px; padding: 14px 16px; font-family: var(--display); font-size: 1.1rem; }
.theme small { display: block; margin-top: 4px; font: 400 0.92rem/1.45 Andika, "Segoe UI", sans-serif; color: var(--soft); }
.theme input:checked + span small { color: inherit; }
.note { font-size: 0.92rem; border-left: 4px solid var(--rose); padding: 0.2rem 0 0.2rem 0.8rem; margin: 0.8rem 0 0; color: var(--soft); }
.error { color: var(--bad); font-weight: 700; margin: 0.4rem 0 0; }
.summary { background: var(--field); border: 3px solid var(--bad); border-radius: 16px; padding: 0.8rem 1rem; margin-bottom: 2rem; font-weight: 700; }
button { font-family: var(--display); font-weight: 800; font-size: 1.25rem; min-height: 56px; padding: 0 2rem; border: 0; border-radius: 999px; background: var(--rose); color: var(--lapis); cursor: pointer; }
button:hover { background: #F7A6BA; }
button:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
</style>
</head>
<body>
<header class="sky"><div class="wrap">
<p class="brand">StoryNest</p>
<h1>Make a picture book</h1>
<p class="lede">Ten illustrated pages and a cover, starring your child and their favourite animal. Free, and nothing you type is stored.</p>
</div></header>
<main class="wrap">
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
  <fieldset><legend>Language</legend><div class="row">${radios('language', ['en', 'te', 'hi'], v.language, (o) => (o === 'en' ? LANG_LABEL[o] : LANG_LABEL[o].replace(/^(\S+)/, `<span lang="${o}">$1</span>`)))}</div>
    <p class="note">Telugu and Hindi books are draft translations that have not yet been checked by a native speaker.</p>${err('language')}</fieldset>
  <button type="submit">Make the book</button>
</form>
</main>
</body>
</html>
`;
}

const PAGE_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'self'";
const MAX_BODY = 16 * 1024;
const MAX_PDF_JOBS = 2;

// Origins allowed to call the JSON API from a browser: the GitHub Pages site and local development.
// ALLOWED_ORIGINS (comma-separated) adds more, e.g. a fork's Pages address.
const DEFAULT_ORIGINS = ['https://surathdurgaprasad.github.io'];
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;

export function allowedOrigin(origin, env = process.env) {
  if (!origin) return null;
  const extra = String(env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);
  return DEFAULT_ORIGINS.includes(origin) || extra.includes(origin) || LOCAL_ORIGIN.test(origin) ? origin : null;
}

function corsHeaders(req, env) {
  const origin = allowedOrigin(req.headers.origin, env);
  if (!origin) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Anthropic-Key',
    'Access-Control-Expose-Headers': 'Content-Disposition',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
}

function send(res, status, type, body, extra = {}) {
  res.writeHead(status, { 'Content-Type': type, 'Connection': 'close', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': PAGE_CSP, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', ...extra });
  res.end(body);
}

const sendJson = (res, status, data, extra) => send(res, status, 'application/json; charset=utf-8', JSON.stringify(data), extra);

/** The visitor's key from the X-Anthropic-Key header: '' when absent, null when present but malformed. */
export function keyFromRequest(req) {
  const raw = req.headers['x-anthropic-key'];
  if (raw === undefined) return '';
  const key = String(Array.isArray(raw) ? raw[0] : raw).trim();
  if (!key) return '';
  return /^[\x21-\x7E]{20,300}$/.test(key) ? key : null;
}

/**
 * Which story writer serves this request:
 *   visitor's key in the header -> Claude with that key, for this request only
 *   no header + USE_SERVER_KEY=1 + ANTHROPIC_API_KEY -> Claude with the server's key (self-hosting)
 *   otherwise -> the templates
 */
export function providerForRequest(key, env = process.env, { clientFactory } = {}) {
  const model = env.STORYNEST_MODEL || undefined;
  if (key) return createAnthropicProvider({ apiKey: key, model, clientFactory });
  if (env.USE_SERVER_KEY === '1' && env.ANTHROPIC_API_KEY) return createAnthropicProvider({ apiKey: env.ANTHROPIC_API_KEY, model, clientFactory });
  return templateProvider;
}

// Records why Claude did not write a book, as a short code only (never the error text, which the
// visitor's browser does not need and which we do not want to echo).
function watchProvider(provider) {
  const seen = { problem: null };
  return {
    seen,
    provider: {
      id: provider.id,
      async generatePages(input) {
        try {
          const pages = await provider.generatePages(input);
          if (!pages) seen.problem = 'no_text';
          return pages;
        } catch (e) {
          const status = Number(e?.status);
          seen.problem = status === 401 || status === 403 ? 'key_refused' : status === 429 ? 'busy' : status === 400 ? 'request_refused' : 'unavailable';
          throw e;
        }
      },
    },
  };
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size <= MAX_BODY) chunks.push(c); // past the limit: keep reading, keep nothing
    });
    req.on('end', () => {
      if (size > MAX_BODY) return reject(Object.assign(new Error('too large'), { code: 413 }));
      try {
        const data = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('not an object');
        resolve(data);
      } catch { reject(Object.assign(new Error('bad json'), { code: 400 })); }
    });
    req.on('error', reject);
  });
}

const fieldsOf = (data) => Object.fromEntries(FIELDS.map((f) => [f, data[f] === undefined || data[f] === null ? '' : String(data[f])]));

async function defaultRenderPdf(html, file) {
  const { renderPdf } = await import('./pdf.js'); // loads Playwright only when a PDF is asked for
  return renderPdf(html, file);
}

async function pdfBytes(book, renderPdf) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'storynest-'));
  try {
    const tmp = path.join(dir, 'book.pdf');
    await renderPdf(renderBookHtml(book, { mode: 'print' }), tmp);
    return fs.readFileSync(tmp);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * @param {{ env?: object, renderPdf?: Function, clientFactory?: Function }} opts
 *   renderPdf and clientFactory are for tests (no Chromium, no network).
 */
export function createServer({ env = process.env, renderPdf = defaultRenderPdf, clientFactory } = {}) {
  let pdfJobs = 0;
  // PDF_ENABLED=0: no Chromium in this image (Dockerfile.light, used on Render's free 512 MB plan).
  const pdfOn = env.PDF_ENABLED !== '0';
  const PDF_OFF = 'This server does not make PDFs. Use "Print or save as PDF" in your browser instead.';
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    try {
      if (url.pathname.startsWith('/api/')) {
        const cors = corsHeaders(req, env);
        if (req.method === 'OPTIONS') { res.writeHead(204, { ...cors, 'Content-Length': '0' }); return res.end(); }
        if (url.pathname === '/api/health' && req.method === 'GET') return sendJson(res, 200, { ok: true, pdf: pdfOn }, cors);
        if (url.pathname !== '/api/book' && url.pathname !== '/api/book.pdf') return sendJson(res, 404, { ok: false, error: 'not_found' }, cors);
        if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method_not_allowed' }, { ...cors, Allow: 'POST, OPTIONS' });
        let data;
        try { data = await readJson(req); } catch (e) { return sendJson(res, e.code === 413 ? 413 : 400, { ok: false, error: e.code === 413 ? 'too_large' : 'bad_json' }, cors); }
        const raw = fieldsOf(data);

        if (url.pathname === '/api/book') {
          const key = keyFromRequest(req);
          if (key === null) return sendJson(res, 400, { ok: false, error: 'bad_key', message: 'That Claude API key does not look right. Check it and save it again.' }, cors);
          const chosen = providerForRequest(key, env, { clientFactory });
          const watched = watchProvider(chosen);
          let book;
          try {
            book = await generateBook(raw, { provider: watched.provider });
          } catch (e) {
            if (!e.errors) throw e;
            return sendJson(res, 400, { ok: false, errors: e.errors }, cors);
          }
          const tried = chosen.id !== 'template';
          const problem = tried && book.source === 'template' ? (watched.seen.problem || 'not_safe') : null;
          return sendJson(res, 200, { ok: true, source: book.source, pages: book.pages.map((p) => p.text), ai: { tried, problem } }, cors);
        }

        // /api/book.pdf: never calls Claude. Pages written earlier by /api/book are used only if they pass
        // the same checks as Claude's text (10 safe pages naming the child); otherwise the templates are used.
        const v = validateInput(raw);
        if (!v.ok) return sendJson(res, 400, { ok: false, errors: v.errors }, cors);
        const book = buildTemplateBook(v.input);
        const pages = Array.isArray(data.pages) ? data.pages.map((t) => (typeof t === 'string' ? t.trim() : t)) : null;
        if (pages && acceptLlmPages(pages, v.input)) {
          book.pages = book.pages.map((p, i) => ({ ...p, text: pages[i] }));
          book.source = 'anthropic';
        }
        if (!pdfOn) return sendJson(res, 503, { ok: false, error: 'pdf_off', message: PDF_OFF }, cors);
        if (pdfJobs >= MAX_PDF_JOBS) return sendJson(res, 503, { ok: false, error: 'busy', message: 'The book printer is busy. Try again in a minute.' }, { ...cors, 'Retry-After': '30' });
        pdfJobs++;
        try {
          const bytes = await pdfBytes(book, renderPdf);
          return send(res, 200, 'application/pdf', bytes, { ...cors, 'Content-Disposition': 'attachment; filename="storynest-book.pdf"' });
        } finally {
          pdfJobs--;
        }
      }

      const raw = Object.fromEntries(FIELDS.map((f) => [f, url.searchParams.get(f) ?? '']));
      if (req.method !== 'GET') return send(res, 405, 'text/plain; charset=utf-8', 'Method not allowed');
      if (url.pathname === '/') return send(res, 200, 'text/html; charset=utf-8', renderFormHtml());
      if (url.pathname === '/book' || url.pathname === '/book.pdf') {
        let book;
        try {
          // The form cannot carry a visitor's key, so it uses the templates unless USE_SERVER_KEY=1.
          book = await generateBook(raw, { provider: providerForRequest('', env, { clientFactory }) });
        } catch (e) {
          if (!e.errors) throw e;
          return send(res, 400, 'text/html; charset=utf-8', renderFormHtml(raw, e.errors));
        }
        if (url.pathname === '/book') {
          return send(res, 200, 'text/html; charset=utf-8', renderBookHtml(book, { pdfHref: pdfOn ? `/book.pdf?${url.searchParams}` : undefined, formHref: '/' }));
        }
        if (!pdfOn) return send(res, 503, 'text/plain; charset=utf-8', PDF_OFF);
        if (pdfJobs >= MAX_PDF_JOBS) return send(res, 503, 'text/plain; charset=utf-8', 'The book printer is busy. Try again in a minute.', { 'Retry-After': '30' });
        pdfJobs++;
        try {
          const bytes = await pdfBytes(book, renderPdf);
          return send(res, 200, 'application/pdf', bytes, { 'Content-Disposition': 'attachment; filename="storynest-book.pdf"' });
        } finally {
          pdfJobs--;
        }
      }
      return send(res, 404, 'text/plain; charset=utf-8', 'Not found');
    } catch {
      // No details: an error object could carry request data.
      if (res.headersSent) return res.destroy();
      return send(res, 500, 'text/plain; charset=utf-8', 'The book could not be made. Try again, or use the templates.');
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const port = Number(process.env.PORT) || 5178;
  const host = process.env.HOST || '127.0.0.1';
  createServer().listen(port, host, () => console.log(`storynest running at http://${host}:${port}/  (Ctrl+C to stop)`));
}
