#!/bin/bash
# Build and deploy pourcanvas.com to Cloudflare Workers. Usage: npm run deploy
# Pushing to GitHub does NOT deploy. Commit and push to main first, then run this.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
WRANGLER="npx -y wrangler@4.177.0"
INPUTS=(src public api worker scripts index.html package.json package-lock.json vite.config.ts tailwind.config.ts postcss.config.js wrangler.jsonc)

# Only pushed main may go live: a stale worktree would roll the site back.
git fetch -q origin main
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  echo "ABORT: HEAD is not origin/main. Merge, pull and push first." >&2; exit 1
fi
if ! git diff --quiet HEAD -- "${INPUTS[@]}"; then
  echo "ABORT: uncommitted changes in build inputs:" >&2
  git diff --stat HEAD -- "${INPUTS[@]}" >&2; exit 1
fi
UNTRACKED=$(git ls-files --others --exclude-standard -- src api worker)
if [ -n "$UNTRACKED" ]; then
  echo "ABORT: untracked source files:" >&2; echo "$UNTRACKED" >&2; exit 1
fi

npm run build

# Vite copies all of public/; keep local-only (untracked) files off the live site.
git ls-files --others -z -- public | while IFS= read -r -d '' f; do
  rm -f "dist/${f#public/}"
done
PAGES=$(find dist -name '*.html' | wc -l | tr -d ' ')
if [ "$PAGES" -lt 150 ]; then echo "ABORT: only $PAGES pages built" >&2; exit 1; fi

# stdin closed = non-interactive, so wrangler never waits on a prompt.
$WRANGLER deploy </dev/null
if [ "${1:-}" = "--www" ]; then $WRANGLER deploy -c worker/www/wrangler.jsonc </dev/null; fi

# The live homepage must match this build (new versions take a few seconds to spread).
for _ in $(seq 1 20); do
  if curl -fsS -m 10 https://pourcanvas.com/ 2>/dev/null | cmp -s - dist/index.html \
    && curl -fsS -m 10 https://pourcanvas.com/sitemap.xml 2>/dev/null | cmp -s - dist/sitemap.xml; then
    echo "LIVE: $PAGES pages, commit $(git rev-parse --short HEAD)"; exit 0
  fi
  sleep 3
done
echo "FAILED: https://pourcanvas.com does not match this build after 60s" >&2; exit 1
