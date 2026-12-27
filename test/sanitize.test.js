import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateInput, ANIMALS, COLOURS, THEMES, LANGUAGES, PRONOUNS, LIMITS } from '../src/sanitize.js';

const good = {
  name: 'Mira', age: '5', pronoun: 'she', animal: 'fox', colour: 'teal',
  city: 'Puddlewick', theme: 'kindness', language: 'en',
};

test('accepts a well-formed input and normalises types', () => {
  const r = validateInput(good);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.equal(r.input.name, 'Mira');
  assert.equal(r.input.age, 5);
  assert.equal(r.input.language, 'en');
});

test('exposes the fixed option sets', () => {
  assert.deepEqual(PRONOUNS, ['she', 'he', 'they']);
  assert.deepEqual(LANGUAGES, ['en', 'te', 'hi']);
  assert.deepEqual(THEMES, ['kindness', 'courage', 'sharing']);
  assert.ok(ANIMALS.length >= 5);
  assert.ok(COLOURS.length >= 6);
});

test('trims and collapses whitespace in the name', () => {
  const r = validateInput({ ...good, name: '   Ravi    Teja  ' });
  assert.equal(r.ok, true);
  assert.equal(r.input.name, 'Ravi Teja');
});

test('accepts Telugu and Devanagari names (combining marks)', () => {
  assert.equal(validateInput({ ...good, name: 'అను' }).ok, true);
  assert.equal(validateInput({ ...good, name: 'आर्या' }).ok, true);
});

test('allows an apostrophe and hyphen in names', () => {
  const r = validateInput({ ...good, name: "Zoe-Anne D'Lima" });
  assert.equal(r.ok, true);
});

for (const bad of ['<b>Mira</b>', 'Mira<script>alert(1)</script>', 'Mi&ra', 'Mira"', '{{name}}', 'Mira/../x', 'a`b']) {
  test(`rejects markup or template characters in name: ${bad}`, () => {
    const r = validateInput({ ...good, name: bad });
    assert.equal(r.ok, false);
    assert.ok(r.errors.name);
  });
}

test('rejects empty and over-long names', () => {
  assert.equal(validateInput({ ...good, name: '   ' }).ok, false);
  assert.equal(validateInput({ ...good, name: 'x'.repeat(LIMITS.name + 1) }).ok, false);
  assert.equal(validateInput({ ...good, name: 'x'.repeat(LIMITS.name) }).ok, true);
});

test('rejects digits-only or control characters in name', () => {
  assert.equal(validateInput({ ...good, name: '12345' }).ok, false);
  assert.equal(validateInput({ ...good, name: 'Mi\u0000ra' }).ok, false);
});

test('rejects markup and over-long values in the city', () => {
  assert.equal(validateInput({ ...good, city: '<i>Town</i>' }).ok, false);
  assert.equal(validateInput({ ...good, city: 'y'.repeat(LIMITS.city + 1) }).ok, false);
});

test('rejects ages outside 2..10 and non-integers', () => {
  for (const age of ['1', '11', '4.5', 'five', '', '-3']) {
    assert.equal(validateInput({ ...good, age }).ok, false, `age ${age}`);
  }
  assert.equal(validateInput({ ...good, age: 2 }).ok, true);
  assert.equal(validateInput({ ...good, age: 10 }).ok, true);
});

test('rejects values outside the fixed option sets', () => {
  assert.ok(validateInput({ ...good, pronoun: 'xe' }).errors.pronoun);
  assert.ok(validateInput({ ...good, animal: 'dragon' }).errors.animal);
  assert.ok(validateInput({ ...good, colour: '#ff0000' }).errors.colour);
  assert.ok(validateInput({ ...good, theme: 'revenge' }).errors.theme);
  assert.ok(validateInput({ ...good, language: 'fr' }).errors.language);
});

test('option values are case-insensitive', () => {
  const r = validateInput({ ...good, pronoun: 'They', animal: 'FOX', language: 'TE' });
  assert.equal(r.ok, true);
  assert.equal(r.input.pronoun, 'they');
  assert.equal(r.input.language, 'te');
});

test('city is optional and defaults to a made-up town', () => {
  const r = validateInput({ ...good, city: '' });
  assert.equal(r.ok, true);
  assert.ok(r.input.city.length > 0);
});
