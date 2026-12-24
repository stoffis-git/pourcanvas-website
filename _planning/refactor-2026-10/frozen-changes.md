# Changes to FROZEN Pages (Data-Justified)

The user decided on 2026-10-10 that ranking pages may be improved, including title, meta and intro, when GSC or keyword data shows room. Data source: `_data/gsc/2026-10-10/api/query_page_all.csv` and `query_page_last28.csv`, plus Keyword Planner and the verified data in `src/lib/tools/data/paving.ts`.

Re-check each page in GSC around 2026-11-07 (impressions, position and CTR for the listed queries). If a page lost position on its primary query, revert the title.

| Page | Evidence | Before | After |
|---|---|---|---|
| /blog/driveway/black-concrete-driveway | Position 2.9 (last 28 days) on "black concrete driveway" but CTR 1.1%; meta and intro said $6–12, but verified black integral concrete is plain $6–12 + $2–4 = $8–16 | T: Black Concrete Driveway Ideas: Photos, Cost, Pros & Cons · M: …($6–12/sq ft)… · I: $6–12, $3,000–6,000 | T: Black Concrete Driveway: Cost, Heat, Fading & Photos · M: $8–16/sq ft ($4,000–8,000 for 500 sq ft)… · I: $8–16, $4,000–8,000 (computed) |
| /blog/driveway/modern-driveway-ideas | "driveway design ideas 2026" fell from 3,550 impressions (all-time) to 7 in the last 28 days; "modern concrete driveway" is now the top query (pos 11.7); hard-coded year | T: Driveway Design Ideas for 2026: 10 Modern Looks That Work · H1: Driveway Design Ideas for 2026 · M: $6–20 · I: 2026, $6–12, $14–20 | T: Modern Concrete Driveway Ideas: 10 Designs With Costs ({YEAR}) · H1: Modern Concrete Driveway Ideas for {YEAR} · M: $6–28 · I: {YEAR}, $8–16, $15–28 |
| /blog/patio/best-concrete-finish-pool-deck | Volume is in "concrete finishes for pool decks", "pool deck finishes", "swimming pool concrete deck finishes" and "concrete pool deck finishes" (~710 impressions), not "best concrete finish for pool deck" (28); H2 prices outdated | T: Best Concrete Finish for Pool Decks: Which One to Choose · M: "Best concrete finish…2026 comparison" · H2s ($6–10), ($3–8) | T: Concrete Pool Deck Finishes Compared: Slip, Heat & Cost · M: "Concrete finishes for pool decks compared…" · H2s ($6–12) computed, ($4–8) |
| /blog/walkway/flagstone-vs-concrete-walkway | Meta, intro and body said flagstone $25–45 (mortared only) and stamped $12–18; verified: dry-laid $15–32, mortared $20–45, stamped $8–28, plain $6–12 | M/I/body/FAQ: $25–45 vs $12–18, $2,000–4,000 difference | M/I/body/FAQ: computed from INSTALLED; difference about $1,000–2,300 at typical prices. Title unchanged (it matches the queries) |
| /materials/flagstone | Ranks at pos 4.8 for "is flagstone cheaper than concrete"; meta and intro said $25–45, "two to three times stamped" | M/I: $25–45 | M/I: $15–32 dry-laid, $20–45 mortared vs stamped $8–28 (computed) |
| /materials/exposed-aggregate | Most impressions are driveway/patio/porch variants (exposed aggregate driveway 305, patio 251, porch 126); meta 174 chars; price $8–14 outdated | T: Exposed Aggregate Concrete: Cost, Looks and Finish Guide · M/I: $8–14 | T: Exposed Aggregate Concrete: Driveway & Patio Cost Guide · M/I: $8–16 |
| /materials/broom-finish | Driveway and patio variants (broom finish concrete driveway 75, patio 55, broom finish driveway 37); meta 182 chars; price $6–10 outdated | T: Broom Finish Concrete: Cost, Texture and Best Uses · M/I: $6–10 | T: Broom Finish Concrete: Driveway & Patio Cost, Texture · M/I: $6–12 |
| /blog/patio/patio-color-ideas | Hard-coded "2026" in title, meta and intro (year-stamped queries decay) | "2026" | `CURRENT_YEAR` (same text in 2026) |
| /blog/driveway/concrete-driveway-color-guide | Hard-coded "2026" in meta | "2026" | `CURRENT_YEAR` |

Not changed, because the data doesn't justify it:
- `/` (homepage product page, out of scope)
- stamped-concrete-patterns and stamped-concrete-driveway (low impressions, no clear signal)
- inspiration/stamped-concrete-driveway-cobblestone (pos 1–4 on "stamped cobblestone driveway", CTR 1.9%)
- colored-concrete (title already matches "dye vs stain")

## 2026-10-10 (later): homepage rework (user decision: drop the visualizer pitch)

| Page | Evidence | Before | After |
|---|---|---|---|
| / | User dropped the AI visualizer (generation was a stub; "50,000+ designs" and the testimonials were not real). Homepage GSC is negligible (343 impressions, no meaningful queries). | T: Redesign Your Patio, Driveway & Backyard with AI · Hero = configurator + paywall, pricing, social proof, testimonials, before/after "generated in seconds" | T: Free Paver, Patio & Driveway Calculators · Hero = tool pitch + live patio cost widget · Tool grid · How the numbers work (cited source count) · Project tiles (real counts) · Finishes · Guides · Tool FAQs |

Sitewide: the header CTA is now "Free Calculators" (→ /tools); the footer CTA/blurb, landing-page heroes and CTAs, guide CTAs, and the waitlist blocks became tool links; visualizer promises were removed from content; 14 dead visualizer components were deleted.

## 2026-11-16: GSC re-check (data: `_data/gsc/2026-11-16/`)

Re-check of the 2026-10-10 changes, comparing the 28 days before (Sep 12–Oct 9) with Oct 19–Nov 15: black-concrete-driveway went from 11 to 19 clicks and from position 4.8 to 4.5, and "black concrete" grew from 7 to 624 impressions. modern-driveway-ideas went from 16 to 45 clicks. best-concrete-finish-pool-deck went from 2 to 10 clicks (position 23.6 → 18.8). Those three stay as they are. exposed-aggregate is flat, and broom-finish slipped from position 11.2 to 15.0 (left alone; re-check after the November core update). flagstone lost its primary query, so it is fixed below.

| Page | Evidence | Before | After |
|---|---|---|---|
| /materials/flagstone | "is flagstone cheaper than concrete" fell from position 4.9 to 45, and the page average from 12.1 to 32.2. The Oct 10 intro hedged ("typically above stamped concrete") instead of answering, and the Cost section, FAQ and 200 sq ft example still showed the old $25–45 range, contradicting the intro. | I: "Flagstone runs $15–32 … dry-laid and $20–45 mortared — typically above stamped concrete …"; Cost/FAQ: $25–45, stone $3–8, $5,000–9,000 | I: answer-first "No, flagstone is not cheaper than concrete. It runs $15–32 … against $6–12 for plain concrete and $8–28 for stamped …"; Cost/FAQ computed from `INSTALLED`/`MATERIAL_ONLY` (stone $2–15, 200 sq ft $3,000–6,400 dry-laid / $4,000–9,000 mortared); new FAQ "Is flagstone cheaper than concrete?"; flagstone calculator link. Title unchanged. |
| /blog/driveway/black-concrete-driveway | Additive only. The page has the strongest image-search position on the site ("black concrete" image search position 2.3, 893 impressions in 28 days) | 0 section images | 6 section images (ChatGPT backend of the image-gen pipeline, prompts in `image-gen/master-pin-tracker.csv`); related tools + driveway finish selector, paver calculator. Title, meta, intro and hero image unchanged. |
| /blog/driveway/modern-driveway-ideas | Additive only. Top click page; links help Google discover the "URL is unknown" pages | — | Contextual links to exposed-aggregate-driveway and black-stamped-concrete; related links to charcoal-concrete-driveway, black-stamped-concrete, exposed-aggregate-driveway, driveway-edging-ideas, paver calculator, paver installation cost calculator. Title, meta and intro unchanged. |

Not frozen, changed on the same evidence: circular-driveway-ideas and driveway-border-ideas got two appended sections each (small circular / round vs horseshoe vs turnaround; paver border / entrance border) plus one FAQ and tool links each. Cannibalization: /materials/stamped-concrete hands "stamped concrete driveway" to the blog guide (H2 renamed, keyword removed, link moved up); concrete-patio-vs-pavers links stamped-concrete-vs-pavers for the stamped-vs-pavers cost queries; the meta description of /inspiration/modern-driveway-concrete now describes its specific look instead of the generic "modern concrete driveways".

Re-check all of the above after the November 2026 core update finishes (expected ~2026-11-24), around 2026-12-01.

## 2026-11-19: image pass on pages with Google Images impressions (plan: `_planning/images-2026-11/image-improvement-plan.md`)

Data: `_data/gsc/2026-11-19/api/image_page_last28.csv` and `image_query_page_last28.csv`. Google Images is about 40% of Google clicks (130 of 326) at position ~27. Only images changed: title, meta, H1, intro and H2 order are byte-identical (check-pages FROZEN baseline passes). Every new image passed the QC rubric in `image-gen/IMAGEN_STYLE_GUIDE.md`; the log is `_planning/images-2026-11/qc-log.csv`. Re-check image queries per page around 2026-12-10.

| Page | Evidence | Before | After |
|---|---|---|---|
| /blog/driveway/black-concrete-driveway | #1 image page (4,174 impr; "black concrete" 856 @2.4). The hero had a grey band across the sky and ~35% empty frame | `driveway-black-concrete.jpg` v1 (local backup: `~/Documents/pourcanvas-image-backups/driveway-black-concrete-v1-2026-11-19.jpg`) | Same URL replaced in place (near-black broom driveway, PNW modern home, legible WA plate); `ogImageAlt` added; new section image in "Comparing Black Concrete to Other Dark Driveway Options" (black/charcoal/dark-grey test panels; "dark concrete" 103 @8.4) |
| /materials/broom-finish | Web demand: "broom finish concrete driveway" 37, "broom finish driveway" 23, "broom finish concrete patio" 20. Image demand: texture queries ("broom finish concrete texture", "light broom finish concrete"). The hero (tan patio) doesn't show the texture at thumbnail size | images[0] = inspiration-warm-tan-broom-finish-patio; og = broken `/og/material-broom-finish.jpg` | images[0] = `broom-finish-concrete-driveway-raking-light.jpg` (driveway, grooves read at 200 px); images[1] = `light-medium-heavy-broom-finish-concrete-texture.jpg`; old images kept in the gallery; og = new hero |
| /materials/colored-concrete | All 5 images were stains; no integral color, though "colored concrete" 173 @26.7, "colored concrete driveway" 35, "dyed concrete" 51 | images[0] = slate-blue stained driveway; og = broken `/og/` path | images[0] = `colored-concrete-driveway-sandstone-integral-color.jpg`, images[1] = `concrete-color-samples-integral-color-and-stain.jpg`; stained images kept in the gallery; og = new hero |
| /blog/patio/stamped-concrete-patterns | Hero 404 on R2 ("stamped concrete patterns" 865 @29, "modern stamped concrete patterns" 358 @19.5) | `stamped-patterns-gallery.jpg` (404) | Hero `modern-grey-ashlar-slate-stamped-concrete-patio.jpg`; section images: six-pattern sample panels, ashlar/cobblestone/herringbone close-ups |
| /blog/driveway/modern-driveway-ideas, /blog/driveway/stamped-concrete-driveway, /blog/patio/best-concrete-finish-pool-deck, /blog/patio/patio-color-ideas, /blog/walkway/flagstone-vs-concrete-walkway, /materials/exposed-aggregate, /inspiration/stamped-concrete-driveway-cobblestone | Image queries at pos 5–40 with no matching image | – | Additive section/gallery images only (see plan §2); stamped-concrete-driveway "Brick Running Bond" loses its mismatched herringbone tile in favor of a true running-bond image; materials og paths fixed |

## 2026-12-02: paver calculator consolidation (plan: `_planning/rank-push-2026-12/plan.md` row 1; user approved 2026-12-02)

Data: `_data/gsc/2026-12-01/api/query_page_last28.csv`, DataForSEO volume and SERP pulls of 2026-12-01 (see plan Sources). Title, meta, H1 and H2 order of `/` are unchanged (check-pages FROZEN baseline passes, no re-snapshot needed). No redirects. Re-check "paver calculator" per URL in the ~2026-12-29 and ~2027-01-26 GSC pulls; if `/` loses position without `/tools/paver-calculator` gaining, move the card back into the grid.

| Page | Evidence | Before | After |
|---|---|---|---|
| / | "paver calculator" (9,900/mo US, May peak 27,100) had 304 impressions @19.6 in the last 28 days, split across four URLs: `/` 191 @17.5, `/tools` 42 @8.2, `/tools/paver-patio-cost-calculator` 28 @24.9. The page that should rank, `/tools/paver-calculator`, only showed for "pavers calculator" (9 @42.3). Daily position swung 3.4–29.1 (Nov 20–30): Google is rotating URLs. | Tool grid: paver patio cost calculator first; the paver calculator was the 4th card in "Paving calculators", one link whose anchor ran heading + summary together | Featured first card above the grid (`FeaturedPaverCard`, H3): exact anchor "Paver Calculator" → `/tools/paver-calculator`, plus the default result line computed by the tool's own engine ("A 12×12 patio takes 404 pavers of 6 × 9 in, with 5% extra for cuts"); the card is removed from the grid below so it is not listed twice |

Not frozen, same consolidation: `/tools` hub gets the same featured card first (H2) and the paver calculator leads `toolPages` (ItemList position 1); `/tools/paver-patio-cost-calculator` gets "Need counts, not cost? → Paver Calculator" under Last updated; contextual "paver calculator" anchors were added to concrete-patio-vs-pavers, concrete-patio-cost, curved-walkway-ideas, driveway-edging-ideas, /materials/concrete-pavers and /materials/stamped-concrete.

## 2026-12-03: Discover eligibility (share image + robots meta, no visible change)

Data: the GSC API pull `_data/gsc/2026-12-03/discover/` shows Discover 2026-11-21..23 (29 impressions, 0 clicks), the site's first appearance. The API anonymizes the page at this volume. The site had no `max-image-preview:large`, and 124/165 og:images were 896x1280 portrait (Google's Discover large-image minimum is 1200 px wide). Title, meta, H1, intro, body and on-page images are unchanged. Re-check the `discover_date` series in each GSC pull, and Google Images impressions for these pages, ~2026-12-29.

| Page | Before | After |
|---|---|---|
| Sitewide (`index.html`) | no robots meta | `<meta name="robots" content="max-image-preview:large">` |
| /blog/driveway/black-concrete-driveway, /blog/driveway/modern-driveway-ideas, /blog/driveway/stamped-concrete-driveway, /blog/patio/best-concrete-finish-pool-deck, /blog/patio/patio-color-ideas, /blog/patio/stamped-concrete-patterns, /blog/walkway/flagstone-vs-concrete-walkway, /materials/broom-finish, /materials/colored-concrete, /materials/exposed-aggregate, /inspiration/stamped-concrete-driveway-cobblestone (FROZEN) + 5 non-frozen pages (see `src/content/discover-images.ts`) | og:image = portrait hero (or 1536x1024 on 2 materials pages); Article `image` = gallery/og image | og:image = 16:9 crop (1536x864) of a landscape image already on the page; Article `image` starts with 16:9, 4:3, 1:1 crops, then the old images |

## 2026-12-03: CTR push on pages above 1k human impressions (plan: `_planning/ctr-push-2026-12/README.md`)

Data: `_planning/ctr-push-2026-12/data/` (GSC L28 2026-11-05..12-02, bot queries removed) plus DataForSEO live SERPs (US mobile, 2026-12-03). Each page report in `_planning/ctr-push-2026-12/pages/` has the full before/after and evidence. Every frozen page also got new sections and FAQs appended (no reorder or delete), with `updatedAt` 2026-12-03. Re-check ~2026-12-29 and ~2027-01-26. Revert a title if the page's head-query position drops by more than 2.

| Page | Evidence | Before (title) | After (title); meta/intro |
|---|---|---|---|
| /blog/driveway/black-concrete-driveway | "black concrete" 821 impr, 1 click (0.12%) at pos 5.7. The SERP is "what is it / how to get it" (AI Overview, product and pigment pages); the old title never says what it is | Black Concrete Driveway: Cost, Heat, Fading & Photos | Black Concrete Driveway: $8–16/sq ft, How It's Made & Photos (price from `BLACK_PER_SQFT`). Meta now opens with the definition; one definition sentence prepended to the intro |
| /blog/driveway/modern-driveway-ideas | "modern concrete driveway" 200 impr, 1 click at pos 8.8. The SERP is image-pack-led and the title had no photo promise | Modern Concrete Driveway Ideas: 10 Designs With Costs (YEAR) | Modern Concrete Driveway Ideas: 10 Designs, Photos & Costs (YEAR). Meta is answer-first with the $6–12 / $14–20 range; the intro gets a definition sentence |
| /blog/driveway/stamped-concrete-driveway | Head query CTR 0.28% at pos 21.8, and the title promised "12 styles" the page doesn't deliver | Stamped Concrete Driveway Ideas: 12 Styles | Stamped Concrete Driveway Ideas (YEAR): 7 Patterns, Colors & Cost. Meta leads with $12–20/sq ft; the intro's "12 styles" claim is removed |
| /blog/patio/stamped-concrete-patterns | 0 clicks on ~1k impr at pos 28–58, and the title promised "30+ designs" while the page covers 6 families | Stamped Concrete Patterns: 30+ Designs With Photos | Stamped Concrete Patterns: Photos, Colors and Costs ($12–20/sq ft). Intro is answer-first; the "30+" claim is removed |
| /inspiration/stamped-concrete-driveway-cobblestone | 0 clicks on 286 impr at pos 4–18 | Cobblestone Stamped Concrete Driveway Inspiration | Cobblestone Stamped Concrete Driveway: Colors, Cost & Photos. Meta adds $12–20 vs $25–50 (figures already on the page) |
| /blog/patio/patio-color-ideas, /blog/patio/best-concrete-finish-pool-deck, /blog/walkway/flagstone-vs-concrete-walkway, /materials/broom-finish, /materials/colored-concrete, /materials/exposed-aggregate | No snippet problem found (positions 20–70, or the head query already front-loaded) | unchanged | Title, meta, H1 and intro unchanged; appended sections and FAQs only |

## 2026-12-14: Rank push batch 2 (plan rows 3, 4a, 5), no FROZEN pages touched

Data: `_planning/rank-push-2026-12/plan.md` (GSC L28 to 2026-12-01). None of these pages is FROZEN in `url-inventory.csv`; logged for the ~2026-12-29 and ~2027-01-26 re-checks. URLs unchanged.

| Page | Evidence | Before (title) | After (title) |
|---|---|---|---|
| /blog/patio/concrete-patio-vs-pavers | Cluster 328 impr @53.7, split with /materials/concrete-pavers; 0 tables | Concrete Patio vs Pavers: Which Wins in YEAR? | Concrete Patio vs Pavers (YEAR): $6–12 vs $8–22/Sq Ft, 20-Year Cost. Rebuilt: 11 H2s, 9 tables, FAQ 7 |
| /materials/concrete-pavers | Title "Concrete Pavers vs Poured Concrete" cannibalized "pavers vs concrete" (59 @43.6) | Concrete Pavers vs Poured Concrete: Cost and Styles | Concrete Pavers: Cost, Styles & Lifespan; contextual "pavers vs concrete" link to the blog |
| /materials/concrete-overlay | "concrete overlay" 255 @58.2; 938 words, 0 tables | Concrete Overlay: Cost, How It Works, When to Use It | Concrete Overlay (YEAR): Types, Cost per Sq Ft & Lifespan. 11 H2s, 9 tables, figures from data/poolDeck.ts |
| /blog/patio/concrete-patio-ideas | "concrete patio ideas on a budget" 101 @20.1 | unchanged | Budget tier table (6 tiers × 4 sizes) appended to the budget H2 |

## 2026-12-24: Stamped concrete color picker re-check follow-up (links + anchor only)

Data: `_data/gsc/2026-12-24/api/query_page_last28.csv`. The tool (/tools/stamped-concrete-color-picker, indexed 2026-12-19) outranks /blog/patio/stamped-concrete-patterns on "stamped concrete colors and patterns" (52 vs 75) and "stamped concrete patio colors" (47 vs 70). Titles, meta, H1 and intros unchanged; URLs unchanged. Re-check ~2027-01-21.

| Page | Change |
|---|---|
| /blog/patio/stamped-concrete-patterns (FROZEN) | Anchor of the 2026-12-02 tool link changed from "stamped concrete color picker" to "stamped concrete colors and patterns" (sentence reworded, same section) |
| /blog/patio/patio-color-ideas (FROZEN) | Additive: one sentence linking "stamped concrete color combinations" to the tool in "Stamped Concrete Patio Color Combinations" |
| /blog/driveway/black-stamped-concrete | Additive: one sentence linking "stamped concrete colors" to the tool in "Base and Release Color Pairings" |
| /tools/stamped-concrete-color-picker | H2 "Stamped Concrete Color Combinations That Work" → "Best Stamped Concrete Color Combinations" ("best stamped concrete color combinations" 5 impr @14.8, the page's best position) |
