/**
 * /tools/driveway-cost-calculator: config, numbers and tables. All wording comes from
 * driveway-cost-calculator.copy.json (writer-delivered, never hand-edited; see drivewayCopy.ts).
 * This file only holds numbers, links, table layouts and the token maps.
 */
import type { ToolConfig } from "../types";
import { CURRENT_YEAR } from "@/lib/year";
import { money, moneyRange as sharedMoneyRange, num, perSqftRange as sharedPerSqftRange, roundCost } from "@/lib/format";
import {
  calculateDriveway,
  crossing,
  DRIVE_MAX_YEARS,
  DRIVE_CLIMATES,
  DRIVE_DEFAULT_INPUTS,
  DRIVE_EXISTING,
  DRIVE_HORIZONS,
  DRIVE_MATERIALS,
  DRIVE_UPKEEP_MODES,
  materialSpecs,
  TEAR_OUT_PER_SQFT,
  type DriveClimate,
  type DriveInputs,
  type DriveMaterial,
  type DriveResult,
  type EventKey,
  type MaterialResult,
} from "@/lib/tools/driveway";
import { DEFAULT_INPUTS as PAVING_DEFAULTS } from "@/lib/tools/paving";
import { carryParams } from "@/lib/tools/url";
import { BASE_DEPTH_IN, DRIVEWAY_MULTIPLIER, REGION_MULTIPLIER, REMOVAL_PER_SQFT, type Range, type Region, type Source, type SourcedRange, type SourcedValue } from "@/lib/tools/data/paving";
import {
  PAVER_RESAND_PER_SQFT,
  PAVER_RESAND_YEARS,
  PAVER_RELEVEL_PER_SQFT,
  PAVER_RELEVEL_SHARE,
  PAVER_RELEVEL_YEARS,
  PAVER_THICKNESS,
  STAMPED_SLAB_IN,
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
  DRIVE_BUILD_SPECS,
  DRIVE_INSTALLED,
  DRIVE_LIFE,
  DRIVE_LIFE_RANGE,
  EXPOSED_SEAL_YEARS,
  GRADING_JOB,
  GRAVEL_REFRESH_PER_SQFT,
  GRAVEL_REGRADE,
  GRAVEL_REGRADE_YEARS,
  GRAVEL_TOPUP_PER_SQFT,
  GRAVEL_TOPUP_YEARS,
  GRID_TOPUP_PER_SQFT,
  GRID_TOPUP_YEARS,
  PERMEABLE_CLEAN_JOB,
  PERMEABLE_CLEAN_YEARS,
  MILLINGS_PER_SQFT,
  TARCHIP_REPAIR_PER_SQFT,
  TARCHIP_REPAIR_YEARS,
  TARCHIP_RESEAL_PER_SQFT,
  TARCHIP_RESEAL_YEARS,
  UNIT_REMOVAL_PER_SQFT,
} from "@/lib/tools/data/driveway";
import { SLABCALC, htmlTable } from "./_shared";
import copyJson from "./driveway-cost-calculator.copy.json";
import { drivewayArticles } from "../articles/driveway";
import { concretePagersPage } from "../materials/concrete-pavers";
import { exposedAggregatePage } from "../materials/exposed-aggregate";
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
/** Real page titles of the related guides, from their content configs (path -> title). */
const GUIDE_TITLES: Record<string, string> = Object.fromEntries([
  ...drivewayArticles.map((a) => [`/blog/driveway/${a.slug}`, a.title]),
  ...[concretePagersPage, exposedAggregatePage].map((p) => [`/materials/${p.slug}`, p.title]),
]);
export const FT_PER_M = 3.28084;
export const SQFT_PER_M2 = FT_PER_M * FT_PER_M;

const at = (over: Partial<DriveInputs> = {}) => calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, ...over });
const d = at();
const REGIONS = Object.keys(REGION_MULTIPLIER) as Region[];
const mul = (r: Range, f: number): Range => ({ low: r.low * f, typical: r.typical * f, high: r.high * f });
/** "$180–180" becomes "$180": a range whose two ends print the same shows one value (this tool only). */
export const collapseRange = (s: string) => {
  const m = s.match(/^(\$?)([\d.,]+)–([\d.,]+)$/);
  return m && m[2] === m[3] ? `${m[1]}${m[2]}` : s;
};
/** Money range for this tool (equal ends collapse); also used by the tool component. */
export const driveMoneyRange = (r: Range) => collapseRange(sharedMoneyRange(r));
const moneyRange = driveMoneyRange;
/**
 * One display rounding rule for every single money figure (totals, running totals, headline, verdict): the same
 * quote-like rounding as the ranges (roundCost), whatever the region factor or tear-out.
 */
export const driveMoney = (n: number) => money(roundCost(n));
/** A gap between two totals: the difference of the two displayed (rounded) totals, so the figures add up on screen. */
export const driveGap = (a: number, b: number) => money(Math.abs(roundCost(a) - roundCost(b)));
/** 0.3 -> "0.30", 1000 -> "1,000"; whole numbers stay whole. */
const centsNum = (n: number) => {
  const c = Math.round(n * 100) / 100;
  return Number.isInteger(c) ? num(c) : c.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
const isCents = (n: number) => Number.isInteger(Math.round(n * 100) / 100);
/**
 * Installed rate per sq ft (or m²): whole dollars when both ends are whole, otherwise to the cent, so that
 * rate × area reproduces the upfront cost (the driveway multiplier and region factor create fractional rates).
 */
const perSqftRange = (r: Range) =>
  isCents(r.low) && isCents(r.high) ? collapseRange(sharedPerSqftRange(r)) : collapseRange(`$${centsNum(r.low)}–${centsNum(r.high)}`);
export const driveRateRange = perSqftRange;
/** Whole-dollar range without quote rounding (breakdown equations). */
export const exactRange = (r: Range) => collapseRange(`${money(r.low)}–${money(r.high).replace("$", "")}`);
/** "$0.20–1.10" with cents where the data has them (perSqftRange rounds to whole dollars). */
const cents = (r: Range) => collapseRange(`$${centsNum(r.low)}–${centsNum(r.high)}`);
const span = (r: Range) => collapseRange(`${r.low}–${r.high}`);
/** Not applicable (a value of 0 in the data, e.g. no re-chip in freeze-thaw). */
const NA = "—";
/** Driveway size, always width x length (bare feet; the copy adds the unit): 20 x 30, 12 x 1,000. */
export const sizeText = (width: number, length: number) => `${num(width)} x ${num(length)}`;
const pct = (f: number) => `${Math.round((f - 1) * 100)}%`;
const factor = (n: number) => `×${n.toFixed(2)}`;

function cross(r: DriveResult, a: DriveMaterial, b: DriveMaterial): number | null {
  return crossing(r.byId[a], r.byId[b], DRIVE_MAX_YEARS);
}

/* ---------- Static tokens (build time) ---------- */

const climateRuns = Object.fromEntries(DRIVE_CLIMATES.map((c) => [c, at({ climate: c })])) as Record<DriveClimate, DriveResult>;
const proRun = at({ upkeep: "pro" });
/** Default inputs at the 30-year horizon (winners per horizon come from byHorizon). */
const d30 = at({ years: 30 });
/** Long rural drive for the FAQ: 12 x 1,000 ft, default climate/region, DIY gravel upkeep. */
export const LONG_DRIVE = { length: 1000, width: 12 } as const;
const longRun = at({ ...LONG_DRIVE, years: 20 });
const longProRun = at({ ...LONG_DRIVE, years: 20, upkeep: "pro" });
const inch = (r: [number, number] | null) => (r ? `${r[0]}–${r[1]} in` : "—");
const CLIMATE_TOKEN: Record<DriveClimate, string> = { "freeze-thaw": "ft", hot: "hot", mild: "mild" };

const RAW_TOKENS: Record<string, string> = {
  YEAR: String(CURRENT_YEAR),
  defaultArea: num(d.area),
  defaultLength: String(DRIVE_DEFAULT_INPUTS.length),
  defaultWidth: String(DRIVE_DEFAULT_INPUTS.width),
  defaultYears: String(DRIVE_DEFAULT_INPUTS.years),
  ...Object.fromEntries(
    DRIVE_MATERIALS.flatMap((m) => [
      [`psf:${m}`, perSqftRange(d.byId[m].perSqft)],
      [`upfront:${m}`, moneyRange(d.byId[m].upfront)],
      [`total10:${m}`, driveMoney(d.byId[m].cumulative[10])],
      [`total20:${m}`, driveMoney(d.byId[m].cumulative[20])],
      [`total30:${m}`, driveMoney(d.byId[m].cumulative[30])],
      [`life:${m}`, span(DRIVE_LIFE_RANGE[m])],
      ...DRIVE_CLIMATES.filter((c) => c !== DRIVE_DEFAULT_INPUTS.climate).map((c) => [`total20${CLIMATE_TOKEN[c]}:${m}`, driveMoney(climateRuns[c].byId[m].cumulative[20])]),
      [`base:${m}`, inch(DRIVE_BUILD_SPECS[m].base)],
      [`thickness:${m}`, DRIVE_BUILD_SPECS[m].surface ?? "—"],
    ]),
  ),
  ...Object.fromEntries(DRIVE_HORIZONS.flatMap((h) => [[`total${h}pro:gravel`, driveMoney(proRun.byId.gravel.cumulative[h])]])),
  defaultSize: sizeText(DRIVE_DEFAULT_INPUTS.width, DRIVE_DEFAULT_INPUTS.length),
  longSize: sizeText(LONG_DRIVE.width, LONG_DRIVE.length),
  paverInches: "2⅜",
  relevelPsf: cents(PAVER_RELEVEL_PER_SQFT),
  relevelYears: String(PAVER_RELEVEL_YEARS.value),
  relevelJob: moneyRange(d.byId["concrete-pavers"].events.find((e) => e.key === "relevel")!.perEvent),
  ...Object.fromEntries(DRIVE_CLIMATES.map((c) => [`relevelShare:${CLIMATE_TOKEN[c]}`, `${Math.round(PAVER_RELEVEL_SHARE[c === "freeze-thaw" ? "freeze-thaw" : "mild"].value * 100)}%`])),
  longLength: num(LONG_DRIVE.length),
  longWidth: String(LONG_DRIVE.width),
  longArea: num(longRun.area),
  ...Object.fromEntries(
    DRIVE_MATERIALS.flatMap((m) => [
      [`longUpfront:${m}`, moneyRange(longRun.byId[m].upfront)],
      [`longTotal20:${m}`, driveMoney(longRun.byId[m].cumulative[20])],
    ]),
  ),
  "longTotal20pro:gravel": driveMoney(longProRun.byId.gravel.cumulative[20]),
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
        [`exposedSealYears:${k}`, String(EXPOSED_SEAL_YEARS[c].value)],
        [`crackFillYears:${k}`, String(ASPHALT_CRACKFILL_YEARS[c].value)],
        [`concreteLife:${k}`, String(DRIVE_LIFE["plain-concrete"][c].value)],
        [`gravelTopUpYears:${k}`, String(GRAVEL_TOPUP_YEARS[c].value)],
        [`gravelRegradeYears:${k}`, String(GRAVEL_REGRADE_YEARS[c].value)],
        [`tarChipResealYears:${k}`, TARCHIP_RESEAL_YEARS[c].value ? String(TARCHIP_RESEAL_YEARS[c].value) : "—"],
        [`tarChipLife:${k}`, DRIVE_LIFE["tar-and-chip"][c].value ? String(DRIVE_LIFE["tar-and-chip"][c].value) : "—"],
        [`resandYears:${k}`, String(PAVER_RESAND_YEARS[c === "freeze-thaw" ? "freeze-thaw" : "mild"].value)],
        [`stampedResealYears:${k}`, String(STAMPED_RESEAL_YEARS[c === "freeze-thaw" ? "freeze-thaw" : "mild"].value)],
        [`crackRepairYears:${k}`, String(STAMPED_CRACK_REPAIR_YEARS[c === "freeze-thaw" ? "freeze-thaw" : "mild"].value)],
        [`gridTopUpYears:${k}`, String(GRID_TOPUP_YEARS[c].value)],
        [`permeableCleanYears:${k}`, String(PERMEABLE_CLEAN_YEARS[c].value)],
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
  gravelTopUpPsfDiy: cents(GRAVEL_TOPUP_PER_SQFT.diy),
  gravelTopUpPsfPro: cents(GRAVEL_TOPUP_PER_SQFT.pro),
  gravelTopUpJobDiy: moneyRange(mul(GRAVEL_TOPUP_PER_SQFT.diy, d.area)),
  gravelTopUpJobPro: moneyRange(mul(GRAVEL_TOPUP_PER_SQFT.pro, d.area)),
  gravelRegradeJobDiy: moneyRange(GRAVEL_REGRADE.diy.perJob!),
  gravelRegradePsfPro: cents(GRAVEL_REGRADE.pro.perSqft!),
  gravelRegradeJobPro: moneyRange(mul(GRAVEL_REGRADE.pro.perSqft!, d.area)),
  gravelRefreshYears: String(DRIVE_LIFE.gravel["freeze-thaw"].value),
  tarChipResealPsf: cents(TARCHIP_RESEAL_PER_SQFT),
  tarChipResealJob: moneyRange(mul(TARCHIP_RESEAL_PER_SQFT, d.area)),
  tarChipRepairJob: driveMoney(TARCHIP_REPAIR_PER_SQFT.typical * d.area),
  tarChipRepairYears: String(TARCHIP_REPAIR_YEARS),
  permeableCleanJob: moneyRange(PERMEABLE_CLEAN_JOB),
  gridTopUpYears: String(GRID_TOPUP_YEARS["freeze-thaw"].value),
  unitRemovalPsf: cents(UNIT_REMOVAL_PER_SQFT),
  gradingJob: moneyRange(GRADING_JOB),
  millingsPsf: cents(MILLINGS_PER_SQFT),
  millingsUpfront: moneyRange(mul(MILLINGS_PER_SQFT, d.area)),
  asphaltTearOut: moneyRange(mul(TEAR_OUT_PER_SQFT.asphalt, d.area)),
  concreteTearOut: moneyRange(mul(TEAR_OUT_PER_SQFT.concrete, d.area)),
  slabInches: String(STAMPED_SLAB_IN.driveway.value),
  paverBaseInches: String(BASE_DEPTH_IN.driveway.value),
  paverMm: String(PAVER_THICKNESS.driveway.value),
  drivewayExtraConcrete: pct(DRIVEWAY_MULTIPLIER.concrete.value),
  drivewayExtraPavers: pct(DRIVEWAY_MULTIPLIER.pavers.value),
  ...Object.fromEntries(REGIONS.map((rg) => [`region:${rg}`, factor(REGION_MULTIPLIER[rg].value)])),
  cheapUpfrontTotal: moneyRange(d.byId[d.cheapestUpfront].upfront),
  cheapLifetimeTotal: driveMoney(d.byId[d.cheapestLifetime].lifetime.typical),
  defaultCrossYear: d.crossYear === null ? "—" : String(d.crossYear),
  defaultPavedCrossYear: d.pavedCrossYear === null ? "—" : String(d.pavedCrossYear),
  cheapLifetime30Total: driveMoney(d30.byId[d30.cheapestLifetime].lifetime.typical),
};

/** Static tokens for the copy; entries without data ("—": no build spec, no re-chip in freeze-thaw) are left out. */
export const DRIVEWAY_TOKENS: Record<string, string> = Object.fromEntries(
  Object.entries(RAW_TOKENS).filter(([k, v]) => !(v === "—" && /^(base|thickness|tarChipResealYears|tarChipLife):/.test(k))),
);

/* ---------- Tables (build time; headers and labels from the copy) ---------- */

/**
 * Upkeep table rows: one row per material and job, with the interval in each climate (freeze-thaw / hot / mild;
 * absent = the job does not exist in that climate), plus a rebuild row for surfaces rebuilt within 30 years
 * in some climate. Cost per job at the default size (the same in every climate).
 */
export function upkeepRows() {
  type Cell = { kind: "every" | "once" | "life"; value: number } | null;
  const specs = Object.fromEntries(DRIVE_CLIMATES.map((c) => [c, materialSpecs(c, DRIVE_DEFAULT_INPUTS.upkeep)])) as Record<DriveClimate, ReturnType<typeof materialSpecs>>;
  const rows: { material: DriveMaterial; key: EventKey; byClimate: Record<DriveClimate, Cell>; cost: Range }[] = [];
  for (const m of DRIVE_MATERIALS) {
    const keys: EventKey[] = [];
    for (const c of DRIVE_CLIMATES) for (const e of specs[c].find((x) => x.id === m)!.events) if (!keys.includes(e.key)) keys.push(e.key);
    for (const key of keys) {
      const byClimate = Object.fromEntries(
        DRIVE_CLIMATES.map((c) => {
          const e = specs[c].find((x) => x.id === m)!.events.find((x) => x.key === key);
          return [c, e ? (e.every ? { kind: "every", value: e.every } : { kind: "once", value: e.atYear! }) : null];
        }),
      ) as Record<DriveClimate, Cell>;
      const ev = d.byId[m].events.find((e) => e.key === key) ?? DRIVE_CLIMATES.map((c) => climateRuns[c].byId[m].events.find((e) => e.key === key)).find(Boolean)!;
      rows.push({ material: m, key, byClimate, cost: ev.perEvent });
    }
    const lives = DRIVE_CLIMATES.map((c) => specs[c].find((x) => x.id === m)!.life);
    if (lives.some((l) => l !== null && l < DRIVE_MAX_YEARS)) {
      const rebuild = DRIVE_CLIMATES.map((c) => climateRuns[c].byId[m].events.find((e) => e.key === "replace" && e.perEvent.typical > 0)).find(Boolean);
      rows.push({
        material: m,
        key: "replace",
        byClimate: Object.fromEntries(DRIVE_CLIMATES.map((c, i) => [c, lives[i] !== null && lives[i]! < DRIVE_MAX_YEARS ? { kind: "life", value: lives[i]! } : null])) as Record<DriveClimate, Cell>,
        cost: rebuild ? rebuild.perEvent : d.byId[m].upfront,
      });
    }
  }
  return rows;
}

/** [width, length] in ft; every size on the page reads width x length. */
const SIZES: [number, number][] = [
  [10, 20],
  [20, 20],
  [20, 24],
  [20, 30],
  [24, 36],
  [12, 100],
  [12, 200],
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
        [fs(t.bySize.firstHeader), ...SIZES.map(([w, l]) => tf(t.bySize.sizeHeader, "tables.bySize.sizeHeader", { size: sizeText(w, l), length: num(l), width: num(w), area: num(l * w) }))],
        DRIVE_MATERIALS.map((m) => [label(m), ...SIZES.map(([w, l]) => moneyRange(at({ length: l, width: w }).byId[m].upfront))]),
      ),
    ),
    horizons: scroll(htmlTable(t.horizons.headers.map(fs), d.rows.map((r) => [label(r.id), moneyRange(r.upfront), ...DRIVE_HORIZONS.map((h) => driveMoney(r.cumulative[h]))]))),
    asphaltVsConcrete: scroll(
      htmlTable(
        t.asphaltVsConcrete.headers.map(fs),
        DRIVE_CLIMATES.flatMap((c) =>
          DRIVE_HORIZONS.map((h) => {
            const r = climateRuns[c];
            const a = r.byId.asphalt.cumulative[h];
            const p = r.byId["plain-concrete"].cumulative[h];
            return [
              tf(t.asphaltVsConcrete.rowLabel, "tables.asphaltVsConcrete.rowLabel", { climate: copy.ui.climateInline[c], years: String(h) }),
              driveMoney(a),
              driveMoney(p),
              label(a <= p ? "asphalt" : "plain-concrete"),
              driveGap(a, p),
            ];
          }),
        ),
      ),
    ),
    byClimate: scroll(htmlTable(t.byClimate.headers.map(fs), DRIVE_MATERIALS.map((m) => [label(m), ...DRIVE_CLIMATES.map((c) => driveMoney(climateRuns[c].byId[m].cumulative[20]))]))),
    upkeep: scroll(
      htmlTable(
        t.upkeep.headers.map(fs),
        upkeepRows().map((row) => [
          label(row.material),
          copy.ui.events[row.key],
          ...DRIVE_CLIMATES.map((c) => {
            const x = row.byClimate[c];
            if (!x) return NA;
            if (row.key === "replace") return tf(t.upkeep.after, "tables.upkeep.after", { life: String(x.value) });
            if (x.kind === "once") return tf(t.upkeep.once, "tables.upkeep.once", { year: String(x.value) });
            return x.value === 1 ? tf(t.upkeep.everyOne, "tables.upkeep.everyOne", { every: "1" }) : tf(t.upkeep.every, "tables.upkeep.every", { every: String(x.value) });
          }),
          moneyRange(row.cost),
        ]),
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
        [
          ...(["gravel", "tar-and-chip", "grid-pavers", "permeable-pavers"] as const).map((m) => [label(m), perSqftRange(d.byId[m].perSqft), moneyRange(d.byId[m].upfront), driveMoney(d.byId[m].cumulative[20]), span(DRIVE_LIFE_RANGE[m])]),
          [fs(t.alternatives.millingsLabel), perSqftRange(MILLINGS_PER_SQFT), moneyRange(mul(MILLINGS_PER_SQFT, d.area)), "—", "—"],
        ],
      ),
    ),
    costFactors: scroll(htmlTable(
      t.costFactors.headers.map(fs),
      COST_FACTOR_IDS.map((id) => [
        fs(t.costFactors.rows[id]),
        {
          removeAsphalt: `${cents(ASPHALT_REMOVAL_PER_SQFT)}/sq ft (${moneyRange(mul(ASPHALT_REMOVAL_PER_SQFT, d.area))})`,
          removeConcrete: `${cents(REMOVAL_PER_SQFT.concrete)}/sq ft (${moneyRange(mul(REMOVAL_PER_SQFT.concrete, d.area))})`,
          grading: moneyRange(GRADING_JOB),
        }[id],
      ]),
    )),
    buildSpecs: scroll(htmlTable(t.buildSpecs.headers.map(fs), DRIVE_MATERIALS.filter((m) => DRIVE_BUILD_SPECS[m].base || DRIVE_BUILD_SPECS[m].surface).map((m) => [label(m), inch(DRIVE_BUILD_SPECS[m].base), DRIVE_BUILD_SPECS[m].surface ?? "—"]))),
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
    upkeepModes: DRIVE_UPKEEP_MODES,
    existing: DRIVE_EXISTING,
    events: ["gravelTopUp", "gravelRegrade", "gridTopUp", "tarChipReseal", "chipRepair", "sealcoat", "crackFill", "overlay", "concreteSeal", "stampedReseal", "crackRepair", "resand", "relevel", "permeableClean", "replace"] satisfies EventKey[],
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
    // Guide §2.9: anchors are the target pages' real titles where a content config holds them; the copy label
    // is the fallback (the /guides pillar page keeps its title in its page component, not in a config).
    relatedGuides: RELATED_GUIDE_PATHS.map((to) => ({ label: GUIDE_TITLES[to] ?? fs(copy.relatedGuides[to]), to })),
    // The in-sentence anchors keep the copy labels (titles such as "…Which Is Right for You?" break the sentence).
    guideSentence: RELATED_GUIDE_PATHS.slice(0, 2).map((to) => ({ label: fs(copy.relatedGuides[to]), to })),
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

/** Event years as a compact list of numbers and runs: [1,2,3,5,11,12,13] -> "1–3, 5, 11–13". */
export function yearList(ys: number[]): string {
  const out: string[] = [];
  for (let i = 0; i < ys.length; ) {
    let j = i;
    while (j + 1 < ys.length && ys[j + 1] === ys[j] + 1) j++;
    out.push(j - i >= 2 ? `${ys[i]}–${ys[j]}` : j === i ? String(ys[i]) : `${ys[i]}, ${ys[j]}`);
    i = j + 1;
  }
  return out.join(", ");
}

export const PAVER_MAX_SIDE_FT = 1000;

export function paverHandoffHref(inputs: DriveInputs) {
  // The paving engine accepts sides up to 1,000 ft; clamp so long rural drives do not fall back to its defaults.
  const side = (n: number) => Math.min(n, PAVER_MAX_SIDE_FT);
  return `/tools/paver-driveway-cost-calculator?${carryParams({ ...PAVING_DEFAULTS, length: side(inputs.length), width: side(inputs.width), material: "concrete-paver", use: "driveway", region: inputs.region })}`;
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
    const first = r.closeCall
      ? rt("ui.verdict.close", u.verdict.close, { name: name(life.id), runnerUp: name(r.runnerUp), upfrontName: name(up.id), years, gap: driveGap(r.byId[r.runnerUp].lifetime.typical, life.lifetime.typical), upkeep: u.upkeepInline[inputs.upkeep] })
      : same
      ? rt("ui.verdict.same", u.verdict.same, { name: name(life.id), years, runnerUp: name(second(r.rows, life.id).id), gap: driveGap(second(r.rows, life.id).lifetime.typical, life.lifetime.typical) })
      : r.crossYear !== null
        ? rt("ui.verdict.flip", u.verdict.flip, { upfrontName: name(up.id), horizonName: name(life.id), years, crossYear: String(r.crossYear), gap: driveGap(up.lifetime.typical, life.lifetime.typical) })
        : rt("ui.verdict.flipNoCross", u.verdict.flipNoCross, { upfrontName: name(up.id), horizonName: name(life.id), years, gap: driveGap(up.lifetime.typical, life.lifetime.typical) });
    const pavedRunner = second(paved, pavedLife.id);
    const pavedLine = r.pavedCloseCall
      ? rt("ui.verdict.pavedClose", u.verdict.pavedClose, { name: name(pavedLife.id), runnerUp: name(r.pavedRunnerUp), upfrontName: name(pavedUp.id), years, gap: driveGap(r.byId[r.pavedRunnerUp].lifetime.typical, pavedLife.lifetime.typical) })
      : r.cheapestPavedUpfront === r.cheapestPaved
        ? rt("ui.verdict.pavedSame", u.verdict.pavedSame, { name: name(pavedLife.id), years, runnerUp: name(pavedRunner.id), gap: driveGap(pavedRunner.lifetime.typical, pavedLife.lifetime.typical) })
        : rt("ui.verdict.pavedFlip", u.verdict.pavedFlip, {
            upfrontName: name(pavedUp.id),
            horizonName: name(pavedLife.id),
            years,
            crossYear: r.pavedCrossYear === null ? "—" : String(r.pavedCrossYear),
            gap: driveGap(pavedUp.lifetime.typical, pavedLife.lifetime.typical),
          });
    verdict = `${first} ${pavedLine}`;
  }

  const rate = (p: Range) => (metric ? `${perSqftRange(mul(p, SQFT_PER_M2))}/m²` : `${perSqftRange(p)}/sq ft`);
  // The lifespan column always shows the published range (also when the model renews instead of rebuilding).
  const lifeText = (m: MaterialResult) => rt("ui.lifeYears", u.lifeYears, { life: span(m.lifeRange) });
  const note = (m: MaterialResult) => rt(`ui.materials.${m.id}.note`, u.materials[m.id].note, { life: m.life === null ? "—" : String(m.life), lifeRange: span(m.lifeRange) });
  const eventLines = (m: MaterialResult) => {
    const lines = m.events
      .filter((e) => e.count > 0)
      .map((e) => {
        // Exact dollars: the line reads count × cost = total and multiplies as shown (totals are sums of identical jobs).
        const base = { event: u.events[e.key], count: String(e.count), when: yearList(e.years), cost: exactRange(e.perEvent), total: exactRange(e.total) };
        const one = e.count === 1; // exactly one service year: singular template
        if (e.key === "replace")
          return one
            ? rt("ui.breakdown.replaceSingle", u.breakdown.replaceSingle, { ...base, life: String(e.every ?? "") })
            : rt("ui.breakdown.replace", u.breakdown.replace, { ...base, life: String(e.every ?? "") });
        if (e.every === null) return rt("ui.breakdown.once", u.breakdown.once, base);
        const line =
          e.every === 1
            ? rt("ui.breakdown.everyOne", u.breakdown.everyOne, { ...base, every: "1" })
            : one
              ? rt("ui.breakdown.everySingle", u.breakdown.everySingle, { ...base, every: String(e.every) })
              : rt("ui.breakdown.every", u.breakdown.every, { ...base, every: String(e.every) });
        // The schedule starts again after a rebuild inside the horizon: optional note, appended as its own sentence.
        if (!e.restartYears.length) return line;
        const note =
          e.restartYears.length === 1
            ? rt("ui.breakdown.restartOne", u.breakdown.restartOne, { restartYear: String(e.restartYears[0]) })
            : rt("ui.breakdown.restart", u.breakdown.restart, { restartYears: yearList(e.restartYears) });
        return note ? `${line} ${note}` : line;
      });
    return lines.length ? lines : [u.breakdown.none];
  };

  return {
    eyebrow: rt("ui.result.eyebrow", u.result.eyebrow, { area, unit }),
    primary: r.closeCall && r.area > 0
      ? rt("ui.result.close", u.result.close, { name: name(life.id), runnerUp: name(r.runnerUp), years, upfront: moneyRange(life.upfront), lifetime: driveMoney(life.lifetime.typical), gap: driveGap(r.byId[r.runnerUp].lifetime.typical, life.lifetime.typical), upkeep: u.upkeepInline[inputs.upkeep] })
      : same
      ? rt("ui.result.sameWinner", u.result.sameWinner, { name: name(life.id), years, upfront: moneyRange(life.upfront), lifetime: driveMoney(life.lifetime.typical) })
      : rt("ui.result.cheapestHorizon", u.result.cheapestHorizon, { name: name(life.id), years, lifetime: driveMoney(life.lifetime.typical) }),
    secondary: same ? "" : rt("ui.result.cheapestUpfront", u.result.cheapestUpfront, { name: name(up.id), upfront: moneyRange(up.upfront) }),
    paved: r.pavedCloseCall && r.area > 0
      ? rt("ui.result.pavedClose", u.result.pavedClose, { name: name(pavedLife.id), runnerUp: name(r.pavedRunnerUp), years, upfront: moneyRange(pavedLife.upfront), lifetime: driveMoney(pavedLife.lifetime.typical), gap: driveGap(r.byId[r.pavedRunnerUp].lifetime.typical, pavedLife.lifetime.typical) })
      : rt("ui.result.cheapestPaved", u.result.cheapestPaved, { name: name(pavedLife.id), years, upfront: moneyRange(pavedLife.upfront), lifetime: driveMoney(pavedLife.lifetime.typical) }),
    tearOut: inputs.existing === "none" ? "" : rt("ui.result.tearOut", u.result.tearOut, { existing: u.existingInline[inputs.existing], cost: moneyRange(up.tearOut) }),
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

/** US date for the copied summary: December 29, 2026. */
export const usDate = (dt: Date) => dt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export function driveCopyText(r: DriveResult, inputs: DriveInputs, url: string, metric = false, copy: DrivewayCopy = drivewayCopy): string {
  const u = copy.ui;
  const t = u.copyText;
  const ui = driveUi(r, inputs, metric, copy);
  const m = (ft: number) => Math.round((ft / FT_PER_M) * 100) / 100;
  const size = metric ? `${m(inputs.width)} x ${m(inputs.length)} m = ${num(r.area / SQFT_PER_M2, 1)} m²` : `${sizeText(inputs.width, inputs.length)} ft = ${num(r.area)} sq ft`;
  const years = String(r.years);
  return [
    rt("ui.copyText.header", t.header, { date: usDate(new Date()) }),
    rt("ui.copyText.project", t.project, { size, region: u.regionOptions[inputs.region], climate: u.climateOptions[inputs.climate], years, upkeep: u.upkeepOptions[inputs.upkeep], existing: u.existingOptions[inputs.existing] }),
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
  const close = r.closeCall && r.area > 0;
  return rt(close ? "widget.teaserClose" : "widget.teaser", close ? copy.widget.teaserClose : copy.widget.teaser, {
    ...(close ? { runnerUp: u[r.runnerUp].name, gap: driveGap(r.byId[r.runnerUp].lifetime.typical, r.byId[r.cheapestLifetime].lifetime.typical) } : {}),
    size: sizeText(inputs.width, inputs.length),
    upkeep: copy.ui.upkeepInline[DRIVE_DEFAULT_INPUTS.upkeep],
    length: String(inputs.length),
    width: String(inputs.width),
    upfrontName: u[r.cheapestUpfront].name,
    upfront: moneyRange(r.byId[r.cheapestUpfront].upfront),
    horizonName: u[r.cheapestLifetime].name,
    years: String(r.years),
    lifetime: driveMoney(r.byId[r.cheapestLifetime].lifetime.typical),
    climate: copy.ui.climateInline[DRIVE_DEFAULT_INPUTS.climate],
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
type MethodVal = { value: string; sources: Source[]; pending: boolean };
const rtm = (path: string, s: string, values: Record<string, string>) => fillTokens(s, values, path);
/** Methodology value formats from the copy (methodology.units); 0 years = not applicable. */
const mu = (copy: DrivewayCopy) => {
  const f = copy.methodology.units;
  return {
    years: (n: number) => (n === 0 ? NA : n === 1 ? rtm("methodology.units.yearsOne", f.yearsOne, { n: "1" }) : rtm("methodology.units.years", f.years, { n: String(n) })),
    every: (n: number) => (n === 1 ? rtm("methodology.units.everyOne", f.everyOne, { n: "1" }) : rtm("methodology.units.every", f.every, { n: String(n) })),
    typical: (v: string) => rtm("methodology.units.typical", f.typical, { value: v }),
    cap: (v: string) => rtm("methodology.units.cap", f.cap, { value: v }),
    /** Marker placed right after each pending value (or once after a group whose values are all pending). */
    mark: (text: string, pending: boolean) => (pending ? `${text} ${f.pending}` : text),
  };
};
/** Values of one group joined with " / "; pending ones marked individually, or once when every value is pending. */
const joinMarked = (copy: DrivewayCopy, parts: { text: string; pending: boolean }[]) => {
  const m = mu(copy).mark;
  const all = parts.length > 0 && parts.every((p) => p.pending);
  return all ? m(parts.map((p) => p.text).join(" / "), true) : parts.map((p) => m(p.text, p.pending)).join(" / ");
};
const rangeText = (copy: DrivewayCopy, r: Range, unit: string) =>
  r.low === r.high ? `${unit}${centsNum(r.low)}` : `${unit}${centsNum(r.low)}–${centsNum(r.high)} (${mu(copy).typical(`${unit}${centsNum(r.typical)}`)})`;
/** Range with the copy's typical note and a unit suffix; equal ends show one value without the note; pending marked. */
const rangeVal = (copy: DrivewayCopy, r: SourcedRange, unit = "$", suffix = ""): MethodVal => ({
  value: mu(copy).mark(`${rangeText(copy, r, unit)}${suffix}`, r.status === "pending"),
  sources: r.sources,
  pending: r.status === "pending",
});
/** DIY and pro levels in one row, labelled with the copy's upkeep options. */
const pair = (a: MethodVal, b: MethodVal, copy: DrivewayCopy): MethodVal => ({
  value: `${copy.ui.upkeepOptions.diy}: ${a.value}; ${copy.ui.upkeepOptions.pro}: ${b.value}`,
  sources: uniq([...a.sources, ...b.sources]),
  pending: a.pending || b.pending,
});
/** One value per climate (freeze-thaw / hot / mild); 0 = not applicable, shown as an em dash. */
const climateVal = (copy: DrivewayCopy, rec: Record<DriveClimate, SourcedValue>, fmt: (n: number) => string): MethodVal => ({
  value: joinMarked(
    copy,
    DRIVE_CLIMATES.map((c) => ({ text: rec[c].value === 0 ? NA : fmt(rec[c].value), pending: rec[c].value !== 0 && rec[c].status === "pending" })),
  ),
  sources: uniq(DRIVE_CLIMATES.flatMap((c) => rec[c].sources)),
  pending: DRIVE_CLIMATES.some((c) => rec[c].status === "pending"),
});

export function drivewayMethodology(copy: DrivewayCopy = drivewayCopy): { title: string; rows: MethodRow[] } {
  const u = mu(copy);
  const yrs = u.years;
  const plain = (n: number) => String(n);
  const life = DRIVE_MATERIALS.filter((m) => DRIVE_CLIMATES.some((c) => DRIVE_LIFE[m][c].value > 0));
  const data: Record<MethodologyRowId, { value: string; sources: Source[]; pending: boolean }> = {
    installedGravel: rangeVal(copy, DRIVE_INSTALLED.gravel, "$", " / sq ft"),
    installedTarChip: rangeVal(copy, DRIVE_INSTALLED["tar-and-chip"], "$", " / sq ft"),
    installedGrid: rangeVal(copy, DRIVE_INSTALLED["grid-pavers"], "$", " / sq ft"),
    installedAsphalt: rangeVal(copy, DRIVE_INSTALLED.asphalt, "$", " / sq ft"),
    installedPermeable: rangeVal(copy, DRIVE_INSTALLED["permeable-pavers"], "$", " / sq ft"),
    lifeRange: {
      value: DRIVE_MATERIALS.map((m) => `${copy.ui.materials[m].label} ${span(DRIVE_LIFE_RANGE[m])}`).join("; "),
      sources: uniq(DRIVE_MATERIALS.flatMap((m) => DRIVE_LIFE_RANGE[m].sources)),
      pending: false,
    },
    lifeClimate: {
      value: life
        .map((m) => `${copy.ui.materials[m].label} ${joinMarked(copy, DRIVE_CLIMATES.map((c) => ({ text: DRIVE_LIFE[m][c].value === 0 ? NA : String(DRIVE_LIFE[m][c].value), pending: DRIVE_LIFE[m][c].value !== 0 && DRIVE_LIFE[m][c].status === "pending" })))}`)
        .join("; "),
      sources: uniq(life.flatMap((m) => DRIVE_CLIMATES.flatMap((c) => DRIVE_LIFE[m][c].sources))),
      pending: life.some((m) => DRIVE_CLIMATES.some((c) => DRIVE_LIFE[m][c].status === "pending")),
    },
    sealcoatCost: rangeVal(copy, ASPHALT_SEALCOAT_PER_SQFT, "$", " / sq ft"),
    sealcoatYears: climateVal(copy, ASPHALT_SEALCOAT_YEARS, yrs),
    crackFillJob: rangeVal(copy, ASPHALT_CRACKFILL_JOB),
    crackFillYears: climateVal(copy, ASPHALT_CRACKFILL_YEARS, yrs),
    overlayCost: rangeVal(copy, ASPHALT_OVERLAY_PER_SQFT, "$", " / sq ft"),
    overlayYear: climateVal(copy, ASPHALT_OVERLAY_YEAR, plain),
    asphaltRemoval: rangeVal(copy, ASPHALT_REMOVAL_PER_SQFT, "$", " / sq ft"),
    gravelTopUpCost: pair(rangeVal(copy, GRAVEL_TOPUP_PER_SQFT.diy, "$", " / sq ft"), rangeVal(copy, GRAVEL_TOPUP_PER_SQFT.pro, "$", " / sq ft"), copy),
    gravelTopUpYears: climateVal(copy, GRAVEL_TOPUP_YEARS, yrs),
    gravelRegradeJob: pair(
      rangeVal(copy, GRAVEL_REGRADE.diy.perJob!, "$", ` ${copy.methodology.units.perPass}`),
      {
        value: `${rangeVal(copy, GRAVEL_REGRADE.pro.perSqft!, "$", ` / sq ft ${copy.methodology.units.perPass}`).value}, ${u.mark(u.cap(moneyRange(GRAVEL_REGRADE.pro.jobCap!)), GRAVEL_REGRADE.pro.jobCap!.status === "pending")}`,
        sources: uniq([...GRAVEL_REGRADE.pro.perSqft!.sources, ...GRAVEL_REGRADE.pro.jobCap!.sources]),
        pending: GRAVEL_REGRADE.pro.perSqft!.status === "pending" || GRAVEL_REGRADE.pro.jobCap!.status === "pending",
      },
      copy,
    ),
    gravelRegradeYears: climateVal(copy, GRAVEL_REGRADE_YEARS, yrs),
    // Interval (sourced) plus the refresh price, flagged as a planning value (install price as proxy).
    gravelRefreshYears: (() => {
      const years = climateVal(copy, DRIVE_LIFE.gravel, yrs);
      const cost = rangeVal(copy, GRAVEL_REFRESH_PER_SQFT, "$", " / sq ft");
      return { value: `${years.value}; ${cost.value}`, sources: uniq([...years.sources, ...cost.sources]), pending: years.pending || cost.pending };
    })(),
    tarChipResealCost: rangeVal(copy, TARCHIP_RESEAL_PER_SQFT, "$", " / sq ft"),
    tarChipResealYears: climateVal(copy, TARCHIP_RESEAL_YEARS, yrs),
    tarChipRepairCost: rangeVal(copy, TARCHIP_REPAIR_PER_SQFT, "$", ` / sq ft ${copy.methodology.units.perVisit}, ${u.every(TARCHIP_REPAIR_YEARS)}`),
    concreteSealCost: rangeVal(copy, CONCRETE_SEAL_PER_SQFT, "$", " / sq ft"),
    concreteSealYears: climateVal(copy, CONCRETE_SEAL_YEARS, yrs),
    exposedSealYears: climateVal(copy, EXPOSED_SEAL_YEARS, yrs),
    permeableCleanCost: rangeVal(copy, PERMEABLE_CLEAN_JOB),
    permeableCleanYears: climateVal(copy, PERMEABLE_CLEAN_YEARS, yrs),
    relevelCost: rangeVal(copy, PAVER_RELEVEL_PER_SQFT, "$", " / sq ft"),
    relevelShare: {
      value: joinMarked(copy, DRIVE_CLIMATES.map((c) => {
        const v = PAVER_RELEVEL_SHARE[c === "freeze-thaw" ? "freeze-thaw" : "mild"];
        return { text: `${Math.round(v.value * 100)}%`, pending: v.status === "pending" };
      })),
      sources: uniq(Object.values(PAVER_RELEVEL_SHARE).flatMap((v) => v.sources)),
      pending: Object.values(PAVER_RELEVEL_SHARE).some((v) => v.status === "pending"),
    },
    relevelYears: { value: u.mark(yrs(PAVER_RELEVEL_YEARS.value), PAVER_RELEVEL_YEARS.status === "pending"), sources: PAVER_RELEVEL_YEARS.sources, pending: PAVER_RELEVEL_YEARS.status === "pending" },
    gridTopUpCost: rangeVal(copy, GRID_TOPUP_PER_SQFT, "$", " / sq ft"),
    gridTopUpYears: climateVal(copy, GRID_TOPUP_YEARS, yrs),
    unitRemoval: rangeVal(copy, UNIT_REMOVAL_PER_SQFT, "$", " / sq ft"),
    gradingCost: { value: u.mark(moneyRange(GRADING_JOB), GRADING_JOB.status === "pending"), sources: GRADING_JOB.sources, pending: GRADING_JOB.status === "pending" },
    millingsCost: rangeVal(copy, MILLINGS_PER_SQFT, "$", " / sq ft"),
    buildSpecs: {
      value: DRIVE_MATERIALS.filter((m) => DRIVE_BUILD_SPECS[m].base || DRIVE_BUILD_SPECS[m].surface).map((m) => `${copy.ui.materials[m].label} ${inch(DRIVE_BUILD_SPECS[m].base)} / ${DRIVE_BUILD_SPECS[m].surface ?? NA}`).join("; "),
      sources: uniq(DRIVE_MATERIALS.flatMap((m) => DRIVE_BUILD_SPECS[m].sources)),
      pending: false,
    },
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
    `${u.inputs.upkeep}: ${DRIVE_UPKEEP_MODES.map((m) => u.upkeepOptions[m]).join(" / ")} (${u.upkeepHint}) · ${u.inputs.existing}: ${DRIVE_EXISTING.map((e) => u.existingOptions[e]).join(" / ")}`,
    DRIVE_CLIMATES.map((c) => `${u.climateOptions[c]}: ${u.climateHints[c]}`).join("\n"),
    `[${u.calculate}]`,
    `${ui.eyebrow}\n**${ui.primary}**\n${ui.secondary}\n${ui.paved}`,
    `<!-- preview only, not page text: result card line when ${u.inputs.existing} = ${u.existingOptions.asphalt} --> ${driveUi(calculateDriveway({ ...inputs, existing: "asphalt" }), { ...inputs, existing: "asphalt" }, false, copy).tearOut}`,
    `**${u.verdict.heading}**: ${ui.verdict}`,
    `**${u.compareTable.heading}** (${u.compareTable.material} | ${u.compareTable.perSqft} | ${u.compareTable.upfront} | ${ui.lifetimeHeader} | ${u.compareTable.life})\n` +
      r.rows.map((m) => `- ${u.materials[m.id].label}${m.ranked ? "" : ` [${u.compareTable.notRanked}]`}: ${ui.rate(m.perSqft)} | ${moneyRange(m.upfront)} | ${moneyRange(m.lifetime)} | ${ui.lifeText(m)}`).join("\n"),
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
  return [`**${g.title}**`, ...g.rows.map((r) => `- ${r.label}: ${r.value}`)];
}
