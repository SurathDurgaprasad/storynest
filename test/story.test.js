import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTemplateBook, generateBook, PAGE_COUNT } from '../src/story.js';
import { THEME_TEMPLATES } from '../src/templates/index.js';
import { ANIMALS, COLOURS, THEMES, LANGUAGES, PRONOUNS } from '../src/sanitize.js';
import { BANNED_WORDS } from '../src/safety.js';

const base = { name: 'Mira', age: 5, pronoun: 'she', animal: 'fox', colour: 'teal', city: 'Puddlewick', theme: 'kindness', language: 'en' };

const allCombos = [];
for (const theme of THEMES) for (const language of LANGUAGES) for (const pronoun of PRONOUNS) {
  allCombos.push({ ...base, theme, language, pronoun });
}

test('PAGE_COUNT is 10', () => assert.equal(PAGE_COUNT, 10));

test('every theme x language x pronoun yields exactly 10 story pages plus a cover', () => {
  for (const input of allCombos) {
    const book = buildTemplateBook(input);
    assert.equal(book.pages.length, 10, `${input.theme}/${input.language}/${input.pronoun}`);
    assert.ok(book.cover && book.cover.title, 'cover title');
    book.pages.forEach((p, i) => {
      assert.equal(p.number, i + 1);
      assert.ok(p.text.trim().length > 10);
      assert.ok(p.scene, 'page has a scene');
    });
  }
});

test('every theme has templates for all three languages', () => {
  for (const theme of THEMES) {
    const t = THEME_TEMPLATES[theme];
    assert.ok(t, theme);
    assert.equal(t.pages.length, 10);
    for (const lang of LANGUAGES) {
      assert.ok(t.title[lang], `${theme} title ${lang}`);
      for (const p of t.pages) assert.ok(p[lang], `${theme} page ${lang}`);
    }
  }
});

test('the child name appears on the cover and on most pages, in every language', () => {
  for (const input of allCombos) {
    const book = buildTemplateBook({ ...input, name: 'Zuzu' });
    assert.ok(book.cover.title.includes('Zuzu') || book.cover.subtitle.includes('Zuzu'));
    const withName = book.pages.filter((p) => p.text.includes('Zuzu')).length;
    assert.ok(withName >= 6, `${input.theme}/${input.language}: name on ${withName} pages`);
  }
});

test('no unresolved template tokens remain', () => {
  for (const input of allCombos) for (const animal of ANIMALS) {
    const book = buildTemplateBook({ ...input, animal });
    for (const t of [book.cover.title, book.cover.subtitle, ...book.pages.map((p) => p.text)]) {
      assert.doesNotMatch(t, /[{}|]/, `${input.theme}/${input.language}/${animal}: ${t}`);
    }
  }
});

test('the city, animal and colour are woven into the story', () => {
  const book = buildTemplateBook({ ...base, city: 'Mangoville', animal: 'elephant', colour: 'purple' });
  const all = book.pages.map((p) => p.text).join(' ');
  assert.match(all, /Mangoville/);
  assert.match(all, /elephant/i);
  assert.match(all, /purple/i);
});

// --- Pronoun consistency -------------------------------------------------
const EN_FORBIDDEN = {
  she: /\b(he|him|his|himself|they|them|their|theirs|themself)\b/i,
  he: /\b(she|her|hers|herself|they|them|their|theirs|themself)\b/i,
  they: /\b(she|her|hers|herself|he|him|his|himself)\b/i,
};
const EN_REQUIRED = { she: /\b(she|her)\b/i, he: /\b(he|him|his)\b/i, they: /\b(they|them|their)\b/i };

test('English pronouns are consistent with the chosen pronoun', () => {
  for (const theme of THEMES) for (const pronoun of PRONOUNS) {
    const book = buildTemplateBook({ ...base, theme, pronoun });
    const all = book.pages.map((p) => p.text).join(' ');
    assert.doesNotMatch(all, EN_FORBIDDEN[pronoun], `${theme}/${pronoun}`);
    assert.match(all, EN_REQUIRED[pronoun], `${theme}/${pronoun}`);
  }
});

test('English "they" uses plural verb agreement', () => {
  for (const theme of THEMES) {
    const all = buildTemplateBook({ ...base, theme, pronoun: 'they' }).pages.map((p) => p.text).join(' ');
    assert.doesNotMatch(all, /\b[Tt]hey (was|is|has)\b/, theme);
  }
});

const TE_WORDS = { she: ['ఆమె'], he: ['అతను', 'అతని', 'అతన్ని'], they: ['వారు', 'వారి', 'వారిని'] };
const HI_WORDS = { sg: [/उनका|उनकी|उनके|उन्हें|उन्होंने|\bवे\b/u], they: [/उसका|उसकी|उसके|उसे|उसने|वह /u] };

test('Telugu pronouns are consistent with the chosen pronoun', () => {
  for (const theme of THEMES) for (const pronoun of PRONOUNS) {
    const all = buildTemplateBook({ ...base, theme, pronoun, language: 'te' }).pages.map((p) => p.text).join(' ');
    for (const other of PRONOUNS.filter((x) => x !== pronoun)) {
      for (const w of TE_WORDS[other]) assert.ok(!all.includes(w), `${theme}/${pronoun} contains ${w}`);
    }
    assert.ok(TE_WORDS[pronoun].some((w) => all.includes(w)), `${theme}/${pronoun} uses its pronoun`);
  }
});

test('Hindi pronouns are consistent with the chosen pronoun', () => {
  for (const theme of THEMES) for (const pronoun of PRONOUNS) {
    const all = buildTemplateBook({ ...base, theme, pronoun, language: 'hi' }).pages.map((p) => p.text).join(' ');
    const forbidden = pronoun === 'they' ? HI_WORDS.they : HI_WORDS.sg;
    for (const re of forbidden) assert.doesNotMatch(all, re, `${theme}/${pronoun}`);
  }
});

test('gendered verb branches in Telugu/Hindi follow the chosen pronoun', () => {
  // Template syntax {p:she|he|they}: the rendered text for pronoun i must contain
  // branch i and must not contain a different branch that is not part of branch i.
  for (const theme of THEMES) for (const lang of ['te', 'hi']) {
    THEME_TEMPLATES[theme].pages.forEach((page, idx) => {
      const tokens = [...page[lang].matchAll(/\{p:([^}]*)\}/g)].map((m) => m[1].split('|'));
      PRONOUNS.forEach((pronoun, i) => {
        const text = buildTemplateBook({ ...base, theme, pronoun, language: lang }).pages[idx].text;
        for (const branches of tokens) {
          assert.equal(branches.length, 3, `${theme}/${lang} p${idx + 1} token needs 3 branches`);
          assert.ok(text.includes(branches[i]), `${theme}/${lang} p${idx + 1} ${pronoun} missing ${branches[i]}`);
          branches.forEach((b, j) => {
            if (j !== i && b && !branches[i].includes(b) && !b.includes(branches[i])) {
              assert.ok(!text.includes(b), `${theme}/${lang} p${idx + 1} ${pronoun} contains ${b}`);
            }
          });
        }
      });
    });
  }
});

// --- Age-appropriateness -------------------------------------------------
test('English templates contain no words from the unsafe list', () => {
  for (const theme of THEMES) for (const animal of ANIMALS) for (const colour of COLOURS) {
    const all = buildTemplateBook({ ...base, theme, animal, colour }).pages.map((p) => p.text).join(' ').toLowerCase();
    for (const w of BANNED_WORDS) assert.doesNotMatch(all, new RegExp(`\\b${w}\\b`), `${theme}: ${w}`);
  }
});

test('pages are short enough for a picture book (<= 320 chars)', () => {
  for (const input of allCombos) {
    for (const p of buildTemplateBook(input).pages) assert.ok(p.text.length <= 320, `${input.theme}/${input.language}: ${p.text.length}`);
  }
});

test('the template book is deterministic', () => {
  assert.deepEqual(buildTemplateBook(base), buildTemplateBook(base));
});

test('Telugu and Hindi books are flagged as draft translations, English is not', () => {
  assert.equal(buildTemplateBook({ ...base, language: 'en' }).draftTranslation, false);
  assert.equal(buildTemplateBook({ ...base, language: 'te' }).draftTranslation, true);
  assert.equal(buildTemplateBook({ ...base, language: 'hi' }).draftTranslation, true);
});

test('generateBook defaults to the template provider', async () => {
  const book = await generateBook(base);
  assert.equal(book.source, 'template');
  assert.deepEqual(book.pages, buildTemplateBook(base).pages);
});

test('generateBook validates raw input and throws on bad input', async () => {
  await assert.rejects(() => generateBook({ ...base, name: '<img src=x>' }), /name/i);
});
