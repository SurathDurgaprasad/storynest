// HTML -> PDF through Playwright's Chromium, which shapes Telugu and
// Devanagari correctly (HarfBuzz) with the local Noto / Nirmala UI fonts.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';

const CLOSE_GRACE_MS = 8000;

/**
 * Launch Chromium and return { browser, close }. On some busy Windows
 * machines browser.close() can stall for a long time after page.pdf(); close()
 * waits a few seconds and then ends the browser's process tree so no
 * background Chromium is ever left running.
 */
export async function launchBrowser() {
  const server = await chromium.launchServer();
  const browser = await chromium.connect(server.wsEndpoint());
  const pid = server.process()?.pid;
  let closed = false;
  async function close() {
    if (closed) return;
    closed = true;
    await browser.close().catch(() => {});
    const done = await Promise.race([
      server.close().then(() => true, () => false),
      new Promise((r) => setTimeout(() => r(false), CLOSE_GRACE_MS)),
    ]);
    if (!done && pid) {
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
      else try { process.kill(pid, 'SIGKILL'); } catch { /* already gone */ }
    }
  }
  return { browser, close };
}

/**
 * Render print-mode HTML to a PDF file. Pass an open `browser` to reuse one;
 * otherwise a browser is launched and closed for this call.
 */
export async function renderPdf(html, outPath, { browser } = {}) {
  const owned = browser ? null : await launchBrowser();
  const b = browser || owned.browser;
  try {
    const page = await b.newPage();
    // Block every network request: the document is self-contained.
    await page.route('**/*', (route) => route.abort());
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    await page.pdf({ path: outPath, width: '210mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
    await page.close();
    return outPath;
  } finally {
    if (owned) await owned.close();
  }
}
