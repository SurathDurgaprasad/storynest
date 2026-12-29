// Keeps the visitor's Claude API key in this browser only.
//   not remembered -> sessionStorage (gone when the tab closes)
//   remembered     -> localStorage (stays on this device until removed)
// If storage is blocked (some private modes), the key lives in memory for this page only.
// Nothing here logs the key or puts it in a URL.

const SLOT = 'storynest.claudeKey';

function safe(fn, fallback) {
  try { return fn(); } catch { return fallback; }
}

export function createKeyStore({ session = safe(() => globalThis.sessionStorage, null), local = safe(() => globalThis.localStorage, null) } = {}) {
  let memory = '';
  return {
    get() {
      return safe(() => local?.getItem(SLOT), null) || safe(() => session?.getItem(SLOT), null) || memory;
    },
    remembered() {
      return Boolean(safe(() => local?.getItem(SLOT), null));
    },
    save(key, remember) {
      const value = String(key).trim();
      this.forget();
      const target = remember ? local : session;
      const stored = safe(() => { target.setItem(SLOT, value); return true; }, false);
      if (!stored) memory = value;
      return stored;
    },
    forget() {
      memory = '';
      safe(() => local?.removeItem(SLOT));
      safe(() => session?.removeItem(SLOT));
    },
  };
}

/** '' when the key looks usable, otherwise a message that says how to fix it. */
export function checkKey(key) {
  const k = String(key ?? '').trim();
  if (!k) return 'Paste your Claude API key first';
  if (/\s/.test(k)) return 'A key has no spaces. Copy it again from the Claude Console';
  if (k.length < 20 || k.length > 300 || !/^[\x21-\x7E]+$/.test(k)) return 'This does not look like a Claude API key. Copy it again from the Claude Console';
  return '';
}
