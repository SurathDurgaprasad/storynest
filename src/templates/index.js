// Original story templates written for storynest. Three themes x 10 pages,
// each in English, Telugu and Hindi. Telugu and Hindi are DRAFT translations
// awaiting native-speaker review (see NATIVE_REVIEW.md).
//
// Template syntax
//   {name} {city} {colour} {animal} {age}  - filled from validated input
//   {animalObl}                            - Hindi oblique form of the animal
//                                            (before ने/को/का/की/के); same as
//                                            {animal} in English/Telugu
//   {Animal}                               - capitalised animal (English)
//   {they} {They} {them} {their} {Their}   - English pronouns
//   {was} {is} {has}                       - English verbs agreeing with the pronoun
//   {p:she|he|they}                        - pick a branch by the child's pronoun
//   {a:masculine|feminine}                 - pick a branch by the Hindi
//                                            grammatical gender of the animal

import { kindness } from './kindness.js';
import { courage } from './courage.js';
import { sharing } from './sharing.js';

export const THEME_TEMPLATES = { kindness, courage, sharing };

export const ANIMAL_NAMES = {
  fox: { en: 'fox', te: 'నక్క', hi: 'लोमड़ी', hiObl: 'लोमड़ी', hiGender: 'f' },
  elephant: { en: 'elephant', te: 'ఏనుగు', hi: 'हाथी', hiObl: 'हाथी', hiGender: 'm' },
  rabbit: { en: 'rabbit', te: 'కుందేలు', hi: 'खरगोश', hiObl: 'खरगोश', hiGender: 'm' },
  owl: { en: 'owl', te: 'గుడ్లగూబ', hi: 'उल्लू', hiObl: 'उल्लू', hiGender: 'm' },
  turtle: { en: 'turtle', te: 'తాబేలు', hi: 'कछुआ', hiObl: 'कछुए', hiGender: 'm' },
  cat: { en: 'cat', te: 'పిల్లి', hi: 'बिल्ली', hiObl: 'बिल्ली', hiGender: 'f' },
};

// Hindi colour words are stored in the oblique form because every Hindi
// template uses them before रंग + a postposition ("पीले रंग की पतंग").
export const COLOUR_NAMES = {
  red: { en: 'red', te: 'ఎరుపు', hi: 'लाल' },
  orange: { en: 'orange', te: 'నారింజ', hi: 'नारंगी' },
  yellow: { en: 'yellow', te: 'పసుపు', hi: 'पीले' },
  green: { en: 'green', te: 'ఆకుపచ్చ', hi: 'हरे' },
  teal: { en: 'teal', te: 'నీలి-ఆకుపచ్చ', hi: 'फ़िरोज़ी' },
  blue: { en: 'blue', te: 'నీలం', hi: 'नीले' },
  purple: { en: 'purple', te: 'ఊదా', hi: 'बैंगनी' },
  pink: { en: 'pink', te: 'గులాబీ', hi: 'गुलाबी' },
};

export const UI_STRINGS = {
  coverSubtitle: {
    en: 'A story made for {name}, age {age}',
    te: '{age} ఏళ్ల {name} కోసం ప్రత్యేకంగా రాసిన కథ',
    hi: '{age} साल {p:की|के|के} {name} के लिए ख़ास कहानी',
  },
  theEnd: { en: 'The end', te: 'కథ సమాప్తం', hi: 'समाप्त' },
  draftLabel: { en: 'Draft translation', te: 'ముసాయిదా అనువాదం', hi: 'मसौदा अनुवाद' },
};

export const LANGUAGE_NAMES = { en: 'English', te: 'Telugu', hi: 'Hindi' };

/**
 * Every Telugu/Hindi string in the product, each with a stable id and its
 * English meaning. NATIVE_REVIEW.md is generated from this list.
 */
export function translatableStrings() {
  const out = [];
  for (const lang of ['te', 'hi']) {
    for (const [themeId, t] of Object.entries(THEME_TEMPLATES)) {
      out.push({ id: `${lang}.${themeId}.title`, lang, text: t.title[lang], english: t.title.en });
      t.pages.forEach((p, i) => out.push({ id: `${lang}.${themeId}.p${i + 1}`, lang, text: p[lang], english: p.en }));
    }
    for (const [key, v] of Object.entries(UI_STRINGS)) {
      out.push({ id: `${lang}.ui.${key}`, lang, text: v[lang], english: v.en });
    }
    for (const [key, v] of Object.entries(ANIMAL_NAMES)) {
      const note = lang === 'hi' ? ` (grammatical gender: ${v.hiGender === 'f' ? 'feminine' : 'masculine'}${v.hiObl !== v.hi ? `; oblique ${v.hiObl}` : ''})` : '';
      out.push({ id: `${lang}.animal.${key}`, lang, text: v[lang], english: `${v.en}${note}` });
    }
    for (const [key, v] of Object.entries(COLOUR_NAMES)) {
      const note = lang === 'hi' ? ' (oblique form, used before रंग)' : '';
      out.push({ id: `${lang}.colour.${key}`, lang, text: v[lang], english: `${v.en}${note}` });
    }
  }
  return out;
}
