# /materials/exposed-aggregate (FROZEN)

## 1. Diagnosis
- L28: 648 web impressions / 1 click; 759 image impressions. Head "exposed aggregate concrete" 125 imp at pos 74.5; "exposed aggregate driveway" 41 pos 74; "exposed aggregate concrete driveway" 40 pos 57.7; "exposed aggregate porch" 33 pos 34; "exposed aggregate patio" 32 pos 50.8.
- Zero clicks is a ranking problem (pos 50-80), not CTR. Oct 10 changes are still being evaluated, so title/meta/H1/intro are untouched.
- Best secondary targets: porch (pos 34), walkway (pos 27-34), patio cost (pos 8, 3 imp), "exposed aggregate cost"/"how much does exposed aggregate concrete cost" (pos 8-10, 2-4 imp), "vs stamped", "vs paving".
- SERP "exposed aggregate patio": image pack plus a Pinterest result and gallery pages (Unique Cement, Concrete Network "Pros & Cons, Ideas & Pictures"), YouTube DIY, local pack, AI overview. PAA: what is exposed concrete, more expensive than paving, how long does it last, what concrete mix. Top results are photo-led.
- Image queries are mostly noise (marble run, pibble); real ones: "white exposed aggregate concrete" 27 imp pos 20, "modern exposed aggregate (concrete) driveway" ~5 imp, "concrete texture", "aggregate driveway".

## 2. Changes made
- Title/meta/H1/intro unchanged.
- New sections appended after DIY, before FAQ: "Exposed Aggregate Porch and Front Step Landing"; "Exposed Aggregate Walkway and Sidewalk"; "Exposed Aggregate Cost for a Driveway or Patio, by Size" (table; slabcalc driveway and patio cost calculator hand-off, driveway finish selector); "Exposed Aggregate Concrete vs Pavers and Plain Concrete" (links paver patio cost calculator, pool deck article).
- New FAQs: What is exposed aggregate concrete?; How much does an exposed aggregate patio cost?; Is exposed aggregate good for a porch or walkway?
- Numbers derived from the page's $8-14/sq ft (sizes multiplied). `updatedAt` -> 2026-12-03. tsc clean.
- Not done (data issue for the owner): meta/title say $8-16 while body says $8-14.
- `images` array not extended: new images below must be generated first, then added.

## 3. Image briefs
| image_filename | page_type | orientation | section | ai_prompt | alt_text | caption | target_query | action |
|---|---|---|---|---|---|---|---|---|
| exposed-aggregate-patio-modern-backyard.jpg | material | landscape 3:2 | Exposed Aggregate Patio: Best Uses and Limitations | Exposed aggregate concrete patio in warm tan river pebbles with pebble density variation and slight porosity, filling half the frame, with a smooth-troweled border band and saw-cut joints every 10 ft. Camera 3/4 angle, 28mm, bright overcast light. Modern farmhouse back elevation with a dining table and four chairs at the periphery, planters as scale cue, Midwest maples. | Tan exposed aggregate patio with a smooth border outside a modern farmhouse | Exposed aggregate patio with a troweled border for a clean edge. | exposed aggregate patio | ADD (Discover candidate) |
| exposed-aggregate-porch-front-entry.jpg | material | landscape 3:2 | Exposed Aggregate Porch and Front Step Landing | Exposed aggregate concrete front porch landing in fine cream and grey pea gravel, one step riser smooth-troweled and the tread exposed, front door and brick colonial in the upper third. Camera 28mm at eye level, bright diffuse light, a doormat and potted plant at the edge, an isolation joint where slab meets the foundation, light leaf litter in the stone texture. | Exposed aggregate porch landing with fine pea gravel at a front door | A fine pea-gravel mix keeps a porch landing comfortable underfoot. | exposed aggregate porch | ADD |
| exposed-aggregate-walkway-white-border.jpg | material | landscape 3:2 | Exposed Aggregate Walkway and Sidewalk | Exposed aggregate walkway about 4 ft wide in light grey and white quartz stone with a smooth-troweled border band on both sides, cross joints every 4-5 ft, leading to a front door as a leading line. Camera 28mm, mid-shot, soft afternoon pre-peak light, lawn edges, garden hose coil at the edge, craftsman home with maples. | Exposed aggregate walkway with troweled borders and regular cross joints | Cross joints every 4-5 ft match a 4 ft walkway width. | exposed aggregate walkway | ADD |

## 4. Expected effect and re-check
Porch, walkway, patio and cost-by-size variants (pos 8-50) should gain impressions and a few clicks; head query will not move quickly. Re-check GSC 2026-12-31 and 2027-01-14 for "exposed aggregate porch", "exposed aggregate walkway", "exposed aggregate patio cost"; check Oct 10 change evaluation at the same time.
