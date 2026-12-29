// Driveway surfaces not covered by ./paving.ts and ./lifetime.ts: installed cost of gravel, tar and chip,
// asphalt, permeable pavers and plastic grid pavers; lifespans by climate; upkeep and resurfacing.
// Concrete, stamped, exposed aggregate and concrete pavers reuse INSTALLED × DRIVEWAY_MULTIPLIER and the
// lifetime.ts upkeep data. Same pattern as ./paving.ts: every number carries its sources; /methodology renders it.
// Pages fetched 2026-12-29 (quotes in _planning/tools-2026-11/driveway-cost-calculator/spec.md and the copy run's facts.md).
// homeguide.com, fixr.com, angi.com, homeadvisor.com refused automated fetches that day; figures that only
// appeared in their search snippets are marked "pending".
// Status "pending" = editorial planning value (e.g. a climate split inside a published range) or snippet-only.
import type { Source, SourcedRange, SourcedValue } from "./paving";
import { LIFESPAN_YEARS } from "./lifetime";

const S = {
  lsGravel: { label: "LawnStarter: gravel driveway cost", url: "https://www.lawnstarter.com/blog/cost/gravel-driveway-price", date: "2026-10-05" },
  icGravel: { label: "Inch Calculator: gravel driveway cost guide", url: "https://www.inchcalculator.com/gravel-driveway-cost/", date: "2023-08-21" },
  bvGravel: { label: "Bob Vila: gravel driveway cost", url: "https://www.bobvila.com/articles/gravel-driveway-cost/", date: "2022-07-29" },
  hbaGravel: { label: "HomeBuild Atlas: gravel driveway cost", url: "https://homebuildatlas.com/articles/gravel-driveway-cost/", date: "2026-11-03" },
  hdGravelLife: { label: "House Digest: average lifespan of a gravel driveway", url: "https://www.housedigest.com/2166412/average-lifespan-gravel-driveway/", date: "2026-05-11" },
  chGravelUpkeep: { label: "CalculatedHome: gravel driveway maintenance cost", url: "https://www.calculatedhome.com/exterior/gravel-driveway-maintenance-cost", date: "2026" },
  hunkerGravelUpkeep: { label: "Hunker: gravel driveway costs after installation", url: "https://www.hunker.com/2271383/gravel-driveways-maintenance-costs-after-installation/", date: "2026-10-01" },
  gacTarChip: { label: "GetAsphaltCalculator: tar and chip driveway (cites HomeGuide, Angi)", url: "https://getasphaltcalculator.com/blog/tar-and-chip-driveway/", date: "2026-10-28" },
  hunkerTarChip: { label: "Hunker: tar-and-chip driveways", url: "https://www.hunker.com/2235735/tar-and-chip-asphalt-driveways-cheaper-alternative/", date: "2026-08-18" },
  asphaproChip: { label: "AsphaPro: chip seal vs asphalt driveway cost", url: "https://asphapro.com/blog/chip-seal-vs-asphalt-driveway-cost.html", date: "2026-04-12" },
  cbrooks: { label: "C. Brooks Paving: asphalt vs concrete vs chip seal", url: "https://cbrookspaving.com/asphalt-vs-concrete-vs-chip-seal/", date: "2026-10-10" },
  icPaverDriveway: { label: "Inch Calculator: paver driveway cost guide (asphalt, stamped, pavers compared)", url: "https://www.inchcalculator.com/paver-driveway-cost-guide/", date: "2023-08-21" },
  bvAsphaltVsConcrete: { label: "Bob Vila: asphalt driveway cost vs concrete", url: "https://www.bobvila.com/articles/asphalt-driveway-cost-vs-concrete/", date: "2024-06-26" },
  bvConcreteVsAsphalt: { label: "Bob Vila: concrete vs asphalt driveways", url: "https://www.bobvila.com/articles/concrete-vs-asphalt-driveways", date: "2020-09-28" },
  usecalcproAvc: { label: "UseCalcPro: asphalt vs concrete driveway cost", url: "https://usecalcpro.com/blog/asphalt-vs-concrete-driveway-cost-2026", date: "2026-12-25" },
  redfinTypes: { label: "Redfin: types of driveway materials", url: "https://www.redfin.com/blog/types-of-driveway-materials/", date: "2026-06-17" },
  truegridOptions: { label: "TRUEGRID: driveway paving options (manufacturer)", url: "https://www.truegridpaver.com/driveway-paving-options/", date: "2026" },
  truegridBudget: { label: "TRUEGRID: budget driveway ideas (manufacturer)", url: "https://www.truegridpaver.com/budget-driveway-ideas/", date: "2026" },
  truegridFaq: { label: "TRUEGRID: FAQ (manufacturer)", url: "https://www.truegridpaver.com/faq/", date: "2026" },
  remodelPerYear: { label: "RemodelCostCalc: cheapest driveway options by cost per year", url: "https://remodelcostcalc.com/blog/cheapest-driveway-options-cost-per-year.html", date: "2026-02" },
  ccDriveway: { label: "ConcreteCalculate: concrete driveway cost", url: "https://concretecalculate.com/concrete-driveway-cost/", date: "2026-05-02" },
  ccVsPavers: { label: "ConcreteCalculate: concrete vs paver driveway", url: "https://concretecalculate.com/concrete-driveway-vs-paver-driveway/", date: "2026-05-29" },
  cmyFinishes: { label: "CostMyYard: concrete driveway finishes", url: "https://costmyyard.com/guides/concrete-driveway-finishes/", date: "2026-09" },
  epaPermeable: { label: "EPA NPDES BMP fact sheet: permeable pavements (PDF)", url: "https://www.epa.gov/system/files/documents/2021-11/bmp-permeable-pavements.pdf", date: "2021-12" },
  myrainplan: { label: "MyRainPlan: permeable pavers cost", url: "https://myrainplan.com/blog/permeable-pavers-cost/", date: "2026-05-06" },
  bvPermeable: { label: "Bob Vila: permeable pavers cost", url: "https://www.bobvila.com/articles/permeable-pavers-cost", date: "2024-04-30" },
  tamura: { label: "Tamura Designs: permeable driveway options", url: "https://tamuradesigns.com/permeable-driveway-options/", date: "2025-06-22" },
  unilockPermeable: { label: "Unilock: permeable paver maintenance guide (PDF)", url: "https://unilock.com/wp-content/uploads/sites/3/2022/09/Permeable-Paver-Maintenance-Guide-Unilock.pdf", date: "2022-09" },
  belgardPicp: { label: "Belgard: PICP operation and maintenance manual (PDF)", url: "https://www.belgardcommercial.com/wp-content/uploads/2023/09/PICP-OM-Manual_WEB.pdf", date: "2023-09" },
  stormwaterPicp: { label: "Stormwater Solutions: maintenance guidelines for PICP", url: "https://www.stormwater.com/home/article/13021316/maintenance-guidelines-for-permeable-interlocking-concrete-pavement-systems", date: "2016-01-07" },
  hgPermeableSnippet: { label: "HomeGuide: permeable pavers cost (search snippet only; page refused automated fetch)", url: "https://homeguide.com/costs/permeable-pavers-cost", date: "2026-12-29" },
  icSeal: { label: "Inch Calculator: cost to seal an asphalt driveway", url: "https://www.inchcalculator.com/cost-to-seal-asphalt-driveway/", date: "2023-07-18" },
  lsSealing: { label: "LawnStarter: driveway sealing cost", url: "https://www.lawnstarter.com/blog/cost/driveway-sealing-price/", date: "2026-10-09" },
  uhcSealing: { label: "US Home Costs: driveway sealing cost", url: "https://ushomecosts.com/guides/driveway-sealing", date: "2026-10-27" },
  honestResurfacing: { label: "The Honest Reviewers: driveway resurfacing cost", url: "https://www.thehonestreviewers.com/driveway-resurfacing-cost/", date: "2026-11-25" },
  asphaproResurfacing: { label: "AsphaPro: driveway resurfacing cost", url: "https://asphapro.com/blog/driveway-resurfacing-cost.html", date: "2026-12" },
  dcgRemoval: { label: "DrivewayCostGuide: driveway removal cost", url: "https://drivewaycostguide.com/driveway-removal-cost/", date: "2026" },
  dropcurbRemoval: { label: "Dropcurb: driveway removal cost (cites Angi, Forbes)", url: "https://dropcurb.com/blog/driveway-removal-cost", date: "2026-04-04" },
} satisfies Record<string, Source>;

export const DRIVEWAY_SOURCES: Source[] = Object.values(S);

export type DriveClimate = "freeze-thaw" | "hot" | "mild";

export type DriveMaterial =
  | "gravel"
  | "grid-pavers"
  | "tar-and-chip"
  | "asphalt"
  | "plain-concrete"
  | "exposed-aggregate"
  | "stamped-concrete"
  | "concrete-pavers"
  | "permeable-pavers";

export const DRIVE_MATERIALS: DriveMaterial[] = [
  "gravel",
  "grid-pavers",
  "tar-and-chip",
  "asphalt",
  "plain-concrete",
  "exposed-aggregate",
  "stamped-concrete",
  "concrete-pavers",
  "permeable-pavers",
];

/** Installed cost per sq ft for a residential driveway, U.S. national (surfaces not in INSTALLED). */
export const DRIVE_INSTALLED: Record<"gravel" | "tar-and-chip" | "asphalt" | "permeable-pavers" | "grid-pavers", SourcedRange> = {
  gravel: {
    low: 1, typical: 2, high: 3, status: "verified",
    sources: [S.lsGravel, S.icGravel, S.bvGravel],
    note: "LawnStarter and Inch Calculator: $1–3 per sq ft; Bob Vila: $1.25–1.80 for installation. HomeBuild Atlas ($2–10) is an outlier and not used.",
  },
  "tar-and-chip": {
    low: 2, typical: 3.25, high: 5, status: "verified",
    sources: [S.gacTarChip, S.hunkerTarChip, S.asphaproChip, S.cbrooks],
    note: "All four: $2–5 per sq ft installed; AsphaPro's 600 sq ft example averages $3.25.",
  },
  asphalt: {
    low: 5, typical: 8, high: 12, status: "verified",
    sources: [S.usecalcproAvc, S.bvAsphaltVsConcrete, S.icPaverDriveway, S.redfinTypes, S.cbrooks],
    note: "UseCalcPro $5–12 (2026); Bob Vila $5–15; Inch Calculator $7–13; Redfin $7–15; C. Brooks Paving (TX) $4–8.",
  },
  "permeable-pavers": {
    low: 12, typical: 20, high: 30, status: "verified",
    sources: [S.myrainplan, S.bvPermeable, S.redfinTypes, S.epaPermeable],
    note: "Permeable interlocking concrete pavers: MyRainPlan $15–30; Bob Vila $10–40; Redfin $10–45; EPA $7–14 (2013 construction data, dated). Range = where the current sources overlap.",
  },
  "grid-pavers": {
    low: 4, typical: 7, high: 12, status: "verified",
    sources: [S.myrainplan, S.bvPermeable, S.truegridBudget],
    note: "Plastic grid pavers filled with gravel or grass: MyRainPlan $5–12 installed; Bob Vila $5–10 plus labor; TRUEGRID: the grid adds $2–4 to a $1–3 gravel build.",
  },
};

/** Published lifespan range per surface, years (shown as the range; the model uses DRIVE_LIFE). */
export const DRIVE_LIFE_RANGE: Record<DriveMaterial, SourcedRange> = {
  gravel: { low: 10, typical: 15, high: 100, status: "verified", sources: [S.hdGravelLife, S.lsGravel], note: "House Digest: 10–15 years; LawnStarter: up to 100 years with maintenance. Kept indefinitely by topping up, so the model never replaces it." },
  "grid-pavers": { low: 15, typical: 25, high: 60, status: "verified", sources: [S.tamura, S.truegridFaq], note: "Tamura Designs: 15–25 years; TRUEGRID (manufacturer claim): 25–60+." },
  "tar-and-chip": { low: 7, typical: 10, high: 15, status: "verified", sources: [S.gacTarChip, S.asphaproChip, S.hunkerTarChip, S.cbrooks], note: "Single seal 7–10 years, double seal 12–15 (GetAsphaltCalculator); 7–10 before reapplication (AsphaPro, C. Brooks); 10–15 (Hunker). The base stays; the model re-chips instead of replacing." },
  asphalt: { low: 15, typical: 20, high: 30, status: "verified", sources: [S.bvConcreteVsAsphalt, S.truegridOptions, S.asphaproChip, S.remodelPerYear], note: "Bob Vila 20–30; TRUEGRID 15–30; AsphaPro 15–20 with sealcoating; RemodelCostCalc 15–25." },
  "plain-concrete": { low: 25, typical: 30, high: 40, status: "verified", sources: [S.bvConcreteVsAsphalt, S.truegridOptions, S.ccVsPavers], note: "Bob Vila 30–40; TRUEGRID 25–50; ConcreteCalculate 25–30 in most U.S. climates." },
  "exposed-aggregate": { low: 30, typical: 35, high: 50, status: "verified", sources: [S.cmyFinishes, S.ccDriveway], note: "CostMyYard 30–50 (same as broom finish); ConcreteCalculate 30–40." },
  "stamped-concrete": LIFESPAN_YEARS.stamped,
  "concrete-pavers": LIFESPAN_YEARS.pavers,
  "permeable-pavers": { low: 20, typical: 25, high: 30, status: "verified", sources: [S.myrainplan, S.tamura], note: "MyRainPlan: 20–30 years when maintained; Tamura Designs: 30+ when properly installed." },
};

const v = (value: number, status: "verified" | "pending", sources: Source[], note?: string): SourcedValue => ({ value, status, sources, note });
const PENDING_CLIMATE = "Planning value inside the published range; no source gives a climate-specific number.";

/**
 * Years of service before full replacement (removal + new install) in each climate; null = never replaced
 * (gravel is topped up, tar and chip is re-chipped over its base). Climate splits are planning values.
 */
export const DRIVE_LIFE: Record<DriveMaterial, Record<DriveClimate, SourcedValue>> = {
  gravel: { "freeze-thaw": v(0, "verified", [S.lsGravel]), hot: v(0, "verified", [S.lsGravel]), mild: v(0, "verified", [S.lsGravel]) },
  "grid-pavers": {
    "freeze-thaw": v(25, "pending", [S.tamura, S.truegridFaq], `${PENDING_CLIMATE} Middle of 15–60.`),
    hot: v(25, "pending", [S.tamura, S.truegridFaq], PENDING_CLIMATE),
    mild: v(25, "pending", [S.tamura, S.truegridFaq], PENDING_CLIMATE),
  },
  "tar-and-chip": { "freeze-thaw": v(0, "verified", [S.gacTarChip]), hot: v(0, "verified", [S.gacTarChip]), mild: v(0, "verified", [S.gacTarChip]) },
  asphalt: {
    "freeze-thaw": v(25, "pending", [S.bvAsphaltVsConcrete, S.asphaproResurfacing, S.honestResurfacing], `${PENDING_CLIMATE} 15–20 years with sealcoating (AsphaPro) plus an overlay at year 12 that lasts 10–15 (The Honest Reviewers). Bob Vila: asphalt can have a shortened lifespan in colder climates.`),
    hot: v(22, "pending", [S.truegridOptions, S.bvConcreteVsAsphalt, S.honestResurfacing], `${PENDING_CLIMATE} Softening and bleeding in warm climates (TRUEGRID); overlay at year 11.`),
    mild: v(28, "pending", [S.bvConcreteVsAsphalt, S.honestResurfacing], `${PENDING_CLIMATE} Bob Vila: 20–30 years in a suitable climate; overlay at year 14.`),
  },
  "plain-concrete": {
    "freeze-thaw": v(30, "pending", [S.bvAsphaltVsConcrete, S.bvConcreteVsAsphalt], `${PENDING_CLIMATE} Bob Vila: concrete is prone to cracking in colder climates and deicing salt can pit it.`),
    hot: v(35, "pending", [S.bvConcreteVsAsphalt], PENDING_CLIMATE),
    mild: v(40, "pending", [S.bvConcreteVsAsphalt], PENDING_CLIMATE),
  },
  "exposed-aggregate": {
    "freeze-thaw": v(30, "pending", [S.cmyFinishes, S.ccDriveway], PENDING_CLIMATE),
    hot: v(35, "pending", [S.cmyFinishes, S.ccDriveway], PENDING_CLIMATE),
    mild: v(40, "pending", [S.cmyFinishes, S.ccDriveway], PENDING_CLIMATE),
  },
  "stamped-concrete": {
    "freeze-thaw": v(30, "pending", LIFESPAN_YEARS.stamped.sources, PENDING_CLIMATE),
    hot: v(35, "pending", LIFESPAN_YEARS.stamped.sources, PENDING_CLIMATE),
    mild: v(40, "pending", LIFESPAN_YEARS.stamped.sources, PENDING_CLIMATE),
  },
  "concrete-pavers": {
    "freeze-thaw": v(40, "pending", LIFESPAN_YEARS.pavers.sources, `${PENDING_CLIMATE} Units can be lifted and relaid after frost heave, so the surface outlasts a 30-year horizon.`),
    hot: v(45, "pending", LIFESPAN_YEARS.pavers.sources, PENDING_CLIMATE),
    mild: v(45, "pending", LIFESPAN_YEARS.pavers.sources, PENDING_CLIMATE),
  },
  "permeable-pavers": {
    "freeze-thaw": v(30, "pending", [S.myrainplan, S.tamura], PENDING_CLIMATE),
    hot: v(30, "pending", [S.myrainplan, S.tamura], PENDING_CLIMATE),
    mild: v(30, "pending", [S.myrainplan, S.tamura], PENDING_CLIMATE),
  },
};
/** Materials kept indefinitely (life value 0 above). */
export const NEVER_REPLACED: DriveMaterial[] = ["gravel", "tar-and-chip"];

/* ---------- Asphalt upkeep ---------- */

/** Professional sealcoating, per sq ft. */
export const ASPHALT_SEALCOAT_PER_SQFT: SourcedRange = {
  low: 0.2, typical: 0.5, high: 1.1, status: "verified",
  sources: [S.lsSealing, S.icSeal, S.uhcSealing],
  note: "LawnStarter: $0.15–0.23 per sq ft and a $305 national average job ($176–444); Inch Calculator: pros average $1.10 per sq ft, $250–600 per job; US Home Costs: $1–2 with prep. Typical = a $300 job on 600 sq ft.",
};
export const ASPHALT_SEALCOAT_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(3, "verified", [S.usecalcproAvc, S.icSeal, S.lsSealing], "UseCalcPro: every 2–3 years in harsh northern climates; Inch Calculator: every 3–5; LawnStarter: every 1–5."),
  hot: v(3, "pending", [S.icSeal, S.lsSealing], `${PENDING_CLIMATE} Short end of 3–5 for sun and heat.`),
  mild: v(4, "verified", [S.usecalcproAvc, S.icSeal], "UseCalcPro: every 4–5 years in moderate climates."),
};
/** One crack-filling visit on asphalt. */
export const ASPHALT_CRACKFILL_JOB: SourcedRange = {
  low: 50, typical: 150, high: 300, status: "verified",
  sources: [S.honestResurfacing, S.asphaproResurfacing],
  note: "The Honest Reviewers: $1–4 per linear ft (about 50–75 ft of cracks per visit); AsphaPro: $25–100 per crack-filling visit on 600 sq ft.",
};
export const ASPHALT_CRACKFILL_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(3, "pending", [], "Planning allowance: one crack-filling visit with each sealcoat. No source publishes a crack frequency."),
  hot: v(3, "pending", [], "Planning allowance: one crack-filling visit with each sealcoat."),
  mild: v(4, "pending", [], "Planning allowance: one crack-filling visit with each sealcoat."),
};
/** 1.5–2 in asphalt overlay (resurfacing), per sq ft. */
export const ASPHALT_OVERLAY_PER_SQFT: SourcedRange = {
  low: 3, typical: 4.5, high: 7, status: "verified",
  sources: [S.asphaproResurfacing, S.honestResurfacing],
  note: "AsphaPro $3–6; The Honest Reviewers $3–7; an overlay lasts 10–15 years.",
};
/** Year of the one overlay inside each asphalt life. */
export const ASPHALT_OVERLAY_YEAR: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(12, "pending", [S.asphaproResurfacing], "AsphaPro: resurface when the driveway is 8–15 years old. Climate split is a planning value."),
  hot: v(11, "pending", [S.asphaproResurfacing], "Inside AsphaPro's 8–15 years; planning value."),
  mild: v(14, "pending", [S.asphaproResurfacing], "Inside AsphaPro's 8–15 years; planning value."),
};
export const ASPHALT_REMOVAL_PER_SQFT: SourcedRange = {
  low: 2, typical: 4, high: 7, status: "verified",
  sources: [S.dcgRemoval, S.dropcurbRemoval],
  note: "DrivewayCostGuide $2–6; Dropcurb (citing Angi) $3–7.",
};

/* ---------- Gravel, grid and tar-and-chip upkeep ---------- */

/** Professional gravel top-up (topping load delivered and spread), per sq ft of driveway. */
export const GRAVEL_TOPUP_PER_SQFT: SourcedRange = {
  low: 0.5, typical: 1, high: 2.5, status: "verified",
  sources: [S.chGravelUpkeep, S.hbaGravel],
  note: "CalculatedHome: $0.60–2.50 per sq ft pro ($0.20–0.90 DIY); HomeBuild Atlas: a $300–600 topping load (about $0.50–1 per sq ft on 600 sq ft).",
};
export const GRAVEL_TOPUP_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(2, "verified", [S.hbaGravel, S.bvGravel, S.hdGravelLife], "HomeBuild Atlas: every 1–3 years; Bob Vila: every 2–4; House Digest: snowy areas need more refilling. We use 2."),
  hot: v(3, "verified", [S.hbaGravel, S.bvGravel], "Overlap of 1–3 and 2–4: 3."),
  mild: v(3, "verified", [S.hbaGravel, S.bvGravel], "Overlap of 1–3 and 2–4: 3."),
};
/** One professional regrading of a gravel driveway. */
export const GRAVEL_REGRADE_JOB: SourcedRange = {
  low: 100, typical: 300, high: 800, status: "verified",
  sources: [S.hbaGravel, S.hunkerGravelUpkeep, S.chGravelUpkeep],
  note: "HomeBuild Atlas $100–400; Hunker $700–800 for a pro; CalculatedHome $0.50–2.20 per sq ft ($300–1,320 on 600 sq ft). Typical $300.",
};
export const GRAVEL_REGRADE_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(1, "pending", [S.hunkerGravelUpkeep, S.chGravelUpkeep], "Hunker: annually or every other year depending on rain and slope. Freeze-thaw = annual (planning value)."),
  hot: v(2, "verified", [S.hunkerGravelUpkeep, S.chGravelUpkeep], "Hunker: every other year; CalculatedHome: up to once every few years on light-use drives."),
  mild: v(2, "verified", [S.hunkerGravelUpkeep, S.chGravelUpkeep], "Hunker: every other year."),
};
/** Topping off the stone in a gravel-filled grid; half the gravel top-up rate. */
export const GRID_TOPUP_PER_SQFT: SourcedRange = {
  low: 0.25, typical: 0.5, high: 1.25, status: "pending",
  sources: [S.truegridOptions, S.truegridFaq],
  note: "Planning allowance: half of a loose-gravel top-up. TRUEGRID says the fill can be topped off and that no refilling should be required with proper installation; no published cost.",
};
export const GRID_TOPUP_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(5, "pending", [S.truegridOptions], "Planning allowance; the manufacturer gives no interval."),
  hot: v(5, "pending", [S.truegridOptions], "Planning allowance."),
  mild: v(5, "pending", [S.truegridOptions], "Planning allowance."),
};
/** Re-chipping a tar-and-chip driveway over its existing base, per sq ft. */
export const TARCHIP_RESEAL_PER_SQFT: SourcedRange = {
  low: 1, typical: 2, high: 3, status: "verified",
  sources: [S.gacTarChip, S.asphaproChip],
  note: "GetAsphaltCalculator (citing HomeGuide): resurfacing with tar and chip $1–3 per sq ft; AsphaPro: a $1,500 re-chip in year 7 on 600 sq ft ($2.50).",
};
export const TARCHIP_RESEAL_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(7, "verified", [S.asphaproChip, S.cbrooks], "AsphaPro: lasts 7–10 years and performs poorly in severe freeze-thaw; short end."),
  hot: v(10, "verified", [S.cbrooks, S.asphaproChip], "C. Brooks Paving (TX): reapply every 7–10 years; resists heat better than asphalt."),
  mild: v(10, "verified", [S.cbrooks, S.gacTarChip], "7–10 years single seal, 12–15 double; long end of a single seal."),
};

/* ---------- Concrete and permeable upkeep ---------- */

/** Professional sealing of a plain or exposed-aggregate concrete driveway, per sq ft. */
export const CONCRETE_SEAL_PER_SQFT: SourcedRange = {
  low: 0.5, typical: 1.25, high: 2.5, status: "verified",
  sources: [S.lsSealing, S.uhcSealing, S.ccVsPavers],
  note: "LawnStarter $0.85–2.13; US Home Costs $1–3; ConcreteCalculate $0.35–0.75 for the application alone.",
};
export const CONCRETE_SEAL_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(4, "verified", [S.cmyFinishes, S.ccVsPavers], "CostMyYard: every 5–10 years, sooner in salt country; ConcreteCalculate: every 3–5. We use 4."),
  hot: v(5, "verified", [S.cmyFinishes, S.ccVsPavers], "Where 3–5 and 5–10 meet."),
  mild: v(5, "verified", [S.cmyFinishes, S.ccVsPavers], "Where 3–5 and 5–10 meet."),
};
/** One professional vacuum sweep of a permeable paver driveway (restores infiltration). */
export const PERMEABLE_CLEAN_JOB: SourcedRange = {
  low: 100, typical: 200, high: 300, status: "pending",
  sources: [S.hgPermeableSnippet],
  note: "HomeGuide search snippet: vacuum cleaning $100–300 per year. The page could not be opened.",
};
export const PERMEABLE_CLEAN_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(1, "verified", [S.belgardPicp, S.stormwaterPicp, S.unilockPermeable], "Belgard: every 12 months or more often; Stormwater Solutions: annual sweeping; Unilock: sweep in spring and fall."),
  hot: v(1, "verified", [S.belgardPicp, S.stormwaterPicp], "Annual."),
  mild: v(1, "verified", [S.belgardPicp, S.stormwaterPicp], "Annual."),
};

/** Typical two-car driveway sizes (default input 20 × 30 ft = 600 sq ft). */
export const TWO_CAR_SOURCES: Source[] = [
  { label: "Concrete Network: driveway design tips (2-car 20×20 minimum, 20×24 preferred)", url: "https://www.concretenetwork.com/concrete/concrete_driveways/design-tips.html", date: "2020-04-10" },
  { label: "The Honest Reviewers: typical 600 sq ft two-car driveway", url: "https://www.thehonestreviewers.com/driveway-resurfacing-cost/", date: "2026-11-25" },
  { label: "Inch Calculator: typical two-car driveway 24×20", url: "https://www.inchcalculator.com/cost-to-seal-asphalt-driveway/", date: "2023-07-18" },
];
