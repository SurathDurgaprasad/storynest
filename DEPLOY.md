# Put the StoryNest shop page online

Carried over from the cloud build's `deploy/DEPLOY.md` and updated for this codebase. The shop page is static:
`web/` plus the browser-safe part of the story engine (`src/`) and the sample books (`examples/`), copied
into `site/` by `node scripts/build-site.js`. No server, no database, no secrets. Cloudflare's free plan hosts
it at an address ending in `.workers.dev` (or `.pages.dev`); a domain can be added later. This matches the
PelliVerse plan, so one Cloudflare account can hold both.

`web/_headers` sets a strict content security policy: only the page's own scripts run, no web fonts are
loaded, and the page cannot send data anywhere (`connect-src 'none'`, `form-action 'none'`). The preview is
shown in a sandboxed frame without scripts.

What the site does **not** do: make PDFs (that needs Playwright's Chromium, so it runs on a computer with
`npm run build` or `npm run serve`), take payments, or call Claude.

## Check it locally first
```sh
node scripts/build-site.js --serve        # builds site/ and serves it on http://127.0.0.1:5179/
```
(`npm run site:serve` does the same. Works the same in PowerShell, bash and zsh; needs no `npm install`.)

## Option A: upload the files (about 5 minutes, no GitHub)
1. `node scripts/build-site.js` (writes `site/`).
2. Sign in to Cloudflare at https://dash.cloudflare.com, open Workers & Pages and create a project from
   uploaded files (direct upload). Name it `storynest` and upload the contents of `site/`.
3. Deploy. Cloudflare shows the address, for example `storynest.pages.dev`. To update, build and upload again.

## Option B: deploy from GitHub (updates go live on every push)
1. In Cloudflare, Workers & Pages, create a Worker by importing this repository.
2. `wrangler.toml` tells it to run `node scripts/build-site.js` and serve `site/` as static assets.
   By hand instead: `npx wrangler@4 deploy` (Wrangler is not a dependency of this repo).

## Before telling customers about it
- The page says ordering is not open: "Request this book" takes no payment and sends nothing. Keep it that way
  until payments, terms and a privacy policy are in place (see README, To go live).
- Names a visitor types stay in their own browser; nothing is stored or sent.
- Telugu and Hindi books need a native speaker's proofread first (NATIVE_REVIEW.md).
