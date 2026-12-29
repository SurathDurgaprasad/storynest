# Testing storynest

## How to run

```powershell
npm install
npm test            # 11 files, 107 tests
```

`npm test` runs `node --test --test-reporter=spec "test/**/*.test.js"` (Node's
built-in test runner, no extra framework). The PDF, shaping and server tests
launch Playwright's Chromium (revision 1234, pinned through `playwright@1.62.0`).
No test makes a real network call: the Anthropic client is a fake object
passed into the provider (or a fake client factory passed into the server), the
servers listen on 127.0.0.1 with a random port, and PDF rendering aborts every
network request.

## What is covered

| File | Tests | Covers |
| --- | --- | --- |
| `test/sanitize.test.js` | 19 | valid input, whitespace and Unicode (Telugu/Devanagari names), apostrophe and hyphen allowed, markup and template characters rejected (`<b>`, `<script>`, `&`, `"`, `{{ }}`, `/`, backtick), empty/over-long names and towns, digits-only and control characters, age 2 to 10 whole numbers only, fixed option sets, case-insensitivity, default town |
| `test/story.test.js` | 17 | exactly 10 pages + cover for every theme x language x pronoun (27 books), templates exist for all 3 languages, the name on the cover and on at least 6 pages, no unresolved tokens for every animal, town/animal/colour used, **pronoun consistency** in English (forbidden and required pronouns, plural verbs for "they"), Telugu and Hindi (pronoun words and every `{p:...}` verb branch), unsafe-word list over every theme x animal x colour, page length, determinism, draft flag, default template provider, bad input rejected |
| `test/art.test.js` | 9 | the validator rejects malformed XML (sanity check), **every scene x pose x animal SVG is well-formed XML** (fast-xml-validator) with an `<svg>` root, namespace and viewBox, cover SVG for every animal x colour, colour accent present, six distinct animals, child figure present, no `<text>`/`<script>`/`href`, every page of every theme, same seed gives the same picture |
| `test/render.test.js` | 9 | HTML escaping, one cover + 10 story sheets, **the name is escaped** (`D'Lima` becomes `D&#39;Lima`), markup injected into a book object is escaped, `<html lang>`, draft-translation banner shown for Telugu and Hindi only, print mode, local fonts only (Noto + Nirmala UI, no web fonts), 11 inline SVGs |
| `test/provider.test.js` | 11 | templates by default, LLM only with `STORYNEST_PROVIDER=anthropic` **and** a key, prompt carries age, pronouns and the default model, valid LLM pages used with template scenes, fallback to templates on wrong page count, unsafe words, markup, missing name, refusal, thrown error |
| `test/pdf.test.js` | 7 | **PDF has exactly 11 pages (cover + 10) in English, Telugu and Hindi** (checked with pdf-lib), Telugu and Hindi PDFs embed a Nirmala/Noto font, **Telugu and Devanagari conjuncts shape** (క్ష and क्ष are narrower than their parts drawn separately), all three language previews lay out 10 pages of text |
| `test/cli-server.test.js` | 4 | CLI flag parsing, CLI writes HTML + an 11-page PDF, CLI rejects bad input with exit code 2 and writes nothing, local server: form, preview with banner and PDF link, 11-page PDF download, escaped 400 page for bad input, 404 |
| `test/site.test.js` | 13 | the static story maker built by `scripts/build-site.js`: contents, browser-safe import graph, in-browser preview in all three languages, field errors, page elements, sandboxed preview; the CSP (meta tag and `_headers` agree, connections only to itself, `*.onrender.com` and the local server); **no prices, checkout or ordering left**; every local file the page links to exists; `config.js` ships with no server (template mode); the key panel (password input, unticked remember box, remove, status, privacy note, key link); **the key is sent only in the `X-Anthropic-Key` header of the story request** (never in a URL, the PDF request or the console); the key store (sessionStorage by default, localStorage when remembered, memory when storage is blocked, remove clears both); server story text used only when it passes the safety checks |
| `test/api.test.js` | 12 | the server's JSON API: CORS for the GitHub Pages origin and localhost only, with `X-Anthropic-Key` allowed; **no header -> templates** even when the server has `ANTHROPIC_API_KEY`; **header -> Claude with that key** for that request only; `USE_SERVER_KEY=1` opt-in; **the key never appears in responses, headers, a PDF or the console**, even when the API error text contains it; malformed key refused without echo; unsafe Claude text falls back with a reason code; `/api/book.pdf` renders checked pages and never calls Claude; input errors (400, 413, 405, 404); at most two PDF jobs at once (503); the local form uses the templates; **`PDF_ENABLED=0`** (the free Render image): health says `pdf: false`, PDF routes answer 503 `pdf_off`, stories still work |
| `test/deploy.test.js` | 3 | `render.yaml` is one free Docker web service on `Dockerfile.light` with health check `/api/health`, `USE_SERVER_KEY="0"`, `PDF_ENABLED="0"` and no key; both Dockerfiles listen on `$PORT` (7860 fallback), run as a non-root user and set no key; no Hugging Face deployment files are left |
| `test/native-review.test.js` | 3 | every Telugu/Hindi string has an id and English meaning, NATIVE_REVIEW.md matches the templates exactly, every string has a row marked "needs native-speaker review" |

The pronoun tests were checked against deliberate breakage: shifting the
pronoun branch index made the Telugu, Hindi and branch tests fail, and giving
"they" the verb "was" and possessive "his" made both English pronoun tests fail.
Both changes were reverted.

## Run on 2026-12-29 (free backend moved from Hugging Face Spaces to Render)

Linux, Node v22.24.0, `node_modules` installed, **no Chromium** on that machine. `npm test`:

| File | Tests | Result |
| --- | --- | --- |
| `test/api.test.js` | 12 | 12 passed |
| `test/deploy.test.js` (new) | 3 | 3 passed |
| `test/site.test.js` | 13 | 13 passed |
| `test/sanitize.test.js`, `story`, `art`, `render`, `provider`, `native-review` | 68 | 68 passed |
| `test/cli-server.test.js` | 4 | 2 passed, 2 failed: need Playwright's Chromium |
| `test/pdf.test.js` | 7 | 7 failed: need Playwright's Chromium |

**107 tests, 98 passed, 9 failed, all 9 only because Chromium is missing** (the same 9 fail on `main` there).
`node --check` passed for every file in `web/` and `web/lib/`. Neither Docker image was built and nothing
was deployed.

## Run on 2026-12-29 (open-source conversion: payments removed, bring your own key)

Linux, Node v22, **no `node_modules`** (installs were not allowed in that session) and no Chromium.
Each file was run with `node --test <file>`.

| File | Tests | Result |
| --- | --- | --- |
| `test/api.test.js` (new) | 11 | 11 passed |
| `test/site.test.js` | 13 | 13 passed (the old price-list test was replaced by the no-payments, CSP, key-panel and key-store tests) |
| `test/provider.test.js` | 11 | 11 passed |
| `test/story.test.js` | 17 | 17 passed |
| `test/sanitize.test.js` | 19 | 19 passed |
| `test/render.test.js` | 9 | 9 passed |
| `test/native-review.test.js` | 3 | 3 passed |
| `test/art.test.js` | 9 | **not run**: needs `fast-xml-validator` and `fast-xml-parser` |
| `test/pdf.test.js` | 7 | **not run**: needs `pdf-lib` and Playwright's Chromium |
| `test/cli-server.test.js` | 4 | **not run**: needs `pdf-lib` and Playwright's Chromium |

**83 of 103 tests run, 83 passed.** `node --check` passed for every file in `web/`, `web/lib/` and
`src/server.js`. The page was not opened in a real browser (no Chromium on that machine), and the Docker
image and both workflows were not run.

## Run on 2026-12-29 (after merging the cloud build's web page)

Linux, Node v22.24.0, **no `node_modules`** (installs were not allowed in that session) and no Chromium.

| File | Tests | Result |
| --- | --- | --- |
| `test/sanitize.test.js` | 19 | 19 passed |
| `test/story.test.js` | 17 | 17 passed |
| `test/render.test.js` | 9 | 9 passed |
| `test/provider.test.js` | 11 | 11 passed |
| `test/native-review.test.js` | 3 | 3 passed |
| `test/site.test.js` (new) | 6 | 6 passed: the built site has the page, the browser-safe engine and the sample books but no `cli.js`/`pdf.js`/`server.js`; the import check catches `node:` imports and missing files; the in-browser preview makes a 10-page book with 11 SVGs in English, Telugu and Hindi (draft banner only for Telugu/Hindi, no scripts); bad input gives field errors; every element `web/app.js` uses exists and the preview frame is sandboxed; the CSP forbids sending data; the carried-over price list (removed since) |
| `test/art.test.js` | 9 | **not run**: needs `fast-xml-validator` and `fast-xml-parser` |
| `test/pdf.test.js` | 7 | **not run**: needs `pdf-lib` and Playwright's Chromium |
| `test/cli-server.test.js` | 4 | **not run**: needs `pdf-lib` and Playwright's Chromium |

**65 of 85 tests run, 65 passed.** Run the full `npm test` (85 tests) after `npm install` with Chromium.

Manual checks: `node scripts/build-site.js --serve` served the page, its modules, the sample books and the CSP
header; `src/pdf.js` and paths outside `site/` gave 404. The local server (`src/server.js`) was started with a
stub in place of Playwright: the form shows the shared labels, `/book` in Telugu returned 11 SVGs with the
draft banner, and bad input returned 400. The web page was not opened in a real browser (no Chromium).

## Earlier run (2026-12-27)

Command: `npm test` on Windows 11, Node v24.15.0, Playwright 1.62.0 (Chromium 1234).

```
ℹ tests 79
ℹ suites 0
ℹ pass 79
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 13136.1031
```

**79 passed, 0 failed, 0 skipped.** Exit code 0, no warnings in the output.

## Manual checks done (2026-12-27)

- Built the three sample books with `npm run examples` and opened the cover
  and page screenshots (`examples/*-cover.png`, `examples/*-page2.png`).
  Telugu and Devanagari text shape correctly in Nirmala UI, the draft banner
  shows on the Hindi and Telugu previews, and the cover title no longer
  overlaps the picture (fixed during this check by moving the title above the
  art).
- Checked with pdf-lib that each `examples/*.pdf` has 11 pages.
- Ran the CLI by hand with a valid English book (wrote HTML + PDF) and with
  `--name "<b>"` (rejected with a clear message and the usage text).
- Viewed the form page at desktop width and the Telugu preview at 390 px wide.
- Confirmed no Chromium process from storynest is left running after the
  tests, the CLI or the examples script.

## Known gaps

- **Translations are unreviewed.** All 100 Telugu and Hindi strings need a
  native speaker (see NATIVE_REVIEW.md). The tests check pronoun and verb
  consistency mechanically, not grammar, register or naturalness.
- Names typed in Latin script are inserted unchanged into Telugu/Hindi text;
  there is no transliteration, and Telugu case endings attach directly to
  the animal word.
- The story text does not change with age; age appears on the cover and is
  passed to the optional LLM.
- The safety word list is English-only, so LLM-written Telugu/Hindi text is
  only checked for length, markup, links and the child's name.
- The real Anthropic API was not called (no key used); the provider is
  tested with a fake client only.
- Shaping was verified with Nirmala UI only, because Noto Sans Telugu and
  Noto Sans Devanagari are not installed on this machine.
- On this busy machine `browser.close()` sometimes stalled for 40 s or more
  after `page.pdf()`. `src/pdf.js` therefore waits 8 s and then ends the
  Chromium process tree with `taskkill`. This works, but it is a workaround.
- No automated visual-regression test; illustrations were reviewed by eye.

## Run on Linux with packages installed (2026-12-29)

Node 24.24, Python 3.13, on a cloud machine with each project's listed packages installed.

`npm ci`, then `npm test`: 85 tests, 76 passed. The 9 failures are the PDF, preview and local-server tests, which need Playwright Chromium; browser downloads are blocked on that machine.
