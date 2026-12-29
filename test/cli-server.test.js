import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { parseCliArgs, runCli } from '../src/cli.js';
import { createServer } from '../src/server.js';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'storynest-cli-'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('parseCliArgs maps flags to raw input', () => {
  const { input, out } = parseCliArgs(['--name', 'Kiran', '--age', '6', '--pronoun', 'they', '--animal', 'owl', '--colour', 'blue', '--city', 'Lotus Bay', '--theme', 'courage', '--language', 'hi', '--out', 'x']);
  assert.deepEqual(input, { name: 'Kiran', age: '6', pronoun: 'they', animal: 'owl', colour: 'blue', city: 'Lotus Bay', theme: 'courage', language: 'hi' });
  assert.equal(out, 'x');
});

test('runCli writes an HTML preview and an 11-page PDF', async () => {
  const out = path.join(tmp, 'kiran');
  const res = await runCli(['--name', 'Kiran', '--age', '6', '--pronoun', 'they', '--animal', 'owl', '--colour', 'blue', '--theme', 'courage', '--language', 'te', '--out', out], { log: () => {} });
  assert.equal(res.code, 0);
  assert.ok(fs.readFileSync(path.join(out, 'book.html'), 'utf8').includes('draft-banner'));
  const pdf = await PDFDocument.load(fs.readFileSync(path.join(out, 'book.pdf')));
  assert.equal(pdf.getPageCount(), 11);
});

test('runCli rejects bad input with exit code 2 and writes nothing', async () => {
  const out = path.join(tmp, 'bad');
  const errs = [];
  const res = await runCli(['--name', '<b>x</b>', '--age', '6', '--pronoun', 'she', '--animal', 'owl', '--colour', 'blue', '--theme', 'courage', '--language', 'en', '--out', out], { log: () => {}, error: (m) => errs.push(m) });
  assert.equal(res.code, 2);
  assert.match(errs.join(' '), /name/);
  assert.equal(fs.existsSync(out), false);
});

async function withServer(fn) {
  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await fn(base); } finally { await new Promise((r) => server.close(r)); }
}

const q = 'name=Asha&age=4&pronoun=she&animal=rabbit&colour=pink&city=Sunpatti&theme=sharing&language=hi';

test('local server: form page, preview, PDF and validation errors (loopback only)', async () => {
  await withServer(async (base) => {
    const form = await fetch(`${base}/`);
    assert.equal(form.status, 200);
    const formHtml = await form.text();
    assert.match(formHtml, /<form/);
    assert.match(formHtml, /name="name"[^>]*maxlength="24"/);

    const preview = await fetch(`${base}/book?${q}`);
    assert.equal(preview.status, 200);
    const html = await preview.text();
    assert.match(html, /Asha/);
    assert.match(html, /class="draft-banner"/);
    assert.match(html, /href="\/book\.pdf\?/);

    const pdfRes = await fetch(`${base}/book.pdf?${q}`);
    assert.equal(pdfRes.status, 200);
    assert.equal(pdfRes.headers.get('content-type'), 'application/pdf');
    const pdf = await PDFDocument.load(new Uint8Array(await pdfRes.arrayBuffer()));
    assert.equal(pdf.getPageCount(), 11);

    const bad = await fetch(`${base}/book?${q.replace('Asha', '%3Cscript%3E')}`);
    assert.equal(bad.status, 400);
    const badHtml = await bad.text();
    assert.ok(!badHtml.includes('<script>'));
    assert.match(badHtml, /letters/);

    assert.equal((await fetch(`${base}/nope`)).status, 404);
  });
});
