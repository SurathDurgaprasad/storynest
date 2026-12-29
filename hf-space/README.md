---
title: StoryNest story server
emoji: 🌙
colorFrom: indigo
colorTo: pink
sdk: docker
app_port: 7860
pinned: false
license: mit
short_description: Free personalised picture books, with your own Claude key
---

# StoryNest story server

The backend of [StoryNest](https://github.com/SurathDurgaprasad/storynest), a free and open-source maker of
personalised bedtime picture books (a cover and ten illustrated pages, in English, Telugu or Hindi).

- `GET /` a simple form that makes a book with the built-in stories, with a PDF download.
- `GET /api/health`, `POST /api/book`, `POST /api/book.pdf` the JSON API used by the story maker on
  GitHub Pages.

**Bring your own key.** Claude writes the story text only when a visitor adds their own Claude API key in the
story maker. The key is sent with that one request in the `X-Anthropic-Key` header, used for it and then
dropped: this server never stores, logs or returns it. Usage is billed to the visitor's own Anthropic
account. Without a key, the built-in stories are used.

This Space needs no secrets. Do not set `ANTHROPIC_API_KEY` here.

This file is copied over `README.md` by the repository's "Deploy story server to Hugging Face Spaces"
workflow. See the repository's README for setup.
