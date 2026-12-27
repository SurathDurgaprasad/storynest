#!/usr/bin/env bash
# Build one storybook PDF from an order.
#   tools/build-book.sh order.json out.pdf          # built-in story
#   tools/build-book.sh order.json out.pdf --ai     # Claude writes the story, falls back to built-in
set -euo pipefail
cd "$(dirname "$0")/.."
order="$1"; out="$2"; tmp="$(mktemp -d)"
story_arg=()
if [[ "${3:-}" == "--ai" ]]; then
  if python3 ai/claude_story.py "$order" "$tmp/story.json"; then story_arg=("$tmp/story.json");
  else echo "Claude story not usable, using the built-in story" >&2; fi
fi
node tools/render-book.mjs "$order" tools/_book.html "${story_arg[@]}"
python3 tools/make_pdf.py tools/_book.html "$out"
rm -f tools/_book.html; rm -rf "$tmp"
