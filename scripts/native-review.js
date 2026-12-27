// Generates NATIVE_REVIEW.md from the templates. Run: npm run native-review
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { translatableStrings } from '../src/templates/index.js';

const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

export function buildNativeReviewMarkdown() {
  const list = translatableStrings();
  const te = list.filter((s) => s.lang === 'te');
  const hi = list.filter((s) => s.lang === 'hi');
  const table = (rows) => [
    '| ID | Status | Translation (template) | English meaning |',
    '| --- | --- | --- | --- |',
    ...rows.map((s) => `| ${s.id} | needs native-speaker review | ${cell(s.text)} | ${cell(s.english)} |`),
  ].join('\n');

  return `# Native-speaker review list

Every Telugu and Hindi string in storynest is a **draft translation** written
without a native-speaker check. All ${list.length} strings below (${te.length} Telugu,
${hi.length} Hindi) are marked **needs native-speaker review**. The HTML preview
shows a visible "Draft translation" banner on every Telugu or Hindi book until
this review is done.

This file is generated from \`src/templates/\` by \`npm run native-review\`;
the test suite fails if it is out of date. Edit the templates, not this file.

## How to read the templates

- \`{name}\`, \`{city}\`, \`{age}\`, \`{colour}\`, \`{animal}\` are filled in from the form.
- \`{animalObl}\` is the Hindi oblique form of the animal (used before ने, को, का, की, के).
- \`{p:A|B|C}\` picks **A** for she, **B** for he, **C** for they.
- \`{a:M|F}\` (Hindi only) picks by the grammatical gender of the animal word.
- Hindi colour words are stored in the oblique form because they are always followed by रंग and a postposition.

## Points we would especially like a reviewer to check

1. Telugu "they": the templates use the respectful plural (వారు, verbs in -ారు) and the neutral noun చిన్నారి. Is this natural for one child?
2. Hindi "they": the templates use वे / उनका with plural verbs (the honorific plural). Is this natural for one child?
3. Hindi उल्लू (owl) is also an everyday insult ("fool"); Telugu గుడ్లగూబ and Hindi उल्लू can carry "bad omen" associations. Should the owl be swapped for another animal in these languages?
4. Telugu నక్క (fox) can suggest cunning in folk tales. Is it fine as a friendly character?
5. Names typed in Latin script are inserted unchanged into Telugu and Hindi text, and Telugu case endings are attached directly (for example {animal}ని). Do these read acceptably?
6. Register: the text aims at a gentle read-aloud style for ages 2 to 10.

## Telugu (${te.length} strings)

${table(te)}

## Hindi (${hi.length} strings)

${table(hi)}
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = new URL('../NATIVE_REVIEW.md', import.meta.url);
  fs.writeFileSync(out, buildNativeReviewMarkdown());
  console.log(`Wrote NATIVE_REVIEW.md (${translatableStrings().length} strings)`);
}
