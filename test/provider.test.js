import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectProvider, templateProvider } from '../src/providers/index.js';
import { createAnthropicProvider, DEFAULT_MODEL } from '../src/providers/anthropic.js';
import { generateBook, buildTemplateBook } from '../src/story.js';

const base = { name: 'Mira', age: 5, pronoun: 'she', animal: 'fox', colour: 'teal', city: 'Puddlewick', theme: 'kindness', language: 'en' };

// A fake Anthropic client: records requests, returns a canned response. No network.
function fakeClient(replyText, { stopReason = 'end_turn' } = {}) {
  const calls = [];
  return {
    calls,
    beta: { messages: { create: async (req) => { calls.push(req); return { stop_reason: stopReason, content: [{ type: 'text', text: replyText }] }; } } },
  };
}
const tenPages = (fn) => JSON.stringify({ pages: Array.from({ length: 10 }, (_, i) => fn(i)) });

test('without ANTHROPIC_API_KEY the template provider is used', () => {
  assert.equal(selectProvider({}).id, 'template');
});

test('an API key alone does not switch provider; STORYNEST_PROVIDER=anthropic is also needed', () => {
  assert.equal(selectProvider({ ANTHROPIC_API_KEY: 'test-key' }).id, 'template');
  assert.equal(selectProvider({ ANTHROPIC_API_KEY: 'test-key', STORYNEST_PROVIDER: 'anthropic' }, { client: fakeClient('') }).id, 'anthropic');
});

test('STORYNEST_PROVIDER=anthropic without a key falls back to templates', () => {
  assert.equal(selectProvider({ STORYNEST_PROVIDER: 'anthropic' }).id, 'template');
});

test('the anthropic provider sends a child-safe prompt with the default model', async () => {
  const client = fakeClient(tenPages((i) => `Page ${i + 1}: Mira and the fox smiled in Puddlewick.`));
  const provider = createAnthropicProvider({ client });
  const pages = await provider.generatePages(base);
  assert.equal(pages.length, 10);
  const req = client.calls[0];
  assert.equal(req.model, DEFAULT_MODEL);
  assert.match(JSON.stringify(req), /age 5/);
  assert.match(JSON.stringify(req), /gentle|age-appropriate/i);
  assert.match(JSON.stringify(req), /\bshe\/her\b/);
});

test('generateBook uses LLM text when valid and keeps template scenes', async () => {
  const client = fakeClient(tenPages((i) => `Page ${i + 1}: Mira helped a friend and felt warm inside.`));
  const book = await generateBook(base, { provider: createAnthropicProvider({ client }) });
  assert.equal(book.source, 'anthropic');
  assert.equal(book.pages.length, 10);
  assert.match(book.pages[3].text, /Page 4/);
  assert.equal(book.pages[3].scene, buildTemplateBook(base).pages[3].scene);
});

test('LLM output with the wrong page count falls back to templates', async () => {
  const client = fakeClient(JSON.stringify({ pages: ['Mira one', 'Mira two'] }));
  const book = await generateBook(base, { provider: createAnthropicProvider({ client }) });
  assert.equal(book.source, 'template');
  assert.equal(book.pages.length, 10);
});

test('LLM output with unsafe words falls back to templates', async () => {
  const client = fakeClient(tenPages(() => 'Mira saw a scary monster with blood.'));
  const book = await generateBook(base, { provider: createAnthropicProvider({ client }) });
  assert.equal(book.source, 'template');
});

test('LLM output containing markup falls back to templates', async () => {
  const client = fakeClient(tenPages(() => 'Mira <script>alert(1)</script> played.'));
  const book = await generateBook(base, { provider: createAnthropicProvider({ client }) });
  assert.equal(book.source, 'template');
});

test('LLM output that drops the child name falls back to templates', async () => {
  const client = fakeClient(tenPages(() => 'A child played with a fox all day.'));
  const book = await generateBook(base, { provider: createAnthropicProvider({ client }) });
  assert.equal(book.source, 'template');
});

test('a refusal or a thrown API error falls back to templates', async () => {
  const refused = fakeClient('', { stopReason: 'refusal' });
  assert.equal((await generateBook(base, { provider: createAnthropicProvider({ client: refused }) })).source, 'template');
  const broken = { beta: { messages: { create: async () => { throw new Error('network down'); } } } };
  assert.equal((await generateBook(base, { provider: createAnthropicProvider({ client: broken }) })).source, 'template');
});

test('the template provider returns null (meaning: use templates)', async () => {
  assert.equal(await templateProvider.generatePages(base), null);
});
