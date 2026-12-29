# Contributing to StoryNest

Thank you for helping. StoryNest is a free, open-source picture-book maker; every change should keep it
gentle, private and free to run.

## Ways to help
- **Review the Telugu and Hindi text.** Every string is listed in [NATIVE_REVIEW.md](NATIVE_REVIEW.md) with
  its English meaning. Open an issue or a pull request with corrections; change the templates in
  `src/templates/` and run `npm run native-review` to regenerate the list.
- **Write a new theme** (10 pages in all three languages, scenes and poses from `src/art.js`).
- **Draw a new animal or scene** in `src/art.js` (plain SVG, no text, no copyrighted characters).
- Fix bugs, improve accessibility, or improve the docs.

## Working on the code
```sh
node scripts/build-site.js --serve     # story maker, no install needed
npm install && npm test                # full test suite (PDF tests need Playwright's Chromium)
```
Suites that need no packages: `node --test test/api.test.js test/site.test.js test/story.test.js test/sanitize.test.js test/render.test.js test/provider.test.js test/native-review.test.js`.

## Rules
- Keep stories safe for young children; LLM text must keep passing `src/safety.js`.
- Never log, store or return a visitor's API key, and never add a key to the repository.
- Ask for no more about a child than a book needs (no surnames, birthdays, schools, addresses or photos).
- Keep the static site working without a server and without a key (template mode).
- Small pull requests with tests are easiest to review.

By contributing you agree that your contribution is licensed under the [MIT licence](LICENSE).
