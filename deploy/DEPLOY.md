# Put the StoryNest demo online

The demo is five static files (`storynest-site/`, also packed as `storynest-site.zip`). No server, no database, no secrets. Cloudflare's free plan hosts it and gives a free address ending in `.pages.dev` or `.workers.dev`; a domain can be added later. This matches the PelliVerse plan, so one Cloudflare account can hold both.

`_headers` sets a strict content security policy: only the page's own scripts run, fonts come from Google Fonts, and the page can't send data anywhere.

## Option A: upload the zip (about 5 minutes, no GitHub)
1. Sign in to Cloudflare (or create a free account) at https://dash.cloudflare.com.
2. Open Workers & Pages and create a new project from uploaded files (Cloudflare calls it direct upload).
3. Name it `storynest` and drop in `storynest-site.zip` (or the unzipped folder).
4. Deploy. Cloudflare shows the address, for example `storynest.pages.dev`.

To update later, upload a new zip to the same project.

## Option B: deploy from GitHub (updates go live on every push)
1. Create a private GitHub repo and connect GitHub to Claude, so changes can be pushed for you.
2. Push this `deploy/` folder (with `wrangler.toml`).
3. In Cloudflare, Workers & Pages, create a Worker by importing that repo. `wrangler.toml` tells it to serve `storynest-site/` as static assets.

## Before telling customers about it
- The page says it is a demo: "Request this book" takes no payment and sends nothing. Keep it that way until payments, terms and a privacy policy are in place (see README, To go live).
- Names a visitor types stay in their own browser; nothing is stored or sent.
