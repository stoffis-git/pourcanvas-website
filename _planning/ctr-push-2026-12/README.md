# CTR push 2026-12: every page above 1k human impressions (web + image, last 28 days)

Goal: significantly more clicks on pages that already get impressions, in both web results and Google Images, through better text (title, meta, intro, sections that match real queries, FAQ) and new query-matched images. Started 2026-12-03.

## Data (read before touching a page)

- `data/pages_l28.csv`: L28 (2026-11-05..12-02) per page: human web impressions (bot queries removed), web clicks, image impressions and clicks.
- `data/<path with / as __>.csv`: the top queries per page. `type` = web_l28 / image_l28 / web_prev28. Bot queries are already removed ("driveway design ideas 20xx", "walkway renovation cost", "online concrete driveway quote"): never optimize for them.
- Older context: `_planning/images-2026-11/image-improvement-plan.md` §2 (per-page image audit, 2026-11-19), `_planning/rank-push-2026-12/plan.md` (the user's decisions of 2026-12-02 are binding), `_planning/refactor-2026-10/frozen-changes.md` (what changed on FROZEN pages and why).
- Live SERP: use the DataForSEO MCP (`mcp__dataforseo__api_request`, Google organic live advanced, US, en, mobile) for at most 2 head queries per page. Note what wins the top positions, the PAA questions, whether there is an image pack or an AI Overview, and what the top titles promise.

## Rules

1. **Project rules first.** Follow `CLAUDE.md`, `.claude/page-build-guide.md` §0, §3, §6, §7 and the content type in `src/content/types.ts`. Use `CURRENT_YEAR` (`src/lib/year.ts`) and never hard-code a year.
2. **FROZEN pages** (`status` column in `_planning/refactor-2026-10/url-inventory.csv`):
   - Title, meta, H1 and intro may change only with data in the page CSV: low CTR at a good position, a query mismatch, or wrong numbers.
   - Keep the query the page ranks for front-loaded in the title.
   - The URL never changes.
   - Record before/after and the evidence in your page report (I consolidate `frozen-changes.md`; don't edit it).
3. **Web CTR levers:**
   - The title uses the wording of the highest-impression queries at position ≤ 20 and promises what the SERP lacks (a number, a count of ideas with photos, a cost range, a comparison).
   - Meta description 140–160 chars, answer-first, with a number.
   - The intro answers the head query in the first sentence.
   - Don't bait. The page must deliver what the title promises.
4. **Content (guide §6):**
   - For every query at position 5–40 with meaningful impressions that the page doesn't answer directly, add or extend a section. Use answer-first prose with specific numbers and a markdown table where it fits.
   - Add PAA questions from the SERP as FAQs when the page doesn't answer them.
   - Append new sections after the existing ones (before FAQ). Never reorder or delete sections that rank.
   - Every number must be traceable: `src/lib/tools/data/*.ts`, `/methodology`, numbers already on the page, or a named source (ACI, PCA, NRMCA, manufacturer data, HomeAdvisor/Angi 2026, etc.). Never fabricate data, experiences or quotes.
   - Concrete cost/volume is slabcalc.co's lane: link the matching slabcalc calculator instead of building plain-concrete cost content.
   - Add 2–5 contextual internal links to sibling pages/tools where natural.
   - Bump `updatedAt` to 2026-12-03 only on pages whose body content you changed.
5. **Images (you write briefs; you don't generate):**
   - Propose 2–4 new images per page, aimed at the image queries with the most impressions and the weakest CTR, and at web queries whose SERP shows an image pack.
   - Each image must literally depict its query (the plan's §1 definition, items 1–6) and follow `image-gen/IMAGEN_STYLE_GUIDE.md` (read it).
   - At least one image per page is **landscape 3:2 at full width**; it becomes the page's Google Discover image.
   - Hero changes: propose SWAP only for a defect or mismatch, otherwise ADD as section images.
   - Don't redo images made 2026-11-19 or later unless they're defective (check `image-gen/master-pin-tracker.csv`, `chat_url` / `section` columns).
   - Each brief must say which existing (or newly added) section heading it belongs under.
6. **Concurrency:**
   - Other agents edit the same content files (`src/content/articles/driveway.ts` etc.) at the same time. Re-read right before each edit, keep edits small and targeted, and only touch your own page objects.
   - Don't touch templates, components, `SeoHead`, `master-pin-tracker.csv`, `frozen-changes.md`, sitemaps or `dist/`.
   - Don't build, commit or deploy. You may run `npx tsc --noEmit -p .`.

## Page report: `pages/<path with / as __>.md`

1. **Diagnosis:** numbers from the CSV, the SERP findings, and why CTR is low (3–6 bullets).
2. **Changes made:** title/meta/H1/intro before → after (with evidence if FROZEN), plus new or extended sections and FAQs (headings only).
3. **Image briefs:** a table with columns `image_filename` (keyword-descriptive, `.jpg`), `page_type` (`article-section` | `article-hero` | `material` | `inspiration-detail`), `orientation` (`landscape 3:2` | `portrait 3:4`), `section` (exact heading), `ai_prompt` (2–5 concrete sentences: subject, pattern/color/finish geometry, camera, light, home style, vehicle + US state + plate text if a car is in the frame; the subject must fill the frame per the style guide), `alt_text`, `caption` (one fact), `target_query`, `action` (ADD | SWAP <old filename>).
4. **Expected effect and re-check:** which query/metric should move, and by when.

## Status 2026-12-03 (end of run)

- **Text:** 18 pages edited by 9 agents. Reports are in `pages/`. Frozen title/meta changes are logged in `_planning/refactor-2026-10/frozen-changes.md`, and the baseline was re-snapshotted.
- **Images:** 63 briefs.
  - 61 were generated, passed QC and were wired: 69 generations, 8 QC fails retried. Log: `qc-log.csv`.
  - 2 were skipped: a half-circle brief that duplicated an image from 2026-11-19, and the circular hero swap, whose result read as pavers (the old hero was kept).
  - Wiring: `wire_images.py`.
- **Discover:** all 18 pages are in `src/content/discover-images.ts` with 16:9/4:3/1:1 crops.
- **Re-check:** GSC ~2026-12-29 and ~2027-01-26 (`pages_l28.csv` is the baseline). Watch web CTR on the retitled pages, image clicks per page, and the `discover_date` series.
