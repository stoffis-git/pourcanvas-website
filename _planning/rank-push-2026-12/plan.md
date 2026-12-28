# Rank Push Plan: queries at positions ~20–65 → page 1 (2026-12-01)

Planning only. Nothing on the site has been changed.

## Sources (every number below comes from one of these)

- **GSC**: `_data/gsc/2026-12-01/api/`. `query_page_last28.csv` (L28), `query_page_prev28.csv` (P28), `page_date.csv` (weekly page averages, Mon-start weeks), `query_week.csv` (daily), `url_inspection.csv`. Bot queries matching `^driveway design ideas 20\d\d$|^walkway renovation cost$|^online concrete driveway quote$` are excluded. Positions are impression-weighted averages.
- **Vol**: DataForSEO `keywords_data/google_ads/search_volume/live`, US/en, pulled 2026-12-01 (12-month average; monthly values are quoted where seasonality matters). Google Ads assigns the same volume to close variants (for example, "stamped concrete vs pavers cost", "pavers vs stamped concrete cost" and "cost of pavers vs stamped concrete" each show 480). **Don't add those numbers together.**
- **SERP**: DataForSEO `serp/google/organic/live/advanced`, US/en, depth 10, pulled 2026-12-01. One snapshot each.
- **On-page**: `dist/*.html` built 2026-11-20 (word count of `<main>`, tables, H2s, internal links). Pages edited after Nov 20 may differ slightly.
- DataForSEO usage: 3 volume calls and 9 SERP calls (12 in total, under the cap of 15).

## Executive read

1. Impressions grew because Google indexed about 90 new URLs, not because we lost rankings. Most of the clusters at positions 50–60 belong to pages indexed between Nov 19 and Nov 24 (url_inspection `lastCrawlTime`). Their weekly positions are still settling.
2. The page-1 SERPs for almost every target are weak: local contractors, Reddit/Facebook/Pinterest threads, and posts from 2019–2024. Authority is not what keeps us off page 1. The causes are **cannibalization (3–4 of our URLs per cluster), thin pages without tables, and a missing tool on the largest decorative cluster (overlay)**.
3. The biggest single opportunity is **"paver calculator" (9,900/mo; May peak 27,100)**. Google already shows pourcanvas at **#3 (`/tools/paver-patio-cost-calculator`) and #6 (`/tools`)** in the live SERP, but it keeps rotating between the homepage, `/tools` and the cost calculator. The page that should rank, `/tools/paver-calculator`, barely shows. Fix it before the March–May season.
4. "Concrete driveway cost" is slabcalc's query. **slabcalc.co ranks #3 organic** for it live. Hand it off; don't push.

## Ranked table

Pos = L28 impression-weighted position unless noted. Impact is relative and based on volume, current position and SERP weakness. It is not a traffic forecast.

| # | Query cluster | Target URL | Vol (US/mo) | Current pos (L28) | Why not page 1 | Action | Effort | Expected impact |
|---|---|---|---|---|---|---|---|---|
| 1 | paver calculator, pavers calculator, concrete/brick paver calculator | `/tools/paver-calculator` | paver calculator 9,900 (Oct 1,300 → May 27,100) | "paver calculator" 304 impr @19.6, split: `/` 191 @17.5, `/tools` 42 @8.2, paver-patio-cost-calc 28 @24.9. `/tools/paver-calculator` only shows for "pavers calculator" (9 @42.3). Daily pos swings 3.4–29.1 (Nov 20–30). | **Cannibalization / wrong page.** Google can't tell which of 4 URLs is the paver calculator. Live SERP: our cost calculator #3, `/tools` #6. Competitors: spetz.ai, calcurator.org, sqcalculator.com, mypaverpal.com, homedit.com, Google Play app. All are thin. | Consolidate on `/tools/paver-calculator`. (a) Homepage (FROZEN; log in frozen-changes.md with the data above): make the paver calculator the first, largest tool card, with the exact anchor "Paver Calculator" and the default 12×12 → 404 pavers result shown. (b) `/tools` hub: list the paver calculator first with a one-line "how many pavers" answer. (c) `/tools/paver-patio-cost-calculator`: add a link near the top: "Need counts, not cost? → Paver Calculator". (d) Add "paver calculator" contextual anchors from the 5–6 indexed paver/patio guides that lack one (26 exact-text "paver calculator"/"Paver Calculator" anchors in `<main>` as of dist Nov 20). **Decision needed:** whether the homepage should instead *become* the paver calculator (embed the full tool), because it is the URL Google picks most often. | S–M | **High.** Largest volume, already touching the top 10, and the season starts in ~3 months. |
| 2 | stamped concrete vs pavers (cost / price / patio variants, 24 queries) | `/tools/stamped-concrete-vs-pavers-cost-calculator` | stamped concrete vs pavers 880; …cost 480; pavers vs stamped concrete cost 480; cost of pavers vs stamped concrete 480 (variants share volume) | Cluster 760 impr @62.7 (P28 503 @62.8). Split: blog `/blog/patio/stamped-concrete-vs-pavers` 526, tool 111 (weekly @90–93), `/blog/patio/concrete-patio-vs-pavers` 102 | **Cannibalization (3 URLs) + new tool with almost no links.** The tool has 2 in-main inbound links vs 11 for the blog (dist Nov 20). The blog has 0 tables. The SERP is the weakest in this set: a 2019 RedFlagDeals thread, Reddit, Pinterest, 2 Facebook posts and local contractors (aspenwood, affordablepatio, northeastdecorative). Google's own related search is "**Stamped concrete vs pavers cost calculator**". | **Decision needed. Recommended option B.** A: keep the blog for non-cost intent; retitle it to "Looks, Repairs, Climate & Resale"; move cost content into a lean §9 widget pointing to the tool; repoint cost anchors to the tool. **B: 301 the blog to the tool.** Merge the blog's unique parts ("Verdict by scenario", appearance) into the tool page; the tool already has Lifetime, Freeze-Thaw, Repair, Looks/Resale and Region H2s. Update all 11 inbound links. In both options, strip stamped-vs-pavers cost content from `concrete-patio-vs-pavers` and link to the tool. Also make sure our ranges ($12–18 stamped vs $8–22 pavers) are sourced on /methodology, because the AI Overview quotes $15–30 vs $25–45+. | M | **High.** Weak SERP, matching tool, several 480-volume variants. |
| 3 | pavers vs concrete, paver patio vs concrete patio, concrete vs pavers cost | `/blog/patio/concrete-patio-vs-pavers` | pavers vs concrete 1,000; paver patio vs concrete patio 1,000; concrete vs pavers cost 390 | Cluster 328 impr @53.7 (P28 144 @57.3). Split: blog 180, `/materials/concrete-pavers` 88 ("pavers vs concrete" itself: blog 58 @63.2 vs materials 59 @43.6) | **Cannibalization + thin page.** The materials page title is literally "Concrete Pavers vs Poured Concrete". The blog has 1,359 words and 0 tables, and its title hard-codes "2026" (against guide §3). SERP: Reddit, pantanooutdoorsupply, belgard, elispaverpatios, jlsinc, patrickbreen, peacockpavers. PAA: "Is it cheaper to pour concrete or pavers?", "Can I just lay pavers on dirt?", "How much would a 20x20 paver patio cost?" | Make the blog the owner. Rebuild it per guide §6: tables (cost per sq ft and 12×16 / 20×20 totals, 10/20-year cost, by climate, patio / driveway / walkway), a §9 lean widget (patio-cost-calculator with pavers vs plain concrete defaults), PAA answers in FAQ, `CURRENT_YEAR`, and a slabcalc hand-off for plain-slab cost. Retitle `/materials/concrete-pavers` to material intent (e.g. "Concrete Pavers: Cost, Styles & Lifespan") and add a "pavers vs concrete" link to the blog. | M | **Med–High** |
| 4 | concrete overlay, overlay cost, resurfacing cost, stamped overlay cost | `/materials/concrete-overlay` + new tool | concrete overlay 5,400 (range 4,400–8,100); concrete resurfacing cost 1,600; concrete overlay cost 720; stamped concrete overlay cost 170; patio resurfacing cost 50 | Cluster 733 impr @54.6 (P28 25 → page indexed Nov 20). "concrete overlay" 255 @58.2, stable 53–60 every day Nov 20–30. Overlay-cost queries split between materials (@36.4–36.6) and `/blog/patio/patio-resurfacing-cost` (@59–76) | **Thin + no tool + few links.** 938 words, 0 tables, 6 in-main inbound links. SERP: texaspremiercoat, blog.onfloor (2021, floors), pooldeckinghouston (2021), YouTube, cascadingfalls, concretehoustonej, polishtheplanet, plus a shopping block. All local or dated. PAA: "Can you put a layer of concrete over existing concrete?", "How much does concrete overlay cost per sf?", "cheapest way to resurface a concrete driveway?" Lane: slabcalc only has `/glossary/overlay`, so decorative resurfacing is pourcanvas's lane. | (a) **Now:** expand the materials page to guide depth (1,000–1,700 words, tables per H2): overlay types (microtopping/skim, spray knockdown, stampable, self-leveling) × cost/thickness/lifespan; overlay vs replacement; by surface; PAA answers; images; 10+ inbound links. (b) **New tool** `/tools/concrete-resurfacing-cost-calculator` (surface, size, slab condition, method → cost plus a resurface-or-replace verdict). Reuse the method data from `pool-deck-resurfacing-cost-calculator`; hand off replacement cost to slabcalc. Not in the schedule. **Decision:** add it as tool 7, or swap it with tool 6 (ribbon driveway, 880). (c) Fold `/blog/patio/patio-resurfacing-cost` into the new tool (301) once it is live; keep `concrete-patio-resurfacing` as the decision guide. | M (page) / L (tool) | **High.** Largest decorative volume within reach, and the SERP is dated. |
| 5 | concrete patio ideas on a budget (+ backyard / stamped on a budget) | `/blog/patio/concrete-patio-ideas` | concrete patio ideas on a budget 1,600 (head: concrete patio ideas 6,600, concrete patio designs 6,600) | 101 impr @20.1; "backyard … on a budget" 24 @9.5. Page weekly avg improving: 57 → 36 → 21 → 17 (Nov 9 → Nov 30) | **Partial intent match.** Budget is 1 of 9 H2s, and the page has 1 table. SERP: blueridgeconcrete, dubepropertymaintenance, Reddit, 2× Pinterest, offthemrkt, houseofarchitectures, vkbkitchenandbath. All weak. AI Overview cites thespruce, marthastewart, architecturaldigest. | Expand the budget H2 into a full section: a cost-per-idea table (broom, salt finish, stain over existing slab, scored pattern, concrete pads + gravel, stamped border only), a 12×12 / 12×16 example from patio-cost-calculator data, and a PAA answer for "What is the cheapest material to make a patio?". Add a §9 lean patio-cost widget under the intro. Use a budget anchor from 3 indexed patio pages. | S–M | **Med.** Closest cluster to page 1. |
| 6 | stamped concrete patio ideas / designs | `/blog/patio/stamped-concrete-ideas` | stamped concrete patio ideas 1,900 | 75 impr @26.0; cluster 151 @33.1 (P28 27 @49.9); page indexed Nov 20 | **Wrong format for the SERP.** The SERP is image/gallery intent: 6 of the top 10 results are Pinterest, plus Nation State Concrete and Sam the Concrete Man ×2. The page has 1,299 words, 0 tables and a hard-coded "for 2026" title. | Image-led: one image per idea (15) via the image-gen pipeline, a pattern × cost/slip/heat table, and `CURRENT_YEAR`. Link from tool 3 (color picker, in progress) and tool 4 (pattern selector, Dec 15). No new tool. | M | **Med** |
| 7 | paver patio cost, paver installation cost, paver patio cost per sq ft | `/tools/paver-patio-cost-calculator`, `/tools/paver-installation-cost-calculator` | paver installation cost 4,400 (Apr 9,900, Oct 1,000); paver patio cost 2,400 (Apr 4,400, Oct 720); paver patio cost per sq ft 480 | "paver patio cost" 194 @58.6 (patio-cost-calc 145 @60.2 / installation 49 @54.0). "…per square foot" 69 @37.9 across 3 tools. "paver installation cost" 24 @47.5. Page weekly avg: patio-cost 39 → 37 → 44; installation 31 → 19 → 32 | **Age + light cannibalization between 3 cost tools.** The pages already follow the guide (2,047 / 1,802 words, 9 / 7 tables) and were indexed in Nov. SERP: AI Overview, shopping, Reddit, oceancountyhardscapes, wolfpackhomeservices, Facebook, YouTube, homewyse. | Don't rewrite. Use anchor discipline: patio-cost-calc owns "patio cost" (multi-material), paver-patio-cost owns "paver patio cost", installation owns "paver installation / labor cost". Fix mixed anchors and add 3+ exact-anchor contextual links each from indexed patio/paver guides. Check that the PAA "How much should a 12x12 paver patio cost?" is answered verbatim. Re-check in February before the season. | S | **Med–High** (seasonal) |
| 8 | concrete driveway cost / cost of / pricing / new | `/blog/driveway/concrete-driveway-cost` | concrete driveway cost 6,600 | Cluster 1,768 impr @35.7 (P28 740 @46.7). Head query 989 @33.5; "pricing" 126 @12.9 | **Lane.** slabcalc.co's "Concrete Driveway Cost (2026): $7–13 per Sq Ft + Calculator" ranks **#3 organic** live. The pourcanvas page has 0 slabcalc links and 22 in-main inbound links. | **Hand off, don't push.** Add a slabcalc driveway cost calculator link in the intro and in the plain-finish H2. **Decision:** (a) keep as is plus the hand-off, (b) re-angle the title and H1 to decorative finish cost ("Concrete Driveway Cost by Finish: Stamped, Exposed, Colored"), leaving plain cost to slabcalc, or (c) merge into `stamped-concrete-driveway-cost`. Recommended: (a) now, (b) only if the user wants a strict lane. | S | Protects slabcalc. No pourcanvas gain targeted. |

## Don't pursue (with reasons)

| Query | Vol | Our pos | Reason |
|---|---|---|---|
| stamped concrete (head) | 27,100 | 58.0 (1,548 impr L28; daily impressions fell from 57–101 to 3–36 since Nov 23 at a stable pos 46–53) | Local intent. The live SERP is images, a 3-business local pack, an AI Overview, and local contractor "what is" pages (evans, westdesmoines, coloradosprings, laventure, atlanta-stamped-concrete). A DR-0 national site doesn't fit this SERP. Keep `/materials/stamped-concrete` as the hub; gains come indirectly from clusters 2 and 6. |
| concrete patios | 14,800 | 61.3 | No SERP pull was made (call cap). CPC $11.85 suggests local/contractor intent. Deprioritize until a SERP check. Cluster 5 is the realistic entry. |
| concrete driveway cost family | 6,600 | 33.5 | slabcalc lane, and slabcalc ranks #3 (see row 8). |
| concrete patio cost (`/blog/patio/concrete-patio-cost`) | 3,600 | not in cluster top | slabcalc lane (`/calculators/concrete-patio-cost-calculator`). Hand-off link only. |
| concrete walkway cost | 390 | 36.0 (161 impr) | Low volume, and plain walkway cost overlaps slabcalc's walkway calculator. Only add a decorative-finish angle and a slabcalc link if the page is touched anyway. |
| exposed aggregate concrete | 8,100 | 72.0 | Outside the 25–65 window, and the page is FROZEN with Oct 10 changes still under evaluation (frozen-changes.md). Re-check in the next GSC pull. |

## Cannibalization: merges, redirects, retitles (all need user sign-off)

| Cluster | URLs competing | Proposal |
|---|---|---|
| paver calculator | `/`, `/tools`, `/tools/paver-patio-cost-calculator`, `/tools/paver-calculator` | No redirects. Use internal-link and hero priority toward `/tools/paver-calculator` (row 1). |
| stamped vs pavers cost | blog stamped-concrete-vs-pavers, tool, blog concrete-patio-vs-pavers | **301 blog → tool** (recommended) or keep the blog with non-cost intent (row 2) |
| pavers vs concrete | blog concrete-patio-vs-pavers, `/materials/concrete-pavers` | Retitle the materials page to material intent. The blog owns the comparison. |
| overlay / resurfacing cost | `/materials/concrete-overlay`, `/blog/patio/patio-resurfacing-cost`, `/blog/patio/concrete-patio-resurfacing` | Materials page owns "concrete overlay"; the new tool owns "resurfacing/overlay cost"; 301 patio-resurfacing-cost → tool once the tool is live. |
| paver cost tools | patio-cost, paver-patio-cost, paver-installation-cost | Anchor discipline only (row 7) |

## Order of execution

Season note: paver queries bottom out in Oct–Dec and peak Mar–May (Vol monthly data), so paver fixes must be indexed by February.

1. **Week of Dec 2 (S items, no dependency):**
   - Replace the hard-coded "2026" in the titles of `concrete-patio-vs-pavers` and `stamped-concrete-ideas` (they will read stale on Jan 1).
   - Add the slabcalc hand-off on concrete-driveway-cost (row 8a).
   - Paver calculator consolidation (row 1). The homepage part needs a frozen-changes.md entry.
   - Anchor discipline for the paver cost tools (row 7).
2. **Week of Dec 8:** Stamped vs pavers consolidation (row 2) once the user picks A or B. Add the URLs to the nightly indexing queue.
3. **Weeks of Dec 8–15:** Rebuild pavers vs concrete and retitle the materials page (row 3). Add the budget section and widget to concrete-patio-ideas (row 5).
4. **Week of Dec 15:** Expand the concrete overlay page (row 4a). The tool slot on that date belongs to the pattern selector (tool 4), so do the content work outside the Tuesday tool pipeline.
5. **Late Dec / Jan (after tools 3 and 4 ship):** stamped-concrete-ideas image pass, with links from both tools (row 6).
6. **Jan 2027:** Concrete resurfacing cost calculator (row 4b), as tool 7 (first free slot after 2027-01-12) or in tool 6's Jan 12 slot if the user swaps. Then 301 patio-resurfacing-cost.
7. **Measurement:** Re-pull GSC on ~2026-12-29 and ~2027-01-26. Compare L28 position per cluster against this file. Re-check the paver cluster in mid-Feb before the season.

## Decisions for the user

1. Paver calculator: consolidate by links and hero priority only (recommended), or make the homepage itself the paver calculator?
2. Stamped vs pavers: 301 the blog into the tool (recommended), or keep the blog with non-cost intent plus a widget?
3. Concrete resurfacing cost calculator: add it as tool 7, or swap it for tool 6 (ribbon driveway)?
4. Concrete driveway cost: hand-off link only (recommended), re-angle to decorative finish cost, or merge?
5. Homepage (FROZEN) edits for row 1: OK to log them as data-justified (191 impr @17.5 on a 9,900/mo query, Google rotating URLs)?

## Decisions (user, 2026-12-02)

All recommendations accepted:
1. Paver calculator: consolidate via internal links and homepage/hub priority; the homepage does not become the calculator.
2. Stamped vs pavers: 301 `/blog/patio/stamped-concrete-vs-pavers` into the tool; merge its unique parts into the tool page.
3. Concrete resurfacing cost calculator: tool 7 (first free slot after tool 6, 2027-01-26); tool 6 stays.
4. Concrete driveway cost: slabcalc hand-off link only.
5. Homepage (FROZEN) edits for row 1 are approved; log them in frozen-changes.md.
6. Hard-coded "2026" in titles is replaced with the year constant.

## Re-check 2026-12-28 (GSC, last 28 days, web, bot queries excluded)

Pulled 2026-12-28 (`_data/gsc/2026-12-28/`), compared with the 2026-12-01 pull. The latest days are incomplete and the period includes Christmas.

| Cluster | Then: impressions @ position | Now | Read |
|---|---|---|---|
| 1 Paver calculator | 570 @23.5 | 484 @27.9 | Worse, see below |
| 2 Stamped vs pavers | 745 @63.1 | 609 @61.1 | Tool 91.1 → 62.2 as the redirect takes effect |
| 3 Pavers vs concrete | 355 @53.5 | 458 @55.3 | Blog 56.7 → 52.4; flat overall |
| 4 Overlay / resurfacing | 733 @54.6 | 3,259 @40.7 | `/materials/concrete-overlay` 54.2 → 40.7 |
| 5 Patio ideas on a budget | 134 @17.4 | 707 @13.8 | Better |
| 6 Stamped patio ideas | 113 @24.6 | 721 @11.5 | Better before the image pass (ideas page 26.8 → 14.8) |
| 7 Paver patio / install cost | 399 @49.8 | 805 @40.6 | Better |
| 8 Concrete driveway cost | 1,511 @34.8 | 2,979 @22.3 | Best mover, 2 clicks |

Clusters 1–7 have 0 web clicks in this period.

**Paver calculator.** The homepage ranked 6–10 for these queries in late November and has since faded; `/tools` held 8–10 until the week of Dec 14 and shows no impressions in the week of Dec 21; `/tools/paver-calculator` is stuck at 47–49. The timing matches the Dec 2 consolidation, but the cause is unproven and volumes are small. Needs a decision before the March–May season.

**Ideas page image pass (row 6), 2026-12-28.** `/blog/patio/stamped-concrete-ideas` promised 15 ideas and showed 7. Now 15 numbered ideas with one photo each (15 new ChatGPT images, prompts in `master-pin-tracker.csv`), a pattern × cost/grip/DIY table, a color × heat table, all prices from the tool data, unsourced figures removed (resale value, border price per linear foot, wood decking prices). All page text incl. title, meta, alt texts and captions, plus the new link sentence on the color picker, written by Kimi K3.1 Pro via `/unwatermarked-copy`; the wording lives in `src/content/articles/stamped-concrete-ideas.json` and is not edited by hand. Blind AI-likeness scores by round: 6.0/5.5, 5.5/6.0, 6.0/5.5, 5.0/5.4, 5.5/4.7 (goal 4.0 missed; user approved publishing around 5), then four fact fixes. Not a FROZEN page. Baseline since Nov 30: web 1 click / 2,233 impressions, images 19 / 3,535; "stamped concrete patio ideas" 334 @9.6. Re-check late January.
