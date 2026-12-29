import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { translatableStrings } from '../src/templates/index.js';
import { buildNativeReviewMarkdown } from '../scripts/native-review.js';

const doc = fs.readFileSync(new URL('../NATIVE_REVIEW.md', import.meta.url), 'utf8');

test('translatableStrings lists Telugu and Hindi entries with English meanings', () => {
  const list = translatableStrings();
  assert.ok(list.length >= 60);
  for (const s of list) {
    assert.ok(['te', 'hi'].includes(s.lang));
    assert.ok(s.text && s.english && s.id, JSON.stringify(s));
  }
});

test('NATIVE_REVIEW.md is up to date with the templates', () => {
  assert.equal(doc, buildNativeReviewMarkdown(), 'run: npm run native-review');
});

test('every Telugu and Hindi string is listed with its English meaning and review status', () => {
  for (const s of translatableStrings()) {
    assert.ok(doc.includes(s.text.replace(/\|/g, '\\|')), `missing ${s.id}`);
    const row = doc.split('\n').find((l) => l.includes(`| ${s.id} |`));
    assert.ok(row, `row for ${s.id}`);
    assert.ok(row.includes('needs native-speaker review'), s.id);
  }
});
