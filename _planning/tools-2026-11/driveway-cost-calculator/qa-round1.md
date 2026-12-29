# QA round 1: /tools/driveway-cost-calculator (commit 5ac3a05, branch worktree-agent-aefc80d2f7536519b)

Reviewer: independent QA agent, 2026-12-29. Wording was not reviewed (placeholder copy, Kimi rule). The worktree was not modified. Temporary QA scripts were deleted, and `git status` is clean.

## Verdict: NEEDS REWORK (data model), then ship after fixes

The plumbing is good: the engine is correct, URL state works, the build is clean, registration is done, the widget works, JSON-LD is fine and the copy architecture holds. The product answer is the problem. The headline result ("cheapest over N years") is **tar and chip for every climate, region, horizon and every realistic size**. The model gets there by treating tar and chip as never failing, while gravel gets full pro-rate upkeep every year. Its own cited sources contradict that result. As built, the main output does not depend on the inputs. Only the paved line (asphalt vs concrete) responds to them. This must be fixed before the copy brief goes to Kimi, because the brief and facts already state the wrong story (see M1).

---

## BLOCKER

### B1. The headline verdict never changes: tar and chip wins every horizon, in every climate and region
- **Where:** `src/lib/tools/data/driveway.ts:136` (tar-and-chip life 0 = never replaced), `:169` (`NEVER_REPLACED`), `:249-258` (re-chip only), and `src/lib/tools/driveway.ts:194-201`.
- **Evidence (my sweep):** 3 climates × 6 regions × 3 horizons × 6 sizes (100 to 20,000 sq ft). The lifetime winner was `tar-and-chip` in every combination except a 10×10 ft driveway in hot/mild at 10 years, where gravel wins because the regrade is a fixed $300 job. The upfront winner is always gravel. Only the paved winner (asphalt vs plain concrete) moves. Defaults (600 sq ft, freeze-thaw, national):

  | material | upfront | 10 yr | 20 yr | 30 yr |
  |---|---|---|---|---|
  | tar and chip | 1,950 | 3,150 | 4,350 | 6,750 |
  | grid pavers | 4,200 | 4,800 | 5,400 | 9,900 |
  | asphalt | 4,800 | 6,150 | 10,200 | 18,750 |
  | gravel | 1,200 | 7,200 | 13,200 | 19,200 |
  | plain concrete | 6,210 | 8,110 | 10,760 | 12,260 |

  The default verdict says tar and chip overtakes gravel in **year 2** (`crossYear = 2`).
- **Source check, tar and chip (fetched 2026-12-29):**
  - AsphaPro (cited in `S.asphaproChip`): "chip seal performs poorly in severe freeze-thaw cycles (northern states) where stones loosen each winter". Its own 600 sq ft lifecycle puts chip seal at "~$7,200 (2 cycles)" over 20 years vs asphalt "~$5,500", and it concludes "Over 20 years, asphalt wins clearly". The model gives tar and chip $4,350 and asphalt $10,200 over the same 20 years.
  - GetAsphaltCalculator (cited): "A weak base will show through as potholes and ruts … Dig out the soft material, refill". Its re-chip price "excludes base work, which a re-chip over a sound base does not repeat", so the base is not permanent. Its re-chip timing is "about 10 years (Angi) while the base is sound". It also says tar and chip is "Easily damaged by snowplows".
  - Hunker (cited): "tar can soften and shrink in areas with extreme temperature fluctuations which can loosen the chips".
  - So "never replaced, base never rebuilt, no upkeep between re-chips, even in freeze-thaw" is unsupported. The default climate is the one where the sources say it fails.
- **Source check, gravel:** see M2. The model's gravel ($600/yr in freeze-thaw) is a pro-rate case. RemodelCostCalc (cited in the data file) uses $80–120/yr plus a full refresh every 8–12 years. CalculatedHome's FAQ says "Most homeowners budget roughly $100 to $400 a year".
- **Realism:** the top-ranking sources say gravel is the cheapest driveway (Redfin: "Gravel is typically the most affordable option"; Muthler, EstimationPro, Cornell, Task Masters). RemodelCostCalc's cost-per-year ranking (cited) is concrete $150/yr < asphalt $170 < gravel $180 < pavers $208 < stamped $250. None of the sources concludes that tar and chip is the cheapest over 10–30 years. The default story contradicts both the SERP and the cited data.
- **Fix (model + data only):**
  1. **Tar and chip in freeze-thaw:** make it a replaced surface. Use life 8 (inside the 7–10 single-seal range: GetAsphaltCalculator, AsphaPro, C. Brooks). Replace at the install price, per AsphaPro's "2 cycles" in 20 years and its freeze-thaw statement. Drop the cheaper re-chip in freeze-thaw. In hot and mild, keep re-chip over a sound base at **10 years** (GetAsphaltCalculator/Angi "about 10 years"; C. Brooks "7–10"; Hunker 10–15), not 7 and 10 as now. Cost stays $1–3/sq ft (GetAsphaltCalculator citing HomeGuide).
  2. **Gravel:** see M2. Use either the sourced homeowner annual budget or per-sq-ft rates that scale with size.
  3. With (1) plus a source-level gravel budget ($250/yr typical, $100–400, CalculatedHome FAQ; refresh every 10 years at $0.50–1.50/sq ft, RemodelCostCalc 8–12 years, HomeBuild Atlas $0.50–1.00 material) and asphalt freeze-thaw life 20 (see M3), my simulation gives a winner that changes with the inputs:
     - 600 sq ft freeze-thaw: tar and chip at 10 years, grid at 20, tar and chip at 30.
     - 1,200 sq ft freeze-thaw: gravel at every horizon.
     - Hot and mild: gravel at 10 years for 1,200 sq ft, tar and chip at 20/30.

     The output then actually depends on size, climate and horizon.
  4. Grid pavers would then win some cases on **pending** data: a top-up allowance of $0.50/sq ft every 5 years, no removal at replacement, and an unsourced 25-year life. Before grid can headline a verdict, source its upkeep or show the verdict among verified-data materials only. TRUEGRID says no refilling is needed. The FAQ and the budget-ideas page disagree ("might add a light top-off"). Neither page gives a cost.
  5. Make the engine test at `src/lib/tools/driveway.test.ts:139` ("default story") and the planning docs (`spec.md` "Default results", facts.md M11/M12, brief.md line 41) follow the new model. **Do not run the Kimi copy job on the current facts.md.** It instructs the writer that tar and chip is "cheapest over every horizon in the model, all climates".

---

## MAJOR

### M1. Copy brief and facts already state the wrong verdict
- **Where:** `~/.cache/unwatermarked-copy/2026-12-29-driveway-material-cost-comparison/facts.md` rows M3, M11, M12; `brief.md:41`; `spec.md` "Default results".
- **Evidence:** M11 says "cheapest over 10, 20, 30 years tar and chip". brief.md:41 says "Tar and chip: cheapest over every horizon in the model, all climates".
- **Fix:** after B1, regenerate the T and M rows from the engine (tokens update themselves, but the M rows are prose facts). Then hand off to Kimi.

### M2. Gravel upkeep: pro rates on every job, a fixed per-job regrade, and annual regrading marked pending when it has a source
- **Where:** `src/lib/tools/data/driveway.ts:216-236` and `src/lib/tools/driveway.ts:182-183`.
- **Evidence:**
  - Freeze-thaw costs $300 regrade every year plus a $600 top-up every 2 years, so $600/yr and $12,000 over 20 years on a $1,200 install.
  - CalculatedHome's own example: "Gravel Driveway Upkeep $160–$630/yr" for **1,000 sq ft** (DIY, regrade yearly, gravel every 2 years). Its FAQ says "$100 to $400 a year". RemodelCostCalc (already in `S`) says "typical annual maintenance runs about $80 to $120 per year" and "full refresh every 8 to 12 years".
  - The $600/yr figure only matches CalculatedHome's pro-only scenario.
  - `GRAVEL_REGRADE_JOB` is per job, so a 12×100 rural drive (1,200 sq ft) pays the same $300 regrade as 600 sq ft. CalculatedHome prices pro regrading at "$0.50–$2.20 per sq ft". Hunker says "$700 to $800, and the cost is higher for a driveway longer than 300 feet".
  - The annual freeze-thaw regrade is marked `pending` (`:233`), yet CalculatedHome lists "Typical: Once a year". The status could be `verified`. The problem is the cost, not the interval.
- **Fix:** pick one consistent basis and say it in the data basis line.
  - (a) Homeowner basis: annual upkeep $100–400 (typical $250, CalculatedHome FAQ), plus a refresh every 10 years (RemodelCostCalc 8–12; House Digest 10–15) at $0.50–1.50/sq ft (HomeBuild Atlas $0.50–1.00 material; CalculatedHome pro top-up $0.60–2.50).
  - (b) Per-sq-ft basis: regrade $0.50–2.20/sq ft pro (CalculatedHome), so it scales with size.
  - Better still, add a "DIY / hire out" upkeep input. CalculatedHome gives both sets: DIY regrade $60–180 per pass, DIY gravel $0.20–0.90/sq ft. That input would also make the verdict more input-dependent, and the data for it is already fetched.

### M3. Asphalt freeze-thaw life of 25 years is unsupported and runs opposite to the sources
- **Where:** `src/lib/tools/data/driveway.ts:138`. Freeze-thaw = 25, hot = 22, mild = 28.
- **Evidence:**
  - Bob Vila: "asphalt can experience a shortened lifespan in colder climates".
  - AsphaPro: 15–20 years with sealcoating.
  - UseCalcPro: 25–30 years only "in a moderate climate"; "harsh freeze-thaw cycles might need resurfacing by year 12".
  - No fetched page supports 25 years in freeze-thaw. With 25, the asphalt vs concrete crossing in freeze-thaw is year 26 (mild 29). UseCalcPro (cited) puts the crossover at "somewhere between year 12 and year 15". Its 20-year TCO has concrete ($8,600) below asphalt ($9,500).
- **Fix:** freeze-thaw 20 (low end of Bob Vila 20–30; top of AsphaPro 15–20), mild 25 (UseCalcPro moderate 25–30), hot 20 (TRUEGRID softening). Keep the overlay at year 12 in freeze-thaw (UseCalcPro "by year 12").

### M4. Concrete upkeep is about 5× what the cited lifecycle sources assume, which pushes the asphalt/concrete crossing late
- **Where:** `src/lib/tools/data/driveway.ts:263-272`, plus the reused `STAMPED_CRACK_REPAIR_*` in `driveway.ts:169`.
- **Evidence:**
  - Plain concrete upkeep over 20 years in freeze-thaw = **$4,550**: 5 seals × $750 at $1.25/sq ft every 4 years, plus 2 crack repairs × $400.
  - UseCalcPro's 20-year concrete TCO implies about $800 of upkeep. RemodelCostCalc uses $30/yr.
  - The seal interval note attributes "every 5–10 years, sooner in salt country" to CostMyYard for all concrete. On CostMyYard that line is in the **broom (plain)** section. The exposed-aggregate section says "Reseal every 3–5 years". So plain and exposed aggregate should differ, but the model uses the same interval for both.
  - The ConcreteCalculate figures ($0.35–0.75, 3–5 years) could only be read through a model summary, not verbatim. Treat them as weak.
- **Fix:**
  - Plain concrete seal: every 5 years in freeze-thaw ("sooner in salt country") and 7 in hot/mild (CostMyYard 5–10), at a typical $0.85–1.00/sq ft (LawnStarter $0.85–2.13 low end).
  - Exposed aggregate: keep every 4 years (CostMyYard 3–5).
  - The concrete crack-repair allowance borrowed from stamped is `pending` with no source. Either source it or mark the plain-concrete total as including a planning allowance.

### M5. URL param `rg` accepts prototype keys, and the page renders `$NaN`
- **Where:** `src/lib/tools/driveway.ts:397`: `if (rg && rg in REGION_MULTIPLIER)`.
- **Evidence:** `?rg=toString`, `?rg=constructor` and `?rg=__proto__` set `region: "toString"`. Then `REGION_MULTIPLIER.toString.value` is undefined, so every cell renders "$NaN–NaN". I reproduced this in the browser at 375 and 1280 px ("gravel|$NaN–NaN|$NaN–NaN"). The paving engine uses `ALLOWED.region.includes(raw)` (`src/lib/tools/paving.ts:244,258`) and is safe. This is a regression.
- **Fix:** use `Object.hasOwn(REGION_MULTIPLIER, rg)` or `(Object.keys(REGION_MULTIPLIER)).includes(rg)`. Add the case to the "falls back to defaults for invalid params" test (`driveway.test.ts:179`).

### M6. Must-cover SERP subtopics with no planned section or output
Compared `serp-anatomy.md` "Must-cover set" with the copy-schema section plan and the tool outputs:

| Must-cover subtopic | Status | Data-backed fix |
|---|---|---|
| **Base and thickness specs** (4 of 5 competitors) | Not covered. costFactors shows only "+15% thicker slab / +25% paver base" multipliers, and copy-schema bans thickness. | Add static tokens from existing data: `STAMPED_SLAB_IN.driveway` (5 in), `BASE_DEPTH_IN.driveway` (8 in), `PAVER_THICKNESS.driveway` (60 mm), plus the tar and chip base of 6–8 in (Hunker). Allow them in costFactors or diy. Specs are not volume math, so this stays out of slabcalc's lane. |
| **Removal / tear-out as a tool input** (SubHub, Muthler, EstimationPro have it; most real jobs are replacements) | Only a costFactors table row; no input. | Add an optional "existing surface: none / asphalt / concrete" input using `ASPHALT_REMOVAL_PER_SQFT` ($2–7) and `REMOVAL_PER_SQFT.concrete` ($2–6). Both are already in the data. |
| **Cheap alternatives: millings / recycled asphalt, crushed concrete** (HPC prices millings; Lady Lee, TRUEGRID, related searches) | Only "F-row background, no T value". | TRUEGRID budget page (already a source): recycled asphalt "~$3–$6 per sq ft DIY". This is one source with a DIY figure. Add it as a priced row in the alternatives table (status pending), or keep it in prose with that number. |
| **Grading / slope** (all 5 list it under cost factors) | Prose only, no number. | LawnStarter gravel page: "Grading $100 – $3,400". Muthler (HomeGuide): grading +$5–8. Add a cost-factor row. |

Covered: per-sq-ft price, two-car total, the five core materials, lifespan, maintenance intervals and dollars, asphalt vs concrete, climate, region, cheapest-material answer, copy/share, tar and chip, permeable/grid, DIY, cost by size (PAA 20×20 and 12×100 = 1,200 sq ft are in `SIZES`). PAA "1000 ft / 200 ft driveway" (length only, rural) is only partly covered by 12×100. A 12×200 or 12×1000 column would answer it from the engine.

---

## MINOR

1. **Tar and chip $3.25 note is inaccurate** (`data/driveway.ts:90`). AsphaPro's $3.25 is its "national average" per sq ft in the FAQ, not a 600 sq ft example. Its table ($1,500–2,400) and FAQ ($1,200–3,000) for 600 sq ft conflict. The range $2–5 is fine.
2. **Asphalt crack-fill note** (`:188`): AsphaPro's "$25–$100" is a "Years 2–3 crack filling + inspection" timeline row, not a "per crack-filling visit on 600 sq ft" figure. The Honest Reviewers' $1–4/linear ft does support $50–300. Fix the note wording in the data comment only.
3. **Grid pavers note** (`:105`): TRUEGRID gives the gravel build as "about $2 to $5 per square foot", not $1–3. The grid adder of $2–4 is confirmed.
4. **Permeable pavers note** (`:100`): MyRainPlan's headline range is "$8–$30". $15–30 is its PICP table row, so say "PICP row". EPA $7–14 is confirmed (PDF text: "$7 to $14 per square foot for" PICP).
5. **Replacement-cycle off-by-one** (`driveway.ts:294-295`): replacement is booked in year L+1, but the next cycle's `start = end` (L). So the first upkeep after a replacement lands one year early (asphalt replaced in year 26, next sealcoat in year 28 instead of 29; grid replaced in year 26, top-up in year 30). Set `start = end + 1` for the next cycle.
6. **Replacement without removal for grid, concrete pavers and permeable** (`removalPerSqft: null`, `driveway.ts:191,243,250`). Asphalt and concrete pay tear-out; grid (replaced in year 26 within the 30-year horizon) pays none. Use `ASPHALT_REMOVAL_PER_SQFT` or `REMOVAL_PER_SQFT.concrete` as a proxy, or a sod-level removal, and mark it pending.
7. **Hand-off to the paver tool drops long sizes:** the driveway URL accepts up to 2,000 ft (`driveway.ts:392`), but the paving engine accepts at most 1,000 (`paving.ts:255`). `paverHandoffHref` with l=1,500 silently falls back to the paver defaults. Clamp the value or align the caps.
8. **Widget edge cases** (`DrivewayWidget.tsx`): the teaser uses default climate and horizon (freeze-thaw, 20 years) without saying so (data basis only, no wording proposal). The widget has no unit toggle (ft only). Both are acceptable for a lean widget. Note that the teaser will show the B1 verdict ("tar and chip") on a page about concrete vs asphalt.
9. **Unused copy key:** `ui.compareTable.life` is required by `copyShapeErrors` and the copy schema but is never rendered (`DrivewayCostTool.tsx` has no life column). Kimi would write a string nobody sees. Either remove the key or render it.
10. **Schema self-contradiction:** copy-schema.md says "array lengths stay exactly as in the placeholder file". The placeholder has 1 tip and 1 FAQ, while the same schema requires exactly 5 tips and 5–7 FAQs. Put 5 tip and 7 FAQ placeholders in the JSON, or reword the rule. The writer-rule test does enforce 5 and 5–7.
11. **Hard-coded English in the new component:** "Pro Tips" (`DrivewayCostTool.tsx:152`), "Copied"/"Copy result" (`:310`) and the `window.prompt("Copy your result:")` (`:92`). These are identical in every other tool component, so they count as shared chrome. The unit strings "ft"/"m"/"sq ft"/"m²"/"x" in `driveUi`/`driveCopyText` are units. Everything else visible comes from the copy JSON. Confirmed.
12. **Unit toggle is not in the URL** (metric is display-only). Guide §8 does not require it. Noted only.
13. **Guide §8 embeddable widget** (`pourcanvas-widget` script) does not exist anywhere on the site. This is a pre-existing gap, not specific to this tool.
14. **Inbound links:** no indexed page links to the tool yet, apart from the hub and the widget, which appears only after submit. This is planned for Phase 6 (≥3 contextual links). The host `/blog/driveway/concrete-driveway-vs-asphalt` is "Crawled - currently not indexed" (url-inventory.csv:82), so it is not FROZEN, but it also passes no link equity yet.

---

## Checks that passed

- **Engine math:** recomputed the default table independently (above). Per-sq-ft rounding, region factor on install and upkeep, running totals, `byHorizon` = `cumulative[h]` = `lifetime`, and the crossing logic ("first year from which b stays ≤ a through the horizon") are all correct. Default crossings: gravel→tar and chip year 2. Asphalt→concrete: freeze-thaw 26, hot 11, mild 29 (30-year horizon).
- **Edge cases:** 0, negative, 0.1×0.1 → area 0, empty result, no NaN. 2000×2000 scales. Invalid `l=abc`, `l=3000`, `y=15` and `cl=cold` fall back to defaults. Only `rg` prototype keys fail (M5).
- **Metric:** 10 m → `l=32.81` in the URL; toggling shows 15.24 m ↔ 50 ft correctly. State stays in feet.
- **Lane:** no concrete volume or cost calculator. Concrete prices are reused patio data × the driveway multiplier. SlabCalc: `ui.slabcalcNote` plus at most one body link, enforced by the writer-rule test (≤2). The placeholder build renders 0 slabcalc links (placeholder note).
- **Anatomy (dist HTML):** breadcrumbs → H1 → intro → Last updated (December 29, 2026) → tool (two-column, mobile Calculate button, Pro Tips H3, primary card, verdict, compare, chart, running table, breakdown, single CTA, Copy, data basis) → guide sentence → 10 H2 sections each with a table → FAQ → Related.
- **JSON-LD:** exactly one BreadcrumbList (2 items, same as every other tool), plus SoftwareApplication (UtilitiesApplication, Web, dateModified 2026-12-29, offer 0 USD) and FAQPage. Canonical is the bare URL.
- **Registration:** `index.ts`, the `engine` union, the ToolPage switch, the /tools hub link, `sitemap-tools.xml` lastmod 2026-12-29, prerendered `dist/tools/driveway-cost-calculator.html`, and the /methodology group.
- **Widget:** renders below the intro on `/blog/driveway/concrete-driveway-vs-asphalt` (after H1, date and first intro paragraph). Submit shows the teaser. The hand-off is `/tools/driveway-cost-calculator?l=40&w=12`, with no `target`. It lands with 40/12 prefilled, and Back returns to the article. `widget_submit` and `widget_handoff` events are wired. `tool_calculate` fires on the first input change and `tool_copy` on copy.

## Tests and build (run in the worktree)

| command | result |
|---|---|
| `npx tsc --noEmit -p tsconfig.app.json` | pass, 0 errors |
| `npx vitest run` | 15 files, 175 passed, 3 skipped (writer-rule tests, placeholder mode) |
| `npm run build` | exit 0, 168 pages prerendered, sitemaps written. One React `fetchPriority` warning from InspirationPage (pre-existing, unrelated) |
| `node scripts/check-pages.mjs` | 1 FAIL (driveway: "intro has no number") plus warnings (meta 15, intro 1 word, main 747 words, 19 links). All are placeholder-caused, as expected. No new failures elsewhere. |

## Browser (Playwright + system Chrome against `vite preview` of dist, 375 and 1280 px)

- Changing L/W/climate/region/horizon updates the compare table. The URL becomes `?l=50&w=12&cl=hot&rg=pacific&y=30`. Reload restores all inputs and the identical result. The URL is bare on a default load.
- Copy result: 15-line clipboard text, first line `ui.copyText.header`, last line `ui.copyText.footer` (placeholder). The button switches to "Copied".
- Console: no JS errors. The only failed requests are `gateway.umami.is/api/send` 400 (analytics in local preview, not page code).
- Overflow: 1280 px none. At 375 px the document is 384 px wide. I isolated the cause to the unbreakable placeholder H2 "sections.asphaltVsConcrete.heading", so it is placeholder-caused. The tables scroll inside their `overflow-x-auto` wrappers.
- `?rg=toString` → "$NaN" (M5).
- Typing 0 does not reach the engine, because the shared `NumberInput` ignores values ≤ 0. So `ui.result.empty` is unreachable from the UI. This is harmless.
