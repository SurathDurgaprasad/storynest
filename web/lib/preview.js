// Builds a book in the browser with the same engine as the CLI (src/story.js + src/render.js).
// Paths are relative to the built site (scripts/build-site.js copies src/ next to this folder).
import { generateBook, acceptLlmPages } from '../src/story.js';
import { renderBookHtml } from '../src/render.js';

export const FIELDS = ['name', 'age', 'pronoun', 'animal', 'colour', 'city', 'theme', 'language'];

/**
 * -> { ok: true, book, html, printHtml } or { ok: false, errors: { field: message } }
 * `pages` (optional) is story text from the story server; it is used only if it passes the same checks
 * as on the server (10 safe pages naming the child), otherwise the templates are used.
 */
export async function makePreview(raw, pages) {
  const input = Object.fromEntries(FIELDS.map((f) => [f, String(raw[f] ?? '')]));
  let book;
  try {
    book = await generateBook(input); // template provider: no network
  } catch (e) {
    if (e && e.errors) return { ok: false, errors: e.errors };
    throw e;
  }
  const clean = Array.isArray(pages) ? pages.map((t) => (typeof t === 'string' ? t.trim() : t)) : null;
  if (clean && acceptLlmPages(clean, { name: book.childName })) {
    book.pages = book.pages.map((p, i) => ({ ...p, text: clean[i] }));
    book.source = 'anthropic';
  }
  return { ok: true, book, html: renderBookHtml(book, { mode: 'preview' }), printHtml: renderBookHtml(book, { mode: 'print' }) };
}
