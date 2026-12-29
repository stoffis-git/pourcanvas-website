/**
 * /tools/driveway-cost-calculator: config, numbers and tables. All wording comes from
 * driveway-cost-calculator.copy.json (writer-delivered, never hand-edited; see drivewayCopy.ts).
 * This file only holds numbers, links, table layouts and the token maps.
 */
import type { ToolConfig } from "../types";
import { CURRENT_YEAR } from "@/lib/year";
import { money, moneyRange, num, perSqftRange } from "@/lib/format";
import {
  calculateDriveway,
  crossing,
  DRIVE_MAX_YEARS,
  DRIVE_CLIMATES,
  DRIVE_DEFAULT_INPUTS,
  DRIVE_HORIZONS,
  DRIVE_MATERIALS,
  type DriveClimate,
  type DriveInputs,
  type DriveMaterial,
  type DriveResult,
  type EventKey,
  type MaterialResult,
} from "@/lib/tools/driveway";
import { DEFAULT_INPUTS as PAVING_DEFAULTS } from "@/lib/tools/paving";
import { carryParams } from "@/lib/tools/url";
import { DRIVEWAY_MULTIPLIER, REGION_MULTIPLIER, REMOVAL_PER_SQFT, type Range, type Region, type Source, type SourcedRange, type SourcedValue } from "@/lib/tools/data/paving";
import {
  PAVER_RESAND_PER_SQFT,
  PAVER_RESAND_YEARS,
  STAMPED_CRACK_REPAIR_JOB,
  STAMPED_CRACK_REPAIR_YEARS,
  STAMPED_RESEAL_PER_SQFT,
  STAMPED_RESEAL_YEARS,
} from "@/lib/tools/data/lifetime";
import {
  ASPHALT_CRACKFILL_JOB,
  ASPHALT_CRACKFILL_YEARS,
  ASPHALT_OVERLAY_PER_SQFT,
  ASPHALT_OVERLAY_YEAR,
  ASPHALT_REMOVAL_PER_SQFT,
  ASPHALT_SEALCOAT_PER_SQFT,
  ASPHALT_SEALCOAT_YEARS,
  CONCRETE_SEAL_PER_SQFT,
  CONCRETE_SEAL_YEARS,
  DRIVE_INSTALLED,
  DRIVE_LIFE,
  DRIVE_LIFE_RANGE,
  GRAVEL_REGRADE_JOB,
  GRAVEL_REGRADE_YEARS,
  GRAVEL_TOPUP_PER_SQFT,
  GRAVEL_TOPUP_YEARS,
  GRID_TOPUP_PER_SQFT,
  GRID_TOPUP_YEARS,
  PERMEABLE_CLEAN_JOB,
  PERMEABLE_CLEAN_YEARS,
  TARCHIP_RESEAL_PER_SQFT,
  TARCHIP_RESEAL_YEARS,
} from "@/lib/tools/data/driveway";
import { SLABCALC, htmlTable } from "./_shared";
import copyJson from "./driveway-cost-calculator.copy.json";
import {
  COST_FACTOR_IDS,
  copyShapeErrors,
  fillTokens,
  isPlaceholderCopy,
  METHODOLOGY_ROW_IDS,
  RELATED_GUIDE_PATHS,
  SECTION_IDS,
  TABLE_FOR_SECTION,
  templateTokensFor,
  TOKEN_RE,
  walkStrings,
  type DrivewayCopy,
  type MethodologyRowId,
} from "./drivewayCopy";

export const SLUG = "driveway-cost-calculator";
export const FT_PER_M = 3.28084;
export const SQFT_PER_M2 = FT_PER_M * FT_PER_M;

const at = (over: Partial<DriveInputs> = {}) => calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, ...over });
const d = at();
const REGIONS = Object.keys(REGION_MULTIPLIER) as Region[];
const mul = (r: Range, f: number): Range => ({ low: r.low * f, typical: r.typical * f, high: r.high * f });
/** "$0.20–1.10" with cents where the data has them (perSqftRange rounds to whole dollars). */
const cents = (r: Range) => {
  const f = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  return `$${f(r.low)}–${f(r.high)}`;
};
const span = (r: Range) => `${r.low}–${r.high}`;
const pct = (f: number) => `${Math.round((f - 1) * 100)}%`;
const factor = (n: number) => `×${n.toFixed(2)}`;

function cross(r: DriveResult, a: DriveMaterial, b: DriveMaterial): number | null {
  return crossing(r.byId[a], r.byId[b], DRIVE_MAX_YEARS);
}

/* ---------- Static tokens (build time) ---------- */

const climateRuns = Object.fromEntries(DRIVE_CLIMATES.map((c) => [c, at({ climate: c })])) as Record<DriveClimate, DriveResult>;
const CLIMATE_TOKEN: Record<DriveClimate, string> = { "freeze-thaw": "ft", hot: "hot", mild: "mild" };

export const DRIVEWAY_TOKENS: Record<string, string> = {
  YEAR: String(CURRENT_YEAR),
  defaultArea: num(d.area),
  defaultLength: String(DRIVE_DEFAULT_INPUTS.length),
  defaultWidth: String(DRIVE_DEFAULT_INPUTS.width),
  defaultYears: String(DRIVE_DEFAULT_INPUTS.years),
  ...Object.fromEntries(
    DRIVE_MATERIALS.flatMap((m) => [
      [`psf:${m}`, perSqftRange(d.byId[m].perSqft)],
      [`upfront:${m}`, moneyRange(d.byId[m].upfront)],
      [`total10:${m}`, money(d.byId[m].cumulative[10])],
      [`total20:${m}`, money(d.byId[m].cumulative[20])],
      [`total30:${m}`, money(d.byId[m].cumulative[30])],
      [`life:${m}`, span(DRIVE_LIFE_RANGE[m])],
      ...DRIVE_CLIMATES.filter((c) => c !== DRIVE_DEFAULT_INPUTS.climate).map((c) => [`total20${CLIMATE_TOKEN[c]}:${m}`, money(climateRuns[c].byId[m].cumulative[20])]),
    ]),
  ),
  ...Object.fromEntries(
    DRIVE_CLIMATES.flatMap((c) => {
      const k = CLIMATE_TOKEN[c];
      const x = cross(climateRuns[c], "asphalt", "plain-concrete");
      return [
        [`asphaltConcreteCross:${k}`, x === null ? "—" : String(x)],
        [`asphaltLife:${k}`, String(DRIVE_LIFE.asphalt[c].value)],
        [`overlayYear:${k}`, String(ASPHALT_OVERLAY_YEAR[c].value)],
        [`sealcoatYears:${k}`, String(ASPHALT_SEALCOAT_YEARS[c].value)],
        [`concreteSealYears:${k}`, String(CONCRETE_SEAL_YEARS[c].value)],
        [`concreteLife:${k}`, String(DRIVE_LIFE["plain-concrete"][c].value)],
        [`gravelTopUpYears:${k}`, String(GRAVEL_TOPUP_YEARS[c].value)],
        [`gravelRegradeYears:${k}`, String(GRAVEL_REGRADE_YEARS[c].value)],
        [`tarChipResealYears:${k}`, String(TARCHIP_RESEAL_YEARS[c].value)],
      ];
    }),
  ),
  sealcoatPsf: cents(ASPHALT_SEALCOAT_PER_SQFT),
  sealcoatJob: moneyRange(mul(ASPHALT_SEALCOAT_PER_SQFT, d.area)),
  crackFillJob: moneyRange(ASPHALT_CRACKFILL_JOB),
  overlayPsf: cents(ASPHALT_OVERLAY_PER_SQFT),
  overlayJob: moneyRange(mul(ASPHALT_OVERLAY_PER_SQFT, d.area)),
  asphaltRemovalPsf: cents(ASPHALT_REMOVAL_PER_SQFT),
  concreteRemovalPsf: cents(REMOVAL_PER_SQFT.concrete),
  concreteSealPsf: cents(CONCRETE_SEAL_PER_SQFT),
  stampedResealPsf: cents(STAMPED_RESEAL_PER_SQFT),
  stampedResealYearsFt: String(STAMPED_RESEAL_YEARS["freeze-thaw"].value),
  stampedResealYearsMild: String(STAMPED_RESEAL_YEARS.mild.value),
  crackRepairJob: moneyRange(STAMPED_CRACK_REPAIR_JOB),
  crackRepairYearsFt: String(STAMPED_CRACK_REPAIR_YEARS["freeze-thaw"].value),
  crackRepairYearsMild: String(STAMPED_CRACK_REPAIR_YEARS.mild.value),
  resandPsf: cents(PAVER_RESAND_PER_SQFT),
  resandYearsFt: String(PAVER_RESAND_YEARS["freeze-thaw"].value),
  resandYearsMild: String(PAVER_RESAND_YEARS.mild.value),
  gravelTopUpPsf: cents(GRAVEL_TOPUP_PER_SQFT),
  gravelTopUpJob: moneyRange(mul(GRAVEL_TOPUP_PER_SQFT, d.area)),
  gravelRegradeJob: moneyRange(GRAVEL_REGRADE_JOB),
  tarChipResealPsf: cents(TARCHIP_RESEAL_PER_SQFT),
  tarChipResealJob: moneyRange(mul(TARCHIP_RESEAL_PER_SQFT, d.area)),
  permeableCleanJob: moneyRange(PERMEABLE_CLEAN_JOB),
  gridTopUpYears: String(GRID_TOPUP_YEARS["freeze-thaw"].value),
  drivewayExtraConcrete: pct(DRIVEWAY_MULTIPLIER.concrete.value),
  drivewayExtraPavers: pct(DRIVEWAY_MULTIPLIER.pavers.value),
  ...Object.fromEntries(REGIONS.map((rg) => [`region:${rg}`, factor(REGION_MULTIPLIER[rg].value)])),
  cheapUpfrontTotal: moneyRange(d.byId[d.cheapestUpfront].upfront),
  cheapLifetimeTotal: money(d.byId[d.cheapestLifetime].lifetime.typical),
  defaultCrossYear: d.crossYear === null ? "—" : String(d.crossYear),
};

/* ---------- Tables (build time; headers and labels from the copy) ---------- */

const SIZES: [number, number][] = [
  [10, 20],
  [20, 20],
  [20, 24],
  [20, 30],
  [24, 36],
  [12, 100],
];

function tables(copy: DrivewayCopy): Record<string, string> {
  const t = copy.tables;
  const label = (m: DriveMaterial) => copy.ui.materials[m].label;
  const scroll = (h: string) => `<div class="overflow-x-auto">${h}</div>`;
  const tf = (s: string, path: string, values: Record<string, string>) => fillTokens(s, values, path);
  return {
    perSqft: scroll(htmlTable(t.perSqft.headers.map(fs), DRIVE_MATERIALS.map((m) => [label(m), perSqftRange(d.byId[m].perSqft), moneyRange(d.byId[m].upfront), span(DRIVE_LIFE_RANGE[m])]))),
    bySize: scroll(
      htmlTable(
        [fs(t.bySize.firstHeader), ...SIZES.map(([l, w]) => tf(t.bySize.sizeHeader, "tables.bySize.sizeHeader", { length: String(l), width: String(w), area: num(l * w) }))],
        DRIVE_MATERIALS.map((m) => [label(m), ...SIZES.map(([l, w]) => moneyRange(at({ length: l, width: w }).byId[m].upfront))]),
      ),
    ),
    horizons: scroll(htmlTable(t.horizons.headers.map(fs), d.rows.map((r) => [label(r.id), moneyRange(r.upfront), ...DRIVE_HORIZONS.map((h) => money(r.cumulative[h]))]))),
    asphaltVsConcrete: scroll(
      htmlTable(
        t.asphaltVsConcrete.headers.map(fs),
        DRIVE_CLIMATES.flatMap((c) =>
          DRIVE_HORIZONS.map((h) => {
            const r = climateRuns[c];
            const a = r.byId.asphalt.cumulative[h];
            const p = r.byId["plain-concrete"].cumulative[h];
            return [
              tf(t.asphaltVsConcrete.rowLabel, "tables.asphaltVsConcrete.rowLabel", { climate: copy.ui.climateOptions[c], years: String(h) }),
              money(a),
              money(p),
              label(a <= p ? "asphalt" : "plain-concrete"),
              money(Math.abs(a - p)),
            ];
          }),
        ),
      ),
    ),
    byClimate: scroll(htmlTable(t.byClimate.headers.map(fs), DRIVE_MATERIALS.map((m) => [label(m), ...DRIVE_CLIMATES.map((c) => money(climateRuns[c].byId[m].cumulative[20]))]))),
    upkeep: scroll(
      htmlTable(
        t.upkeep.headers.map(fs),
        DRIVE_MATERIALS.flatMap((m) =>
          d.byId[m].events
            .filter((e) => e.key !== "replace")
            .map((e) => [
              label(m),
              copy.ui.events[e.key],
              e.every ? tf(t.upkeep.every, "tables.upkeep.every", { every: String(e.every) }) : tf(t.upkeep.once, "tables.upkeep.once", { year: String(ASPHALT_OVERLAY_YEAR[DRIVE_DEFAULT_INPUTS.climate].value) }),
              moneyRange(e.perEvent),
            ]),
        ),
      ),
    ),
    byRegion: scroll(
      htmlTable(
        t.byRegion.headers.map(fs),
        REGIONS.map((rg) => {
          const r = at({ region: rg });
          return [copy.ui.regionOptions[rg], factor(REGION_MULTIPLIER[rg].value), ...(["gravel", "asphalt", "plain-concrete", "concrete-pavers"] as const).map((m) => moneyRange(r.byId[m].upfront))];
        }),
      ),
    ),
    alternatives: scroll(
      htmlTable(
        t.alternatives.headers.map(fs),
        (["gravel", "tar-and-chip", "grid-pavers", "permeable-pavers"] as const).map((m) => [label(m), perSqftRange(d.byId[m].perSqft), moneyRange(d.byId[m].upfront), money(d.byId[m].cumulative[20]), span(DRIVE_LIFE_RANGE[m])]),
      ),
    ),
    costFactors: scroll(htmlTable(
      t.costFactors.headers.map(fs),
      COST_FACTOR_IDS.map((id) => [
        fs(t.costFactors.rows[id]),
        {
          removeAsphalt: `${cents(ASPHALT_REMOVAL_PER_SQFT)}/sq ft (${moneyRange(mul(ASPHALT_REMOVAL_PER_SQFT, d.area))})`,
          removeConcrete: `${cents(REMOVAL_PER_SQFT.concrete)}/sq ft (${moneyRange(mul(REMOVAL_PER_SQFT.concrete, d.area))})`,
          thickerSlab: `+${pct(DRIVEWAY_MULTIPLIER.concrete.value)}`,
          paverBase: `+${pct(DRIVEWAY_MULTIPLIER.pavers.value)}`,
          region: `${factor(Math.min(...REGIONS.map((r) => REGION_MULTIPLIER[r].value)))}–${factor(Math.max(...REGIONS.map((r) => REGION_MULTIPLIER[r].value)))}`,
        }[id],
      ]),
    )),
    diy: scroll(htmlTable(t.diy.headers.map(fs), DRIVE_MATERIALS.map((m) => [label(m), ...t.diy.rows[m].map(fs)]))),
  };
}
/** Fill static tokens. */
const fs = (s: string) => fillTokens(s, DRIVEWAY_TOKENS);

/* ---------- Validation ---------- */

export function validateDrivewayCopy(json: unknown): string[] {
  const errs = copyShapeErrors(json, {
    materials: DRIVE_MATERIALS,
    climates: DRIVE_CLIMATES,
    regions: REGIONS,
    events: ["gravelTopUp", "gravelRegrade", "gridTopUp", "tarChipReseal", "sealcoat", "crackFill", "overlay", "concreteSeal", "stampedReseal", "crackRepair", "resand", "relevel", "permeableClean", "replace"] satisfies EventKey[],
  });
  if (errs.length) return errs;
  const tableTokens = Object.values(TABLE_FOR_SECTION).map((t) => `table:${t}`);
  for (const [path, s] of walkStrings(json)) {
    const allowed = templateTokensFor(path);
    for (const m of s.matchAll(TOKEN_RE)) {
      const k = m[1];
      const ok = allowed !== null ? allowed.includes(k) : k in DRIVEWAY_TOKENS || (path.startsWith("sections.") && path.endsWith(".body") && tableTokens.includes(k));
      if (!ok) errs.push(`${path}: unknown token {{${k}}}`);
    }
  }
  const copy = json as DrivewayCopy;
  for (const id of SECTION_IDS) {
    const own = `{{table:${TABLE_FOR_SECTION[id]}}}`;
    const body = copy.sections[id].body;
    for (const tt of tableTokens) if (body.includes(`{{${tt}}}`) && `{{${tt}}}` !== own) errs.push(`sections.${id}.body: places another section's table {{${tt}}}`);
  }
  return errs;
}

/* ---------- Build ---------- */

const RELATED_TOOLS = [
  "paver-driveway-cost-calculator",
  "driveway-finish-selector",
  "stamped-concrete-vs-pavers-cost-calculator",
  "patio-cost-calculator",
  "paver-base-calculator",
  "paver-installation-cost-calculator",
  "stamped-concrete-color-picker",
];

export function buildDrivewayTool(copy: DrivewayCopy): ToolConfig {
  const errs = validateDrivewayCopy(copy);
  if (errs.length) throw new Error(`driveway copy invalid:\n${errs.join("\n")}`);
  const tbl = tables(copy);
  const placeholder = isPlaceholderCopy(copy);
  return {
    slug: SLUG,
    engine: "driveway-cost",
    category: "paving",
    title: fs(copy.title),
    h1: fs(copy.h1),
    summary: fs(copy.summary),
    metaDescription: fs(copy.metaDescription),
    intro: fs(copy.intro),
    datePublished: "2026-12-29",
    lastUpdated: "2026-12-29",
    driveDefaults: {},
    copyPlaceholder: placeholder,
    tips: copy.tips.map(fs),
    sections: SECTION_IDS.map((id) => {
      const s = copy.sections[id];
      const key = TABLE_FOR_SECTION[id];
      const withTable = s.body.includes(`{{table:${key}}}`) ? s.body : `${s.body}{{table:${key}}}`;
      return { heading: fs(s.heading), body: fillTokens(withTable, { ...DRIVEWAY_TOKENS, ...Object.fromEntries(Object.entries(tbl).map(([k, v]) => [`table:${k}`, v])) }, `sections.${id}.body`) };
    }),
    faqs: copy.faqs.map((f) => ({ question: fs(f.question), answer: fs(f.answer) })),
    relatedTools: RELATED_TOOLS,
    relatedGuides: RELATED_GUIDE_PATHS.map((to) => ({ label: fs(copy.relatedGuides[to]), to })),
    expectedDefaultResult: moneyRange(d.byId[d.cheapestUpfront].upfront),
    keywords: [
      "driveway cost calculator",
      "cheapest driveway material",
      "cheapest driveway option",
      "driveway materials cost",
      "cost of driveway",
      "asphalt vs concrete driveway cost",
      "is asphalt cheaper than concrete",
      "gravel driveway cost",
      "asphalt driveway cost",
      "permeable driveway cost",
      "types of driveway materials",
    ],
  };
}

export const drivewayCopy = copyJson as DrivewayCopy;
export const drivewayCostCalculator = buildDrivewayTool(drivewayCopy);

/* ---------- Runtime UI strings (filled for the visitor's inputs) ---------- */

const rt = (path: string, s: string, values: Record<string, string>) => fillTokens(s, values, path);

export function paverHandoffHref(inputs: DriveInputs) {
  return `/tools/paver-driveway-cost-calculator?${carryParams({ ...PAVING_DEFAULTS, length: inputs.length, width: inputs.width, material: "concrete-paver", use: "driveway", region: inputs.region })}`;
}

export function driveUi(r: DriveResult, inputs: DriveInputs, metric = false, copy: DrivewayCopy = drivewayCopy) {
  const u = copy.ui;
  const name = (m: DriveMaterial) => u.materials[m].name;
  const years = String(r.years);
  const area = metric ? `${num(r.area / SQFT_PER_M2, 1)}` : num(r.area);
  const unit = metric ? "m²" : "sq ft";
  const up = r.byId[r.cheapestUpfront];
  const life = r.byId[r.cheapestLifetime];
  const same = r.cheapestUpfront === r.cheapestLifetime;
  const second = (rows: MaterialResult[], id: DriveMaterial) => rows.filter((x) => x.id !== id)[0];
  const paved = r.rows.filter((x) => x.surface === "paved");
  const pavedUp = r.byId[r.cheapestPavedUpfront];
  const pavedLife = r.byId[r.cheapestPaved];

  let verdict: string;
  if (r.area <= 0) verdict = u.verdict.empty;
  else {
    const first = same
      ? rt("ui.verdict.same", u.verdict.same, { name: name(life.id), years, runnerUp: name(second(r.rows, life.id).id), gap: money(second(r.rows, life.id).lifetime.typical - life.lifetime.typical) })
      : r.crossYear !== null
        ? rt("ui.verdict.flip", u.verdict.flip, { upfrontName: name(up.id), horizonName: name(life.id), years, crossYear: String(r.crossYear), gap: money(up.lifetime.typical - life.lifetime.typical) })
        : rt("ui.verdict.flipNoCross", u.verdict.flipNoCross, { upfrontName: name(up.id), horizonName: name(life.id), years, gap: money(up.lifetime.typical - life.lifetime.typical) });
    const pavedRunner = second(paved, pavedLife.id);
    const pavedLine =
      r.cheapestPavedUpfront === r.cheapestPaved
        ? rt("ui.verdict.pavedSame", u.verdict.pavedSame, { name: name(pavedLife.id), years, runnerUp: name(pavedRunner.id), gap: money(pavedRunner.lifetime.typical - pavedLife.lifetime.typical) })
        : rt("ui.verdict.pavedFlip", u.verdict.pavedFlip, {
            upfrontName: name(pavedUp.id),
            horizonName: name(pavedLife.id),
            years,
            crossYear: r.pavedCrossYear === null ? "—" : String(r.pavedCrossYear),
            gap: money(pavedUp.lifetime.typical - pavedLife.lifetime.typical),
          });
    verdict = `${first} ${pavedLine}`;
  }

  const rate = (p: Range) => (metric ? `${perSqftRange(mul(p, SQFT_PER_M2))}/m²` : `${perSqftRange(p)}/sq ft`);
  const lifeText = (m: MaterialResult) => (m.id === "gravel" ? u.lifeOngoing : rt("ui.lifeYears", u.lifeYears, { life: span(m.lifeRange) }));
  const note = (m: MaterialResult) => rt(`ui.materials.${m.id}.note`, u.materials[m.id].note, { life: m.life === null ? "—" : String(m.life), lifeRange: span(m.lifeRange) });
  const eventLines = (m: MaterialResult) => {
    const lines = m.events
      .filter((e) => e.count > 0)
      .map((e) => {
        const base = { event: u.events[e.key], count: String(e.count), cost: moneyRange(e.perEvent), total: moneyRange(e.total) };
        if (e.key === "replace") return rt("ui.breakdown.replace", u.breakdown.replace, { ...base, life: String(e.every ?? "") });
        if (e.every === null) return rt("ui.breakdown.once", u.breakdown.once, base);
        return rt("ui.breakdown.every", u.breakdown.every, { ...base, every: String(e.every) });
      });
    return lines.length ? lines : [u.breakdown.none];
  };

  return {
    eyebrow: rt("ui.result.eyebrow", u.result.eyebrow, { area, unit }),
    primary: same
      ? rt("ui.result.sameWinner", u.result.sameWinner, { name: name(life.id), years, upfront: moneyRange(life.upfront), lifetime: money(life.lifetime.typical) })
      : rt("ui.result.cheapestHorizon", u.result.cheapestHorizon, { name: name(life.id), years, lifetime: money(life.lifetime.typical) }),
    secondary: same ? "" : rt("ui.result.cheapestUpfront", u.result.cheapestUpfront, { name: name(up.id), upfront: moneyRange(up.upfront) }),
    paved: rt("ui.result.cheapestPaved", u.result.cheapestPaved, { name: name(pavedLife.id), years, upfront: moneyRange(pavedLife.upfront), lifetime: money(pavedLife.lifetime.typical) }),
    verdict,
    lifetimeHeader: rt("ui.compareTable.lifetime", u.compareTable.lifetime, { years }),
    chartHeading: rt("ui.chart.heading", u.chart.heading, { years }),
    breakdownHeading: rt("ui.breakdown.heading", u.breakdown.heading, { years }),
    slabcalcNote: rt("ui.slabcalcNote", u.slabcalcNote, { slabcalcUrl: SLABCALC.driveCost }),
    dataBasis: rt("ui.dataBasis", u.dataBasis, { YEAR: String(CURRENT_YEAR) }),
    yearsOption: (y: number) => rt("ui.yearsOption", u.yearsOption, { years: String(y) }),
    yearLabel: (y: number) => rt("ui.running.year", u.running.year, { year: String(y) }),
    rate,
    lifeText,
    note,
    eventLines,
  };
}

export function driveCopyText(r: DriveResult, inputs: DriveInputs, url: string, metric = false, copy: DrivewayCopy = drivewayCopy): string {
  const u = copy.ui;
  const t = u.copyText;
  const ui = driveUi(r, inputs, metric, copy);
  const m = (ft: number) => Math.round((ft / FT_PER_M) * 100) / 100;
  const size = metric ? `${m(inputs.length)} x ${m(inputs.width)} m = ${num(r.area / SQFT_PER_M2, 1)} m²` : `${inputs.length} x ${inputs.width} ft = ${num(r.area)} sq ft`;
  const years = String(r.years);
  return [
    rt("ui.copyText.header", t.header, { date: new Date().toISOString().split("T")[0] }),
    rt("ui.copyText.project", t.project, { size, region: u.regionOptions[inputs.region], climate: u.climateOptions[inputs.climate], years }),
    ...r.rows.map((x) => rt("ui.copyText.line", t.line, { material: u.materials[x.id].label, upfront: moneyRange(x.upfront), rate: ui.rate(x.perSqft), years, lifetime: moneyRange(x.lifetime) })),
    rt("ui.copyText.cheapest", t.cheapest, { upfrontName: u.materials[r.cheapestUpfront].name, horizonName: u.materials[r.cheapestLifetime].name, years }),
    rt("ui.copyText.paved", t.paved, { name: u.materials[r.cheapestPaved].name, years }),
    ui.verdict,
    rt("ui.copyText.footer", t.footer, { url }),
  ].join("\n");
}

export function widgetTeaser(inputs: { length: number; width: number }, copy: DrivewayCopy = drivewayCopy): string {
  const r = at({ length: inputs.length, width: inputs.width });
  const u = copy.ui.materials;
  return rt("widget.teaser", copy.widget.teaser, {
    length: String(inputs.length),
    width: String(inputs.width),
    upfrontName: u[r.cheapestUpfront].name,
    upfront: moneyRange(r.byId[r.cheapestUpfront].upfront),
    horizonName: u[r.cheapestLifetime].name,
    years: String(r.years),
    lifetime: money(r.byId[r.cheapestLifetime].lifetime.typical),
  });
}

/* ---------- /methodology rows (labels from the copy, values from the data) ---------- */

export interface MethodRow {
  label: string;
  value: string;
  sources: Source[];
  pending: boolean;
}

const uniq = (xs: Source[]) => [...new Map(xs.map((s) => [s.url, s])).values()];
const rangeVal = (r: SourcedRange, unit = "$", suffix = "") => ({ value: `${unit}${r.low}–${r.high} (typical ${unit}${r.typical})${suffix}`, sources: r.sources, pending: r.status === "pending" });
const climateVal = (rec: Record<DriveClimate, SourcedValue>, suffix: string) => ({
  value: `${DRIVE_CLIMATES.map((c) => rec[c].value).join(" / ")}${suffix}`,
  sources: uniq(DRIVE_CLIMATES.flatMap((c) => rec[c].sources)),
  pending: DRIVE_CLIMATES.some((c) => rec[c].status === "pending"),
});

export function drivewayMethodology(copy: DrivewayCopy = drivewayCopy): { title: string; rows: MethodRow[] } {
  const life = DRIVE_MATERIALS.filter((m) => DRIVE_LIFE[m]["freeze-thaw"].value > 0);
  const data: Record<MethodologyRowId, { value: string; sources: Source[]; pending: boolean }> = {
    installedGravel: rangeVal(DRIVE_INSTALLED.gravel, "$", " / sq ft"),
    installedTarChip: rangeVal(DRIVE_INSTALLED["tar-and-chip"], "$", " / sq ft"),
    installedGrid: rangeVal(DRIVE_INSTALLED["grid-pavers"], "$", " / sq ft"),
    installedAsphalt: rangeVal(DRIVE_INSTALLED.asphalt, "$", " / sq ft"),
    installedPermeable: rangeVal(DRIVE_INSTALLED["permeable-pavers"], "$", " / sq ft"),
    lifeRange: {
      value: DRIVE_MATERIALS.map((m) => `${copy.ui.materials[m].label} ${span(DRIVE_LIFE_RANGE[m])}`).join("; "),
      sources: uniq(DRIVE_MATERIALS.flatMap((m) => DRIVE_LIFE_RANGE[m].sources)),
      pending: false,
    },
    lifeClimate: {
      value: life.map((m) => `${copy.ui.materials[m].label} ${DRIVE_CLIMATES.map((c) => DRIVE_LIFE[m][c].value).join(" / ")}`).join("; "),
      sources: uniq(life.flatMap((m) => DRIVE_CLIMATES.flatMap((c) => DRIVE_LIFE[m][c].sources))),
      pending: true,
    },
    sealcoatCost: rangeVal(ASPHALT_SEALCOAT_PER_SQFT, "$", " / sq ft"),
    sealcoatYears: climateVal(ASPHALT_SEALCOAT_YEARS, " years"),
    crackFillJob: rangeVal(ASPHALT_CRACKFILL_JOB),
    crackFillYears: climateVal(ASPHALT_CRACKFILL_YEARS, " years"),
    overlayCost: rangeVal(ASPHALT_OVERLAY_PER_SQFT, "$", " / sq ft"),
    overlayYear: climateVal(ASPHALT_OVERLAY_YEAR, ""),
    asphaltRemoval: rangeVal(ASPHALT_REMOVAL_PER_SQFT, "$", " / sq ft"),
    gravelTopUpCost: rangeVal(GRAVEL_TOPUP_PER_SQFT, "$", " / sq ft"),
    gravelTopUpYears: climateVal(GRAVEL_TOPUP_YEARS, " years"),
    gravelRegradeJob: rangeVal(GRAVEL_REGRADE_JOB),
    gravelRegradeYears: climateVal(GRAVEL_REGRADE_YEARS, " years"),
    tarChipResealCost: rangeVal(TARCHIP_RESEAL_PER_SQFT, "$", " / sq ft"),
    tarChipResealYears: climateVal(TARCHIP_RESEAL_YEARS, " years"),
    concreteSealCost: rangeVal(CONCRETE_SEAL_PER_SQFT, "$", " / sq ft"),
    concreteSealYears: climateVal(CONCRETE_SEAL_YEARS, " years"),
    permeableCleanCost: rangeVal(PERMEABLE_CLEAN_JOB),
    permeableCleanYears: climateVal(PERMEABLE_CLEAN_YEARS, " years"),
    gridTopUpCost: rangeVal(GRID_TOPUP_PER_SQFT, "$", " / sq ft"),
    gridTopUpYears: climateVal(GRID_TOPUP_YEARS, " years"),
  };
  return { title: fs(copy.methodology.title), rows: METHODOLOGY_ROW_IDS.map((id) => ({ label: fs(copy.methodology.rows[id]), ...data[id] })) };
}

/* ---------- Previews for the copy run (WORK/render.ts) ---------- */

/** Every runtime UI string for the default inputs, in page order. */
export function uiPreview(copy: DrivewayCopy): string[] {
  const inputs = DRIVE_DEFAULT_INPUTS;
  const r = calculateDriveway(inputs);
  const ui = driveUi(r, inputs, false, copy);
  const u = copy.ui;
  return [
    `**${u.projectHeading}** · ${u.units.imperial} / ${u.units.metric}`,
    `${u.inputs.length} · ${u.inputs.width} · ${u.inputs.climate}: ${DRIVE_CLIMATES.map((c) => u.climateOptions[c]).join(" / ")} · ${u.inputs.region}: ${REGIONS.map((rg) => u.regionOptions[rg]).join(" / ")} · ${u.inputs.years}: ${DRIVE_HORIZONS.map(ui.yearsOption).join(" / ")}`,
    DRIVE_CLIMATES.map((c) => `${u.climateOptions[c]}: ${u.climateHints[c]}`).join("\n"),
    `[${u.calculate}]`,
    `${ui.eyebrow}\n**${ui.primary}**\n${ui.secondary}\n${ui.paved}`,
    `**${u.verdict.heading}**: ${ui.verdict}`,
    `**${u.compareTable.heading}** (${u.compareTable.material} | ${u.compareTable.perSqft} | ${u.compareTable.upfront} | ${ui.lifetimeHeader})\n` +
      r.rows.map((m) => `- ${u.materials[m.id].label} (${ui.lifeText(m)}): ${ui.rate(m.perSqft)} | ${moneyRange(m.upfront)} | ${moneyRange(m.lifetime)}`).join("\n"),
    ui.slabcalcNote,
    `**${ui.chartHeading}** (${u.chart.upfront} / ${u.chart.upkeep} / ${u.chart.replace})\n${u.chart.note}`,
    `**${u.running.heading}** (${u.running.material} | ${u.running.install} | ${[5, 10, 15, 20].map(ui.yearLabel).join(" | ")})`,
    `**${ui.breakdownHeading}**\n` + r.rows.map((m) => `- ${u.materials[m.id].label}: ${ui.note(m)}\n` + ui.eventLines(m).map((l) => `  - ${l}`).join("\n")).join("\n"),
    `[${u.cta}]`,
    ui.dataBasis,
    "Copy result text:\n" + driveCopyText(r, inputs, `https://pourcanvas.com/tools/${SLUG}`, false, copy),
    `Event labels: ${Object.values(u.events).join(" / ")}`,
  ];
}

export function widgetPreview(copy: DrivewayCopy): string[] {
  const w = copy.widget;
  return [`**${w.heading}**`, `${w.length} · ${w.width} · [${w.submit}]`, widgetTeaser(DRIVE_DEFAULT_INPUTS, copy), `[${w.handoff}]`];
}

export function methodologyPreview(copy: DrivewayCopy): string[] {
  const g = drivewayMethodology(copy);
  return [`**${g.title}**`, ...g.rows.map((r) => `- ${r.label}: ${r.value}${r.pending ? " (pending)" : ""}`)];
}
