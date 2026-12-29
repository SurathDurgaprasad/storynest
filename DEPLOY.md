# Put StoryNest online for free

StoryNest has two parts, and both run on free plans with no card:

| Part | What it is | Free host |
| --- | --- | --- |
| Story maker | `web/` + the browser-safe engine from `src/` + `examples/`, built into `site/` by `node scripts/build-site.js` | GitHub Pages (or Cloudflare Pages/Workers) |
| Story server (optional) | `src/server.js` in `Dockerfile.light`: Claude text with the visitor's own key (no server PDFs) | Render free web service (`render.yaml`) |

Without the story server the story maker still works: books use the templates, and visitors print or save
a PDF with their browser.

## Check it locally first
```sh
node scripts/build-site.js --serve        # builds site/ and serves it on http://127.0.0.1:5179/
```
(`npm run site:serve` does the same; needs no `npm install`.)

## Story maker on GitHub Pages
1. Make the repository public.
2. Settings, Pages, Build and deployment, Source: **GitHub Actions**.
3. Push to `main` (or run **Deploy story maker to GitHub Pages** from the Actions tab). The workflow
   `.github/workflows/pages.yml` builds `site/` and publishes it at `https://<user>.github.io/storynest/`.

GitHub Pages cannot send response headers, so `web/index.html` carries the content security policy in a
meta tag: only the page's own scripts run, no web fonts load, and the page can connect only to itself, to
`*.onrender.com` and to a story server on localhost. `web/_headers` holds the same policy for hosts that read it.

## Alternative: Cloudflare (free plan)
- Direct upload: `node scripts/build-site.js`, then in Cloudflare, Workers & Pages, create a project from
  uploaded files and upload the contents of `site/`.
- From GitHub: import this repository as a Worker; `wrangler.toml` runs `node scripts/build-site.js` and
  serves `site/` as static assets.

## Story server on Render (free, no card)
1. Sign up at https://render.com with GitHub. Don't add a payment method if you want it to stay free.
2. **New > Blueprint** (or the **Deploy to Render** button in README.md), pick this repository, **Apply**.
   `render.yaml` creates one web service: `runtime: docker`, `plan: free`, `dockerfilePath:
   ./Dockerfile.light`, `healthCheckPath: /api/health`, `autoDeployTrigger: commit`, and the variables
   `USE_SERVER_KEY=0` and `PDF_ENABLED=0`. Add **no** secrets: visitors bring their own key.
3. When the deploy is live, open `https://storynest.onrender.com/api/health` (Render shows the exact
   address); it answers `{"ok":true,"pdf":false}`.
4. Put that address in `web/config.js` as `apiBase` and push to `main` (or re-run **Deploy story maker to
   GitHub Pages**). The story maker now shows "Using your key" once a visitor saves a key.

Free plan limits: 750 free instance hours a month shared by all free services in the workspace (a sleeping
service uses none); sleeps after 15 minutes without traffic and takes about a minute to wake; no lasting
disk (StoryNest stores nothing); with no payment method on the account Render suspends the service when the
hours run out instead of charging. Every push to `main` redeploys it.

Why `Dockerfile.light`: the free plan has 512 MB of memory and 0.1 CPU, too little for Chromium, so this
image has none and makes no PDFs. The story maker hides **Download PDF** and offers **Print or save as PDF**
(the visitor's browser) instead. `./Dockerfile` keeps Chromium and server PDFs for a host with more memory:
change `dockerfilePath` to `./Dockerfile` and `PDF_ENABLED` to `"1"` there.

Both images run as uid 1000, listen on `$PORT` (Render sets it, usually 10000; `docker run` falls back to
7860) and hold no secrets. The server never uses a key of its own unless `USE_SERVER_KEY=1` is set; never set
it (or `ANTHROPIC_API_KEY`) on a public server. Browser calls are allowed from
`https://surathdurgaprasad.github.io` and localhost; set `ALLOWED_ORIGINS` for another address.

## Privacy
- Names a visitor types stay in their own browser unless they add a Claude key; then the story fields and
  the key go to the story server for that one request, which keeps neither.
- Telugu and Hindi books need a native speaker's proofread (NATIVE_REVIEW.md).
