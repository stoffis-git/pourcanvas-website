// Driveway material cost comparison: upfront vs lifetime cost of every common driveway surface
// for one size, region, climate and ownership horizon. Pure functions; no wording lives here
// (labels come from src/content/tools/driveway-cost-calculator.copy.json).
import { roundCost } from "@/lib/format";
import { DRIVEWAY_MULTIPLIER, INSTALLED, REGION_MULTIPLIER, REMOVAL_PER_SQFT, type Range, type Region } from "./data/paving";
import {
  LIFESPAN_YEARS,
  PAVER_RELEVEL_PER_SQFT,
  PAVER_RELEVEL_SHARE,
  PAVER_RELEVEL_YEARS,
  PAVER_RESAND_PER_SQFT,
  PAVER_RESAND_YEARS,
  STAMPED_CRACK_REPAIR_JOB,
  STAMPED_CRACK_REPAIR_YEARS,
  STAMPED_RESEAL_PER_SQFT,
  STAMPED_RESEAL_YEARS,
  STAMPED_TIER,
  type Climate as TwoClimate,
} from "./data/lifetime";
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
  EXPOSED_SEAL_YEARS,
  GRAVEL_REFRESH_PER_SQFT,
  GRAVEL_REGRADE,
  GRAVEL_REGRADE_YEARS,
  GRAVEL_TOPUP_PER_SQFT,
  GRAVEL_TOPUP_YEARS,
  GRID_TOPUP_PER_SQFT,
  GRID_TOPUP_YEARS,
  PERMEABLE_CLEAN_JOB,
  PERMEABLE_CLEAN_YEARS,
  TARCHIP_RESEAL_PER_SQFT,
  TARCHIP_REPAIR_PER_SQFT,
  TARCHIP_REPAIR_YEARS,
  TARCHIP_RESEAL_YEARS,
  UNIT_REMOVAL_PER_SQFT,
  VERDICT_EXCLUDED,
  type DriveClimate,
  type DriveMaterial,
  type UpkeepMode,
  DRIVE_MATERIALS,
} from "./data/driveway";

export { DRIVE_MATERIALS, type DriveClimate, type DriveMaterial, type UpkeepMode };

export const DRIVE_CLIMATES: DriveClimate[] = ["freeze-thaw", "hot", "mild"];
export const DRIVE_UPKEEP_MODES: UpkeepMode[] = ["diy", "pro"];
/** Surface torn out before the new driveway goes in (applies to every material alike). */
export type ExistingSurface = "none" | "asphalt" | "concrete";
export const DRIVE_EXISTING: ExistingSurface[] = ["none", "asphalt", "concrete"];
export const DRIVE_REGIONS = Object.keys(REGION_MULTIPLIER) as Region[];
/** Longest side accepted from the URL, ft. */
export const DRIVE_MAX_SIDE_FT = 2000;
/** Largest area priced (about 1.1 acres, e.g. 25 x 2,000 ft); larger inputs are clamped to it. */
export const DRIVE_MAX_AREA_SQFT = 50000;
export const DRIVE_HORIZONS = [10, 20, 30] as const;
export type DriveHorizon = (typeof DRIVE_HORIZONS)[number];
/** Longest horizon covered by the year-by-year running total. */
export const DRIVE_MAX_YEARS = 30;

export interface DriveInputs {
  length: number; // ft
  width: number; // ft
  climate: DriveClimate;
  region: Region;
  years: DriveHorizon;
  /** Who does the recurring gravel work (the only upkeep with sourced DIY and pro price levels). */
  upkeep: UpkeepMode;
  existing: ExistingSurface;
}

/** 20 × 30 ft = 600 sq ft: the two-car worked example used by 3 of the 5 top calculator competitors. */
export const DRIVE_DEFAULT_INPUTS: DriveInputs = {
  length: 30,
  width: 20,
  climate: "freeze-thaw",
  region: "national",
  years: 20,
  upkeep: "diy",
  existing: "none",
};

/** Loose stone (gravel, gravel-filled grids), chip seal (tar and chip) and hard paved surfaces. */
export type Surface = "loose" | "chip" | "paved";

/** Upkeep event keys; the copy JSON has a label for each. */
export type EventKey =
  | "gravelTopUp"
  | "gravelRegrade"
  | "gridTopUp"
  | "tarChipReseal"
  | "chipRepair"
  | "sealcoat"
  | "crackFill"
  | "overlay"
  | "concreteSeal"
  | "stampedReseal"
  | "crackRepair"
  | "resand"
  | "relevel"
  | "permeableClean"
  | "replace";

interface EventSpec {
  key: Exclude<EventKey, "replace">;
  /** Recurring interval in years, or a single event once per surface life at this year. */
  every?: number;
  atYear?: number;
  perSqft?: Range;
  perJob?: Range;
  /** Share of the area treated (e.g. releveling a part of a paver driveway). */
  share?: number;
  /** Ceiling per job for perSqft pricing (hired gravel regrading on large drives). */
  jobCap?: Range;
  /** True when the job's cost or interval is a planning value (status pending); a binding pending jobCap also counts. */
  pending?: boolean;
  /** Skipped in a year in which one of these events falls (that bigger job does this one's work). */
  skipWith?: EventKey[];
}

export interface MaterialSpec {
  id: DriveMaterial;
  surface: Surface;
  /** Installed $/sq ft for a driveway, national (before the region factor). */
  perSqft: Range;
  /** Years of service before the surface is rebuilt in this climate; null = never rebuilt (re-chipped instead). */
  life: number | null;
  /** True when the climate life (rebuild timing) is a planning value. */
  lifePending?: boolean;
  /** Price per sq ft of a rebuild when it differs from perSqft in kind (gravel refresh); defaults to perSqft. */
  rebuildPerSqft?: Range;
  /** True when the rebuild price is a planning value. */
  rebuildPending?: boolean;
  removalPerSqft: Range | null;
  events: EventSpec[];
}

export interface EventResult {
  key: EventKey;
  every: number | null;
  count: number;
  /** Years (within the horizon) in which the event falls. */
  years: number[];
  /** Rebuild years inside the horizon after which this recurring job's schedule starts again (empty if none). */
  restartYears: number[];
  perEvent: Range;
  total: Range;
}

export interface MaterialResult {
  id: DriveMaterial;
  surface: Surface;
  perSqft: Range;
  /** Install plus tear-out of the existing surface. */
  upfront: Range;
  tearOut: Range;
  upkeep: Range;
  replacements: number;
  lifetime: Range;
  /** Typical running total for each horizon 0..DRIVE_MAX_YEARS (index y = cost of owning it for y years, inWindow rule). */
  cumulative: number[];
  events: EventResult[];
  life: number | null;
  lifeRange: Range;
  /** False for surfaces left out of the verdict (VERDICT_EXCLUDED). */
  ranked: boolean;
  /** Typical cost inside the horizon that rests on planning values (pending jobs, rebuilds with a pending life). */
  pendingCost: number;
}

export interface DriveResult {
  area: number;
  years: DriveHorizon;
  /** All surfaces: ranked ones sorted by typical lifetime cost over the horizon (cheapest first), then unranked ones. */
  rows: MaterialResult[];
  byId: Record<DriveMaterial, MaterialResult>;
  cheapestUpfront: DriveMaterial;
  cheapestLifetime: DriveMaterial;
  cheapestPavedUpfront: DriveMaterial;
  cheapestPaved: DriveMaterial;
  /** Cheapest typical total for each horizon (ranked surfaces only, like every winner field). */
  byHorizon: Record<DriveHorizon, DriveMaterial>;
  cheapestPavedByHorizon: Record<DriveHorizon, DriveMaterial>;
  /** First year the horizon winner's running total drops to or below the upfront winner's, or null. */
  crossYear: number | null;
  /** Same for the paved pair. */
  pavedCrossYear: number | null;
  /** Second-cheapest ranked surface over the horizon, its typical gap to the winner, and whether that is a close call (CLOSE_CALL rule). */
  runnerUp: DriveMaterial;
  gap: number;
  closeCall: boolean;
  pavedRunnerUp: DriveMaterial;
  pavedGap: number;
  pavedCloseCall: boolean;
}

/**
 * Close-call rule: the horizon winner's lead over the runner-up is a near tie when the gap is below
 * CLOSE_CALL_SHARE of the winner's total, or when it is below the planning-value (pending) cost inside either of
 * the two totals (a planning value alone could flip the order) AND at most CLOSE_CALL_PENDING_MAX_SHARE of the
 * winner's total (so a large lead is never called a near tie, however large the planning values are).
 * Default: 150 gap vs 5% of 6,210 = 310, so it is a close call.
 */
export const CLOSE_CALL_SHARE = 0.05;
export const CLOSE_CALL_PENDING_MAX_SHARE = 0.15;
export function isCloseCall(winner: MaterialResult, runnerUp: MaterialResult, years: number): boolean {
  const total = winner.cumulative[years];
  const gap = runnerUp.cumulative[years] - total;
  if (gap < CLOSE_CALL_SHARE * total) return true;
  return gap < Math.max(winner.pendingCost, runnerUp.pendingCost) && gap <= CLOSE_CALL_PENDING_MAX_SHARE * total;
}

const round = (n: number, d = 0) => Math.round(n * 10 ** d) / 10 ** d;
const mapRange = (r: Range, f: (n: number) => number): Range => ({ low: f(r.low), typical: f(r.typical), high: f(r.high) });
const addRange = (a: Range, b: Range): Range => ({ low: a.low + b.low, typical: a.typical + b.typical, high: a.high + b.high });
const ZERO: Range = { low: 0, typical: 0, high: 0 };
const two = (c: DriveClimate): TwoClimate => (c === "freeze-thaw" ? "freeze-thaw" : "mild");

const concrete = DRIVEWAY_MULTIPLIER.concrete.value;
const pavers = DRIVEWAY_MULTIPLIER.pavers.value;

/** Every surface's cost model in one climate. Reuses the patio-tool data for concrete and pavers. */
export function materialSpecs(climate: DriveClimate, upkeep: UpkeepMode = "diy"): MaterialSpec[] {
  const c2 = two(climate);
  const life = (m: DriveMaterial) => DRIVE_LIFE[m][climate].value || null;
  const regrade = GRAVEL_REGRADE[upkeep];
  const rechip = TARCHIP_RESEAL_YEARS[climate].value;
  type St = { status: "verified" | "pending" } | undefined;
  const pend = (...xs: St[]) => xs.some((x) => x?.status === "pending");
  const lifePending = (m: DriveMaterial) => DRIVE_LIFE[m][climate].status === "pending";
  const paverUpkeep: EventSpec[] = [
    { key: "resand", every: PAVER_RESAND_YEARS[c2].value, perSqft: PAVER_RESAND_PER_SQFT, pending: pend(PAVER_RESAND_YEARS[c2], PAVER_RESAND_PER_SQFT) },
    { key: "relevel", every: PAVER_RELEVEL_YEARS.value, perSqft: PAVER_RELEVEL_PER_SQFT, share: PAVER_RELEVEL_SHARE[c2].value, pending: pend(PAVER_RELEVEL_YEARS, PAVER_RELEVEL_PER_SQFT, PAVER_RELEVEL_SHARE[c2]) },
  ];
  return [
    {
      id: "gravel",
      surface: "loose",
      perSqft: DRIVE_INSTALLED.gravel,
      life: life("gravel"),
      lifePending: lifePending("gravel"),
      rebuildPerSqft: GRAVEL_REFRESH_PER_SQFT,
      rebuildPending: pend(GRAVEL_REFRESH_PER_SQFT),
      removalPerSqft: null,
      events: [
        { key: "gravelRegrade", every: GRAVEL_REGRADE_YEARS[climate].value, perJob: regrade.perJob, perSqft: regrade.perSqft, jobCap: regrade.jobCap, pending: pend(GRAVEL_REGRADE_YEARS[climate], regrade.perJob, regrade.perSqft) },
        { key: "gravelTopUp", every: GRAVEL_TOPUP_YEARS[climate].value, perSqft: GRAVEL_TOPUP_PER_SQFT[upkeep], pending: pend(GRAVEL_TOPUP_YEARS[climate], GRAVEL_TOPUP_PER_SQFT[upkeep]) },
      ],
    },
    {
      id: "grid-pavers",
      surface: "loose",
      perSqft: DRIVE_INSTALLED["grid-pavers"],
      life: life("grid-pavers"),
      lifePending: lifePending("grid-pavers"),
      removalPerSqft: UNIT_REMOVAL_PER_SQFT,
      events: [{ key: "gridTopUp", every: GRID_TOPUP_YEARS[climate].value, perSqft: GRID_TOPUP_PER_SQFT, pending: pend(GRID_TOPUP_YEARS[climate], GRID_TOPUP_PER_SQFT) }],
    },
    {
      id: "tar-and-chip",
      surface: "chip",
      perSqft: DRIVE_INSTALLED["tar-and-chip"],
      life: life("tar-and-chip"),
      lifePending: lifePending("tar-and-chip"),
      removalPerSqft: null,
      events: [
        ...(rechip ? [{ key: "tarChipReseal" as const, every: rechip, perSqft: TARCHIP_RESEAL_PER_SQFT, pending: pend(TARCHIP_RESEAL_YEARS[climate], TARCHIP_RESEAL_PER_SQFT) }] : []),
        { key: "chipRepair", every: TARCHIP_REPAIR_YEARS, perSqft: TARCHIP_REPAIR_PER_SQFT, pending: pend(TARCHIP_REPAIR_PER_SQFT), skipWith: ["tarChipReseal"] },
      ],
    },
    {
      id: "asphalt",
      surface: "paved",
      perSqft: DRIVE_INSTALLED.asphalt,
      life: life("asphalt"),
      lifePending: lifePending("asphalt"),
      removalPerSqft: ASPHALT_REMOVAL_PER_SQFT,
      events: [
        { key: "sealcoat", every: ASPHALT_SEALCOAT_YEARS[climate].value, perSqft: ASPHALT_SEALCOAT_PER_SQFT, pending: pend(ASPHALT_SEALCOAT_YEARS[climate], ASPHALT_SEALCOAT_PER_SQFT), skipWith: ["overlay"] },
        { key: "crackFill", every: ASPHALT_CRACKFILL_YEARS[climate].value, perJob: ASPHALT_CRACKFILL_JOB, pending: pend(ASPHALT_CRACKFILL_YEARS[climate], ASPHALT_CRACKFILL_JOB), skipWith: ["overlay"] },
        { key: "overlay", atYear: ASPHALT_OVERLAY_YEAR[climate].value, perSqft: ASPHALT_OVERLAY_PER_SQFT, pending: pend(ASPHALT_OVERLAY_YEAR[climate], ASPHALT_OVERLAY_PER_SQFT) },
      ],
    },
    {
      id: "plain-concrete",
      surface: "paved",
      perSqft: mapRange(INSTALLED["plain-concrete"], (n) => n * concrete),
      life: life("plain-concrete"),
      lifePending: lifePending("plain-concrete"),
      removalPerSqft: REMOVAL_PER_SQFT.concrete,
      events: [{ key: "concreteSeal", every: CONCRETE_SEAL_YEARS[climate].value, perSqft: CONCRETE_SEAL_PER_SQFT, pending: pend(CONCRETE_SEAL_YEARS[climate], CONCRETE_SEAL_PER_SQFT) }],
    },
    {
      id: "exposed-aggregate",
      surface: "paved",
      perSqft: mapRange(INSTALLED["exposed-aggregate"], (n) => n * concrete),
      life: life("exposed-aggregate"),
      lifePending: lifePending("exposed-aggregate"),
      removalPerSqft: REMOVAL_PER_SQFT.concrete,
      events: [{ key: "concreteSeal", every: EXPOSED_SEAL_YEARS[climate].value, perSqft: CONCRETE_SEAL_PER_SQFT, pending: pend(EXPOSED_SEAL_YEARS[climate], CONCRETE_SEAL_PER_SQFT) }],
    },
    {
      id: "stamped-concrete",
      surface: "paved",
      perSqft: mapRange(STAMPED_TIER.standard, (n) => n * concrete),
      life: life("stamped-concrete"),
      lifePending: lifePending("stamped-concrete"),
      removalPerSqft: REMOVAL_PER_SQFT.concrete,
      events: [
        { key: "stampedReseal", every: STAMPED_RESEAL_YEARS[c2].value, perSqft: STAMPED_RESEAL_PER_SQFT, pending: pend(STAMPED_RESEAL_YEARS[c2], STAMPED_RESEAL_PER_SQFT) },
        { key: "crackRepair", every: STAMPED_CRACK_REPAIR_YEARS[c2].value, perJob: STAMPED_CRACK_REPAIR_JOB, pending: pend(STAMPED_CRACK_REPAIR_YEARS[c2], STAMPED_CRACK_REPAIR_JOB) },
      ],
    },
    {
      id: "concrete-pavers",
      surface: "paved",
      perSqft: mapRange(INSTALLED["concrete-paver"], (n) => n * pavers),
      life: life("concrete-pavers"),
      lifePending: lifePending("concrete-pavers"),
      removalPerSqft: UNIT_REMOVAL_PER_SQFT,
      events: paverUpkeep,
    },
    {
      id: "permeable-pavers",
      surface: "paved",
      perSqft: DRIVE_INSTALLED["permeable-pavers"],
      life: life("permeable-pavers"),
      lifePending: lifePending("permeable-pavers"),
      removalPerSqft: UNIT_REMOVAL_PER_SQFT,
      events: [
        { key: "permeableClean", every: PERMEABLE_CLEAN_YEARS[climate].value, perJob: PERMEABLE_CLEAN_JOB, pending: pend(PERMEABLE_CLEAN_YEARS[climate], PERMEABLE_CLEAN_JOB) },
        { key: "relevel", every: PAVER_RELEVEL_YEARS.value, perSqft: PAVER_RELEVEL_PER_SQFT, share: PAVER_RELEVEL_SHARE[c2].value, pending: pend(PAVER_RELEVEL_YEARS, PAVER_RELEVEL_PER_SQFT, PAVER_RELEVEL_SHARE[c2]) },
      ],
    },
  ];
}

/** Same rounding as the paving engine: per-sq-ft rate to the cent, then × area. */
const installCost = (spec: MaterialSpec, area: number, region: number): Range => mapRange(spec.perSqft, (n) => round(round(n * region, 2) * area));

interface Dated {
  key: EventKey;
  year: number;
  cost: Range;
  every: number | null;
  pending: boolean;
}

/**
 * Lifecycle schedule up to DRIVE_MAX_YEARS. Event years are service boundaries: "year N" = after N years of
 * service. One rule for every event type (see inWindow): an event dated N buys service after year N, so it
 * counts only in horizons longer than N; a horizon of N years never pays for work due at its very end.
 * A surface installed in year 0 with life L is rebuilt (removal + new install) in year L, which starts the
 * next cycle (rebuilds at L, 2L, ...). Recurring upkeep falls every `every` years from the start of a cycle;
 * a job due in a rebuild year is skipped (the rebuild replaces it), and so is a job due in the year of a bigger
 * job that does its work (skipWith: no spot repair in a re-chip year, no crack filling or sealcoat in an overlay
 * year). Once-per-life events (asphalt overlay) fall at their year inside each cycle.
 */
export function schedule(spec: MaterialSpec, area: number, region: number): Dated[] {
  if (area <= 0) return [];
  const out: Dated[] = [];
  const cap = (r: Range, c?: Range): Range => (c ? { low: Math.min(r.low, round(c.low * region)), typical: Math.min(r.typical, round(c.typical * region)), high: Math.min(r.high, round(c.high * region)) } : r);
  // One rounding rule for every per-job cost (upkeep and rebuilds): quote-like figures (roundCost), so the
  // tables, the breakdown (n × job = total) and the running totals all use the same displayed job figure.
  const quote = (r: Range): Range => mapRange(r, roundCost);
  const job = (e: EventSpec): Range =>
    quote(e.perJob ? mapRange(e.perJob, (n) => round(n * region)) : cap(mapRange(e.perSqft ?? ZERO, (n) => round(n * area * (e.share ?? 1) * region)), e.jobCap));
  // A ceiling that binds on the typical value makes the job rest on it (the jobCap is a planning value).
  const pendingJob = (e: EventSpec) => !!e.pending || (!!e.jobCap && !e.perJob && round((e.perSqft?.typical ?? 0) * area * region) > round(e.jobCap.typical * region));
  const install = spec.rebuildPerSqft ? installCost({ ...spec, perSqft: spec.rebuildPerSqft }, area, region) : installCost(spec, area, region);
  const removal = spec.removalPerSqft ? mapRange(spec.removalPerSqft, (n) => round(n * area * region)) : ZERO;
  let start = 0;
  while (start < DRIVE_MAX_YEARS) {
    const end = spec.life === null ? Infinity : start + spec.life;
    const cycle = out.length;
    for (const e of spec.events) {
      if (e.every) {
        for (let y = start + e.every; y < end && y <= DRIVE_MAX_YEARS; y += e.every) out.push({ key: e.key, year: y, cost: job(e), every: e.every, pending: pendingJob(e) });
      } else if (e.atYear !== undefined) {
        const y = start + e.atYear;
        if (y < end && y <= DRIVE_MAX_YEARS) out.push({ key: e.key, year: y, cost: job(e), every: null, pending: pendingJob(e) });
      }
    }
    // Drop jobs that fall in the year of a bigger job that does their work (skipWith), within this cycle.
    const jobs = out.splice(cycle);
    const skip = (d: Dated) => !!spec.events.find((e) => e.key === d.key)?.skipWith?.some((k) => jobs.some((o) => o.key === k && o.year === d.year));
    out.push(...jobs.filter((d) => !skip(d)));
    if (end === Infinity || end > DRIVE_MAX_YEARS) break;
    out.push({ key: "replace", year: end, cost: quote(addRange(install, removal)), every: spec.life, pending: !!spec.lifePending || !!spec.rebuildPending });
    start = end;
  }
  return out.sort((a, b) => a.year - b.year);
}

/** True when an event dated `year` falls inside a horizon of `horizon` years (same rule for every event type). */
export const inWindow = (year: number, horizon: number) => year < horizon;

function materialResult(spec: MaterialSpec, area: number, years: number, region: number, tearOut: Range): MaterialResult {
  const perSqft = mapRange(spec.perSqft, (n) => round(n * region, 2));
  const upfront = addRange(installCost(spec, area, region), tearOut);
  const all = schedule(spec, area, region);
  const inHorizon = all.filter((d) => inWindow(d.year, years));
  const keys = [...new Set(all.map((d) => d.key)), ...spec.events.map((e) => e.key)];
  const events: EventResult[] = [...new Set(keys)].map((key) => {
    const ds = inHorizon.filter((d) => d.key === key);
    const any = all.find((d) => d.key === key);
    const specEvent = spec.events.find((e) => e.key === key);
    const perEvent = any?.cost ?? ZERO;
    return {
      key,
      every: key === "replace" ? spec.life : (specEvent?.every ?? null),
      count: ds.length,
      years: ds.map((d) => d.year),
      restartYears:
        key === "replace" || !ds.length
          ? []
          : inHorizon.filter((d) => d.key === "replace" && d.year > ds[0].year && d.year < ds[ds.length - 1].year).map((d) => d.year),
      perEvent,
      total: ds.reduce((s, d) => addRange(s, d.cost), ZERO),
    };
  });
  const upkeep = inHorizon.filter((d) => d.key !== "replace").reduce((s, d) => addRange(s, d.cost), ZERO);
  const replace = inHorizon.filter((d) => d.key === "replace").reduce((s, d) => addRange(s, d.cost), ZERO);
  const cumulative: number[] = [];
  for (let y = 0; y <= DRIVE_MAX_YEARS; y++) cumulative.push(upfront.typical + all.filter((d) => inWindow(d.year, y)).reduce((s, d) => s + d.cost.typical, 0));
  return {
    id: spec.id,
    surface: spec.surface,
    perSqft,
    upfront,
    tearOut,
    upkeep: addRange(upkeep, ZERO),
    replacements: inHorizon.filter((d) => d.key === "replace").length,
    lifetime: addRange(addRange(upfront, upkeep), replace),
    cumulative,
    events,
    life: spec.life,
    lifeRange: DRIVE_LIFE_RANGE[spec.id],
    ranked: !(spec.id in VERDICT_EXCLUDED),
    pendingCost: inHorizon.filter((d) => d.pending).reduce((s, d) => s + d.cost.typical, 0),
  };
}

/** Tear-out of the existing surface, per sq ft (national, before the region factor). */
export const TEAR_OUT_PER_SQFT: Record<Exclude<ExistingSurface, "none">, Range> = {
  asphalt: ASPHALT_REMOVAL_PER_SQFT,
  concrete: REMOVAL_PER_SQFT.concrete,
};

const minBy = <T>(xs: T[], f: (x: T) => number): T => xs.reduce((best, x) => (f(x) < f(best) ? x : best));

/** First year from which b's running total stays at or below a's through the horizon (null if b is dearer at the horizon). */
export function crossing(a: MaterialResult, b: MaterialResult, horizon: number = DRIVE_MAX_YEARS): number | null {
  if (a.id === b.id) return null;
  const end = Math.min(horizon, a.cumulative.length - 1, b.cumulative.length - 1);
  if (end < 1 || b.cumulative[end] > a.cumulative[end]) return null;
  let y = end;
  while (y > 1 && b.cumulative[y - 1] <= a.cumulative[y - 1]) y--;
  return y;
}

export function calculateDriveway(raw: DriveInputs): DriveResult {
  const input = { ...DRIVE_DEFAULT_INPUTS, ...raw, length: Math.max(0, raw.length || 0), width: Math.max(0, raw.width || 0) };
  const area = Math.min(round(input.length * input.width, 1), DRIVE_MAX_AREA_SQFT);
  const region = ((DRIVE_REGIONS as string[]).includes(input.region) ? REGION_MULTIPLIER[input.region] : REGION_MULTIPLIER.national).value;
  const tearOut = input.existing === "asphalt" || input.existing === "concrete" ? mapRange(TEAR_OUT_PER_SQFT[input.existing], (n) => round(n * area * region)) : ZERO;
  const all = materialSpecs(input.climate, input.upkeep)
    .map((s) => materialResult(s, area, input.years, region, tearOut))
    .sort((a, b) => a.lifetime.typical - b.lifetime.typical || a.upfront.typical - b.upfront.typical);
  const byId = Object.fromEntries(all.map((r) => [r.id, r])) as Record<DriveMaterial, MaterialResult>;
  const rows = all.filter((r) => r.ranked);
  const paved = rows.filter((r) => r.surface === "paved");
  const winner = (rs: MaterialResult[], years: number) => minBy(rs, (r) => (years === 0 ? r.upfront.typical : r.cumulative[years])).id;
  const byHorizon = Object.fromEntries(DRIVE_HORIZONS.map((h) => [h, winner(rows, h)])) as Record<DriveHorizon, DriveMaterial>;
  const cheapestPavedByHorizon = Object.fromEntries(DRIVE_HORIZONS.map((h) => [h, winner(paved, h)])) as Record<DriveHorizon, DriveMaterial>;
  const cheapestUpfront = winner(rows, 0);
  const cheapestPavedUpfront = winner(paved, 0);
  const cheapestLifetime = rows[0].id;
  const cheapestPaved = paved[0].id;
  return {
    area,
    years: input.years,
    // Ranked surfaces first (cheapest first), unranked ones after them.
    rows: [...rows, ...all.filter((r) => !r.ranked)],
    byId,
    cheapestUpfront,
    cheapestLifetime,
    cheapestPavedUpfront,
    cheapestPaved,
    byHorizon,
    cheapestPavedByHorizon,
    crossYear: crossing(byId[cheapestUpfront], byId[cheapestLifetime], input.years),
    pavedCrossYear: crossing(byId[cheapestPavedUpfront], byId[cheapestPaved], input.years),
    runnerUp: rows[1].id,
    gap: rows[1].lifetime.typical - rows[0].lifetime.typical,
    closeCall: area > 0 && isCloseCall(rows[0], rows[1], input.years),
    pavedRunnerUp: paved[1].id,
    pavedGap: paved[1].lifetime.typical - paved[0].lifetime.typical,
    pavedCloseCall: area > 0 && isCloseCall(paved[0], paved[1], input.years),
  };
}

/* ---------- URL params ---------- */

const PARAM_KEYS: Record<keyof DriveInputs, string> = { length: "l", width: "w", climate: "cl", region: "rg", years: "y", upkeep: "u", existing: "ex" };
/** Own-key allow-lists (never `in`, which also matches prototype keys such as toString). */
const ALLOWED = { climate: DRIVE_CLIMATES as string[], region: DRIVE_REGIONS as string[], upkeep: DRIVE_UPKEEP_MODES as string[], existing: DRIVE_EXISTING as string[] };
export const DRIVE_PARAM_KEYS = Object.values(PARAM_KEYS);

export function driveInputsFromParams(params: URLSearchParams, defaults: DriveInputs = DRIVE_DEFAULT_INPUTS): DriveInputs {
  const out: DriveInputs = { ...defaults };
  const get = (k: keyof DriveInputs) => params.get(PARAM_KEYS[k]);
  for (const k of ["length", "width"] as const) {
    const raw = get(k);
    const n = Number(raw);
    if (raw !== null && raw !== "" && Number.isFinite(n) && n > 0 && n <= DRIVE_MAX_SIDE_FT) out[k] = n;
  }
  // Sides over the area cap are kept as typed: calculateDriveway clamps the priced area, so the UI, the URL it
  // writes and a reload of that URL all show the same inputs and the same (capped) result.
  const cl = get("climate");
  if (cl && ALLOWED.climate.includes(cl)) out.climate = cl as DriveClimate;
  const rg = get("region");
  if (rg && ALLOWED.region.includes(rg)) out.region = rg as Region;
  const u = get("upkeep");
  if (u && ALLOWED.upkeep.includes(u)) out.upkeep = u as UpkeepMode;
  const ex = get("existing");
  if (ex && ALLOWED.existing.includes(ex)) out.existing = ex as ExistingSurface;
  const y = Number(get("years"));
  if ((DRIVE_HORIZONS as readonly number[]).includes(y)) out.years = y as DriveHorizon;
  return out;
}

export function driveParamsFromInputs(input: DriveInputs, defaults?: DriveInputs): URLSearchParams {
  const p = new URLSearchParams();
  for (const [k, short] of Object.entries(PARAM_KEYS) as [keyof DriveInputs, string][]) {
    if (defaults && defaults[k] === input[k]) continue;
    p.set(short, String(input[k]));
  }
  return p;
}

/** Lifespan range of concrete and pavers comes from the shared patio data; re-exported for tests. */
export const SHARED_LIFESPANS = LIFESPAN_YEARS;
