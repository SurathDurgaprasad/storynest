#!/usr/bin/env node
// Command line: node src/cli.js --name Mira --age 5 --pronoun she --animal fox
//   --colour teal --city Puddlewick --theme kindness --language en --out out/mira
// Writes <out>/book.html (preview) and <out>/book.pdf (cover + 10 pages).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateBook } from './story.js';
import { renderBookHtml } from './render.js';
import { renderPdf } from './pdf.js';
import { selectProvider } from './providers/index.js';

const FIELDS = ['name', 'age', 'pronoun', 'animal', 'colour', 'city', 'theme', 'language'];

export function parseCliArgs(argv) {
  const input = {};
  let out = 'out';
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (!flag.startsWith('--')) continue;
    const key = flag.slice(2) === 'color' ? 'colour' : flag.slice(2);
    const value = argv[i + 1];
    i++;
    if (key === 'out') out = value;
    else if (FIELDS.includes(key)) input[key] = value;
  }
  return { input, out };
}

const USAGE = `Usage: node src/cli.js --name <name> --age <2-10> --pronoun <she|he|they>
  --animal <fox|elephant|rabbit|owl|turtle|cat>
  --colour <red|orange|yellow|green|teal|blue|purple|pink>
  --theme <kindness|courage|sharing> --language <en|te|hi>
  [--city <town>] [--out <folder>]`;

export async function runCli(argv, { log = console.log, error = console.error, env = process.env } = {}) {
  if (argv.includes('--help') || argv.length === 0) {
    log(USAGE);
    return { code: argv.length === 0 ? 1 : 0 };
  }
  const { input, out } = parseCliArgs(argv);
  let book;
  try {
    book = await generateBook(input, { provider: selectProvider(env) });
  } catch (e) {
    error(e.message);
    error(USAGE);
    return { code: 2 };
  }
  fs.mkdirSync(out, { recursive: true });
  const htmlPath = path.join(out, 'book.html');
  const pdfPath = path.join(out, 'book.pdf');
  fs.writeFileSync(htmlPath, renderBookHtml(book, { pdfHref: 'book.pdf' }));
  await renderPdf(renderBookHtml(book, { mode: 'print' }), pdfPath);
  log(`Wrote ${htmlPath}`);
  log(`Wrote ${pdfPath} (cover + ${book.pages.length} pages, ${book.source} text${book.draftTranslation ? ', draft translation' : ''})`);
  return { code: 0, book, htmlPath, pdfPath };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runCli(process.argv.slice(2)).then((r) => { process.exitCode = r.code; });
}
