import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderBookHtml, escapeHtml } from '../src/render.js';
import { buildTemplateBook } from '../src/story.js';

const base = { name: 'Mira', age: 5, pronoun: 'she', animal: 'fox', colour: 'teal', city: 'Puddlewick', theme: 'kindness', language: 'en' };

const count = (s, re) => (s.match(re) || []).length;

test('escapeHtml escapes the five HTML-significant characters', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
});

test('the HTML has one cover and exactly 10 story pages', () => {
  const html = renderBookHtml(buildTemplateBook(base));
  assert.equal(count(html, /class="sheet cover"/g), 1);
  assert.equal(count(html, /class="sheet story"/g), 10);
});

test('the name is escaped in the HTML output', () => {
  const html = renderBookHtml(buildTemplateBook({ ...base, name: "Zoe D'Lima" }));
  assert.ok(html.includes('Zoe D&#39;Lima'));
  assert.ok(!html.includes("Zoe D'Lima"));
});

test('markup smuggled into a book object is escaped, never rendered', () => {
  const book = buildTemplateBook(base);
  book.cover.title = '<img src=x onerror=alert(1)>';
  book.pages[0].text = '<script>alert(1)</script>';
  const html = renderBookHtml(book);
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('<script>alert(1)'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('the HTML sets the document language', () => {
  assert.match(renderBookHtml(buildTemplateBook({ ...base, language: 'te' })), /<html lang="te"/);
  assert.match(renderBookHtml(buildTemplateBook({ ...base, language: 'hi' })), /<html lang="hi"/);
  assert.match(renderBookHtml(buildTemplateBook(base)), /<html lang="en"/);
});

test('Telugu and Hindi previews show a visible draft-translation banner; English does not', () => {
  for (const language of ['te', 'hi']) {
    const html = renderBookHtml(buildTemplateBook({ ...base, language }));
    assert.match(html, /class="draft-banner"/);
    assert.match(html, /Draft translation/);
  }
  assert.doesNotMatch(renderBookHtml(buildTemplateBook(base)), /class="draft-banner"/);
});

test('print mode omits the banner and screen chrome', () => {
  const html = renderBookHtml(buildTemplateBook({ ...base, language: 'te' }), { mode: 'print' });
  assert.doesNotMatch(html, /class="draft-banner"/);
  assert.match(html, /@page/);
});

test('fonts are local: Noto and Nirmala UI in the stack, no remote font URLs', () => {
  const html = renderBookHtml(buildTemplateBook({ ...base, language: 'hi' }));
  assert.match(html, /Noto Sans Devanagari/);
  assert.match(html, /Noto Sans Telugu/);
  assert.match(html, /Nirmala UI/);
  assert.doesNotMatch(html, /https?:\/\/fonts\./);
  assert.doesNotMatch(html, /<link[^>]+stylesheet[^>]+http/);
});

test('every page includes its inline SVG illustration', () => {
  const html = renderBookHtml(buildTemplateBook(base));
  assert.equal(count(html, /<svg /g), 11);
});
