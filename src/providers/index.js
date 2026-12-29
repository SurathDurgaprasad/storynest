// Story provider interface:
//   { id: string, generatePages(input) => Promise<string[] | null> }
// Returning null means "use the built-in templates".

import { createAnthropicProvider } from './anthropic.js';

export const templateProvider = {
  id: 'template',
  async generatePages() {
    return null;
  },
};

/**
 * Pick a provider from environment variables. The deterministic templates are
 * the default; the Anthropic provider needs both an explicit opt-in and a key.
 */
export function selectProvider(env = process.env, { client } = {}) {
  const wantsLlm = String(env.STORYNEST_PROVIDER || '').toLowerCase() === 'anthropic';
  if (wantsLlm && env.ANTHROPIC_API_KEY) {
    return createAnthropicProvider({ client, model: env.STORYNEST_MODEL || undefined });
  }
  return templateProvider;
}
