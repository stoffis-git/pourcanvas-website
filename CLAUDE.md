# PourCanvas

Every new or rebuilt page MUST follow the page build guide (tool-first, slabcalc.co structure):

@.claude/page-build-guide.md

## Deploying (Cloudflare Workers since 2026-12-30, not Vercel)

Pushing to `main` does NOT deploy. To publish: commit, push to `main`, then run `npm run deploy` from a checkout at `origin/main`.
It builds, uploads with wrangler and checks that the live homepage and sitemap match the build. A change is only live after it prints `LIVE:`.

- Redirects go in `public/_redirects` (use 308). `vercel.json` is no longer used.
- `/api/*` routes are wired in `worker/index.ts`. Secrets: `npx wrangler@4.177.0 secret put NAME`.
- www redirects to the apex through a separate worker in `worker/www/`; redeploy it with `npm run deploy -- --www`.
- Never add DNS records for `pourcanvas.com` or `www` by hand: the Worker custom domains own them.
