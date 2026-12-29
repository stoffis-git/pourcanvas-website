# QA round 2: /tools/driveway-cost-calculator (commit 730ca9c, branch worktree-agent-aefc80d2f7536519b)

Independent QA reviewer, 2026-12-29. I modified nothing in the worktree. `npm run build` regenerated only the gitignored `dist/`, and `git status` is clean. My QA scripts live in `/tmp/qa2scripts/`, outside the repo. The copy JSON is sealed, so wording problems below are named by JSON key only, with no replacement text.

## Verdict: SHIP AFTER FIXES

There are no blockers and one major finding. Every round-1 item is fixed or knowingly deferred (see the table at the end). The engine math matches facts.md and the data file in every sample I recomputed. The headline result now depends on size, climate, horizon and upkeep mode. Tests, types and check-pages pass. The browser run is clean at 375 and 1280 px.

The major finding: one unsourced cost assumption (the gravel refresh is priced at the full install price) carries the default 20-year and 30-year verdicts, and it is neither sourced nor marked as a planning value.

---

## BLOCKER

None.

## MAJOR

### M1. Gravel "full refresh" is priced at the full install price with no source, yet it is marked verified. The default verdict depends on it.
- **Where:** `src/lib/tools/data/driveway.ts:132-136` (`DRIVE_LIFE.gravel`, status `verified`) and `src/lib/tools/driveway.ts:379` (the rebuild = `install + removal` at the install price). facts.md M3 / T151 ("stone replaced at install price") and spec.md:47 describe the rule, but no source is given for the **cost**. The sources (RemodelCostCalc 8–12 years, House Digest 10–15) support only the **interval**.
- **Why it matters:**
  - The install price of $1–3/sq ft covers excavation, base and labor for a new gravel drive. A refresh repeats none of the base work.
  - The model is asymmetric on this point. Tar and chip in hot and mild climates is renewed at the re-chip price, which "excludes base work, which a re-chip over a sound base does not repeat" (data note at `:298`). Gravel is charged its full new-build price.
  - Round 1 (B1 fix step 3 / M2a) proposed pricing the refresh at $0.50–1.50/sq ft (HomeBuild Atlas $0.50–1.00 material; CalculatedHome pro top-up $0.60–2.50). That proposal was not adopted, and no reason is recorded.
- **Effect (recomputed from the engine):** defaults are 600 sq ft, freeze-thaw, national and DIY.

  | horizon | tar and chip | gravel as built | gravel with a $1.00/sq ft refresh | winner flips? |
  |---|---|---|---|---|
  | 20 yr | 6,210 | 6,360 | 5,760 | yes, gravel |
  | 30 yr | 8,520 | 9,540 | 8,340 | yes, gravel |

  - The 30-year result is presented as a clear tar-and-chip win. The gap of $1,020 is above both close-call limits: 5% = $426, and the pending cost is $720.
  - Because the refresh counts as verified, it never enters `pendingCost`, so the close-call rule cannot account for it.
  - The copy names only the spot-repair allowance as the planning value behind the default ranking: `sections.cheapest.body` ("…because the spot-repair allowance is a PourCanvas planning value…"). The same applies to the close-call framing in `intro`, `ui.*close*` and the widget close template.
- **Fix (data/model only):** do one of the following.
  - (a) Find a source that prices a gravel refresh at roughly the install price.
  - (b) Mark the gravel refresh cost `pending` (planning value), so it feeds `pendingCost` and the close-call rule.
  - (c) Price the refresh with its own sourced range (round-1 proposal).

  Then re-run `verdict-matrix.ts` and regenerate the M12/M13 facts. Under (b) or (c), the `sections.cheapest.body` statement that only the spot-repair allowance is a planning value becomes incomplete or wrong, so the writer would need to revisit that key.

## MINOR

1. **3,207 words in `<main>` (check-pages warns above 2,300): does not block.**
   - The body copy is inside 1,100–1,700 words; the writer-rule test enforces this, and it passes.
   - The excess is tool UI plus generated data tables: 9 rows × 7 sizes, the upkeep table with 22 rows, region and climate tables, and the per-material breakdown.
   - Those tables are the differentiators listed in serp-anatomy (gaps 1–4 and 7). Sibling tools also exceed the limit (2,300–2,700).
2. **Internal links in `<main>` are low: does not block.**
   - check-pages counts 19. My raw count is 26 internal anchors, but only 17 unique URLs.
   - Process and guide target 25–35. Siblings have 34–38 (paver-driveway 38, stamped-vs-pavers 34).
   - Duplicates use up the count: the guide sentence and Related Guides both link concrete-driveway-vs-asphalt and concrete-driveway-cost, and the paver driveway tool appears 3 times.
   - Related Tools (7) and Related Guides (7) are already at the top of their ranges. More contextual body links would need a writer pass.
3. **The H1 is sentence case** ("Driveway cost calculator"), while all 17 other tool H1s are title case, and guide §2.2 pattern is "{Topic} Calculator". The value comes from copy key `h1`. It also feeds the visible breadcrumb, BreadcrumbList item 2 and `SoftwareApplication.name`.
4. **Wording, copy key `intro`:** in the second sentence, "…makes that a close call", "that" has no clear antecedent. Reported for the writer only.
5. **Related Guides anchors are not the real page titles** (guide §2.9). Copy keys `relatedGuides["/blog/driveway/concrete-driveway-vs-asphalt"]` and `relatedGuides["/blog/driveway/concrete-driveway-cost"]` are lowercase descriptors. The pages are titled "Concrete vs Asphalt Driveway: Which Is Right for You?" and "Concrete Driveway Cost: What to Budget in 2026".
6. **Unrounded figures appear once the region factor or tear-out is not 1/none.**
   - Example: `?l=100&w=12&cl=hot&rg=northeast&y=10&u=pro&ex=concrete` shows a headline of "$9,976", verdict gaps of "$7,944" and "$2,088", and "$18,160".
   - The tables in the same view round ranges to $50 or $100 (M17), so the page mixes precisions.
   - At 2,000 × 2,000 ft the page prints "$8,600,600".
   - Display only. Run headline totals and gaps through the same quote rounding, or accept the mix.
7. **Double-booked work in the same year.**
   - Tar and chip in hot/mild: a spot repair (every 5 years) lands in the re-chip year (10, 20) and is charged on top of the re-chip. That is +$180 per occurrence at the default.
   - Asphalt: crack filling, sealcoating and the overlay all fall in year 12 (freeze-thaw and hot). The overlay makes the other two redundant that year (+$450 at the default).
   - The engine skips upkeep only in a **rebuild** year, not in a re-chip or overlay year.
   - No verdict or crossover changes at the default: asphalt vs concrete is still year 13.
8. **Fixed per-job prices do not scale with size.**
   - Asphalt crack filling costs $150 per visit on 600 sq ft and also on 12,000 sq ft. FAQ 1 (1,000 × 12 ft) includes it.
   - DIY gravel regrading costs $100 per pass at any size. That matches the cited source, which says "roughly the same", but it gets odd at 4,000,000 sq ft.
   - The engine also accepts 2,000 × 2,000 ft (4 M sq ft, $41 M). Consider an area cap.
   - A near tie at that absurd size lets the region factor flip the pro-mode winner: 9 of 1,296 pro cases, all 2,000 × 2,000 ft freeze-thaw 10 years. Otherwise the copy claim "Hiring out … makes tar and chip the cheapest at every size, climate and horizon" holds.
9. **The "Published lifespan" column switches to "No full rebuild"** (`ui.lifeOngoing`) for tar and chip in hot/mild. It hides the published 7–15 years that the same column shows in freeze-thaw and that FAQ 6 cites. The cell content no longer matches its header.
10. **At 375 px the "20-year total" column of the comparison table sits off-screen**, inside its `overflow-x-auto` wrapper. Users must scroll sideways to see the main number. There is no page overflow (0 px).
11. **Traceability nit:** the `ASPHALT_CRACKFILL_JOB` note cites UseCalcPro ($100–400, $250), but `S.usecalcproAvc` is missing from its `sources` array, so /methodology does not list it for that row.
12. **Carried over (accepted in round 1):**
    - The unit toggle is not written to the URL.
    - The guide §8 `pourcanvas-widget` embed script does not exist anywhere on the site (sitewide gap).
    - "Pro Tips" and "Copy result"/"Copied" are hard-coded, like every other tool.
13. **Inbound links:** apart from /tools, /methodology and the widget host, no indexed page links to the tool yet. This is Phase 6 (after deploy) per tool-build-process.md, so it is a reminder, not a defect.

---

## 1. Guide compliance

| check | result |
|---|---|
| Anatomy order | Breadcrumbs → H1 → intro → "Last updated: December 29, 2026" → two-column tool → guide sentence → 11 body H2s → FAQ (H2) → Related Tools / Related Guides (H3). Pass. |
| Tool panel | Inputs: L, W, climate, region, horizon, tear-out, upkeep; unit toggle; mobile "See my estimate" button (visible at 375, scrolls to results; hidden at 1280); 5 Pro Tips (H3). Results: primary card first, verdict, comparison table, stacked bar, running-total table, breakdown, one CTA, Copy result, data-basis line. Pass. |
| H1 | No digits. Case is off (minor 3). |
| Intro | 50 words, answer-first, has numbers and an instruction line, no HTML. Pass. |
| Title | "Driveway Cost Calculator: Gravel $600–1,800 (2026)", 50 chars, keyword + number + year (derived from `{{YEAR}}`). Pass. |
| Meta | 150 chars, opens with the question, contains numbers and the 600 sq ft example. Pass. |
| JSON-LD | Exactly one BreadcrumbList (2 items, same pattern as the other tools). SoftwareApplication: UtilitiesApplication, Web, dateModified 2026-12-29, offer 0 USD, url = bare URL. FAQPage with 7 Q&As. Pass. |
| FAQ in SSR | 7 `<details>`, all answers in the prerendered HTML. Pass. |
| Default result in SSR | Primary card, tables and totals all in `dist/tools/driveway-cost-calculator.html`. Pass. |
| H2s / body | 11 body H2s, each with a table. Body copy is within 1,100–1,700 words (test). Pass. |
| Related | 7 tools, 7 guides. Pass, but see minor 5 on anchors. |
| Sitemap | `sitemap-tools.xml` has a lastmod of 2026-12-29. /tools hub links the tool. /methodology has a "Driveway cost assumptions" group. Pass. |
| URL state | Both directions. A default load stays bare. Params `l w cl rg y u ex`. Reload restores. Canonical stays the bare URL with params present (checked in the browser). Pass. |
| Copy result | 16 lines, ends with "Calculated with PourCanvas.com: <share URL>". Pass. |
| Lean widget (§9) | On /blog/driveway/concrete-driveway-vs-asphalt below the intro. It shows a teaser with an answer, then hands off same-tab (`?l=40&w=12`, no `target`). The target prefills, and Back returns. Events are wired. Pass. |
| Embeddable widget (§8) | Not present; sitewide gap (minor 12). |
| Word / link warnings | Non-blocking (minor 1, 2). |

## 2. Numbers

Page against facts.md T rows: every T value I checked matches the rendered page. That covers psf, upfront, total20, total20hot and total20mild for all 9 surfaces, the asphalt/concrete crossings (13 / 13 / 18), the removal ranges, the region rows and the build specs. The copy holds no typed digits except the allowed sizes and horizons; I scanned the JSON for digits outside `{{tokens}}`.

Recomputed independently from the data file (600 sq ft, national):
- **Tar and chip, freeze-thaw, 20 yr:** 1,950 + rebuilds at years 8 and 16 (2 × 1,950) + spot repairs at years 5 and 13 (2 × 180) = **6,210**. Low/high 3,960 / 9,360 display as $3,950–9,350 (quote rounding). Pass.
- **Gravel, DIY, freeze-thaw, 20 yr:** 1,200 + 18 regrades × 100 + 8 top-ups × 270 + refresh at year 10 (1,200) = **6,360**. Range $3,250–11,200. Pass.
- **Asphalt, freeze-thaw, 20 yr:** 4,800 + 6 sealcoats × 300 + 4 crack fills × 150 + overlay 2,700 = **9,900**. 30 yr: + rebuild with tear-out 7,200 + 3 sealcoats (900) + 2 crack fills (300) = **18,300**. Pass.
- **Plain concrete, freeze-thaw:** 6,210 + 3 seals × 600 = **8,010**. 30 yr: 9,210 (the rebuild at year 30 is excluded by the horizon rule). Pass.
- **Hot, 20 yr:** gravel 4,820, tar and chip 3,690. **Mild, 30 yr:** tar and chip 5,250. Pass.
- **Grid pavers, 30 yr:** 4,200 + 4 top-ups (1,200) + rebuild with removal proxy (6,600) = 12,000. Pass.
- **Crossovers:** asphalt → concrete at year 13 (freeze-thaw: at year 12, 6,000 vs 6,810; at year 13, 9,150 vs 7,410), year 13 (hot) and year 18 (mild). Pass.
- **FAQ 1 (12 × 1,000 ft = 12,000 sq ft):** gravel DIY 93,000, asphalt 186,600, gravel pro 199,200 (regrade capped at 2,000 per pass), plain concrete 82,800–165,600 upfront and 160,200 over 20 years. All exact.

Input dependence (engine sweep plus browser):
- **Size, climate, horizon and upkeep mode change the winner.** Verdict matrix: tar and chip 109, gravel 17 of 126 cases. DIY gravel wins freeze-thaw 10 yr from 400 sq ft, 20 yr from about 860 sq ft and 30 yr from 1,200 sq ft. It wins hot/mild 10 yr from 2,400 sq ft. Pro mode gives tar and chip everywhere (except minor 8).
- **Region and tear-out change all totals but never the order.** 0 order changes over 8 sizes × 3 climates × 3 horizons × 6 regions × 3 tear-out options. This matches the copy ("without changing their order").
- **Upfront winner is always gravel.** That follows from the price data.

## 3. SERP must-cover coverage

All must-cover topics from serp-anatomy.md are now on the page:

| topic | where |
|---|---|
| Installed $/sq ft by material | per-sq-ft H2 table, compare table |
| Two-car total | default 600 sq ft, size table with 20×20 and 20×24 |
| Gravel / asphalt / concrete / stamped / pavers rows | all tables |
| Lifespan | compare and per-sq-ft tables |
| Maintenance intervals and dollars | upkeep table (3 climates) |
| Asphalt vs concrete | H2 plus 9-row table |
| Climate | input plus climate H2 |
| Cost factors: removal, grading, base, slope, thickness | tear-out input; cost-factor table (removal, grading); base and thickness H2; slope only in prose (washout, Santa Barbara 1-in-5) |
| Base and thickness specs | build-spec table |
| Cheapest-material answer | result card, verdict, cheapest H2 |
| Region input | input plus regional table |
| Copy / share | yes |
| Permeable / grid, tar and chip | yes |
| Millings | priced row (pending) |
| Recycled concrete | left out on purpose; the facts use rules call it unconfirmed |
| DIY | DIY H2 plus upkeep-mode input |
| PAA 1,000 ft / 200 ft / 50 ft | FAQ 1, 12×200 column, FAQ 3 |

Missing: nothing material. The only thin spot is slope, which has no number.

## 4. Commands

| command | result |
|---|---|
| `npm run build` | exit 0, 168 pages, sitemaps written. The only warning is the known React `fetchPriority` warning from InspirationPage, which predates this work. |
| `npx vitest run` | 15 files, **209 passed, 1 skipped**. The skip is the placeholder-mode contract test, as expected now that the writer copy is installed. The writer-rule suite runs and passes. |
| `npx tsc --noEmit -p tsconfig.app.json` | exit 0, 0 errors |
| `node scripts/check-pages.mjs` | **0 failures**, 7 warnings. For driveway: main words 3,207 and internal links 19. The rest are word-count warnings on other tools. |
| `npx vite-node …/verdict-matrix.ts` | tar and chip 109 / gravel 17, matches facts M13 |

## 5. Browser test

Setup: Playwright with system Chrome against `vite preview` of `dist`, at 375 and 1280 px.
- **Each input changes the result and writes to the URL:**
  - Climate → `cl`, horizon → `y`, upkeep → `u`, tear-out → `ex` (adds an "Includes concrete tear-out" line), region → `rg`, size → `l`/`w`.
  - Reload restores the identical tables and inputs.
- **Metric:** the toggle shows 30.48 m. Typing 10 m writes `l=32.81`, so state stays in feet.
- **Copy result:** clipboard text has a header with date, the input line, 9 material lines, the winners, the verdict, and "Calculated with PourCanvas.com: <URL with params>".
- **Widget:** the default teaser uses the close-call template ("…nearly tied after 20 years… only $150 less"). For 40×12 the teaser shows $480–1,450 / $4,940. Hand-off lands prefilled, and Back returns to the article. Widget page overflow is 0.
- **Overflow:** 0 px at both widths, before and after changes. At 375 the tables scroll inside their wrappers (minor 10).
- **Console:** no JS errors and no page errors. The only failures are umami analytics 400s and "Ignoring Event: localhost" warnings from local preview.

## 6. Bad params

| params | result |
|---|---|
| `?rg=toString` | defaults, no NaN (round-1 M5 fixed) |
| `?rg=__proto__&cl=constructor&u=valueOf&ex=hasOwnProperty&y=toString` | defaults, no NaN |
| `?l=-50&w=-3` | default size |
| `?l=1e9&w=1e9` | rejected (cap 2,000 ft), default size |
| `?l=Infinity&w=NaN` | default size |
| `?y=15&cl=cold` | defaults |
| `?l=30&l=40` | first value used |
| `?l=0.01&w=0.01` | area rounds to 0: "0 sq ft", "Enter a driveway length and width", $0 cells, no NaN |
| `?l=2000&w=2000&u=pro` | sane math ($41.4 M), absurd but finite (minor 8) |

In every case: no NaN, Infinity or undefined in `<main>`.

---

## Round-1 items: status

| R1 item | status |
|---|---|
| B1 verdict never changes | **Fixed.** The winner now moves with size, climate, horizon and upkeep (17/126 gravel). Tar and chip is rebuilt every 8 years in freeze-thaw and re-chipped every 10 years in hot/mild. The default is flagged as a close call. The remaining dependency on gravel refresh pricing is new M1. |
| M1 facts/brief wrong verdict | Fixed (facts M12/M13 regenerated from the engine). |
| M2 gravel upkeep basis | Fixed: DIY/pro input, pro per sq ft with a pending cap, annual regrade verified. |
| M3 asphalt freeze-thaw life | Fixed: 20 / 20 (pending) / 25, overlay at 12 / 12 / 17. |
| M4 concrete upkeep | Fixed: plain concrete every 5 / 7 / 7 years, exposed aggregate every 4, $1.00 typical, no borrowed crack allowance. |
| M5 `rg` prototype keys | Fixed (own allow-lists; browser-verified). |
| M6 SERP gaps | Fixed: build specs, tear-out input, millings row, grading row, 12×200 column. |
| m1–m4 data notes | Fixed. |
| m5 replacement off-by-one | Fixed (rebuild at L, next cycle starts at L; the asphalt rebuild at year 20 leads to a sealcoat at year 23). |
| m6 no removal for grid / pavers / permeable | Fixed (`UNIT_REMOVAL_PER_SQFT` proxy, pending). |
| m7 paver hand-off cap | Fixed (clamped to the paving engine's 1,000 ft). |
| m8 widget teaser context | Fixed (teaser names climate, upkeep and horizon). |
| m9 unused `compareTable.life` | Fixed (rendered). |
| m10 schema array lengths | Resolved (writer copy has 5 tips, 7 FAQs; the test enforces this). |
| m11 hard-coded chrome | Unchanged, accepted (shared with all tools). |
| m12 unit not in URL | Unchanged, accepted. |
| m13 §8 embed script | Unchanged, sitewide gap. |
| m14 inbound links | Pending Phase 6. |

---

# Round 2 re-check (commit 3bdc872: 7f63735, ca7147e, 3bdc872)

Same reviewer, 2026-12-29. I modified nothing in the worktree (`git status` is clean; `dist/` is gitignored).

## Verdict: DON'T SHIP YET (one major left; small fix)

Round-2 M1 itself is fixed. The gravel refresh is now pending and feeds the close-call rule. But that change makes the close-call rule fire on large gaps, and the page now calls such results "nearly tied". That includes one sentence of body copy that is false at the default size (new M2). Everything else checks out.

## Item-by-item

| item | status | evidence |
|---|---|---|
| **M1 gravel refresh pending and in the close-call rule** | **Fixed** | `GRAVEL_REFRESH_PER_SQFT` is `pending`, with the install price as a stated proxy and no sources. `rebuildPending` makes the refresh `pending: true`, so it counts in `pendingCost`. At the default, gravel `pendingCost` is 1,200 (20 years) and 2,400 (30 years). 20 and 30 years in freeze-thaw are close calls (gap 150 / 1,020). The methodology row "Gravel refresh interval and price per sq ft" reads "10 / 10 / 10 years; $1–3 (typically $2) / sq ft (planning value)". |
| **minor 6 rounding** | **Fixed** | `driveMoney` and `driveGap` run every single figure through `roundCost`: headline, verdict, running totals, chart, tokens. Gaps are the difference of the displayed totals ($6,350 − $6,200 = $150; asphalt $9,450 − concrete $8,000 = $1,450). The regional and tear-out case now shows $16,100 / $3,800 / $24,100, not $9,976-style figures. Ranges and totals now follow one rule. |
| **minor 7 double-booking** | **Fixed** | `skipWith` (within a cycle) drops spot repairs in a re-chip year and crack fill / sealcoat in the overlay year. Checks: <br>• Hot tar and chip: repairs at years 5, 15, 25; 30-year total 4,890. <br>• Freeze-thaw asphalt at 20 years: 9,450 (was 9,900). <br>• Crossovers are unchanged at 13 / 13 / 18 (recomputed: year 12 6,000 vs 6,810; year 13 8,700 vs 7,410). <br>The copy in `faqs[3]` ("with routine sealcoating and crack filling skipped that year") matches the engine. |
| **minor 8 area cap** | **Fixed, with a new nit** | `DRIVE_MAX_AREA_SQFT = 50,000`: the engine clamps, and the URL parser rejects pairs over the cap. A 2,000 × 2,000 ft input can no longer reach the engine. Nit (minor A below): typed sizes over the cap round-trip badly. |
| **minor 9 lifespan column** | **Fixed** | It always shows the published range. `No full rebuild` no longer appears in the HTML or the UI. Hot tar and chip shows 7–15 years. |
| **minor 11 sources** | **Fixed** | `ASPHALT_CRACKFILL_JOB.sources` includes UseCalcPro, and /methodology lists it. |
| **minor 5 Related Guides titles / guide sentence** | **Fixed** | Related Guides now use the real titles from the content configs, e.g. "Concrete vs Asphalt Driveway: Which Is Right for You?", "Concrete Driveway Cost: What to Budget in 2026" and "Stamped Concrete Driveway Cost: 2026 Price Guide". The /guides pillar keeps its copy label (it has no config). The guide sentence keeps the copy anchors through `guideSentence`, which reads naturally. The `widgetForSlug.ts` change avoids an import cycle and the widget still works. |
| **Copy vs numbers** | **One false statement** (M2) | All other copy is consistent with the engine: <br>• `sections.cheapest.body` sentence 1 now names both planning values, and "the refresh cost exceeds the gap" is true (1,200 > 150). <br>• `faqs[3]` is true. <br>• The methodology rows are true. <br>• Intro: $6,200 vs $6,350, close call. <br>• Crossovers: 13 / 13 / 18. <br>• FAQ totals use tokens. |

## MAJOR

### M2. "Nearly tied" is now shown, and stated in body copy, for gaps of 20–48%
- **Cause.** The close-call rule is `gap < 5% of winner` **or** `gap < max(pendingCost)`. Now that the gravel refresh is pending (the right call), `pendingCost` for gravel equals the full refresh cost. A full refresh costs as much as the original install, so any gap smaller than that counts as close.
- **Scale.** In the 126-case verdict matrix, **45** cases are now close calls. **18** of them have the runner-up 20–48% dearer than the winner. Examples:

  | case | winner | runner-up | runner-up dearer by |
  |---|---|---|---|
  | 600 sq ft, hot/mild, 30 years | tar and chip $4,890 | gravel $7,230 | 48% |
  | 864 sq ft, hot, 30 years | tar and chip $7,088 | gravel $9,938 | 40% |
  | 12×200 ft, freeze-thaw, 20 years | gravel $20,200 | tar and chip $24,840 | 23% |

- **Copy key `sections.cheapest.body`, second paragraph, is false at the default size.** It says that for a driveway of the default size, "the 30-year totals are nearly tied in hot and mild climates alike". The rendered table on the page shows **$4,900 vs $7,250** (hot and mild, 30 years). That is not a near tie in any ordinary sense.
- **Tool templates and widget say the same for these cases.**
  - Example: `?cl=hot&y=30` gives the headline "Close over 30 years … tar and chip at $4,900, only $2,350 ahead of gravel".
  - The verdict reads "tar and chip and gravel are nearly tied over 30 years, with only $2,350 between them".
  - The keys involved are `ui.result.close`, `ui.verdict.close` and `widget.teaserClose`. The wording fits a real near tie, not "a planning value could flip this".
- **Fix (engine side, no copy change needed for the templates).** Fire the close templates only on a real near tie. For example, keep `gap < 5%`, and require `gap < pendingCost` **and** a small relative gap (for example ≤ 10–15%). Optionally, route the planning-value-sensitive case to a non-"tied" template, but that would need a writer key.
- **Fix (copy).** Under any rule, `sections.cheapest.body` paragraph 2 needs the writer to revisit the "nearly tied in hot and mild climates" clause. Under the current numbers it is false.
- The default 20-year case (gap $150) and the freeze-thaw 30-year case (gap $1,020 on $8,500, 12%) remain fair close calls.

## MINOR (new)

A. **Typed sizes above the area cap break the URL round-trip.** Typing 1,000 × 100 ft (100,000 sq ft) writes `?l=1000&w=100` and silently prices 50,000 sq ft ("50,000 SQ FT DRIVEWAY ESTIMATE" while the inputs still show 1,000 × 100). Reloading that URL falls back to the default 30 × 20, because the parser rejects over-cap pairs. Either clamp in the parser the same way the engine does, or show that the area was capped.

B. Carried over without change, non-blocking: main words 3,262, internal links 19, sentence-case H1 (`h1`), and the dangling "that" in `intro`.

## Commands

| command | result |
|---|---|
| `npm run build` | exit 0, 168 pages, sitemaps written |
| `npx vitest run` | 15 files, **215 passed, 1 skipped** (placeholder-mode test, expected) |
| `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| `node scripts/check-pages.mjs` | **0 failures**, 7 warnings (driveway: main words 3,262; internal links 19) |
| verdict matrix | tar and chip 109 / gravel 17, unchanged; 45 close calls (see M2) |

## Browser (Playwright with system Chrome on `vite preview`, 375 and 1280 px)

- **Default:** "Close over 20 years with DIY gravel upkeep: tar and chip at $6,200, only $150 ahead of gravel". The URL stays bare.
- **Changing inputs:** size, climate, region, horizon and tear-out produce `?l=100&w=12&cl=hot&rg=northeast&y=30&ex=asphalt`, plus a tear-out line. Reload gives identical results and URL.
- **Copy result:** 15 lines, ending "Calculated with PourCanvas.com: <share URL>". The figures are rounded.
- **Widget:** 40×12 gives the teaser "…nearly tied after 20 years: tar and chip totals $4,950, only $550 less" (11%, fair). The hand-off `?l=40&w=12` opens in the same tab and lands prefilled, and Back returns to the article.
- **Bad params** (`?rg=toString&l=-5`, `?l=1000&w=100`) fall back to defaults with no NaN.
- **Overflow and console:** overflow 0 px at both widths. No JS errors. The only failed requests are umami analytics in local preview.

---

# Final re-check (commit 7158ee5: f906e61, 1b89f1f, 7158ee5)

Same reviewer, 2026-12-29. I modified nothing in the worktree (`git status` is clean).

## Verdict: SHIP

No blockers and no majors remain. The re-check M2 ("nearly tied" on large gaps) is fixed. The over-cap minor (A) is fixed.

| check | result |
|---|---|
| **Close-call rule** (`isCloseCall`) | A result is a close call when the gap is under 5%, **or** under the planning-value cost **and** ≤ 15% of the winner's total. |
| Verdict matrix (126 cases) | Close calls dropped from 45 to **24**. The largest close-call gap is now 13.7% (12×100 DIY freeze-thaw 20 years, gravel vs tar and chip). The paved pair has 8 close calls, at most 13.5%. |
| Defaults by climate and horizon | Freeze-thaw 20 years: close ($150, 2.4%). Freeze-thaw 30 years: close, tar and chip $8,500 vs plain concrete $9,200 (8%). Hot and mild 20/30 years are **no longer** close calls. Hot 30 years now reads "Tar and chip: lowest 30-year cost at $4,900 … $2,350 gap". |
| **Over-cap reload** | Typing 1,000 × 100 ft writes `?l=1000&w=100`. The page prices 50,000 sq ft, and the eyebrow says "50,000 SQ FT DRIVEWAY ESTIMATE". Reload keeps 1,000 / 100 and an identical result, at both widths. |
| **Copy at default and other inputs** | No false statement found. <br>• `sections.cheapest.body` ¶1: "the refresh cost exceeds the gap" is true (1,200 > 150). <br>• ¶2 (new): "tar and chip and plain concrete have nearly tied 30-year totals in freeze-thaw weather" is true. The table shows $8,500 vs $9,200, and the tool flags it as a close call. <br>• `intro`, `faqs[3]`, the crossover years (13 / 13 / 18) and the FAQ totals are consistent. <br>• Close, flip and paved templates checked at `?y=30`, `?cl=hot&y=10`, `?cl=hot&y=30`, `?l=100&w=12&y=20` and `?l=100&w=12&cl=hot&rg=northeast&y=30&ex=asphalt`: every statement matches the numbers shown. |
| **New contextual links** (f906e61) | All render in prerendered HTML as valid same-site anchors to `/tools/driveway-cost-calculator`: <br>• `/blog/driveway/exposed-aggregate-driveway` ("driveway material cost calculator") <br>• `/blog/driveway/concrete-driveway-cost` ("driveway surface cost calculator") <br>• `/blog/driveway/driveway-resurfacing` ("driveway replacement cost calculator") <br>• `/tools/paver-driveway-cost-calculator` ("driveway ownership cost calculator") <br>The target route exists in `dist`. Anchors vary, which is fine. |
| `npm run build` / `npx vitest run` / `npx tsc --noEmit -p tsconfig.app.json` / `node scripts/check-pages.mjs` | Exit 0 / **217 passed, 1 skipped** (placeholder test) / 0 errors / **0 failures**. The driveway warnings remain: main words 3,264, links 19. |
| **Browser** (375 and 1280 px, Playwright with system Chrome on `vite preview`) | • Default result: close call, $6,200 vs $6,350. <br>• URL round-trip: changed inputs survive reload with an identical result. <br>• Copy result: 15 lines, ending "Calculated with PourCanvas.com: <URL>". <br>• Widget: hand-off `?l=40&w=12` opens in the same tab, lands prefilled, and Back works. <br>• Bad params: no NaN. <br>• Overflow: 0 px. <br>• Console: no JS errors; only umami 400s in local preview. |

## Remaining nits (non-blocking)

- **Close template wording:** it always opens with the upkeep mode, even when gravel is not one of the tied pair. At `?y=30` it reads "With DIY gravel upkeep, tar and chip and plain concrete are nearly tied…" (key `ui.verdict.close` / `ui.result.close`). This is not false.
- **Carried over:** sentence-case `h1`, the dangling "that" in `intro`, main words over 2,300 and 19 links in main. The §8 embed script is still a sitewide gap.
