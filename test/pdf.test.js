import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { buildTemplateBook } from '../src/story.js';
import { renderBookHtml } from '../src/render.js';
import { renderPdf, launchBrowser } from '../src/pdf.js';

const base = { name: 'Mira', age: 5, pronoun: 'she', animal: 'fox', colour: 'teal', city: 'Puddlewick', theme: 'kindness', language: 'en' };
let tmp;
let browser;
let closeBrowser;

before(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'storynest-'));
  ({ browser, close: closeBrowser } = await launchBrowser());
});
after(async () => {
  await closeBrowser?.();
  fs.rmSync(tmp, { recursive: true, force: true });
});

for (const [language, theme, animal] of [['en', 'kindness', 'fox'], ['te', 'courage', 'elephant'], ['hi', 'sharing', 'owl']]) {
  test(`${language}: PDF has exactly 11 pages (cover + 10)`, async () => {
    const book = buildTemplateBook({ ...base, language, theme, animal });
    const out = path.join(tmp, `book-${language}.pdf`);
    await renderPdf(renderBookHtml(book, { mode: 'print' }), out, { browser });
    const bytes = fs.readFileSync(out);
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
    const pdf = await PDFDocument.load(bytes);
    assert.equal(pdf.getPageCount(), 11);
  });
}

test('Telugu and Hindi PDFs embed an Indic-capable font (Noto or Nirmala UI)', async () => {
  for (const language of ['te', 'hi']) {
    const out = path.join(tmp, `font-${language}.pdf`);
    await renderPdf(renderBookHtml(buildTemplateBook({ ...base, language }), { mode: 'print' }), out, { browser });
    const raw = fs.readFileSync(out).toString('latin1');
    assert.match(raw, /\/FontName\s*\/[A-Z]{6}\+(Nirmala|Noto)/, language);
  }
});

// Complex-script shaping check: a shaped conjunct cluster is narrower than its
// code points drawn one by one, and must not fall back to .notdef boxes.
async function shapingWidths(html, cluster, parts) {
  const page = await browser.newPage();
  await page.setContent(html);
  const res = await page.evaluate(({ cluster, parts }) => {
    const host = document.querySelector('.sheet.story .text');
    const font = getComputedStyle(host).fontFamily;
    const span = (t) => { const s = document.createElement('span'); s.style.fontFamily = font; s.style.fontSize = '40px'; s.style.whiteSpace = 'pre'; s.textContent = t; document.body.appendChild(s); const w = s.getBoundingClientRect().width; s.remove(); return w; };
    return { whole: span(cluster), sum: parts.reduce((a, p) => a + span(p), 0), font };
  }, { cluster, parts });
  await page.close();
  return res;
}

test('Telugu conjuncts shape (క్ష narrower than క + ్ + ష)', async () => {
  const html = renderBookHtml(buildTemplateBook({ ...base, language: 'te' }));
  const r = await shapingWidths(html, 'క్ష', ['క', '్', 'ష']);
  assert.ok(r.whole > 0 && r.whole < r.sum * 0.9, JSON.stringify(r));
});

test('Devanagari conjuncts shape (क्ष narrower than क + ् + ष)', async () => {
  const html = renderBookHtml(buildTemplateBook({ ...base, language: 'hi' }));
  const r = await shapingWidths(html, 'क्ष', ['क', '्', 'ष']);
  assert.ok(r.whole > 0 && r.whole < r.sum * 0.9, JSON.stringify(r));
});

test('all three language previews render text into the page', async () => {
  for (const language of ['en', 'te', 'hi']) {
    const page = await browser.newPage();
    await page.setContent(renderBookHtml(buildTemplateBook({ ...base, language })));
    const n = await page.locator('.sheet.story').count();
    const h = await page.locator('.sheet.story .text').first().evaluate((el) => el.getBoundingClientRect().height);
    await page.close();
    assert.equal(n, 10, language);
    assert.ok(h > 20, `${language} text height ${h}`);
  }
});
