# Spec: stamped concrete pattern selector (`/tools/stamped-concrete-pattern-selector`)

Slug confirmed in Phase 1 (no tool in the SERP; "selector" matches the sibling finish selectors). Engine `stamped-pattern`, category `finish`.

## Query
Primary "stamped concrete patterns" (~50K US/mo). Secondaries: ashlar slate stamped concrete 2,400 · wood stamped concrete 1,300 · cobblestone stamped concrete 390 · stamped concrete patterns and colors · modern stamped concrete patterns · stamped concrete designs · stamped concrete driveway patterns. GSC 2026-12-15: the site has impressions (web pos 19–33, image pos 7–35) but no page that answers "which pattern for my project".

## Inputs (URL key, default)
| Input | Key | Options | Default |
|---|---|---|---|
| Surface | `s` | patio, driveway, pool-deck, walkway, steps | patio |
| Home style | `h` | modern, traditional (colonial), farmhouse, mediterranean (Old World), rustic (ranch/cabin), victorian (English cottage) | traditional |
| Slip priority | `w` | normal, high (wet, barefoot, slopes; pool deck always high) | normal |
| Budget / design | `b` | basic, standard, custom (= STAMPED_TIER) | standard |
| Install | `d` | pro, diy | pro |
| Area, sq ft | `a` | 20–5,000 | 300 |
| Region | `r` | REGION_MULTIPLIER keys | national |

Invalid or out-of-range params fall back to the defaults. Defaults are omitted from the URL; canonical stays bare.

## Engine (src/lib/tools/stampedPattern.ts)
For each of 10 patterns (ashlar slate, random stone/flagstone, wood plank, cobblestone, herringbone brick, running bond brick, seamless texture, European fan, large slate tile, basket weave):
score = 40 + style fit + surface fit + slip + budget + DIY + popularity + surface extras, clamped 0–100.
- Style / surface fit levels from sourced pattern–style and pattern–surface statements (signature +30, good +15, neutral 0, poor −15; poor = editorial opposite).
- Slip (high priority or pool deck): coarse texture +10, medium 0, smooth −10 (Concrete Network, Concrete Decor, Brickform: textured patterns grip; sealer is the main culprit).
- Budget: basic favors simple (seamless) +12, standard labor +4, detailed −8; custom: detailed +8, simple −4 (editorial; seamless cheapest per Concrete Network).
- DIY: easy +15, moderate 0, hard −15 (Brickform: seamless and large slates most forgiving; tool counts Butterfield; the rest editorial).
- Popularity +5 for ashlar slate (Brickform top seller, Breen most requested).
- Extras: patio cobblestone −5 (deep grooves collect dirt, less stable for furniture: Concrete Network).
Ties keep the popularity order. Weights are editorial and labeled so on the page and /methodology.

Cost per pattern = STAMPED_TIER[budget] at the pattern's labor position (simple: low–typical, standard: low–high, detailed: typical–high) × DRIVEWAY_MULTIPLIER.concrete (driveway) × REGION_MULTIPLIER × area. Pro installed; DIY shows tools instead (stamp count rule and set cost from Brickform). Plain/stamped concrete price detail → SlabCalc (max 2 links). Pool deck over an existing slab → DECK_PRO.stamped + pool deck resurfacing calculator.

## Outputs
Primary card: SVG geometry of the top pattern (buff base, walnut release from the color picker families), "Best match: {pattern}", fit score, cost range for the area, why-bullets. Then patterns #2–4 as cards, then a full ranking table (rank, pattern, fit, $/sq ft, slip, DIY + tool count). CTA: "Pick colors for {pattern}" → color picker with `p`/`u`. Copy result ending "Calculated with PourCanvas.com". Data-basis footer + methodology link.

## H2 plan (→ coverage matrix)
1. Most Popular Stamped Concrete Patterns (pattern list, popularity)
2. Stamped Concrete Patterns by Surface (surface fit, engine top 3 per surface)
3. Modern, Traditional and Rustic Stamped Concrete Patterns by Home Style (style fit)
4. Stamped Concrete Pattern Cost per Square Foot (cost tiers, 20x20 PAA, SlabCalc hand-off)
5. Stamped Concrete Driveway Patterns (driveway specifics, border, slab)
6. Slip-Resistant Stamped Concrete Patterns for Pool Decks (slip)
7. Seamless Texture vs Patterned Stamps
8. Wood Plank Stamped Concrete (wood secondary + PAA "looks like wood", "cost of wood stamped")
9. DIY Stamped Concrete: Easiest Patterns and Tools Needed (tool sets, rent vs buy)
10. Stamped Concrete Pattern Drawbacks and How to Avoid Them (PAA drawbacks, samples, maintenance)

## FAQ (PAA-based)
Most popular pattern · what pattern works best · 20x20 patio cost · stamped concrete that looks like wood · best pattern for a pool deck · best pattern for a driveway · can I stamp concrete myself.

## Links
Body: head guide /blog/patio/stamped-concrete-patterns (FROZEN, link only), /blog/patio/stamped-concrete-ideas, /materials/stamped-concrete, color picker, vs-pavers calculator, pool deck resurfacing calculator, /blog/driveway/stamped-concrete-driveway, /blog/driveway/black-stamped-concrete, /blog/walkway/concrete-walkway-patterns, inspiration pages (ashlar driveway, cobblestone driveway, cobblestone patio, wood plank walkway, wood plank patio, flagstone patio, circle patio), /methodology. SlabCalc: stampedCost + driveCost (2).
