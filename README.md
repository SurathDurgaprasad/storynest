# storynest

storynest makes a personalised picture book: a cover and exactly 10 illustrated
pages starring a child, their favourite animal and their favourite colour, in
English, Telugu or Hindi. You get an HTML preview and a print-ready PDF
(210 mm square pages, 11 PDF pages: cover + 10).

- **Story text** comes from original templates written for this project: three
  themes (kindness, courage, sharing) x 10 pages x 3 languages. An optional LLM
  provider (Anthropic, behind an interface) can write the text instead; its
  output is safety-checked and the book falls back to the templates if it fails.
- **Illustrations** are original SVG drawn in code for every page: the child,
  the chosen animal (fox, elephant, rabbit, owl, turtle or cat), ten simple
  scenes, and the chosen colour as the palette accent. No copyrighted
  characters, no text inside the pictures.
- **Telugu and Hindi** text are draft translations. Every one of those strings
  is listed in [NATIVE_REVIEW.md](NATIVE_REVIEW.md) as "needs native-speaker
  review", and every Telugu/Hindi preview shows a visible "Draft translation"
  banner.

Sample books (one per language, invented names) are in [examples/](examples/).

There is also a **shop page** (`web/`, carried over from the cloud build) that can be put online as a static
site: sample books, a "make a book" form whose preview is drawn **in the browser with this same engine**,
prices and a privacy note. It takes no payment and sends nothing. See "Shop page" below and
[DEPLOY.md](DEPLOY.md).

## Setup

Requirements: Windows 11 (or any OS with Node), Node 24. Everything installs
locally into `node_modules/`.

```powershell
cd storynest
npm install
```

PDF rendering uses Playwright's Chromium. The project pins `playwright@1.62.0`,
which uses Chromium revision 1234; if that browser is already in the Playwright
cache (`%LOCALAPPDATA%\ms-playwright` on Windows, `~/.cache/ms-playwright` on
Linux, `~/Library/Caches/ms-playwright` on macOS) nothing is downloaded. Otherwise run
`npx playwright install chromium` once.

No Python is needed (the project chose Node; no `.venv` is created).

## Usage

### Command line

```powershell
npm run build -- --name Mira --age 5 --pronoun she --animal fox --colour teal `
  --city Puddlewick --theme kindness --language en --out out/mira
```

```sh
# Linux / macOS
npm run build -- --name Mira --age 5 --pronoun she --animal fox --colour teal \
  --city Puddlewick --theme kindness --language en --out out/mira
```

Writes `out/mira/book.html` (preview) and `out/mira/book.pdf`. Options:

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

Invalid input (markup such as `<b>`, template characters `{ } |`, digits-only
names, over-long values, unknown options) is rejected with exit code 2.

### Local preview with a form

```powershell
npm run serve
```

Open http://127.0.0.1:5178/ and fill in the form. The server binds to
127.0.0.1 only, stores nothing and regenerates the book on each request
(`/book?...` preview, `/book.pdf?...` download). Stop it with Ctrl+C.

### Shop page (static site)

```sh
npm run site:serve        # = node scripts/build-site.js --serve, http://127.0.0.1:5179/
```

`scripts/build-site.js` copies `web/`, the browser-safe engine files from `src/` (everything except
`cli.js`, `pdf.js` and `server.js`) and the sample books into `site/` (gitignored), checks that every import
reachable from `web/app.js` exists there and needs no Node module or npm package, and optionally serves it on
127.0.0.1. It needs no `npm install`. The page builds the book with `generateBook` + `renderBookHtml` (template
text only, no network) and shows it in a sandboxed frame; `web/_headers` forbids the page from sending data
anywhere. PDFs still come from the CLI or the local server. Prices shown (from the cloud build): Storybook PDF
₹299 (ready), Illustrated keepsake ₹699, Narrated storybook ₹999, Animated birthday story ₹1,999 (planned).

### Other scripts

| Command | What it does |
| --- | --- |
| `npm test` | full test suite (see [TESTING.md](TESTING.md)) |
| `npm run examples` | rebuilds the three sample books in `examples/` |
| `npm run native-review` | regenerates `NATIVE_REVIEW.md` from the templates |
| `npm run site` | builds the static shop site into `site/` |

## Environment variables

See [.env.example](.env.example). Nothing is required; secrets are read from
the environment only and never stored in code.

| Variable | Purpose |
| --- | --- |
| `STORYNEST_PROVIDER` | `template` (default) or `anthropic` |
| `ANTHROPIC_API_KEY` | needed only with `STORYNEST_PROVIDER=anthropic`; without it the templates are used |
| `STORYNEST_MODEL` | optional model override for the anthropic provider (default `claude-opus-5-5`) |
| `PORT` | preview server port (default 5178) |

The LLM provider is used only when both `STORYNEST_PROVIDER=anthropic` and
`ANTHROPIC_API_KEY` are set. It calls the Messages API through the official
`@anthropic-ai/sdk` with the server-side refusal fallback enabled
(`fallbacks: "default"`). Its 10 pages are accepted only if there are exactly
10, each passes the safety check (no unsafe words, markup, links or control
characters, at most 320 characters) and the child's name appears on at least
5 pages. Otherwise, or on any error or refusal, the template text is used.
Scenes and illustrations always come from the templates.

## Fonts

All fonts are local; the HTML never loads a web font (the shop page's CSP allows only `font-src 'self'`). The rounded
storybook faces of the redesign (Grandstander, Baloo 2, Andika) are named first and used where installed; to
ship them to every visitor, add their font files under `web/` with `@font-face`.

| Text | Font stack |
| --- | --- |
| English story text | Sitka Text, Sitka Small, Cambria, Georgia, serif |
| Titles (book) | Baloo 2 or Grandstander if installed, then Bahnschrift, Segoe UI |
| Interface (shop page, preview chrome) | Grandstander or Baloo 2 for headings, Andika for text, if installed; then Segoe UI Variable Display / Bahnschrift and Segoe UI |
| Telugu | Noto Sans Telugu, **Nirmala UI**, Gautami |
| Hindi (Devanagari) | Noto Sans Devanagari, **Nirmala UI**, Mangal |

Nirmala UI ships with Windows 10 and 11 and covers both Telugu and Devanagari;
it is what renders the sample books on this machine (Noto Sans Telugu and Noto
Sans Devanagari are not installed here and are used automatically when they
are). Chromium shapes the scripts with HarfBuzz, so conjuncts such as క్ష and
क्ष form correctly; the test suite checks this and checks that the PDFs embed
an Indic-capable font. On Linux or macOS, install the Noto fonts
(for example `fonts-noto-core`) to get the same result.

## Architecture

```
src/
  sanitize.js        input validation and the fixed option sets
  templates/         original story text: kindness.js, courage.js, sharing.js,
                     animal and colour names, interface strings, translatableStrings()
  story.js           fills templates (pronoun and gender variants), builds the book,
                     accepts or rejects LLM pages
  safety.js          age-appropriateness check for LLM text
  providers/         provider interface: template (default) and anthropic
  art.js             SVG illustrations: 10 scenes, 7 poses, 6 animals, cover
  render.js          HTML for the preview and for print (escapes every string)
  pdf.js             Playwright Chromium HTML -> PDF, safe browser shutdown
  labels.js          form labels shared by server.js and the shop page
  cli.js             command line
  server.js          local form and preview server (127.0.0.1)
web/                 shop page: index.html, app.js, styles.css, _headers,
                     lib/preview.js (engine in the browser), lib/products.js (prices)
scripts/
  build-examples.js  writes examples/
  native-review.js   writes NATIVE_REVIEW.md
  build-site.js      builds site/ for static hosting (wrangler.toml runs it)
test/                node:test suites (see TESTING.md)
```

Flow: raw input -> `validateInput` -> `buildTemplateBook` (or provider text
checked by `acceptLlmPages`) -> `renderBookHtml` (preview or print) ->
`renderPdf`.

Template syntax: `{name}`, `{city}`, `{colour}`, `{animal}`, `{age}`; English
pronoun tokens `{they} {them} {their} {was}`; `{p:she|he|they}` picks a branch
by pronoun (used for Telugu and Hindi verbs and pronouns); `{a:m|f}` picks by
the Hindi grammatical gender of the animal; `{animalObl}` is the Hindi oblique
form. User values are inserted last, so they are never parsed as template
syntax, and the validator rejects `{ } |` and markup characters anyway.

## Content and safety notes

- All sample names and towns are invented.
- Stories are gentle, with no danger beyond wobbly knees on stepping stones.
- Other characters are referred to by name, never by pronoun, so the child's
  pronoun is the only one in each book (this is what the consistency tests check).
- Skin tone and hair style are chosen from the name hash, not from the pronoun.

## Not carried over from the cloud build

The cloud build (`main` history) had a different story engine: one story, "*Name* and the Lost Moon" with
Chanda Mama and Chinni the squirrel, interest-driven adventures, skin tone and hair choices, its own Telugu
and Hindi text, a WeasyPrint (Python) PDF pipeline, a Python Claude story writer, Baloo fonts and a duplicate
copy of the site under `deploy/`. These were left out because they are a second implementation of what this
codebase does (templates, SVG art, Playwright PDF, Anthropic provider) with their own unreviewed
Telugu/Hindi strings. The Lost Moon story would make a good fourth theme later; it needs new templates in
three languages, its scenes, and a native review.

## To go live (from the cloud build's plan)

1. Proofread the Telugu and Hindi text with native speakers (NATIVE_REVIEW.md).
2. Put the shop page online (DEPLOY.md), plus a small backend that runs the PDF build per order.
3. Payments (for example Razorpay) with GST invoicing, and order email.
4. Optional: a Claude API account for fresh story text (the templates work without it).
5. Privacy policy, terms and refund policy, with verifiable parental consent at checkout (India's DPDP Act asks
   for it for under-18 data; have a lawyer check the policy).
6. Then the planned tiers: keepsake, narration, animated birthday story.
