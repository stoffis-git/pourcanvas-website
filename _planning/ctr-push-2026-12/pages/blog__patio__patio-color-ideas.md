# /blog/patio/patio-color-ideas (FROZEN)

## 1. Diagnosis
- L28: 584 web impressions, 8 clicks; 1.6k image impressions, 17 clicks (best image CTR on the site). The query CSV lists 0 clicks on almost every image query, so the 17 clicks come from queries not in the cleaned file (removed as bot/short queries); there is no per-query signal to copy. What works at the page level: a hero with a tan integral patio (patio-color-ideas.jpg) and 7 color-specific tiles that match "colored concrete patio"; the page matches the color-name queries literally.
- Head web queries: "concrete patio colors" 52 @33.7, "colored concrete patio" 50 @31.6, "concrete colors for patios" 24 @32. Position is the problem, not CTR at a good position, so there is no evidence to change title, meta, H1 or intro.
- "what's the best concrete color for hot climates (las vegas, nevada)" 10 impr (L28) and 22 (prev) at pos 3 with 0 clicks: the page had no section for hot climates; likely an AI-surfaced query, but the gap is real.
- SERP "concrete patio colors" (US mobile): image pack, PAA ("What color concrete for patio?", "How much should a 20x20 concrete patio cost?", "Is colored concrete more expensive?", "What's the cheapest way to color concrete?"), shopping, YouTube, brickform, solomoncolors, Pinterest, concretenetwork. No AI Overview. Cost-by-method answers were missing from the page.
- Image queries with 0 CTR: colored concrete patio 55 @32, concrete patio colors 35 @31, concrete color ideas 17, stamped concrete patio colors 17, what color absorbs the most heat 14, terracotta/sandstone patio 6 each, earth tone stamped concrete color combinations 7.

## 2. Changes made (src/content/articles/patio.ts, slug patio-color-ideas)
- Title, meta, H1, intro: UNCHANGED (no frozen-change evidence; nothing to log in frozen-changes.md except the additive sections).
- New sections appended after "What Happens If You Choose the Wrong Color": "Best Concrete Patio Color for Hot Climates" (table by color), "Stamped Concrete Patio Color Combinations", "How Much Does Colored Concrete Cost?" (table by method, 300 sq ft example from the page's existing $ ranges). Links: cool-deck-vs-kool-deck, best-concrete-finish-pool-deck, stamped-concrete-ideas, patio-cost-calculator, concrete-patio-cost.
- New FAQs (before the existing ones): hot climates, "Is colored concrete more expensive?", "What is the cheapest way to color concrete?".
- updatedAt added: 2026-12-03. tsc passes. No existing section reordered or deleted.

## 3. Image briefs
| image_filename | page_type | orientation | section | ai_prompt | alt_text | caption | target_query | action |
|---|---|---|---|---|---|---|---|---|
| sandstone-colored-concrete-patio-backyard.jpg | article-section | landscape 3:2 | Warm Sandstone vs. Charcoal: Which Is Right for Your Climate | Sandstone-colored integral concrete patio in warm buff-tan with a light broom finish, wide establishing shot at eye level 28mm, the surface fills the lower 55% of frame, red brick house in the upper half, soft pre-peak sunlight, sun-bleached seasoning, subtle tonal variation. | Sandstone colored concrete patio beside a red brick house | Sandstone and buff reflect more heat than charcoal. | sandstone colored concrete patio | ADD |
| terracotta-concrete-patio-mediterranean-home.jpg | article-section | landscape 3:2 | Terracotta | Terracotta-colored stamped concrete patio, warm clay-red base with brown release, 3/4 angle, pattern fills 50% of frame, white stucco Mediterranean home with arched doorway, potted olive tree, bright overcast light, true color not oversaturated. | Terracotta stamped concrete patio at a white stucco Mediterranean home | Terracotta needs UV-stable pigment to avoid uneven fading. | terracotta concrete patio | ADD |
| light-buff-concrete-patio-hot-climate-desert.jpg | article-section | landscape 3:2 | Best Concrete Patio Color for Hot Climates | Light buff broom-finish concrete patio in a desert backyard (Las Vegas, Nevada), pergola shade on one corner, low-water landscaping with gravel and agave, single-story stucco home, eye-level 28mm, bright midday light, surface bright and cool-looking, fills lower half. | Light buff concrete patio in a desert backyard in Las Vegas | Light buff stays cooler than charcoal in full sun. | best concrete color for hot climates | ADD |
| earth-tone-stamped-concrete-patio-color-combination.jpg | article-section | landscape 3:2 | Stamped Concrete Patio Color Combinations | Overhead-angled close-up of stamped ashlar patio in tan base with chestnut-brown release in the grout lines, pattern fills 80% of frame, raking light, edge of a planter at the corner only. | Tan base stamped concrete with chestnut brown release color | Release color is darker than the base. | earth tone stamped concrete color combinations | ADD |

First brief is the Discover image (landscape 3:2).

## 4. Expected effect and re-check
Web: "concrete patio colors"/"colored concrete patio" (page-1 push from richer sections and PAA coverage), hot-climate query (should convert from impressions at pos 3 to clicks), cost PAAs. Image: sandstone, terracotta, hot climate, stamped combos. Re-check GSC around 2026-12-31 and 2027-01-14.
