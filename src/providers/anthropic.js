// Optional LLM story provider using the official Anthropic SDK.
// Two ways in:
//   - the CLI (and a self-hosted server with USE_SERVER_KEY=1) reads ANTHROPIC_API_KEY from the environment;
//   - the web API passes the visitor's own key (header X-Anthropic-Key) as `apiKey`, for that one request.
// The key is handed to the SDK and nothing else: it is never logged, stored or returned.
// Tests inject a fake client (or a client factory), so the test suite never touches the network.

import { THEME_TEMPLATES, LANGUAGE_NAMES, ANIMAL_NAMES, COLOUR_NAMES } from '../templates/index.js';

export const DEFAULT_MODEL = 'claude-opus-5-5';

const PRONOUN_LABEL = { she: 'she/her', he: 'he/him', they: 'they/them (singular)' };

function buildPrompt(input) {
  const outline = THEME_TEMPLATES[input.theme].pages.map((p, i) => `${i + 1}. ${p.en}`).join('\n');
  return [
    `Write a gentle, age-appropriate picture-book story for a child of age ${input.age}.`,
    `Child's name: ${input.name}. Pronouns: ${PRONOUN_LABEL[input.pronoun]} - use them consistently.`,
    `Favourite animal (the friend in the story): ${ANIMAL_NAMES[input.animal].en}.`,
    `Favourite colour: ${COLOUR_NAMES[input.colour].en}. Home town: ${input.city}.`,
    `Theme: ${input.theme}. Language: ${LANGUAGE_NAMES[input.language]}.`,
    'Follow this 10-page outline (the {tokens} stand for the details above):',
    outline,
    'Rules: exactly 10 pages; 1-3 short sentences per page, under 300 characters;',
    'use the child\'s name on most pages; nothing frightening, violent, unkind or romantic;',
    'no brand names or well-known characters; plain text only, no markup or links.',
    'Reply with JSON only, in the form {"pages": ["page 1 text", ..., "page 10 text"]}.',
  ].join('\n');
}

function parsePages(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const data = JSON.parse(text.slice(start, end + 1));
    return Array.isArray(data.pages) ? data.pages : null;
  } catch {
    return null;
  }
}

export function createAnthropicProvider({ client, model = DEFAULT_MODEL, apiKey, clientFactory } = {}) {
  async function getClient() {
    if (client) return client;
    if (clientFactory) {
      client = await clientFactory({ apiKey });
      return client;
    }
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    // With apiKey: the visitor's key for this request only. Without: ANTHROPIC_API_KEY from the environment.
    client = apiKey ? new Anthropic({ apiKey, maxRetries: 1 }) : new Anthropic();
    return client;
  }

  return {
    id: 'anthropic',
    async generatePages(input) {
      const c = await getClient();
      const response = await c.beta.messages.create({
        model,
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'low' },
        system: 'You write warm, safe, original stories for young children.',
        messages: [{ role: 'user', content: buildPrompt(input) }],
      });
      if (response.stop_reason === 'refusal') return null;
      const text = (response.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
      return parsePages(text);
    },
  };
}
