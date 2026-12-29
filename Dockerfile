# StoryNest story server (src/server.js), full image: Claude story text with the visitor's own key, and
# server-made PDFs with Playwright's Chromium. Chromium is too heavy for Render's free plan (512 MB memory,
# 0.1 CPU: two PDF jobs at once can run it out of memory), so render.yaml builds Dockerfile.light instead.
# Use this one on a host with more memory, for example a paid Render instance or your own machine.
# No secrets in this image. Do not set ANTHROPIC_API_KEY on a public server: visitors bring their own key.
#
#   docker build -t storynest .
#   docker run --rm -p 7860:7860 storynest      # then http://127.0.0.1:7860/ and /api/health

# The Playwright image of the version pinned in package-lock.json, with its Chromium already installed.
FROM mcr.microsoft.com/playwright:v1.62.0-noble

# Telugu and Devanagari fonts for the PDFs (the books name Noto Sans Telugu / Noto Sans Devanagari first).
RUN apt-get update \
 && apt-get install -y --no-install-recommends fonts-noto-core \
 && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    HOST=0.0.0.0

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY src ./src

# Run as a non-root user (uid 1000). Ubuntu noble images may already have a user with that id.
RUN (getent passwd 1000 >/dev/null || useradd -m -u 1000 user) && chown -R 1000:1000 /app
USER 1000
# Chromium writes its profile and crash files under $HOME; /tmp is always writable.
ENV HOME=/tmp

# Hosts such as Render set $PORT (Render uses 10000); 7860 is the fallback for a plain `docker run`.
EXPOSE 7860
CMD ["sh", "-c", "PORT=${PORT:-7860} exec node src/server.js"]
