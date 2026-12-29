// Static story maker: web/ + the engine, built by scripts/build-site.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildSite, checkModuleGraph, NODE_ONLY } from '../scripts/build-site.js';
import { createKeyStore, checkKey } from '../web/lib/key-store.js';

const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'storynest-site-')), 'site');
buildSite(out);
const { makePreview } = await import(pathToFileURL(path.join(out, 'lib', 'preview.js')).href);
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(out, 'app.js'), 'utf8');
const api = fs.readFileSync(path.join(out, 'lib', 'api.js'), 'utf8');

test('the built site has the page, the browser-safe engine and the sample books, but no Node-only files', () => {
  for (const f of ['index.html', 'app.js', 'config.js', 'styles.css', '_headers', 'lib/preview.js', 'lib/api.js', 'lib/key-store.js', 'src/story.js', 'src/render.js', 'src/art.js', 'src/templates/index.js']) assert.ok(fs.existsSync(path.join(out, f)), f);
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

test('CSP: the page may talk only to itself and a story server on Hugging Face Spaces or localhost; meta and _headers agree', () => {
  const headers = fs.readFileSync(path.join(out, '_headers'), 'utf8');
  const meta = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  for (const csp of [headers, meta]) {
    assert.match(csp, /connect-src 'self' https:\/\/\*\.hf\.space http:\/\/127\.0\.0\.1:5178 http:\/\/localhost:5178;/);
    assert.match(csp, /script-src 'self';/);
    assert.match(csp, /form-action 'none'/);
  }
  // Only lib/api.js makes requests; app.js never does.
  assert.equal(/fetch\(|XMLHttpRequest|sendBeacon/.test(app), false);
});

test('no payments: no prices, checkout or ordering anywhere in the page or its scripts', () => {
  const all = [html, app, api, fs.readFileSync(path.join(out, 'styles.css'), 'utf8')].join('\n');
  assert.equal(/₹|rupee|razorpay|checkout|price|payment|subscri|request this book/i.test(all), false);
  assert.equal(/\border\b/i.test([html, app, api].join('\n')), false); // (styles.css uses the CSS property `order`)
  assert.equal(fs.existsSync(path.join(out, 'lib', 'products.js')), false);
  assert.match(html, /href="https:\/\/github\.com\/SurathDurgaprasad\/storynest"/);
});

test('every local file the page links to exists in the built site', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length > 8);
  for (const r of refs) assert.ok(fs.existsSync(path.join(out, r)), r);
});

test('config.js ships with no story server, so a fresh copy runs in template mode', async () => {
  const { config } = await import(pathToFileURL(path.join(out, 'config.js')).href);
  assert.equal(config.apiBase, '');
  const { hasServer } = await import(pathToFileURL(path.join(out, 'lib', 'api.js')).href);
  assert.equal(hasServer(), false);
});

test('the key panel: password input, remember box unticked, remove, status, the privacy note and the key link', () => {
  assert.match(html, /<input type="password" id="key-input"[^>]*autocomplete="off"/);
  assert.equal(/id="key-input"[^>]*value=/.test(html), false, 'never prefilled');
  assert.match(html, /<input type="checkbox" id="key-remember">/);
  assert.match(html, /id="key-remove"/);
  assert.match(html, /Template mode/);
  assert.match(html, /Your key stays in this browser\. It is sent only with your own AI requests and is never stored on our server\./);
  assert.match(html, /href="https:\/\/platform\.claude\.com\/settings\/keys"/);
  assert.match(app, /Template mode: add your Claude key for AI-written results\./);
  assert.match(app, /Using your key/);
});

test('the key goes only in the X-Anthropic-Key header of the story request, never in a URL or the console', () => {
  assert.equal((api.match(/'X-Anthropic-Key'/g) ?? []).length, 1);
  assert.match(api, /export async function writeStory\(input, key\)[\s\S]*?'X-Anthropic-Key': key/);
  const pdfFn = api.slice(api.indexOf('export async function fetchPdf'));
  assert.equal(/key/i.test(pdfFn.replace(/\/\*\*[\s\S]*?\*\//, '')), false, 'the PDF request sends no key');
  for (const src of [app, api, fs.readFileSync(path.join(out, 'lib', 'key-store.js'), 'utf8')]) {
    assert.equal(/console\.|localStorage\.setItem\([^)]*\?|[?&]key=/.test(src), false);
  }
  assert.match(api, /credentials: 'omit'/);
});

test('key store: session by default, local when remembered, remove clears both', () => {
  const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
  const session = mem(); const local = mem();
  const store = createKeyStore({ session, local });
  assert.equal(store.get(), '');
  store.save('  sk-ant-example-key-for-tests-0001  ', false);
  assert.equal(session.m.size, 1); assert.equal(local.m.size, 0);
  assert.equal(store.get(), 'sk-ant-example-key-for-tests-0001');
  assert.equal(store.remembered(), false);
  store.save('sk-ant-example-key-for-tests-0002', true);
  assert.equal(session.m.size, 0); assert.equal(local.m.size, 1);
  assert.equal(store.remembered(), true);
  store.forget();
  assert.equal(store.get(), ''); assert.equal(session.m.size + local.m.size, 0);
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  const fallback = createKeyStore({ session: blocked, local: blocked });
  assert.equal(fallback.save('sk-ant-example-key-for-tests-0003', false), false);
  assert.equal(fallback.get(), 'sk-ant-example-key-for-tests-0003');
  assert.equal(checkKey(''), 'Paste your Claude API key first');
  assert.match(checkKey('has a space in it but is long'), /no spaces/);
  assert.equal(checkKey('sk-ant-example-key-for-tests-0004'), '');
});

test('story text from the server is used only when it passes the safety checks', async () => {
  const input = { name: 'Asha', age: '6', pronoun: 'she', animal: 'owl', colour: 'blue', city: '', theme: 'courage', language: 'en' };
  const good = Array.from({ length: 10 }, (_, i) => `Page ${i + 1}: Asha and the owl counted the stars.`);
  const used = await makePreview(input, good);
  assert.equal(used.book.source, 'anthropic');
  assert.match(used.html, /Story text written by Claude/);
  assert.match(used.printHtml, /Page 4: Asha/);
  const unsafe = await makePreview(input, good.map(() => 'Asha met a scary ghost.'));
  assert.equal(unsafe.book.source, 'template');
  const short = await makePreview(input, good.slice(0, 3));
  assert.equal(short.book.source, 'template');
});
