// Input validation. Everything a user types passes through validateInput()
// before it reaches a template, an LLM prompt or the HTML renderer.

export const PRONOUNS = ['she', 'he', 'they'];
export const LANGUAGES = ['en', 'te', 'hi'];
export const THEMES = ['kindness', 'courage', 'sharing'];
export const ANIMALS = ['fox', 'elephant', 'rabbit', 'owl', 'turtle', 'cat'];
export const COLOUR_HEX = {
  red: '#D93A3A',
  orange: '#F08A24',
  yellow: '#F4C430',
  green: '#3E9B4F',
  teal: '#1F9E9A',
  blue: '#2F6FD6',
  purple: '#8A4FC7',
  pink: '#E86AA6',
};
export const COLOURS = Object.keys(COLOUR_HEX);
export const LIMITS = { name: 24, city: 30, minAge: 2, maxAge: 10 };
export const DEFAULT_CITY = 'Puddlewick';

// Letters (any script), combining marks (needed for Telugu/Devanagari vowel
// signs and viramas), spaces, hyphen, apostrophes and a full stop. Nothing
// that can open markup (< > & " `) or a template token ({ } |).
const SAFE_TEXT = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;

function cleanText(value, field, max, errors) {
  if (typeof value !== 'string' && typeof value !== 'number') {
    errors[field] = `${field} is required`;
    return '';
  }
  const text = String(value).normalize('NFC').replace(/\s+/gu, ' ').trim();
  if (!text) {
    errors[field] = `${field} is required`;
  } else if ([...text].length > max) {
    errors[field] = `${field} must be at most ${max} characters`;
  } else if (!SAFE_TEXT.test(text)) {
    errors[field] = `${field} may only contain letters, spaces, hyphens and apostrophes`;
  }
  return text;
}

function pick(value, allowed, field, errors) {
  const v = String(value ?? '').trim().toLowerCase();
  if (!allowed.includes(v)) errors[field] = `${field} must be one of: ${allowed.join(', ')}`;
  return v;
}

export function validateInput(raw = {}) {
  const errors = {};
  const name = cleanText(raw.name, 'name', LIMITS.name, errors);

  let city = DEFAULT_CITY;
  if (raw.city !== undefined && raw.city !== null && String(raw.city).trim() !== '') {
    city = cleanText(raw.city, 'city', LIMITS.city, errors);
  }

  const ageText = String(raw.age ?? '').trim();
  const age = Number(ageText);
  if (!/^\d+$/.test(ageText) || age < LIMITS.minAge || age > LIMITS.maxAge) {
    errors.age = `age must be a whole number from ${LIMITS.minAge} to ${LIMITS.maxAge}`;
  }

  const input = {
    name,
    age,
    pronoun: pick(raw.pronoun, PRONOUNS, 'pronoun', errors),
    animal: pick(raw.animal, ANIMALS, 'animal', errors),
    colour: pick(raw.colour ?? raw.color, COLOURS, 'colour', errors),
    city,
    theme: pick(raw.theme, THEMES, 'theme', errors),
    language: pick(raw.language, LANGUAGES, 'language', errors),
  };
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, input };
}
