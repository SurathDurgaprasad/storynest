// Builds one sample book per language into examples/. All names and towns are
// invented. Run: npm run examples
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateBook } from '../src/story.js';
import { renderBookHtml } from '../src/render.js';
import { renderPdf, launchBrowser } from '../src/pdf.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, 'examples');

export const SAMPLES = [
  { file: 'en-mira-kindness', input: { name: 'Mira', age: 5, pronoun: 'she', animal: 'fox', colour: 'teal', city: 'Puddlewick', theme: 'kindness', language: 'en' } },
  { file: 'te-chandu-courage', input: { name: 'చందు', age: 6, pronoun: 'they', animal: 'elephant', colour: 'orange', city: 'సీతాకోకపురం', theme: 'courage', language: 'te' } },
  { file: 'hi-tara-sharing', input: { name: 'तारा', age: 4, pronoun: 'he', animal: 'rabbit', colour: 'purple', city: 'तितलीनगर', theme: 'sharing', language: 'hi' } },
];

fs.mkdirSync(outDir, { recursive: true });
const { browser, close } = await launchBrowser();
try {
  for (const s of SAMPLES) {
    const book = await generateBook(s.input); // templates only, no network
    const html = path.join(outDir, `${s.file}.html`);
    const pdf = path.join(outDir, `${s.file}.pdf`);
    fs.writeFileSync(html, renderBookHtml(book, { pdfHref: `${s.file}.pdf` }));
    await renderPdf(renderBookHtml(book, { mode: 'print' }), pdf, { browser });
    const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
    await page.setContent(fs.readFileSync(html, 'utf8'));
    await page.locator('.sheet.cover').screenshot({ path: path.join(outDir, `${s.file}-cover.png`) });
    await page.locator('.sheet.story').nth(1).screenshot({ path: path.join(outDir, `${s.file}-page2.png`) });
    await page.close();
    console.log(`Wrote examples/${s.file}.html, .pdf and preview PNGs`);
  }
} finally {
  await close();
}
