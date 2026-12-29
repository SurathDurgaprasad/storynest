// Talks to the optional story server (config.apiBase). This is the only file that makes network requests.
// The visitor's key goes only in the X-Anthropic-Key header of writeStory(), the one AI request.
// No cookies, no referrer, no caching; the key is never put in a URL or logged.
import { config } from '../config.js';

const base = () => String(config.apiBase || '').trim().replace(/\/+$/, '');
export const hasServer = () => base() !== '';

function request(path, { method = 'GET', body, headers = {}, timeout = 60000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  return fetch(base() + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json', ...headers } : headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    cache: 'no-store',
    signal: ctrl.signal,
  }).finally(() => clearTimeout(timer));
}

/** true when the server answers and can make PDFs. */
export async function checkServer() {
  if (!hasServer()) return false;
  try {
    const res = await request('/api/health', { timeout: 15000 });
    return res.ok && (await res.json()).pdf === true;
  } catch {
    return false;
  }
}

/** -> { ok, source, pages, ai } or { ok: false, error } */
export async function writeStory(input, key) {
  try {
    const res = await request('/api/book', { method: 'POST', body: input, headers: key ? { 'X-Anthropic-Key': key } : {}, timeout: 180000 }); // a sleeping free server takes about a minute to wake
    const data = await res.json().catch(() => ({}));
    return res.ok ? data : { ok: false, error: data.error || 'server_error' };
  } catch {
    return { ok: false, error: 'unreachable' };
  }
}

/** -> Blob (application/pdf) or null. Sends no key: the pages were written already. */
export async function fetchPdf(input, pages) {
  try {
    const res = await request('/api/book.pdf', { method: 'POST', body: { ...input, pages }, timeout: 120000 });
    return res.ok ? await res.blob() : null;
  } catch {
    return null;
  }
}
