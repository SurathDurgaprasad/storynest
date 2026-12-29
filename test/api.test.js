// JSON API for the static story maker, with the visitor's own Claude key (X-Anthropic-Key).
// Runs without npm packages: a fake Anthropic client factory and a fake PDF renderer, no network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createServer, allowedOrigin, keyFromRequest } from '../src/server.js';

const KEY = 'test-visitor-key-not-real-0123456789abcdef';
const SERVER_KEY = 'test-server-key-not-real-9876543210';
const PAGES_ORIGIN = 'https://surathdurgaprasad.github.io';
const story = { name: 'Asha', age: '6', pronoun: 'she', animal: 'owl', colour: 'blue', city: 'Sunpatti', theme: 'courage', language: 'en' };
const tenPages = (fn) => Array.from({ length: 10 }, (_, i) => fn(i));
const goodPages = tenPages((i) => `Page ${i + 1}: Asha and the owl watched the stars over Sunpatti.`);

/** A fake client factory: records the key it was given, answers with `reply` (or throws `error`). */
function fakeFactory({ reply = { pages: goodPages }, error } = {}) {
  const made = [];
  const factory = async ({ apiKey }) => {
    made.push(apiKey);
    return {
      beta: {
        messages: {
          create: async () => {
            if (error) throw error;
            return { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(reply) }] };
          },
        },
      },
    };
  };
  return { factory, made };
}

function fakePdf() {
  const htmls = [];
  return {
    htmls,
    renderPdf: async (html, file) => { htmls.push(html); fs.writeFileSync(file, '%PDF-1.7 fake'); },
  };
}

// Captures everything written to the console and stdout/stderr while `fn` runs.
async function captureOutput(fn) {
  const out = [];
  const saved = { log: console.log, error: console.error, warn: console.warn, info: console.info, debug: console.debug };
  const savedOut = process.stdout.write.bind(process.stdout);
  const savedErr = process.stderr.write.bind(process.stderr);
  for (const k of Object.keys(saved)) console[k] = (...a) => out.push(a.map(String).join(' '));
  process.stdout.write = (c, ...r) => { out.push(String(c)); return savedOut(c, ...r); };
  process.stderr.write = (c, ...r) => { out.push(String(c)); return savedErr(c, ...r); };
  try { await fn(); } finally {
    Object.assign(console, saved);
    process.stdout.write = savedOut;
    process.stderr.write = savedErr;
  }
  return out.join('\n');
}

async function withServer(opts, fn) {
  const server = createServer(opts);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await fn(base); } finally { await new Promise((r) => server.close(r)); }
}

const post = (base, path, body, headers = {}) => fetch(`${base}${path}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: PAGES_ORIGIN, ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

const headerText = (res) => JSON.stringify([...res.headers.entries()]);

test('CORS: the GitHub Pages site and localhost may call the API with the X-Anthropic-Key header; others may not', async () => {
  assert.equal(allowedOrigin(PAGES_ORIGIN, {}), PAGES_ORIGIN);
  assert.equal(allowedOrigin('http://localhost:5179', {}), 'http://localhost:5179');
  assert.equal(allowedOrigin('http://127.0.0.1:5179', {}), 'http://127.0.0.1:5179');
  assert.equal(allowedOrigin('https://evil.example', {}), null);
  assert.equal(allowedOrigin('https://fork.github.io', { ALLOWED_ORIGINS: 'https://fork.github.io' }), 'https://fork.github.io');
  await withServer({ env: {} }, async (base) => {
    const pre = await fetch(`${base}/api/book`, { method: 'OPTIONS', headers: { Origin: PAGES_ORIGIN, 'Access-Control-Request-Headers': 'content-type,x-anthropic-key' } });
    assert.equal(pre.status, 204);
    assert.equal(pre.headers.get('access-control-allow-origin'), PAGES_ORIGIN);
    assert.match(pre.headers.get('access-control-allow-headers'), /X-Anthropic-Key/);
    const other = await fetch(`${base}/api/health`, { headers: { Origin: 'https://evil.example' } });
    assert.equal(other.headers.get('access-control-allow-origin'), null);
    const health = await (await fetch(`${base}/api/health`)).json();
    assert.deepEqual(health, { ok: true, pdf: true });
  });
});

test('no X-Anthropic-Key header: the templates write the book, even if the server has a key in its environment', async () => {
  const { factory, made } = fakeFactory();
  const env = { ANTHROPIC_API_KEY: SERVER_KEY, STORYNEST_PROVIDER: 'anthropic' }; // USE_SERVER_KEY not set
  await withServer({ env, clientFactory: factory }, async (base) => {
    const res = await post(base, '/api/book', story);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.source, 'template');
    assert.deepEqual(body.ai, { tried: false, problem: null });
    assert.equal(body.pages.length, 10);
    assert.match(body.pages[0], /Asha/);
  });
  assert.deepEqual(made, [], 'no Anthropic client was made');
});

test('with the header, Claude writes the book with the visitor\'s key, for that request only', async () => {
  const { factory, made } = fakeFactory();
  await withServer({ env: { ANTHROPIC_API_KEY: SERVER_KEY }, clientFactory: factory }, async (base) => {
    const res = await post(base, '/api/book', story, { 'X-Anthropic-Key': KEY });
    const body = await res.json();
    assert.equal(body.source, 'anthropic');
    assert.deepEqual(body.ai, { tried: true, problem: null });
    assert.deepEqual(body.pages, goodPages);
    // The next request without the header goes back to the templates: nothing was kept.
    const again = await (await post(base, '/api/book', story)).json();
    assert.equal(again.source, 'template');
  });
  assert.deepEqual(made, [KEY]);
});

test('USE_SERVER_KEY=1 lets a self-hosted server use its own ANTHROPIC_API_KEY when no header is sent', async () => {
  const { factory, made } = fakeFactory();
  await withServer({ env: { USE_SERVER_KEY: '1', ANTHROPIC_API_KEY: SERVER_KEY }, clientFactory: factory }, async (base) => {
    const body = await (await post(base, '/api/book', story)).json();
    assert.equal(body.source, 'anthropic');
  });
  assert.deepEqual(made, [SERVER_KEY]);
});

test('the key never appears in responses, headers or logs, even when the API error mentions it', async () => {
  const refused = Object.assign(new Error(`401 invalid x-api-key ${KEY}`), { status: 401, headers: { 'x-api-key': KEY } });
  const { factory } = fakeFactory({ error: refused });
  const seen = [];
  const output = await captureOutput(async () => {
    await withServer({ env: {}, clientFactory: factory, renderPdf: fakePdf().renderPdf }, async (base) => {
      const res = await post(base, '/api/book', story, { 'X-Anthropic-Key': KEY });
      const text = await res.text();
      seen.push(text, headerText(res));
      const body = JSON.parse(text);
      assert.equal(body.source, 'template');
      assert.deepEqual(body.ai, { tried: true, problem: 'key_refused' });

      const bad = await post(base, '/api/book', { ...story, name: '<b>x</b>' }, { 'X-Anthropic-Key': KEY });
      assert.equal(bad.status, 400);
      seen.push(await bad.text(), headerText(bad));

      const pdf = await post(base, '/api/book.pdf', story, { 'X-Anthropic-Key': KEY });
      seen.push(headerText(pdf), Buffer.from(await pdf.arrayBuffer()).toString('latin1'));

      const broken = await post(base, '/api/book', '{not json', { 'X-Anthropic-Key': KEY });
      assert.equal(broken.status, 400);
      seen.push(await broken.text());
    });
  });
  for (const s of [...seen, output]) assert.equal(s.includes(KEY), false);
  assert.equal(output.includes('test-visitor-key'), false);
});

test('a malformed key is refused without echoing it', async () => {
  const odd = 'short key with spaces';
  await withServer({ env: {} }, async (base) => {
    const res = await post(base, '/api/book', story, { 'X-Anthropic-Key': odd });
    assert.equal(res.status, 400);
    const text = await res.text();
    assert.equal(JSON.parse(text).error, 'bad_key');
    assert.equal(text.includes(odd), false);
  });
  assert.equal(keyFromRequest({ headers: {} }), '');
  assert.equal(keyFromRequest({ headers: { 'x-anthropic-key': '  ' } }), '');
  assert.equal(keyFromRequest({ headers: { 'x-anthropic-key': KEY } }), KEY);
  assert.equal(keyFromRequest({ headers: { 'x-anthropic-key': 'a b' } }), null);
});

test('unsafe Claude text is not used: the book falls back to the templates and says why', async () => {
  const { factory } = fakeFactory({ reply: { pages: tenPages(() => 'Asha saw a scary monster.') } });
  await withServer({ env: {}, clientFactory: factory }, async (base) => {
    const body = await (await post(base, '/api/book', story, { 'X-Anthropic-Key': KEY })).json();
    assert.equal(body.source, 'template');
    assert.deepEqual(body.ai, { tried: true, problem: 'not_safe' });
  });
});

test('/api/book.pdf renders the checked pages, never calls Claude, and falls back to templates for unsafe pages', async () => {
  const { factory, made } = fakeFactory();
  const pdf = fakePdf();
  await withServer({ env: {}, clientFactory: factory, renderPdf: pdf.renderPdf }, async (base) => {
    const res = await post(base, '/api/book.pdf', { ...story, pages: goodPages }, { 'X-Anthropic-Key': KEY });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), 'application/pdf');
    assert.match(res.headers.get('content-disposition'), /attachment/);
    assert.equal(res.headers.get('access-control-allow-origin'), PAGES_ORIGIN);
    assert.match(pdf.htmls[0], /Page 4: Asha and the owl/);

    await post(base, '/api/book.pdf', { ...story, pages: tenPages(() => 'Asha <script>x</script>') });
    assert.equal(pdf.htmls[1].includes('<script>x'), false);
    assert.equal(pdf.htmls[1].includes('Page 4: Asha'), false);
  });
  assert.deepEqual(made, [], 'the PDF endpoint made no Anthropic client');
});

test('API input errors: field errors, bad JSON, oversized body, wrong method, unknown path', async () => {
  await withServer({ env: {}, renderPdf: fakePdf().renderPdf }, async (base) => {
    const bad = await post(base, '/api/book', { ...story, age: '40', animal: 'dragon' });
    assert.equal(bad.status, 400);
    const errs = (await bad.json()).errors;
    assert.ok(errs.age && errs.animal);
    assert.equal((await post(base, '/api/book.pdf', { ...story, name: '' })).status, 400);
    assert.equal((await post(base, '/api/book', '[1,2]')).status, 400);
    assert.equal((await post(base, '/api/book', { ...story, city: 'x'.repeat(20000) })).status, 413);
    assert.equal((await fetch(`${base}/api/book`)).status, 405);
    assert.equal((await fetch(`${base}/api/nope`)).status, 404);
  });
});

test('PDF jobs are limited so a free server is not overwhelmed', async () => {
  let release;
  const gate = new Promise((r) => { release = r; });
  const renderPdf = async (html, file) => { await gate; fs.writeFileSync(file, '%PDF fake'); };
  await withServer({ env: {}, renderPdf }, async (base) => {
    const first = post(base, '/api/book.pdf', story);
    const second = post(base, '/api/book.pdf', story);
    await new Promise((r) => setTimeout(r, 150));
    const third = await post(base, '/api/book.pdf', story);
    assert.equal(third.status, 503);
    release();
    assert.equal((await first).status, 200);
    assert.equal((await second).status, 200);
  });
});

test('the local form still works and uses the templates (it cannot carry a key)', async () => {
  const { factory, made } = fakeFactory();
  await withServer({ env: { ANTHROPIC_API_KEY: SERVER_KEY, STORYNEST_PROVIDER: 'anthropic' }, clientFactory: factory, renderPdf: fakePdf().renderPdf }, async (base) => {
    const q = new URLSearchParams(story).toString();
    const html = await (await fetch(`${base}/book?${q}`)).text();
    assert.match(html, /Asha/);
    assert.equal(html.includes('written by Claude'), false);
    const pdf = await fetch(`${base}/book.pdf?${q}`);
    assert.equal(pdf.headers.get('content-type'), 'application/pdf');
  });
  assert.deepEqual(made, []);
});

test('PDF_ENABLED=0 (the light Render image): health says pdf false, PDF routes answer 503 pdf_off, stories still work', async () => {
  const pdf = fakePdf();
  await withServer({ env: { PDF_ENABLED: '0' }, renderPdf: pdf.renderPdf }, async (base) => {
    assert.deepEqual(await (await fetch(`${base}/api/health`)).json(), { ok: true, pdf: false });
    const res = await post(base, '/api/book.pdf', story);
    assert.equal(res.status, 503);
    assert.equal((await res.json()).error, 'pdf_off');
    assert.equal((await post(base, '/api/book', story)).status, 200);
    const q = new URLSearchParams(story).toString();
    const html = await (await fetch(`${base}/book?${q}`)).text();
    assert.equal(html.includes('/book.pdf'), false);
    assert.equal((await fetch(`${base}/book.pdf?${q}`)).status, 503);
  });
  assert.equal(pdf.htmls.length, 0);
});
