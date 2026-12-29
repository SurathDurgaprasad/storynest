// Shop site (carried over from the cloud build): web/ + the engine, built by scripts/build-site.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildSite, checkModuleGraph, NODE_ONLY } from '../scripts/build-site.js';
import { PRODUCTS, formatRupees } from '../web/lib/products.js';

const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'storynest-site-')), 'site');
buildSite(out);
const { makePreview } = await import(pathToFileURL(path.join(out, 'lib', 'preview.js')).href);
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(out, 'app.js'), 'utf8');

test('the built site has the page, the browser-safe engine and the sample books, but no Node-only files', () => {
  for (const f of ['index.html', 'app.js', 'styles.css', '_headers', 'lib/preview.js', 'src/story.js', 'src/render.js', 'src/art.js', 'src/templates/index.js']) assert.ok(fs.existsSync(path.join(out, f)), f);
  for (const f of NODE_ONLY) assert.equal(fs.existsSync(path.join(out, 'src', f)), false, f);
  const examples = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'examples');
  for (const f of fs.readdirSync(examples)) if (/\.(html|png|pdf)$/.test(f)) assert.ok(fs.existsSync(path.join(out, 'examples', f)), f);
  assert.ok(checkModuleGraph(path.join(out, 'app.js')).files.length >= 10);
});

test('the module check catches Node-only imports', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'storynest-graph-'));
  fs.writeFileSync(path.join(dir, 'a.js'), "import { x } from './b.js';\n");
  fs.writeFileSync(path.join(dir, 'b.js'), "import fs from 'node:fs';\nexport const x = 1;\n");
  assert.deepEqual(checkModuleGraph(path.join(dir, 'a.js')).problems, ['b.js imports "node:fs" (not available in a browser)']);
  fs.writeFileSync(path.join(dir, 'b.js'), "import { y } from './missing.js';\n");
  assert.match(checkModuleGraph(path.join(dir, 'a.js')).problems[0], /^missing /);
});

test('the browser preview makes a 10-page book in every language with the same engine', async () => {
  for (const language of ['en', 'te', 'hi']) {
    const r = await makePreview({ name: 'Asha', age: '6', pronoun: 'she', animal: 'owl', colour: 'blue', city: '', theme: 'courage', language });
    assert.equal(r.ok, true, language);
    assert.equal(r.book.pages.length, 10);
    assert.equal((r.html.match(/<svg/g) ?? []).length, 11, language);
    assert.equal(r.html.includes('Draft translation'), language !== 'en');
    assert.ok(!/<script/i.test(r.html));
  }
});

test('the preview rejects bad input with field errors and escapes nothing unsafe into the page', async () => {
  const r = await makePreview({ name: '<b>x</b>', age: '40', pronoun: 'she', animal: 'dragon', colour: 'teal', theme: 'kindness', language: 'en' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.name && r.errors.age && r.errors.animal);
});

test('every element app.js looks up exists in index.html, and the preview frame is sandboxed', () => {
  const ids = [...app.matchAll(/\$\('([a-z-]+)'\)/g)].map((m) => m[1]);
  assert.ok(ids.length > 10);
  for (const id of new Set(ids)) assert.ok(html.includes(`id="${id}"`), id);
  for (const f of ['name', 'age', 'pronoun', 'animal', 'colour', 'city', 'theme', 'language']) assert.ok(html.includes(`id="${f}-error"`), `${f}-error`);
  assert.match(html, /<iframe id="preview"[^>]*sandbox=""/);
});

test('the site sends nothing anywhere (CSP) and lists the carried-over prices', () => {
  const headers = fs.readFileSync(path.join(out, '_headers'), 'utf8');
  assert.match(headers, /connect-src 'none'/);
  assert.match(headers, /script-src 'self';/);
  assert.match(headers, /form-action 'none'/);
  assert.deepEqual(PRODUCTS.map((p) => [p.id, p.price, p.ready]), [['pdf', 299, true], ['keepsake', 699, false], ['narrated', 999, false], ['birthday', 1999, false]]);
  assert.equal(formatRupees(1999), '₹1,999');
  assert.equal(/fetch\(|XMLHttpRequest|sendBeacon/.test(app), false);
});
