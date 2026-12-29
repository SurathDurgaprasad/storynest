#!/usr/bin/env node
// Builds the static story maker into site/ (gitignored) for GitHub Pages or Cloudflare static assets:
//   web/            the story maker (index.html, app.js, config.js, lib/, styles.css, _headers)
//   src/ (subset)   the story engine, so the browser makes previews with the same code as the CLI
//   examples/       the sample books (HTML, cover PNGs, PDFs)
// Then checks that every static import reachable from app.js exists in site/ and is browser-safe
// (no node: modules, no npm packages). No dependencies; the Pages workflow and wrangler.toml run it.
//   node scripts/build-site.js [--out site] [--serve [port]]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Node-only engine files (Playwright PDF, CLI, local server) stay out of the site.
export const NODE_ONLY = new Set(['cli.js', 'pdf.js', 'server.js']);

function copyDir(from, to, filter = () => true) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(a, b, filter);
    else if (filter(entry.name, a)) fs.copyFileSync(a, b);
  }
}

const STATIC_IMPORT = /^\s*(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm;

/** Walks static imports from `entry`; returns { files, problems }. */
export function checkModuleGraph(entry) {
  const seen = new Set();
  const problems = [];
  const stack = [entry];
  while (stack.length) {
    const file = stack.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    if (!fs.existsSync(file)) { problems.push(`missing ${file}`); continue; }
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(STATIC_IMPORT)) {
      const spec = m[1] ?? m[2];
      if (!spec.startsWith('./') && !spec.startsWith('../')) { problems.push(`${path.basename(file)} imports "${spec}" (not available in a browser)`); continue; }
      stack.push(path.resolve(path.dirname(file), spec));
    }
  }
  return { files: [...seen], problems };
}

export function buildSite(out = path.join(ROOT, 'site')) {
  fs.rmSync(out, { recursive: true, force: true });
  copyDir(path.join(ROOT, 'web'), out);
  copyDir(path.join(ROOT, 'src'), path.join(out, 'src'), (name, full) => name.endsWith('.js') && !(path.dirname(full) === path.join(ROOT, 'src') && NODE_ONLY.has(name)));
  copyDir(path.join(ROOT, 'examples'), path.join(out, 'examples'), (name) => /\.(html|png|pdf)$/.test(name));
  const { files, problems } = checkModuleGraph(path.join(out, 'app.js'));
  if (problems.length) throw new Error(`Site module check failed:\n  ${problems.join('\n  ')}`);
  return { out, modules: files.length };
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.pdf': 'application/pdf' };

function serve(dir, port) {
  const headers = { 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': fs.readFileSync(path.join(dir, '_headers'), 'utf8').match(/Content-Security-Policy:\s*(.+)/)[1].trim() };
  http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const file = path.resolve(dir, '.' + (rel === '/' ? '/index.html' : rel));
    if (!file.startsWith(dir + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, headers); return res.end('Not found'); }
    res.writeHead(200, { ...headers, 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  }).listen(port, '127.0.0.1', () => console.log(`story maker on http://127.0.0.1:${port}/  (Ctrl+C to stop)`));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const outArg = args.indexOf('--out');
  const out = path.resolve(outArg >= 0 ? args[outArg + 1] : path.join(ROOT, 'site'));
  const { modules } = buildSite(out);
  console.log(`Built ${path.relative(process.cwd(), out) || out} (${modules} browser modules checked)`);
  const s = args.indexOf('--serve');
  if (s >= 0) serve(out, Number(args[s + 1]) || 5179);
}
