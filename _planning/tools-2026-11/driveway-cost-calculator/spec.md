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
- Event years are service boundaries ("year N" = after N years). Interval jobs fall at start + k·every
  inside each life cycle; once-per-life jobs (asphalt overlay) at their year in each cycle. A surface with
  life L is rebuilt at year L (install + removal where it has one), which starts the next cycle; a job due
  in a rebuild year is replaced by the rebuild.
- Horizon rule (one rule for every event type, `inWindow` in the engine): an event dated N counts only in
  horizons longer than N. A horizon of N years pays for work due in years 1..N−1; work due exactly when
  the horizon ends (concrete seal at 20, re-chip at 20, gravel refresh at 20, asphalt rebuild at 20) buys
  service after the horizon and is left out. Chosen over the inclusive variant because the inclusive one
  charges a whole new driveway in the last year with no service left (asphalt 20-year total 9,900 →
  17,100 at the default), which no lifecycle source does (AsphaPro's 20-year chip seal total counts two
  installs, not three). Running total index y = cost of owning the driveway for y years. Tested in
  `driveway.test.ts` ("applies one horizon rule to every event type").
- Gravel: refresh every 10 years, priced at the install price as a proxy (GRAVEL_REFRESH_PER_SQFT, pending:
  only the interval is sourced; the refresh counts in pendingCost, QA round 2 M1); regrade DIY flat per pass or pro per sq ft per
  pass with a ceiling of $1,000–4,000 per pass (typical 2,000; CalculatedHome's larger-drive contractor
  figure, Hunker: higher over 300 ft; no source prices regrading per sq ft or per linear ft for drives of
  several thousand sq ft, so the ceiling is a planning value; it binds from about 1,800–2,000 sq ft);
  top-up per sq ft (DIY or pro; stone scales with area). Tar and chip: freeze-thaw rebuilt every 8 years; hot and mild re-chip
  every 10; spot repairs every 5 years at $0.30/sq ft (AsphaPro's $350 per 10 years on 600 sq ft split into
  two visits; allocation pending; the default 20-year verdict depends on it, see facts.md use rules). Asphalt: life 20
  (freeze-thaw, hot) / 25 (mild), overlay 12 / 12 / 17, crack fill every 4, sealcoat 3 / 3 / 4.
  Plain concrete sealed every 5 / 7 / 7 years, exposed aggregate every 4; no crack allowance on either.
- Winners among ranked surfaces; crossing year = first year from which the later winner stays ≤ the
  upfront winner through the horizon.
- Verdict matrix: `verdict-matrix.ts` in this folder (126 cases; `--with-grid` shows what grid would do). After the r1 fixes: tar and chip 109, gravel 17 (was 81 / 45); all 28 changes are gravel → tar and chip in hot and mild climates (see facts.md M13).

## Outputs
Result card (cheapest at horizon, cheapest upfront, cheapest paved, tear-out line), verdict, compare
table (all 9, life column, not-ranked marker), stacked bar (upfront / upkeep / rebuilds), running-total
table, per-material breakdown, slabcalc note, CTA to the paver driveway calculator, Copy result, data
basis line.

## Default results (600 sq ft, freeze-thaw, national, DIY gravel upkeep, no tear-out)
| surface | upfront | 10 yr | 20 yr | 30 yr |
|---|---|---|---|---|
| gravel | 1,200 | 3,180 | 6,360 | 9,540 |
| tar and chip | 1,950 | 4,080 | 6,210 | 8,520 |
| grid pavers (not ranked) | 4,200 | 4,500 | 5,100 | 12,000 |
| asphalt | 4,800 | 6,000 | 9,900 | 18,300 |
| plain concrete | 6,210 | 6,810 | 8,010 | 9,210 |
| exposed aggregate | 8,280 | 9,480 | 10,680 | 12,480 |
| stamped | 10,350 | 15,150 | 21,550 | 27,950 |
| concrete pavers | 10,500 | 12,750 | 15,600 | 18,450 |
| permeable pavers | 12,000 | 13,800 | 16,400 | 19,000 |
Cheapest upfront gravel; 10 years gravel; 20 and 30 years tar and chip (20-year margin 150 < the two
spot repairs, 360: depends on the pending allocation); paved: asphalt at 10, plain concrete at 20 and 30.
Asphalt vs plain concrete crossing: freeze-thaw 13, hot 13, mild 18. Hot / mild 20 years: tar and chip
3,690, gravel 4,820. Hired-out gravel upkeep: 9,480 / 18,960 / 28,440. 12 × 1,000 ft hired-out gravel
20 years: 199,200 (was 379,200 before the ceiling; the hired top-ups are now the largest part).

## Close-call rule (`isCloseCall`; constants `CLOSE_CALL_SHARE` = 0.05, `CLOSE_CALL_PENDING_MAX_SHARE` = 0.15)
The horizon winner and the runner-up (and the paved pair) are a near tie when the gap is below 5% of the
winner's total (CLOSE_CALL_SHARE), OR when the gap is below the planning-value (pending) cost inside either of
the two totals (a planning value alone could flip the order) AND at most 15% of the winner's total
(CLOSE_CALL_PENDING_MAX_SHARE; QA round 2 re-check M2: without it, a pending gravel refresh made leads of
20–48% "nearly tied"). Pending cost = jobs whose cost or interval is pending, rebuilds with a pending climate
life or price (gravel refresh), and hired regrades where the pending ceiling binds. Then ui.result.close,
ui.verdict.close, widget.teaserClose (and the paved variants) replace the normal templates.
Default: tar and chip 6,210 vs gravel 6,360, gap 150 < 5% (310): close. Paved default: concrete 8,010 vs
asphalt 9,450: not close. (Displayed: 6,200 / 6,350 / 8,000 / 9,450.)
Verdict matrix (126 cases): 24 close (overall), 8 close (paved). Default size, close: freeze-thaw 20 y DIY
(2.4%), freeze-thaw 30 y DIY and pro (tar and chip vs plain concrete, 8.1%); paved close: hot 10 y DIY and pro
(asphalt vs concrete, 13.5%). Hot and mild 30 y (tar and chip vs gravel, 48%) are not close.
The rule is not shown on /methodology (the driveway rows list inputs only).

QA round 2 engine rules: no tar-and-chip spot repair in a re-chip year and no asphalt sealcoat or crack fill
in an overlay year (EventSpec.skipWith); priced area capped at DRIVE_MAX_AREA_SQFT = 50,000. Over-cap sides
are kept as typed (inputs and URL), the engine prices the capped area, so a reload reproduces the result.

## Display rules
- Upkeep table: interval per climate (freeze-thaw / hot / mild columns; a dash where the job does not exist),
  a rebuild row for surfaces rebuilt within 30 years, cost per job at the default size.
- One rounding rule for per-job costs (engine `schedule`, roundCost: $10 / $50 / $100 steps) for upkeep jobs
  and rebuilds; upkeep table, breakdown (count × job = total, exact) and running totals share the figure.
- Every displayed total (headline, verdict, running totals, tables, tokens, widget) uses the same roundCost
  (driveMoney); a gap is the difference of the two displayed totals (driveGap).
- Comparison-table lifespan column: always the published range (ui.lifeYears with lifeRange), every climate.
- Related Guides anchors: target pages' real titles from content configs (articles, materials); the /guides
  pillar page falls back to its copy key.
- Breakdown: singular templates (everySingle, replaceSingle) when a job falls in exactly one year; restart
  note (restart / restartOne, tokens restartYears / restartYear) when a rebuild falls between two jobs of a
  recurring schedule.
- Sizes always width x length (sizeText; tokens defaultSize, longSize, runtime {{size}}); SIZES are [w, l].
- Copied summary date: US format (December 29, 2026).
- Build specs: gravel's 4–12 in is total layer depth, so it sits in the surface/layer column (base = dash);
  paver thickness 60 mm (2⅜ in).
- Paver releveling on /methodology: cost per sq ft verified (Angi, HomeGuide, Fixr), share and 10-year
  interval pending.
- {{upkeep}} (ui.upkeepInline) in the close-call templates and the widget teasers.
- Installed rates show cents whenever an end is fractional (driveway multiplier, region), so rate × area
  reproduces the upfront within rounding; equal-ended ranges show one value.
- Cost-factor table lists only costs on top of the price (tear-out asphalt, tear-out concrete, grading);
  driveway premiums and region are inside the prices.
- Breakdown lines get `{{when}}`: the event years inside the horizon as a compact list (1–9, 11–19).
- Methodology values: units from copy keys (methodology.units.*), money with thousands commas, a pending
  marker after each pending value (once after a climate group when all its values are pending).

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
(search snippet only); recycled asphalt price (two sources, different scopes); hired gravel regrade ceiling per pass (CalculatedHome larger-drive figure used as a ceiling).
