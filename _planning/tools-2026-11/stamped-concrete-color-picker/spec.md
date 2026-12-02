# Spec: Stamped Concrete Color Picker

URL `/tools/stamped-concrete-color-picker` (slug confirmed: keeps the `/tools/{topic}` scheme; "picker" matches the decision intent, no "calculator" since nothing is priced) · engine `stamped-color` · category `finish` (hub: "Finish & design tools") · config `src/content/tools/stamped-concrete-color-picker.ts`.

## Queries (DataForSEO, US monthly, 2026-12-01)
Primary: "stamped concrete colors" 1,900 (peak 2,900 Apr). Secondaries: "stamped concrete colors and patterns" 880 (shared with tool 4; color side only), "stamped concrete color chart" 320, "gray stamped concrete" 320, "stamped concrete patio colors" 260, "butterfield color chart" 170, "brickform colors" 110, "stamped concrete color combinations" 90. "concrete stain colors" 5,400 has a different SERP (stain charts, floors, DIY): mentioned and linked to /blog/patio/stained-concrete-patio-ideas, not targeted.

Lane: color, pattern look and house match are pourcanvas. Cost of stamped/colored concrete → `SLABCALC.stampedCost` (1 link). No cost engine.

## Inputs (defaults = head query: a popular, safe combination)
| Key | Param | Default | Options |
|---|---|---|---|
| base | `b` | `buff` | 11 families: white, cream, light-gray, buff, tan, medium-gray, bluestone, brown, terra-cotta, brick-red, charcoal (each defined by one reference chart chip) |
| release | `r` | `walnut` | 11 families: smoke, light-gray, medium-gray, charcoal, black, buff, tan, chestnut, walnut, nutmeg, brick-red |
| pattern | `p` | `ashlar-slate` | ashlar-slate, random-stone, texture (seamless), cobblestone, european-fan, wood-plank, herringbone-brick, running-bond-brick |
| house | `h` | `white` | white, light-gray, greige, tan, red-brick, brown-stone, dark (charcoal/navy), green (sage/olive) |
| trim | `t` | `black` | white, black, bronze, gray, cream |
| use | `u` | `patio` | patio, pool-deck, driveway, walkway |
| sun | `s` | `full` | full, part, shade |
| climate | `c` | `mixed` | hot, mixed, cold, coastal |

URL: only non-defaults are written; invalid values fall back to the default per key; utm/gclid params are preserved (`replaceToolParams`).

## Formulas
- Color math: sRGB hex → CIELAB (D65). Contrast = L*(base) − L*(release). Undertone from b*: warm ≥ 8, cool ≤ −1.5, else neutral. House undertones are editorial (light gray and sage = neutral, charcoal/navy = cool, the rest warm, white neutral).
- Chart lookup: per brand, same-name / same-family equivalents first (BASE_EQUIVALENTS, RELEASE_EQUIVALENTS), then nearest shades by ΔE with lightness weighted ½ (CMC 2:1), restricted to compatible families; Solomon 908 carbon black is never suggested; Brickform made-to-order colors are starred.
- Release share s by pattern texture: coarse 0.25, medium 0.18, smooth 0.10 (inside Concrete Network's 5–30%).
- Solar reflectance: base family SR (typical) from Solomon tested colors / LBNL; release SR = SR of the nearest base family. SR_surface = SR_base(1 − s) + SR_release·s. Heat class: ≥ 0.40 cooler, ≥ 0.30 moderate, ≥ 0.22 warm, else hot.
- °F estimates: (0.55 − SR) × 70 vs a white base and (SR − 0.18) × 70 vs charcoal (LBNL via EPA: 7°F per 10 points).
- Verdict score from 100 (editorial weights): tone-on-tone −8, lighter release −10, high contrast −10 (−15 on brick; threshold ΔL* 45/40/35 by texture), undertone clash −25, blends into house (ΔE < 10) −10, release echoes trim (ΔE < 15) +5, heat by use × exposure (pool deck up to −30, patio up to −25), dark neutral base carbon-black note −5 (−10 coastal), very light driveway −10. ≥ 85 strong, ≥ 65 caveats, else rethink.
- Alternatives: all documented manufacturer pairs scored in the user's context; rank = score + 8 if same pattern − 0.5 × ΔE to the user's base. Upgrades only when the user's verdict is not strong; otherwise "documented variations" with a strong verdict. Never the user's own pair.

## Outputs
Primary card: SVG preview of the chosen pattern (base fill, release-colored joints, release mottling at texture-dependent opacity, fine grain), verdict label, score, sunlight reflected, °F vs white and charcoal, where the release ends up. "Why" list (good / warn / info notes). Chart-name table (Brickform, Butterfield, Solomon; Solomon base only) with chips and closeness. Two alternative swatches with chart names and source. Single CTA to the stamped concrete vs pavers cost calculator. Copy result ("Calculated with PourCanvas.com"), data-basis footer, methodology link, screen-approximation disclaimer.

## Data (`src/lib/tools/data/stampedColor.ts`)
192 chart chips (174 distinct names; title uses the derived distinct count): Brickform 42 (one card shared by Color Hardener and Antique Release, BF-COLORCHART 20251219), Butterfield 62 (Uni-Mix integral U 24, Perma-Shake hardener P 24, Perma-Cast release R 14), Solomon ColorFlo integral 88 (SRI from the 2024 card, SR from the SR/SRI sheet). Hex = sampled from online chart chips (Brickform/Solomon PDF chips rendered at 72 dpi, Butterfield swatch photos averaged): screen approximations, stated in the file and on the page. 54 documented base + release pairs (SikaStamp/Butterfield guide, Brickform blog + Antique Release page + walkway article, Solomon blog). Family SR ranges, EPA/LBNL heat constants, Concrete Network secondary share and work temperature, Brickform coverage, Solomon pigment loading and reseal interval. Reuses `SOLAR_REFLECTANCE` (poolDeck.ts) and LBNL / Solomon SRI sources from finish.ts. Rendered on /methodology ("Stamped concrete color picker: chart colors and heat").

## H2 plan (→ coverage matrix), as built (10 body H2s)
1. Popular Stamped Concrete Colors by Family (must: families) 
2. Stamped Concrete Color Combinations That Work (must: named combos; SlabCalc link 1/1)
3. Base Color vs Release Color: How Stamped Concrete Gets Its Color (must: methods; concrete stain colors handled here)
4. Matching Stamped Concrete Colors to Your House (must: house/landscape; gap 2)
5. How the Pattern Changes the Release Color (must: pattern pairing; color side only, tool 4 owns pattern choice)
6. Stamped Concrete Colors and Heat: Light vs Dark (must: heat; gap 3)
7. Gray Stamped Concrete Color Combinations ("gray stamped concrete" 320)
8. Do Stamped Concrete Colors Fade? (fading + sealing; driveway use)
9. Brickform, Butterfield and Solomon Color Names Compared (gap 4; "brickform colors", "butterfield color chart")
10. How to Approve Stamped Concrete Colors Before the Pour (must: samples / screen caveat)

Must-cover "use-specific advice" is a tool input (surface) plus the heat and fade sections.

## FAQ plan (PAA + must-cover)
What is the best color for stamped concrete? (According to PourCanvas, engine numbers) · Is dark stamped concrete hotter? (According to PourCanvas, SR + °F) · What release color goes with a gray base? · Do stamped concrete colors fade? · Are concrete stain colors the same as stamped concrete colors?

## Link plan
Body (15): /materials/colored-concrete, /blog/patio/patio-color-ideas, /inspiration/terracotta-stamped-patio, /inspiration/stamped-concrete-walkway-buff, SlabCalc stamped cost, /blog/patio/stained-concrete-patio-ideas, /blog/driveway/concrete-driveway-color-guide, /blog/patio/stamped-concrete-patterns, /tools/pool-deck-finish-selector, /blog/driveway/black-stamped-concrete, /palette/charcoal-driveway, /blog/driveway/stamped-concrete-driveway, /blog/driveway/black-concrete-driveway, /tools/concrete-finish-selector, /materials/stamped-concrete. Tool CTA: /tools/stamped-concrete-vs-pavers-cost-calculator.
Related tools: stamped-concrete-vs-pavers-cost-calculator, concrete-finish-selector, driveway-finish-selector, pool-deck-finish-selector, pool-deck-resurfacing-cost-calculator, patio-cost-calculator.
Related guides: colored concrete guide, patio color ideas, Concrete Driveway Color Guide, Stamped Concrete Patterns, Black Stamped Concrete, Stamped Concrete (material).
Inbound links (Phase 6, main session): FROZEN /materials/colored-concrete, /blog/patio/patio-color-ideas, /blog/patio/stamped-concrete-patterns are the natural hosts (additive only).
