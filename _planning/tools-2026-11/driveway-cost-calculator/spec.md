# Spec: /tools/driveway-cost-calculator (tool 5)

No published wording here. All page, tool, widget and /methodology text lives in
`src/content/tools/driveway-cost-calculator.copy.json`, written by Kimi via the unwatermarked-copy
skill (WORK = `~/.cache/unwatermarked-copy/2026-12-29-driveway-material-cost-comparison/`).
Until delivered, every JSON value is its own key path.

## Query
- Primary: driveway cost calculator, 480/mo US, LOW competition, 9/10 results calculators.
- Secondary: cheapest driveway material (320), cheapest driveway option (590); forum/article SERPs.
- Slug reasoning, competitor anatomy and coverage matrix: `serp-anatomy.md` (median ~1,200 words).

## Inputs (URL keys, written back only when not default)
| input | key | default | range |
|---|---|---|---|
| length (ft) | l | 30 | 0 < n ≤ 2000 |
| width (ft) | w | 20 | 0 < n ≤ 2000 |
| climate | cl | freeze-thaw | freeze-thaw, hot, mild |
| region | rg | national | national, northeast, pacific, midwest, south, mountain |
| horizon (years) | y | 20 | 10, 20, 30 |
Unit toggle imperial/metric (display only; state stays in feet).

## Materials (9)
gravel, grid-pavers, tar-and-chip, asphalt, plain-concrete, exposed-aggregate, stamped-concrete,
concrete-pavers, permeable-pavers. Paved = asphalt, concretes, pavers.

## Formulas (`src/lib/tools/driveway.ts`)
- Installed $/sq ft: own data (`data/driveway.ts`) for gravel, tar and chip, grid, asphalt,
  permeable; patio `INSTALLED` × `DRIVEWAY_MULTIPLIER` for concrete and pavers (matches the paving
  engine); stamped = `STAMPED_TIER.standard` × concrete multiplier.
- Upfront = round(per sq ft × region, cents) × area (low/typical/high).
- Upkeep events per climate: interval jobs fire at k·every for k·every ≤ horizon and inside the
  current life cycle; once-per-life jobs (asphalt overlay) at the given year of each cycle.
- Replacement at year L+1 cycles (new install price); gravel and tar and chip never replaced.
- Running total per year 0..30; cheapest upfront, cheapest at horizon, cheapest paved; crossing
  year = first year from which the later winner stays ≤ the upfront winner through the horizon.

## Outputs
Result card (cheapest at horizon, cheapest upfront, cheapest paved), verdict, compare table (all 9),
stacked bar (upfront / upkeep / replacement), running-total table (0, 5, …, horizon), per-material
breakdown, slabcalc note (plain concrete detail), CTA to the paver driveway calculator, Copy result,
data basis line.

## Default results (600 sq ft, freeze-thaw, national)
Upfront typical: gravel 1,200; tar and chip 1,950; grid 4,200; asphalt 4,800; plain concrete 6,210;
exposed aggregate 8,280; stamped 10,350; concrete pavers 10,500; permeable 12,000.
Cheapest upfront gravel; cheapest over 10/20/30 years tar and chip (all climates); cheapest paved
upfront asphalt; asphalt vs plain concrete crossing: freeze-thaw 26, hot 11, mild 29.

## Section plan (ids fixed in `drivewayCopy.ts`; topics from the coverage matrix)
perSqft (installed $/sq ft, all 5 competitors) · bySize (cost by size, gap) · cheapest (horizons,
gap) · asphaltVsConcrete (all 5) · byClimate (4 of 5, as input: gap) · upkeep (sourced $, gap) ·
byRegion (regional table, gap) · alternatives (tar and chip, grid, permeable: articles only) ·
costFactors (all 5) · diy (articles only). One generated table per section.

## FAQ plan
5–7 from PAA / page questions in facts.md R rows (size totals, cheapest alternative, blacktop or
concrete, lifespan, resurfacing, permeable worth it); ≥2 branded answers with tokens.

## Link plan
Related tools (7): paver-driveway-cost-calculator, driveway-finish-selector,
stamped-concrete-vs-pavers-cost-calculator, patio-cost-calculator, paver-base-calculator,
paver-installation-cost-calculator, stamped-concrete-color-picker.
Related guides (7): see `RELATED_GUIDE_PATHS`. Body links (6–15) from the allowed list in
WORK/copy-schema.md. SlabCalc: `SLABCALC.driveCost` in the UI note + at most one body link.
Lean widget on /blog/driveway/concrete-driveway-vs-asphalt (non-FROZEN), hand-off with l, w.

## Pending data (status "pending" on /methodology)
Climate splits of lifespans, asphalt overlay year, crack-fill interval, freeze-thaw gravel regrade
(annual), hot sealcoat interval, grid top-up cost and interval, permeable cleaning cost (search
snippet only).
