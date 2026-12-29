// Builds a book preview in the browser with the same engine as the CLI (src/story.js + src/render.js).
// Paths are relative to the built site (scripts/build-site.js copies src/ next to this folder).
import { generateBook } from '../src/story.js';
import { renderBookHtml } from '../src/render.js';

export const FIELDS = ['name', 'age', 'pronoun', 'animal', 'colour', 'city', 'theme', 'language'];

/** -> { ok: true, html, book } or { ok: false, errors: { field: message } } */
export async function makePreview(raw) {
  const input = Object.fromEntries(FIELDS.map((f) => [f, String(raw[f] ?? '')]));
  try {
    const book = await generateBook(input); // template provider: no network, nothing leaves the page
    return { ok: true, book, html: renderBookHtml(book, { mode: 'preview' }) };
  } catch (e) {
    if (e && e.errors) return { ok: false, errors: e.errors };
    throw e;
  }
}
