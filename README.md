# StoryNest — demo MVP

Personalised bedtime picture books for Indian families. A parent gives a child's first name, a language (English, Telugu or Hindi), up to two interests and a drawn look, and gets a 10-page illustrated story, "*Name* and the Lost Moon", in which the child helps Chanda Mama (the moon) find his way home with Chinni the palm squirrel.

Everything here runs with no accounts and no build step.

## What is in it

| Path | What it does |
|---|---|
| `web/index.html`, `styles.css`, `app.js` | The shop page: live cover in the hero, sample-book reader, order form with preview, prices, privacy note. Open `web/index.html` in a browser. |
| `web/engine.js` | The story engine, shared by the page and the PDF: story text in 3 languages, gender-aware grammar for Telugu and Hindi, 6 interest-driven adventures, 14 original SVG illustrations, the page model and the Claude brief. |
| `tools/render-book.mjs` | Order JSON (+ optional Claude story JSON) to print HTML. |
| `tools/make_pdf.py`, `book-print.css` | Print HTML to a 216 mm square PDF with WeasyPrint (correct Telugu and Devanagari shaping). |
| `tools/build-book.sh` | One command: `bash tools/build-book.sh order.json out.pdf [--ai]`. |
| `ai/claude_story.py` | Writes a fresh story with Claude, constrained to the fixed scene plan so every page still matches an illustration. Falls back to the built-in story on refusal, schema failure or failed checks. `--dry-run` prints the exact request. |
| `samples/` | Three sample orders and their PDFs for Tanvi, a fictional child (English, Telugu, Hindi). |
| `fonts/` | Baloo 2 and Baloo Tammudu 2 (SIL Open Font License, `fonts/OFL.txt`). |

Requirements: Node 18+, Python 3.10+, `pip install -r requirements.txt` (WeasyPrint needs Pango, present on most Linux hosts).

## How the story writer works

The illustrations are fixed scenes, so any writer, the template or Claude, must return `{title, dedication, pages: [{scene, text}]}` with the scenes in the planned order: `home, emptysky, squirrel, setout, trial:<interest 1>, trial:<interest 2>, hilltop, together, rise, goodnight`. `render-book.mjs` rejects a story whose scenes don't match.

`ai/claude_story.py` uses the Anthropic Python SDK with `claude-opus-5-6`, structured JSON output, effort `medium`, and server-side refusal fallbacks (`fallbacks: "default"`). That model needs 30-day data retention on the API account; under zero data retention switch `MODEL` to `claude-opus-5-5`. Credentials: `ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart`. The live call has not been run yet, because no API account was set up for this demo; `--dry-run` works offline.

## Privacy and data minimisation

- Collected: one first name (validated: one word, letters only, up to 20), the name in Telugu or Hindi script when needed, "he" or "she" for grammar, up to two interests from a list, three appearance choices from short lists, and an optional "with love from" line.
- Not collected: surname, age or birthday, school, city, photos, voice. Photo upload is left out of the MVP on purpose.
- The Claude brief contains only those fields (see "What the story writer receives" on the page). The API does not train on business customers' data by default.
- Live-shop plan: store the order only until delivery plus 30 days, then delete; keep the parent's email separate from the child's name; never use orders for marketing without opt-in; publish a privacy policy written for India's DPDP Act, which asks for verifiable parental consent for under-18 data (have a lawyer check it).

## Demo limits

- The page takes no payment and sends nothing. "Request this book" only shows a confirmation.
- Only the PDF product is built. The keepsake (₹699), narrated (₹999) and animated birthday (₹1,999) tiers are listed as planned.
- The web page shows the book as HTML pages; the PDF comes from the build script (the demo page can't offer downloads).
- Telugu and Hindi text needs a native speaker's proofread before launch.
- One story. More stories mean more scene sets; the engine is built for that.

## To go live

1. Proofread the Telugu and Hindi text with native speakers.
2. Hosting for the page plus a small backend (for example Cloudflare Pages + Workers, or any VPS) that runs `build-book.sh` per order.
3. Payments (for example Razorpay) with GST invoicing, and order email (for example Resend).
4. A Claude API account for fresh stories (optional: the template story works without it).
5. Privacy policy, terms and refund policy, with parental consent at checkout.
6. Then the paid tiers: print-ready keepsake, narration (TTS or a voice artist), animated video.
