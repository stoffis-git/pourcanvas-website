# Spec: /tools/driveway-cost-calculator (tool 5)

No published wording here. All page, tool, widget and /methodology text lives in
`src/content/tools/driveway-cost-calculator.copy.json`, written by Kimi via the unwatermarked-copy
skill (WORK = `~/.cache/unwatermarked-copy/2026-12-29-driveway-material-cost-comparison/`).
Until delivered, every JSON value is its own key path.

## Query
- Primary: driveway cost calculator, 480/mo US, LOW competition, 9/10 results calculators.
- Secondary: cheapest driveway material (320), cheapest driveway option (590); forum/article SERPs.
- Slug reasoning, competitor anatomy and coverage matrix: `serp-anatomy.md` (median ~1,200 words).

## Inputs (URL keys, written back only when not default; select params use own-key allow-lists)
| input | key | default | range |
|---|---|---|---|
| length (ft) | l | 30 | 0 < n ≤ 2000 |
| width (ft) | w | 20 | 0 < n ≤ 2000 |
| climate | cl | freeze-thaw | freeze-thaw, hot, mild |
| region | rg | national | national, northeast, pacific, midwest, south, mountain |
| horizon (years) | y | 20 | 10, 20, 30 |
| gravel upkeep | u | diy | diy, pro (only gravel has sourced DIY and pro price levels: CalculatedHome) |
| existing surface torn out | ex | none | none, asphalt, concrete (same tear-out added to every surface) |
Unit toggle imperial/metric (display only; state stays in feet). Hand-off to the paver tool clamps sides to its 1,000 ft cap.

## Materials (9)
gravel, grid-pavers, tar-and-chip, asphalt, plain-concrete, exposed-aggregate, stamped-concrete,
concrete-pavers, permeable-pavers. Paved = asphalt, concretes, pavers. Grid pavers: in every table,
left out of every verdict (`VERDICT_EXCLUDED`: manufacturer-only upkeep and lifespan data).

## Formulas (`src/lib/tools/driveway.ts`)
- Installed $/sq ft: own data (`data/driveway.ts`) for gravel, tar and chip, grid, asphalt,
  permeable; patio `INSTALLED` × `DRIVEWAY_MULTIPLIER` for concrete and pavers (matches the paving
  engine); stamped = `STAMPED_TIER.standard` × concrete multiplier.
- Upfront = round(per sq ft × region, cents) × area + tear-out (removal $/sq ft × area × region).
- Upkeep: interval jobs fire at start + k·every inside each life cycle; once-per-life jobs (asphalt
  overlay) at their year in each cycle. A surface with life L is rebuilt in year L+1 (install +
  removal where it has one), which starts the next cycle.
- Gravel: refresh at the install price every 10 years; regrade DIY flat per pass or pro per sq ft;
  top-up per sq ft (DIY or pro). Tar and chip: freeze-thaw rebuilt every 8 years; hot and mild re-chip
  every 10; spot repairs every 5 years (AsphaPro 10-year total, allocation pending). Asphalt: life 20
  (freeze-thaw, hot) / 25 (mild), overlay 12 / 12 / 17, crack fill every 4, sealcoat 3 / 3 / 4.
  Plain concrete sealed every 5 / 7 / 7 years, exposed aggregate every 4; no crack allowance on either.
- Winners among ranked surfaces; crossing year = first year from which the later winner stays ≤ the
  upfront winner through the horizon.
- Verdict matrix: `verdict-matrix.ts` in this folder (126 cases; `--with-grid` shows what grid would do).

## Outputs
Result card (cheapest at horizon, cheapest upfront, cheapest paved, tear-out line), verdict, compare
table (all 9, life column, not-ranked marker), stacked bar (upfront / upkeep / rebuilds), running-total
table, per-material breakdown, slabcalc note, CTA to the paver driveway calculator, Copy result, data
basis line.

## Default results (600 sq ft, freeze-thaw, national, DIY gravel upkeep, no tear-out)
| surface | upfront | 10 yr | 20 yr | 30 yr |
|---|---|---|---|---|
| gravel | 1,200 | 3,180 | 6,360 | 9,440 |
| tar and chip | 1,950 | 4,080 | 6,210 | 8,340 |
| grid pavers (not ranked) | 4,200 | 4,800 | 5,400 | 12,000 |
| asphalt | 4,800 | 6,000 | 9,900 | 18,300 |
| plain concrete | 6,210 | 7,410 | 8,610 | 9,210 |
| exposed aggregate | 8,280 | 9,480 | 11,280 | 12,480 |
| stamped | 10,350 | 16,750 | 23,150 | 27,950 |
| concrete pavers | 10,500 | 13,350 | 16,200 | 19,800 |
| permeable pavers | 12,000 | 14,600 | 17,200 | 19,000 |
Cheapest upfront gravel; 10 years gravel; 20 and 30 years tar and chip; paved: asphalt at 10, plain
concrete at 20 and 30. Asphalt vs plain concrete crossing: freeze-thaw 12, hot 12, mild 17.
Hired-out gravel upkeep: 9,480 / 18,960 / 27,840.

## Section plan (ids fixed in `drivewayCopy.ts`; topics from the coverage matrix and QA round 1)
perSqft · bySize · cheapest · asphaltVsConcrete · byClimate · upkeep · byRegion · alternatives
(incl. recycled asphalt row, price only) · costFactors (incl. grading) · buildSpecs (base depth and
surface thickness) · diy. One generated table per section.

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
Phase 6 (open): ≥3 contextual links from indexed pages.

## Pending data (status "pending" on /methodology)
Concrete, stamped and paver lifespans by climate; asphalt life and overlay year in hot climates;
hot sealcoat interval; stamped crack-repair interval; tar and chip spot-repair allocation; grid
lifespan, top-up cost and interval; paver and grid removal (concrete proxy); permeable cleaning cost
(search snippet only); recycled asphalt price (two sources, different scopes).
