/**
 * Copy contract for /tools/driveway-cost-calculator.
 *
 * All published wording of the page, its tool, its widget and its /methodology rows lives in
 * driveway-cost-calculator.copy.json. That file is delivered whole by the writer model (see the
 * unwatermarked-copy skill) and must never be edited by hand. Until it is delivered, every value is
 * its own key path (placeholder mode). Numbers enter the copy as {{token}}:
 *  - static copy (title, intro, sections, tables, FAQs, tips, guides, methodology) uses DRIVEWAY_TOKENS
 *    from driveway-cost-calculator.ts, filled at build time;
 *  - runtime templates (ui.*, widget.*) use the per-key tokens in TEMPLATE_TOKENS, filled for the
 *    visitor's inputs.
 */
import type { Region } from "@/lib/tools/data/paving";
import type { DriveClimate, DriveMaterial, EventKey, ExistingSurface, UpkeepMode } from "@/lib/tools/driveway";

/** Existing surfaces that trigger a tear-out line (the inline form is only needed for these). */
export const TEAR_OUT_SURFACES = ["asphalt", "concrete"] as const;

export const SECTION_IDS = [
  "perSqft",
  "bySize",
  "cheapest",
  "asphaltVsConcrete",
  "byClimate",
  "upkeep",
  "byRegion",
  "alternatives",
  "costFactors",
  "buildSpecs",
  "diy",
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** Generated tables; each section body may place its table with {{table:<id>}} (otherwise it is appended). */
export const TABLE_FOR_SECTION: Record<SectionId, string> = {
  perSqft: "perSqft",
  bySize: "bySize",
  cheapest: "horizons",
  asphaltVsConcrete: "asphaltVsConcrete",
  byClimate: "byClimate",
  upkeep: "upkeep",
  byRegion: "byRegion",
  alternatives: "alternatives",
  costFactors: "costFactors",
  buildSpecs: "buildSpecs",
  diy: "diy",
};

/** Costs added on top of the driveway price (driveway premiums and region factors are already inside the prices). */
export const COST_FACTOR_IDS = ["removeAsphalt", "removeConcrete", "grading"] as const;
export type CostFactorId = (typeof COST_FACTOR_IDS)[number];

export const RELATED_GUIDE_PATHS = [
  "/blog/driveway/concrete-driveway-vs-asphalt",
  "/blog/driveway/concrete-driveway-cost",
  "/guides/concrete-driveway",
  "/blog/driveway/stamped-concrete-driveway-cost",
  "/blog/driveway/driveway-resurfacing",
  "/materials/concrete-pavers",
  "/materials/exposed-aggregate",
] as const;

export const METHODOLOGY_ROW_IDS = [
  "installedGravel",
  "installedTarChip",
  "installedGrid",
  "installedAsphalt",
  "installedPermeable",
  "lifeRange",
  "lifeClimate",
  "sealcoatCost",
  "sealcoatYears",
  "crackFillJob",
  "crackFillYears",
  "overlayCost",
  "overlayYear",
  "asphaltRemoval",
  "gravelTopUpCost",
  "gravelTopUpYears",
  "gravelRegradeJob",
  "gravelRegradeYears",
  "gravelRefreshYears",
  "tarChipResealCost",
  "tarChipResealYears",
  "tarChipRepairCost",
  "concreteSealCost",
  "concreteSealYears",
  "exposedSealYears",
  "permeableCleanCost",
  "permeableCleanYears",
  "relevelCost",
  "relevelShare",
  "relevelYears",
  "gridTopUpCost",
  "gridTopUpYears",
  "unitRemoval",
  "gradingCost",
  "millingsCost",
  "buildSpecs",
] as const;
export type MethodologyRowId = (typeof METHODOLOGY_ROW_IDS)[number];

export interface DrivewayCopy {
  /** <title> tag, no site suffix. */
  title: string;
  h1: string;
  /** /tools hub card and Related Tools blurb. */
  summary: string;
  metaDescription: string;
  /** Plain text (no HTML): the only text above the tool. */
  intro: string;
  tips: string[];
  sections: Record<SectionId, { heading: string; body: string }>;
  tables: {
    perSqft: { headers: string[] };
    bySize: { firstHeader: string; sizeHeader: string };
    horizons: { headers: string[] };
    asphaltVsConcrete: { headers: string[]; rowLabel: string };
    byClimate: { headers: string[] };
    upkeep: { headers: string[]; every: string; everyOne: string; once: string; after: string };
    byRegion: { headers: string[] };
    alternatives: { headers: string[]; millingsLabel: string };
    costFactors: { headers: string[]; rows: Record<CostFactorId, string> };
    buildSpecs: { headers: string[] };
    diy: { headers: string[]; rows: Record<DriveMaterial, string[]> };
  };
  faqs: { question: string; answer: string }[];
  relatedGuides: Record<(typeof RELATED_GUIDE_PATHS)[number], string>;
  ui: {
    projectHeading: string;
    units: { imperial: string; metric: string };
    inputs: { length: string; width: string; climate: string; region: string; years: string; upkeep: string; existing: string };
    climateOptions: Record<DriveClimate, string>;
    /** Mid-sentence form of the climate options (runtime token {{climate}} in sentence templates). */
    climateInline: Record<DriveClimate, string>;
    climateHints: Record<DriveClimate, string>;
    upkeepOptions: Record<UpkeepMode, string>;
    /** Mid-sentence form of the gravel-upkeep options (token {{upkeep}} in close-call templates). */
    upkeepInline: Record<UpkeepMode, string>;
    upkeepHint: string;
    existingOptions: Record<ExistingSurface, string>;
    /** Mid-sentence form of the existing-surface options that have a tear-out. */
    existingInline: Record<(typeof TEAR_OUT_SURFACES)[number], string>;
    regionOptions: Record<Region, string>;
    yearsOption: string;
    calculate: string;
    materials: Record<DriveMaterial, { label: string; name: string; note: string }>;
    events: Record<EventKey, string>;
    result: { eyebrow: string; cheapestHorizon: string; cheapestUpfront: string; sameWinner: string; close: string; cheapestPaved: string; pavedClose: string; tearOut: string; empty: string };
    verdict: { heading: string; same: string; flip: string; flipNoCross: string; close: string; pavedSame: string; pavedFlip: string; pavedClose: string; empty: string };
    compareTable: { heading: string; material: string; perSqft: string; upfront: string; lifetime: string; life: string; notRanked: string };
    lifeYears: string;
    lifeOngoing: string;
    chart: { heading: string; upfront: string; upkeep: string; replace: string; note: string };
    running: { heading: string; material: string; install: string; year: string };
    breakdown: {
      heading: string;
      every: string;
      everyOne: string;
      everySingle: string;
      once: string;
      replace: string;
      replaceSingle: string;
      restart: string;
      restartOne: string;
      none: string;
    };
    cta: string;
    slabcalcNote: string;
    dataBasis: string;
    copyText: { header: string; project: string; line: string; cheapest: string; paved: string; footer: string };
  };
  widget: { heading: string; length: string; width: string; submit: string; teaser: string; teaserClose: string; handoff: string };
  methodology: {
    title: string;
    rows: Record<MethodologyRowId, string>;
    /** Value formats used inside methodology row values ({{n}} = number, {{value}} = formatted amount). */
    units: { years: string; yearsOne: string; every: string; everyOne: string; typical: string; perPass: string; perVisit: string; cap: string; pending: string };
  };
}

/** Tokens each runtime template may use. Keys are JSON key paths; "*" matches one path segment. */
export const TEMPLATE_TOKENS: Record<string, string[]> = {
  "tables.bySize.sizeHeader": ["size", "length", "width", "area"],
  "tables.asphaltVsConcrete.rowLabel": ["climate", "years"],
  "tables.upkeep.every": ["every"],
  "tables.upkeep.everyOne": ["every"],
  "tables.upkeep.once": ["year"],
  "tables.upkeep.after": ["life"],
  "ui.yearsOption": ["years"],
  "ui.materials.*.note": ["life", "lifeRange"],
  "ui.result.eyebrow": ["area", "unit"],
  "ui.result.cheapestHorizon": ["name", "years", "lifetime"],
  "ui.result.cheapestUpfront": ["name", "upfront"],
  "ui.result.sameWinner": ["name", "years", "upfront", "lifetime"],
  "ui.result.cheapestPaved": ["name", "years", "upfront", "lifetime"],
  "ui.result.close": ["name", "runnerUp", "years", "upfront", "lifetime", "gap", "upkeep"],
  "ui.result.pavedClose": ["name", "runnerUp", "years", "upfront", "lifetime", "gap"],
  "ui.verdict.close": ["name", "runnerUp", "upfrontName", "years", "gap", "upkeep"],
  "ui.verdict.pavedClose": ["name", "runnerUp", "upfrontName", "years", "gap"],
  "ui.result.tearOut": ["existing", "cost"],
  "ui.verdict.same": ["name", "years", "runnerUp", "gap"],
  "ui.verdict.flip": ["upfrontName", "horizonName", "years", "crossYear", "gap"],
  "ui.verdict.flipNoCross": ["upfrontName", "horizonName", "years", "gap"],
  "ui.verdict.pavedSame": ["name", "years", "runnerUp", "gap"],
  "ui.verdict.pavedFlip": ["upfrontName", "horizonName", "years", "crossYear", "gap"],
  "ui.compareTable.lifetime": ["years"],
  "ui.lifeYears": ["life"],
  "ui.chart.heading": ["years"],
  "ui.running.year": ["year"],
  "ui.breakdown.heading": ["years"],
  "ui.breakdown.every": ["event", "every", "count", "when", "cost", "total"],
  "ui.breakdown.everyOne": ["event", "every", "count", "when", "cost", "total"],
  "ui.breakdown.once": ["event", "count", "when", "cost", "total"],
  "ui.breakdown.replace": ["event", "life", "count", "when", "cost", "total"],
  "ui.breakdown.replaceSingle": ["event", "life", "count", "when", "cost", "total"],
  "ui.breakdown.everySingle": ["event", "every", "count", "when", "cost", "total"],
  "ui.breakdown.restart": ["restartYears"],
  "ui.breakdown.restartOne": ["restartYear"],
  "ui.slabcalcNote": ["slabcalcUrl"],
  "ui.dataBasis": ["YEAR"],
  "ui.copyText.header": ["date"],
  "ui.copyText.project": ["size", "region", "climate", "years", "upkeep", "existing"],
  "ui.copyText.line": ["material", "upfront", "rate", "years", "lifetime"],
  "ui.copyText.cheapest": ["upfrontName", "horizonName", "years"],
  "ui.copyText.paved": ["name", "years"],
  "ui.copyText.footer": ["url"],
  "widget.teaser": ["size", "length", "width", "upfrontName", "upfront", "horizonName", "years", "lifetime", "climate", "upkeep"],
  "widget.teaserClose": ["size", "length", "width", "upfrontName", "upfront", "horizonName", "runnerUp", "years", "lifetime", "gap", "climate", "upkeep"],
  "methodology.units.years": ["n"],
  "methodology.units.yearsOne": ["n"],
  "methodology.units.every": ["n"],
  "methodology.units.everyOne": ["n"],
  "methodology.units.typical": ["value"],
  "methodology.units.cap": ["value"],
};

/** Allowed runtime tokens for a key path, or null when the key is static copy (DRIVEWAY_TOKENS apply). */
export function templateTokensFor(path: string): string[] | null {
  for (const [pattern, tokens] of Object.entries(TEMPLATE_TOKENS)) {
    const re = new RegExp(`^${pattern.replace(/\./g, "\\.").replace(/\*/g, "[^.]+")}$`);
    if (re.test(path)) return tokens;
  }
  return path.startsWith("ui.") || path.startsWith("widget.") ? [] : null;
}

export const TOKEN_RE = /\{\{([^}]+)\}\}/g;

/** Text before a token that puts the token at a sentence start: nothing, or a full stop/!/? plus space. */
const SENTENCE_START = /(^|[.!?]\s+)$/;
/** Abbreviations whose full stop does not end a sentence. */
const NOT_SENTENCE_END = /\b(e\.g|i\.e|vs|approx)\.\s+$/i;

/**
 * Rendering rule: a token value that starts with a lowercase letter (e.g. a material name) is capitalised
 * when it opens the string or follows ". " (also "! " / "? "). Writer text is never changed; URLs stay as is.
 */
export function capitalizeAtSentenceStart(value: string, before: string): string {
  if (!/^[a-z]/.test(value) || /^(https?:|www\.)/.test(value)) return value;
  if (!SENTENCE_START.test(before) || NOT_SENTENCE_END.test(before)) return value;
  return value[0].toUpperCase() + value.slice(1);
}

/** Fill {{tokens}}; an unknown token throws so a broken copy file fails the build. */
export function fillTokens(s: string, values: Record<string, string>, where = "copy"): string {
  let out = "";
  let last = 0;
  for (const m of s.matchAll(TOKEN_RE)) {
    const k = m[1];
    const v = values[k];
    if (v === undefined) throw new Error(`driveway copy: unknown token {{${k}}} in ${where}`);
    out += s.slice(last, m.index);
    out += capitalizeAtSentenceStart(v, out);
    last = m.index! + m[0].length;
  }
  return out + s.slice(last);
}

/** True while the JSON still holds key-path placeholders (before the writer's file is installed). */
export const isPlaceholderCopy = (copy: DrivewayCopy) => copy.title === "title";

/** Every string in the copy with its key path. */
export function walkStrings(v: unknown, path = "", out: [string, string][] = []): [string, string][] {
  if (typeof v === "string") out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => walkStrings(x, path ? `${path}.${i}` : String(i), out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walkStrings(x, path ? `${path}.${k}` : k, out);
  return out;
}

/**
 * Structural check against the DrivewayCopy interface (the JSON is not type-checked by tsc beyond its
 * inferred shape). Returns a list of problems; empty = valid.
 */
export function copyShapeErrors(
  json: unknown,
  expect: {
    materials: readonly string[];
    climates: readonly string[];
    regions: readonly string[];
    events: readonly string[];
    upkeepModes: readonly string[];
    existing: readonly string[];
  },
): string[] {
  const errs: string[] = [];
  const obj = (v: unknown, p: string): Record<string, unknown> | null => {
    if (!v || typeof v !== "object" || Array.isArray(v)) {
      errs.push(`${p}: expected object`);
      return null;
    }
    return v as Record<string, unknown>;
  };
  const str = (v: unknown, p: string) => {
    if (typeof v !== "string" || v.trim() === "") errs.push(`${p}: expected non-empty string`);
  };
  const strArr = (v: unknown, p: string, min = 1) => {
    if (!Array.isArray(v) || v.length < min) errs.push(`${p}: expected array (≥${min})`);
    else v.forEach((x, i) => str(x, `${p}.${i}`));
  };
  const keys = (v: unknown, p: string, ks: readonly string[], each: (x: unknown, p: string) => void) => {
    const o = obj(v, p);
    if (!o) return;
    for (const k of ks) each(o[k], `${p}.${k}`);
    for (const k of Object.keys(o)) if (!ks.includes(k)) errs.push(`${p}.${k}: unexpected key`);
  };

  const c = obj(json, "copy");
  if (!c) return errs;
  for (const k of ["title", "h1", "summary", "metaDescription", "intro"]) str(c[k], k);
  strArr(c.tips, "tips", 5);
  if (Array.isArray(c.tips) && c.tips.length !== 5) errs.push("tips: expected exactly 5");
  keys(c.sections, "sections", SECTION_IDS, (v, p) => keys(v, p, ["heading", "body"], str));
  const t = obj(c.tables, "tables");
  if (t) {
    const headers = (p: string, n: number) => {
      const o = obj(t[p], `tables.${p}`);
      if (!o) return null;
      strArr(o.headers, `tables.${p}.headers`, n);
      if (Array.isArray(o.headers) && o.headers.length !== n) errs.push(`tables.${p}.headers: expected ${n} headers`);
      return o;
    };
    headers("perSqft", 4);
    keys(t.bySize, "tables.bySize", ["firstHeader", "sizeHeader"], str);
    headers("horizons", 5);
    const avc = headers("asphaltVsConcrete", 5);
    if (avc) str(avc.rowLabel, "tables.asphaltVsConcrete.rowLabel");
    headers("byClimate", 4);
    const up = headers("upkeep", 6);
    if (up) {
      str(up.after, "tables.upkeep.after");
      str(up.every, "tables.upkeep.every");
      str(up.everyOne, "tables.upkeep.everyOne");
      str(up.once, "tables.upkeep.once");
    }
    headers("byRegion", 6);
    const alt = headers("alternatives", 5);
    if (alt) str(alt.millingsLabel, "tables.alternatives.millingsLabel");
    const cf = headers("costFactors", 2);
    if (cf) keys(cf.rows, "tables.costFactors.rows", COST_FACTOR_IDS, str);
    headers("buildSpecs", 3);
    const diy = headers("diy", 3);
    if (diy) keys(diy.rows, "tables.diy.rows", expect.materials, (v, p) => {
      strArr(v, p, 2);
      if (Array.isArray(v) && v.length !== 2) errs.push(`${p}: expected 2 cells`);
    });
    for (const k of Object.keys(t)) if (!Object.keys(TABLE_FOR_SECTION).map((s) => TABLE_FOR_SECTION[s as SectionId]).includes(k)) errs.push(`tables.${k}: unexpected key`);
  }
  if (!Array.isArray(c.faqs) || c.faqs.length < 5 || c.faqs.length > 7) errs.push("faqs: expected 5–7 items");
  else c.faqs.forEach((f, i) => keys(f, `faqs.${i}`, ["question", "answer"], str));
  keys(c.relatedGuides, "relatedGuides", RELATED_GUIDE_PATHS, str);

  const u = obj(c.ui, "ui");
  if (u) {
    const flat = (p: string, ks: readonly string[]) => keys(u[p], `ui.${p}`, ks, str);
    for (const k of ["projectHeading", "yearsOption", "calculate", "lifeYears", "lifeOngoing", "cta", "slabcalcNote", "dataBasis", "upkeepHint"]) str(u[k], `ui.${k}`);
    flat("units", ["imperial", "metric"]);
    flat("inputs", ["length", "width", "climate", "region", "years", "upkeep", "existing"]);
    flat("climateOptions", expect.climates);
    flat("climateInline", expect.climates);
    flat("climateHints", expect.climates);
    flat("upkeepOptions", expect.upkeepModes);
    flat("upkeepInline", expect.upkeepModes);
    flat("existingOptions", expect.existing);
    flat("existingInline", TEAR_OUT_SURFACES);
    flat("regionOptions", expect.regions);
    keys(u.materials, "ui.materials", expect.materials, (v, p) => keys(v, p, ["label", "name", "note"], str));
    flat("events", expect.events);
    flat("result", ["eyebrow", "cheapestHorizon", "cheapestUpfront", "sameWinner", "close", "cheapestPaved", "pavedClose", "tearOut", "empty"]);
    flat("verdict", ["heading", "same", "flip", "flipNoCross", "close", "pavedSame", "pavedFlip", "pavedClose", "empty"]);
    flat("compareTable", ["heading", "material", "perSqft", "upfront", "lifetime", "life", "notRanked"]);
    flat("chart", ["heading", "upfront", "upkeep", "replace", "note"]);
    flat("running", ["heading", "material", "install", "year"]);
    flat("breakdown", ["heading", "every", "everyOne", "everySingle", "once", "replace", "replaceSingle", "restart", "restartOne", "none"]);
    flat("copyText", ["header", "project", "line", "cheapest", "paved", "footer"]);
    const known = ["projectHeading", "yearsOption", "calculate", "lifeYears", "lifeOngoing", "cta", "slabcalcNote", "dataBasis", "upkeepHint", "units", "inputs", "climateOptions", "climateInline", "climateHints", "upkeepOptions", "upkeepInline", "existingOptions", "existingInline", "regionOptions", "materials", "events", "result", "verdict", "compareTable", "chart", "running", "breakdown", "copyText"];
    for (const k of Object.keys(u)) if (!known.includes(k)) errs.push(`ui.${k}: unexpected key`);
  }
  keys(c.widget, "widget", ["heading", "length", "width", "submit", "teaser", "teaserClose", "handoff"], str);
  const m = obj(c.methodology, "methodology");
  if (m) {
    str(m.title, "methodology.title");
    keys(m.rows, "methodology.rows", METHODOLOGY_ROW_IDS, str);
    keys(m.units, "methodology.units", ["years", "yearsOne", "every", "everyOne", "typical", "perPass", "perVisit", "cap", "pending"], str);
    for (const k of Object.keys(m)) if (!["title", "rows", "units"].includes(k)) errs.push(`methodology.${k}: unexpected key`);
  }
  const top = ["title", "h1", "summary", "metaDescription", "intro", "tips", "sections", "tables", "faqs", "relatedGuides", "ui", "widget", "methodology"];
  for (const k of Object.keys(c)) if (!top.includes(k)) errs.push(`${k}: unexpected key`);
  return errs;
}
