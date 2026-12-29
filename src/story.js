// Turns validated input into a book object: a cover plus exactly 10 pages.

import { validateInput, PRONOUNS } from './sanitize.js';
import { THEME_TEMPLATES, ANIMAL_NAMES, COLOUR_NAMES, UI_STRINGS } from './templates/index.js';
import { checkPageText } from './safety.js';
import { templateProvider } from './providers/index.js';

export const PAGE_COUNT = 10;

const EN_PRONOUNS = {
  she: { they: 'she', them: 'her', their: 'her', was: 'was', is: 'is', has: 'has' },
  he: { they: 'he', them: 'him', their: 'his', was: 'was', is: 'is', has: 'has' },
  they: { they: 'they', them: 'them', their: 'their', was: 'were', is: 'are', has: 'have' },
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function tokenValues(input) {
  const lang = input.language;
  const animal = ANIMAL_NAMES[input.animal];
  const pr = EN_PRONOUNS[input.pronoun];
  return {
    name: input.name,
    city: input.city,
    age: String(input.age),
    colour: COLOUR_NAMES[input.colour][lang],
    animal: animal[lang],
    animalObl: lang === 'hi' ? animal.hiObl : animal[lang],
    Animal: cap(animal[lang]),
    they: pr.they, They: cap(pr.they),
    them: pr.them,
    their: pr.their, Their: cap(pr.their),
    was: pr.was, is: pr.is, has: pr.has,
  };
}

/** Fill one template string. Exported for tests and the LLM prompt. */
export function fillTemplate(template, input) {
  const pIndex = PRONOUNS.indexOf(input.pronoun);
  const aIndex = ANIMAL_NAMES[input.animal].hiGender === 'f' ? 1 : 0;
  const values = tokenValues(input);
  // Variant tokens first; user values are inserted last so they are never
  // re-scanned for template syntax.
  const withVariants = template
    .replace(/\{p:([^}]*)\}/g, (_, body) => {
      const branches = body.split('|');
      if (branches.length !== 3) throw new Error(`pronoun token needs 3 branches: ${body}`);
      return branches[pIndex];
    })
    .replace(/\{a:([^}]*)\}/g, (_, body) => {
      const branches = body.split('|');
      if (branches.length !== 2) throw new Error(`animal token needs 2 branches: ${body}`);
      return branches[aIndex];
    });
  return withVariants.replace(/\{(\w+)\}/g, (m, key) => {
    if (!(key in values)) throw new Error(`unknown template token ${m}`);
    return values[key];
  });
}

/** Build the deterministic template book from already-validated input. */
export function buildTemplateBook(input) {
  const theme = THEME_TEMPLATES[input.theme];
  const lang = input.language;
  return {
    language: lang,
    theme: input.theme,
    animal: input.animal,
    colour: input.colour,
    pronoun: input.pronoun,
    childName: input.name,
    seed: `${input.name}|${input.city}`,
    source: 'template',
    draftTranslation: lang !== 'en',
    cover: {
      title: fillTemplate(theme.title[lang], input),
      subtitle: fillTemplate(UI_STRINGS.coverSubtitle[lang], input),
    },
    theEnd: UI_STRINGS.theEnd[lang],
    draftLabel: UI_STRINGS.draftLabel[lang],
    pages: theme.pages.map((p, i) => ({
      number: i + 1,
      scene: p.scene,
      pose: p.pose,
      text: fillTemplate(p[lang], input),
    })),
  };
}

/** Accept LLM pages only if there are exactly 10, all safe, naming the child. */
export function acceptLlmPages(pages, input) {
  if (!Array.isArray(pages) || pages.length !== PAGE_COUNT) return false;
  if (!pages.every((t) => typeof t === 'string' && checkPageText(t).length === 0)) return false;
  const named = pages.filter((t) => t.includes(input.name)).length;
  return named >= Math.ceil(PAGE_COUNT / 2);
}

/**
 * Validate raw input and produce a book. With an LLM provider, its text is
 * used only when it passes acceptLlmPages(); otherwise the templates are used.
 */
export async function generateBook(raw, { provider = templateProvider } = {}) {
  const v = validateInput(raw);
  if (!v.ok) {
    const err = new Error(`Invalid input: ${Object.entries(v.errors).map(([k, m]) => `${k}: ${m}`).join('; ')}`);
    err.errors = v.errors;
    throw err;
  }
  const book = buildTemplateBook(v.input);
  let pages = null;
  try {
    pages = await provider.generatePages(v.input);
  } catch {
    pages = null;
  }
  if (pages && acceptLlmPages(pages, v.input)) {
    book.pages = book.pages.map((p, i) => ({ ...p, text: pages[i].trim() }));
    book.source = provider.id;
  }
  return book;
}
