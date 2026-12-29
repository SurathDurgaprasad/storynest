# Put StoryNest online for free

StoryNest has two parts, and both run on free plans with no card:

| Part | What it is | Free host |
| --- | --- | --- |
| Story maker | `web/` + the browser-safe engine from `src/` + `examples/`, built into `site/` by `node scripts/build-site.js` | GitHub Pages (or Cloudflare Pages/Workers) |
| Story server (optional) | `src/server.js` in the `Dockerfile`: Claude text with the visitor's own key, and PDFs | Hugging Face Spaces, Docker SDK, CPU basic |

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
`*.hf.space` and to a story server on localhost. `web/_headers` holds the same policy for hosts that read it.

## Alternative: Cloudflare (free plan)
- Direct upload: `node scripts/build-site.js`, then in Cloudflare, Workers & Pages, create a project from
  uploaded files and upload the contents of `site/`.
- From GitHub: import this repository as a Worker; `wrangler.toml` runs `node scripts/build-site.js` and
  serves `site/` as static assets.

## Story server on Hugging Face Spaces
1. Create a Space (SDK: Docker, hardware: CPU basic, free). Add **no** secrets: visitors bring their own key.
2. In the GitHub repository, add the secret `HF_TOKEN` (a Hugging Face token with write access) and the
   variable `HF_SPACE` (for example `your-name/storynest`).
3. Run **Deploy story server to Hugging Face Spaces** from the Actions tab. It pushes `Dockerfile`,
   `.dockerignore`, the package files, `LICENSE` and `src/`, with `hf-space/README.md` as the Space's
   README (its front matter sets `sdk: docker` and `app_port: 7860`).
4. When the Space shows "Running", open `https://<your-space>.hf.space/api/health`; it answers
   `{"ok":true,"pdf":true}`.
5. Put that address in `web/config.js` as `apiBase` and push. The story maker now shows "Using your key"
   once a visitor saves a key, and offers **Download PDF**.

The image runs as uid 1000, listens on `${PORT:-7860}` and holds no secrets. The server never uses a key of
its own unless `USE_SERVER_KEY=1` is set; never set it (or `ANTHROPIC_API_KEY`) on a public Space. Browser
calls are allowed from `https://surathdurgaprasad.github.io` and localhost; set `ALLOWED_ORIGINS` on the Space
for another address.

## Privacy
- Names a visitor types stay in their own browser unless they add a Claude key; then the story fields and
  the key go to the story server for that one request, which keeps neither.
- Telugu and Hindi books need a native speaker's proofread (NATIVE_REVIEW.md).
