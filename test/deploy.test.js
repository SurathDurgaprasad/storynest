// The free Render deployment: render.yaml, the two Dockerfiles, and no Hugging Face leftovers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('render.yaml: one free Docker web service on the light image, real health route, no secrets', () => {
  const y = read('render.yaml');
  assert.equal((y.match(/- type: web/g) || []).length, 1);
  assert.match(y, /runtime: docker/);
  assert.match(y, /plan: free/);
  assert.match(y, /dockerfilePath: \.\/Dockerfile\.light/);
  assert.match(y, /healthCheckPath: \/api\/health/);
  assert.match(y, /autoDeployTrigger: commit/);
  assert.match(y, /key: USE_SERVER_KEY\s+value: "0"/);
  assert.match(y, /key: PDF_ENABLED\s+value: "0"/);
  assert.equal(/key:\s*ANTHROPIC_API_KEY/.test(y), false);
  assert.ok(fs.existsSync(path.join(root, 'Dockerfile.light')));
});

test('both Dockerfiles listen on $PORT with the 7860 fallback, run as a non-root user and hold no key', () => {
  for (const f of ['Dockerfile', 'Dockerfile.light']) {
    const d = read(f);
    assert.match(d, /PORT=\$\{PORT:-7860\}/, f);
    assert.match(d, /^USER (1000|node)$/m, f);
    assert.match(d, /HOST=0\.0\.0\.0/, f);
    assert.equal(/ENV[^\n]*ANTHROPIC_API_KEY/.test(d), false, f);
  }
  const light = read('Dockerfile.light');
  assert.match(light, /PDF_ENABLED=0/);
  assert.equal(/playwright:/.test(light), false);
});

test('no Hugging Face deployment files are left', () => {
  assert.equal(fs.existsSync(path.join(root, 'hf-space')), false);
  assert.equal(fs.existsSync(path.join(root, '.github/workflows/deploy-hf-space.yml')), false);
});
