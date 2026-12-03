# /blog/patio/concrete-patio-ideas

## 1. Diagnosis
- L28: 1.2k web impressions, 5 clicks; 2.5k image impressions, 6 clicks. Not FROZEN.
- Best-ranked query: "concrete patio ideas on a budget" 156 impr at pos 18.8 (0 clicks); "backyard concrete patio ideas on a budget" 27 @9.0 (1 click). Head queries "concrete patios" 288 @61, "concrete patio designs" 95 @44, "concrete patio ideas" 66 @58 are out of reach for now.
- The old title did not carry "on a budget", and the budget H2 had no table, no size example, no PAA answer.
- SERP "concrete patio ideas on a budget" (US mobile): AI Overview ($3–10/sq ft), image pack, Pinterest x2, Facebook, concretenetwork, caitlinmariedesign, architecturaldigest, houzz, Reddit, YouTube x2. PAA: least expensive way to create a patio, cost of a 20x20 patio, covering a concrete patio, how to pour. Titles promise counts ("10", "7", "27") and "budget"; none gives per-idea costs.
- Image queries (concrete patio ideas 114 @40, stamped concrete patio ideas 92 @31, on a budget 81 @21, cement patio ideas 56 @32, poured concrete patio ideas 49 @44) all have ~0 CTR; positions are weak and the page has mostly shared inspiration tiles.

## 2. Changes made (src/content/articles/patio.ts, slug concrete-patio-ideas)
- Title: "Concrete Patio Ideas: 45+ Designs for Every Style and Budget" -> "Concrete Patio Ideas on a Budget: 45+ Designs From $6/Sq Ft".
- Meta: -> "Concrete patio ideas on a budget: 45+ designs from $6/sq ft broom finish to $18 stamped. A 12×16 slab runs $1,152–2,304 plain. Costs per idea, with photos." (155 chars). H1 unchanged.
- Intro: added one sentence with budget numbers (12×16 broom slab $1,152–1,920; staining an existing slab $192–768).
- toolWidget: patio-cost-calculator, compare, defaults 12×16, plain-concrete / exposed-aggregate / concrete-paver.
- "Budget Concrete Patio Ideas" section expanded (heading kept): H3 "Cheap Concrete Patio Ideas: Cost per Idea" with a 6-row table (broom, salt, stain over slab, scored, DIY concrete pads + gravel, stamped border only) for 12×12 and 12×16, derived from the patio-cost-calculator data (src/lib/tools/data/paving.ts, calculatePaving DIY totals) and the page's own per-sq-ft ranges; slabcalc concrete-patio-cost-calculator link; H3 "What Is the Cheapest Material to Make a Patio?" (gravel ~3 t for 12×12 = $115–295 from tool gravel price and delivery data); links to concrete-patio-vs-pavers, paver-patio-cost-calculator, small-patio-ideas.
- New FAQ (first): "What is the cheapest material to make a patio?".
- updatedAt -> 2026-12-03. tsc passes.
- Caveat: the "stamped border" row uses the page's existing $2–4/linear ft border figure; the two H3s sit inside the budget H2 rather than as new H2s.

## 3. Image briefs
| image_filename | page_type | orientation | section | ai_prompt | alt_text | caption | target_query | action |
|---|---|---|---|---|---|---|---|---|
| concrete-patio-ideas-on-a-budget-broom-finish.jpg | article-section | landscape 3:2 | Budget Concrete Patio Ideas | Simple 12×16 ft broom-finish concrete patio with fine parallel broom lines, light warm-grey, two saw-cut control joints, one bistro table and two chairs, wide establishing shot from eye level at 28mm, the slab filling the lower 55% of frame, modest ranch home with a small back door above, bright overcast light, one to two seasons old with subtle tonal variation. | Budget broom-finish concrete patio, 12 by 16 feet, with two control joints | A 12×16 broom-finish patio runs about $1,152–1,920. | concrete patio ideas on a budget | ADD |
| salt-finish-cement-patio-ideas.jpg | article-section | landscape 3:2 | Budget Concrete Patio Ideas | Close-up of a salt-finish cement patio with small organic pits across a tan surface, camera 3 ft above ground at a low angle, surface fills 80% of frame, raking side light, a clay pot and patio chair leg at the edge, home barely visible. | Salt-finish cement patio close-up with a pitted tan surface | Salt finish costs about $7–11 per sq ft. | cement patio ideas | ADD |
| modern-concrete-patio-ideas-dark-grey-scored.jpg | article-section | landscape 3:2 | Modern Concrete Patio Designs | Modern charcoal-grey concrete patio with a 30-inch saw-cut scored grid and a river-rock strip between sections, flat-roof modern farmhouse, eye-level 28mm, slab fills lower half, matte sealer, bright overcast, lounge chairs. | Modern dark grey scored concrete patio with a 30-inch grid | Scored grids cost $8–14 per sq ft. | modern concrete patio ideas | ADD |
| stamped-concrete-patio-ideas-ashlar-slate-backyard.jpg | article-section | landscape 3:2 | Stamped Concrete Patio Ideas | Stamped ashlar slate concrete patio in grey with two-tone release color, 3/4 angle, pattern fills 60% of the frame, craftsman home in the upper corner, soft pre-peak afternoon light, a fire pit table at the edge. | Stamped ashlar slate concrete patio in grey with two-tone color | Stamped concrete runs $12–18 per sq ft. | stamped concrete patio ideas | ADD |

The first brief is the Discover image (landscape 3:2, full width).

## 4. Expected effect and re-check
Web: "concrete patio ideas on a budget" and "backyard ... on a budget" (CTR from the new title and meta; position 18.8 toward page 1 from the table and PAA). Image: budget, cement, modern and stamped queries once the new images index. Re-check GSC in 2–4 weeks (around 2026-12-31) and again around 2027-01-14.
