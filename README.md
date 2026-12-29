# StoryNest

Free, open-source bedtime picture books where your child is the hero: a cover and ten illustrated pages,
in English, Telugu or Hindi, made in your browser.

<!-- Add a screenshot here: docs/screenshot.png (the story maker's first screen and a book preview). -->

**Live demo:** coming soon (link placeholder)

## What it does

You type your child's first name and pick their age, pronouns, favourite animal, favourite colour, a home
town and a theme. StoryNest makes a personalised picture book (210 mm square pages: a cover and 10 story
pages) that you can read on screen, download, print or save as a PDF. It is free, needs no account and keeps
nothing.

- **Story text** comes from original templates written for this project: three themes (kindness, courage,
  sharing) x 10 pages x 3 languages. Optionally, **Claude writes fresh text with your own API key**; that
  text is safety-checked and the book falls back to the templates if it fails.
- **Illustrations** are original SVG drawn in code for every page: the child, the chosen animal (fox,
  elephant, rabbit, owl, turtle or cat), ten simple scenes, and the chosen colour as the palette accent. No
  copyrighted characters, no text inside the pictures, no photos needed.
- **Telugu and Hindi** text are draft translations. Every one of those strings is listed in
  [NATIVE_REVIEW.md](NATIVE_REVIEW.md) as "needs native-speaker review", and every Telugu/Hindi preview shows
  a visible "Draft translation" banner.

Sample books (one per language, invented names) are in [examples/](examples/).

## Features

- A story maker page (`web/`) that runs as a static site: live cover as you type, a four-step form, the book
  preview drawn in the browser with the same engine as the command line.
- Downloads: **Download book** (a self-contained HTML file), **Print or save as PDF** (the browser's print
  window), and **Download PDF** from the story server when one is connected.
- **Bring your own Claude key** (optional), kept only in your browser.
- A command line and a small local server that make print-ready PDFs with Playwright's Chromium.
- Telugu and Devanagari shaped correctly (HarfBuzz in Chromium) with local fonts only.

## Bring your own Claude key: how it works and what is sent

StoryNest never uses a key of its own on the public site. If you want Claude to write the story text:

1. Get a key at https://platform.claude.com/settings/keys.
2. In the story maker, open **Template mode** (top right) and paste the key under **Your Claude API key**.
   Leave **Remember on this device** unticked to keep it only until you close the tab (sessionStorage), or
   tick it to keep it on this device (localStorage). **Remove key** forgets it.
3. Make a book. The status changes to **Using your key**.

What happens to the key:

- It stays in your browser. It is sent only with the one request that writes a story (`POST /api/book`),
  in the `X-Anthropic-Key` header, to the story server set in `web/config.js`. It is never put in a URL.
- The server builds an Anthropic client for that request only, with that key, and then drops it. It never
  stores, logs or returns the key; error responses carry only a short code such as `key_refused`.
- The PDF request (`POST /api/book.pdf`) sends no key and never calls Claude: it reuses the pages already
  written, after checking them again.
- Usage is billed to **your own Anthropic account**. The model is `claude-opus-5-5` (override on a
  self-hosted server with `STORYNEST_MODEL`).
- Without a key, or when no story server is connected, the book uses the templates and the page says
  "Template mode: add your Claude key for AI-written results".

Only the story fields (first name, age, pronouns, animal, colour, town, theme, language) are sent to Claude.
Claude's 10 pages are used only if there are exactly 10, each passes the safety check (no unsafe words,
markup, links or control characters, at most 320 characters) and the child's name appears on at least 5
pages. Otherwise, or on any error or refusal, the template text is used. Scenes and illustrations always
come from the templates.

## Run it locally

Requirements: Node 22 or later. The story maker and the API need no `npm install`; PDFs need it.

### Story maker only (no install)

```sh
git clone https://github.com/SurathDurgaprasad/storynest
cd storynest
node scripts/build-site.js --serve        # http://127.0.0.1:5179/
```

`npm run site:serve` does the same. Books use the templates; **Print or save as PDF** uses your browser.

### Story maker with the story server (Claude text and server PDFs)

```sh
npm install
npx playwright install chromium            # once, if the pinned Chromium is not in the Playwright cache
npm run serve                              # story server on http://127.0.0.1:5178/
```

Then set `apiBase: 'http://127.0.0.1:5178'` in `web/config.js` and, in a second terminal, run
`node scripts/build-site.js --serve`. Open http://127.0.0.1:5179/ and add your key in the page.

The server also has its own simple form at http://127.0.0.1:5178/ (`/book?...` preview, `/book.pdf?...`
download). It binds to 127.0.0.1 unless `HOST` is set. That form cannot carry a key, so it uses the
templates unless you opt in to the server's own key: `USE_SERVER_KEY=1 ANTHROPIC_API_KEY=... npm run serve`.
Never set `USE_SERVER_KEY` on a public server.

### Command line

```sh
npm run build -- --name Mira --age 5 --pronoun she --animal fox --colour teal \
  --city Puddlewick --theme kindness --language en --out out/mira
```

In PowerShell, end each line with a backtick instead of `\`. Writes `out/mira/book.html` (preview) and
`out/mira/book.pdf`. With `STORYNEST_PROVIDER=anthropic` and `ANTHROPIC_API_KEY` set in your shell, Claude
writes the text with your key.

| Flag | Values |
| --- | --- |
| `--name` | 1 to 24 letters (any script), spaces, hyphen, apostrophe |
| `--age` | whole number 2 to 10 |
| `--pronoun` | `she`, `he`, `they` |
| `--animal` | `fox`, `elephant`, `rabbit`, `owl`, `turtle`, `cat` |
| `--colour` | `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink` |
| `--city` | optional, up to 30 letters; defaults to the made-up town Puddlewick |
| `--theme` | `kindness`, `courage`, `sharing` |
| `--language` | `en`, `te` (Telugu), `hi` (Hindi) |
| `--out` | output folder (default `out`) |

Invalid input (markup such as `<b>`, template characters `{ } |`, digits-only names, over-long values,
unknown options) is rejected with exit code 2.

PDF rendering uses Playwright's Chromium. The project pins `playwright@1.62.0`; if that browser is already
in the Playwright cache (`%LOCALAPPDATA%\ms-playwright` on Windows, `~/.cache/ms-playwright` on Linux,
`~/Library/Caches/ms-playwright` on macOS) nothing is downloaded. On Linux or macOS, install the Noto fonts
(for example `fonts-noto-core`) for Telugu and Devanagari.

### Other scripts

| Command | What it does |
| --- | --- |
| `npm test` | full test suite (see [TESTING.md](TESTING.md)) |
| `npm run examples` | rebuilds the three sample books in `examples/` |
| `npm run native-review` | regenerates `NATIVE_REVIEW.md` from the templates |
| `npm run site` | builds the static story maker into `site/` |

### Environment variables

See [.env.example](.env.example). Nothing is required.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `STORYNEST_PROVIDER` | CLI | `template` (default) or `anthropic` |
| `ANTHROPIC_API_KEY` | CLI; server only with `USE_SERVER_KEY=1` | your own key for local use |
| `USE_SERVER_KEY` | server | `1` lets a self-hosted server use `ANTHROPIC_API_KEY` when a request has no key. Default off |
| `STORYNEST_MODEL` | CLI, server | model override (default `claude-opus-5-5`) |
| `PORT`, `HOST` | server | default `5178` and `127.0.0.1` (the Docker image uses `7860` and `0.0.0.0`) |
| `ALLOWED_ORIGINS` | server | extra browser origins allowed to call the API, comma-separated (GitHub Pages of this repo and localhost are always allowed) |

## Run the tests

```sh
npm install
npm test
```

`node --test test/api.test.js test/site.test.js test/story.test.js test/sanitize.test.js test/render.test.js test/provider.test.js test/native-review.test.js`
runs every suite that needs no packages. See [TESTING.md](TESTING.md).

## Deploy for free

Nothing here needs a paid plan or a card.

### Story maker on GitHub Pages

`.github/workflows/pages.yml` builds `site/` (no `npm install`) and publishes it on every push to `main`.
Once the repository is public: Settings, Pages, Source "GitHub Actions". The site works under
`https://<user>.github.io/storynest/` because every path in it is relative. While the repository is private
the workflow builds but skips deploying.

Cloudflare Pages or Workers (free plan) also work: see [DEPLOY.md](DEPLOY.md) and `wrangler.toml`.

### Story server on Hugging Face Spaces (optional)

The server is what lets visitors use their own Claude key and download server-made PDFs.

1. Create a Space on https://huggingface.co (SDK: Docker, hardware: free CPU basic). Add no secrets.
2. In this GitHub repository add a secret `HF_TOKEN` (a Hugging Face token with write access) and a variable
   `HF_SPACE` (for example `your-name/storynest`).
3. Run the workflow **Deploy story server to Hugging Face Spaces** (Actions tab). It pushes `Dockerfile`,
   the package files and `src/` with [hf-space/README.md](hf-space/README.md) as the Space's README.
4. Set `apiBase` in `web/config.js` to the Space's address, for example
   `https://your-name-storynest.hf.space`, and push. The page's CSP already allows `*.hf.space`.

The server allows browser calls from `https://surathdurgaprasad.github.io` and localhost; add a fork's
Pages address with `ALLOWED_ORIGINS`. It runs at most two PDF jobs at once and answers "busy" otherwise.
A free Space sleeps when idle, so the first request after a while can take a minute.

## Project structure

```
src/
  sanitize.js        input validation and the fixed option sets
  templates/         original story text: kindness.js, courage.js, sharing.js,
                     animal and colour names, interface strings, translatableStrings()
  story.js           fills templates (pronoun and gender variants), builds the book,
                     accepts or rejects LLM pages
  safety.js          age-appropriateness check for LLM text
  providers/         provider interface: template (default) and anthropic (per-request key)
  art.js             SVG illustrations: 10 scenes, 7 poses, 6 animals, cover
  render.js          HTML for the preview and for print (escapes every string)
  pdf.js             Playwright Chromium HTML -> PDF, safe browser shutdown
  labels.js          form labels shared by server.js and the story maker
  cli.js             command line
  server.js          local form + JSON API (/api/health, /api/book, /api/book.pdf)
web/                 story maker: index.html, app.js, config.js (apiBase), styles.css, _headers,
                     lib/preview.js (engine in the browser), lib/api.js (the only network code),
                     lib/key-store.js (the visitor's key, in this browser only)
scripts/
  build-examples.js  writes examples/
  native-review.js   writes NATIVE_REVIEW.md
  build-site.js      builds site/ for static hosting
test/                node:test suites (see TESTING.md)
hf-space/README.md   Hugging Face Space card (copied over README.md on deploy)
Dockerfile           story server image for the Space
.github/workflows/   pages.yml (GitHub Pages), deploy-hf-space.yml (manual)
```

Flow: raw input -> `validateInput` -> `buildTemplateBook` (or provider text checked by `acceptLlmPages`)
-> `renderBookHtml` (preview or print) -> `renderPdf`.

Template syntax: `{name}`, `{city}`, `{colour}`, `{animal}`, `{age}`; English pronoun tokens
`{they} {them} {their} {was}`; `{p:she|he|they}` picks a branch by pronoun (used for Telugu and Hindi verbs
and pronouns); `{a:m|f}` picks by the Hindi grammatical gender of the animal; `{animalObl}` is the Hindi
oblique form. User values are inserted last, so they are never parsed as template syntax, and the validator
rejects `{ } |` and markup characters anyway.

## Fonts

All fonts are local; the HTML never loads a web font (the story maker's CSP allows only `font-src 'self'`).
The rounded storybook faces (Grandstander, Baloo 2, Andika) are named first and used where installed; to ship
them to every visitor, add their font files under `web/` with `@font-face`.

| Text | Font stack |
| --- | --- |
| English story text | Sitka Text, Sitka Small, Cambria, Georgia, serif |
| Titles (book) | Baloo 2 or Grandstander if installed, then Bahnschrift, Segoe UI |
| Interface | Grandstander or Baloo 2 for headings, Andika for text, if installed; then Segoe UI Variable Display / Bahnschrift and Segoe UI |
| Telugu | Noto Sans Telugu, **Nirmala UI**, Gautami |
| Hindi (Devanagari) | Noto Sans Devanagari, **Nirmala UI**, Mangal |

## Content and safety notes

- All sample names and towns are invented.
- Stories are gentle, with no danger beyond wobbly knees on stepping stones.
- Other characters are referred to by name, never by pronoun, so the child's pronoun is the only one in each
  book (this is what the consistency tests check).
- Skin tone and hair style are chosen from the name hash, not from the pronoun.
- The story maker asks for no surname, birthday, school, address or photo, and stores nothing.

## Contributing

Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). The most useful help right now is a native
speaker's review of the Telugu and Hindi text listed in [NATIVE_REVIEW.md](NATIVE_REVIEW.md). New themes
(for example a moon story), animals and scenes are welcome too.

## Licence

MIT, see [LICENSE](LICENSE). Copyright (c) 2026 Surath Durgaprasad.
