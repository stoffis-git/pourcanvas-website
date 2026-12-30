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
  hdMillings: { label: "House Digest: gravel vs asphalt millings", url: "https://www.housedigest.com/1873480/gravel-vs-asphalt-millings-which-best-material-driveway-pros-cons", date: "2025-06-03" },
  muthler: { label: "Muthler Landscaping: driveway paving guide (PA contractor, cites ICPI)", url: "https://muthlerlandscaping.com/guides/driveway-paving/", date: "2026" },
  mdotBids: { label: "Michigan DOT: bid tabulations 2023–2026", url: "https://mdotjboss.state.mi.us/BidLetting/BidLettingHome.htm", date: "2026-10-12" },
  idotBids: { label: "Illinois DOT: pay item reports 2023–2026", url: "https://webapps1.dot.illinois.gov/WCTB/LbHome", date: "2026-10-12" },
  mndotBids: { label: "Minnesota DOT: bid abstracts 2023–2026", url: "https://www.dot.state.mn.us/bidlet/", date: "2026-10-12" },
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
    note: "All four: $2–5 per sq ft installed; AsphaPro gives $3.25 per sq ft as the national average (its 600 sq ft figures, $1,200–3,000 and $1,500–2,400, do not agree with each other).",
  },
  asphalt: {
    low: 5, typical: 8, high: 12, status: "verified",
    sources: [S.usecalcproAvc, S.bvAsphaltVsConcrete, S.icPaverDriveway, S.redfinTypes, S.cbrooks],
    note: "UseCalcPro $5–12 (2026); Bob Vila $5–15; Inch Calculator $7–13; Redfin $7–15; C. Brooks Paving (TX) $4–8.",
  },
  "permeable-pavers": {
    low: 12, typical: 20, high: 30, status: "verified",
    sources: [S.myrainplan, S.bvPermeable, S.redfinTypes, S.epaPermeable],
    note: "Permeable interlocking concrete pavers: MyRainPlan PICP row $15–30 (its headline range for all permeable pavers is $8–30); Bob Vila $10–40; Redfin $10–45; EPA $7–14 for PICP (2013 construction data, dated). Range = where the current sources overlap.",
  },
  "grid-pavers": {
    low: 4, typical: 7, high: 12, status: "verified",
    sources: [S.myrainplan, S.bvPermeable, S.truegridBudget],
    note: "Plastic grid pavers filled with gravel or grass: MyRainPlan $5–12 installed; Bob Vila $5–10 plus labor; TRUEGRID: the grid adds $2–4 per sq ft to a basic gravel build (which it prices at $2–5 for DIY materials).",
  },
};

/**
 * Cost of one full gravel refresh (new surface stone every DRIVE_LIFE.gravel years), per sq ft, national.
 * Read as a new 4–6 in aggregate surface course, priced from state DOT bids (see the note).
 */
export const GRAVEL_REFRESH_PER_SQFT: SourcedRange = {
  low: 1, typical: 2, high: 3, status: "verified",
  sources: [S.mdotBids, S.idotBids],
  note: "Aggregate surface course bids, Michigan and Illinois DOT, lettings 2023–2026, contract medians per sq ft (converted from sq yd): 4 in, 9 contracts, quartiles $1.29–2.46, median $1.70; 6 in, 78 contracts, $1.78–4.00, median $2.33. Typical $2 sits between the two medians. Public-works prices, not adjusted; SlabCalc's residential factors for these states (0.66–0.69) would put the medians at about $1.10–1.60, still inside $1–3.",
};

/** Published lifespan range per surface, years (shown as the range; the model uses DRIVE_LIFE). */
export const DRIVE_LIFE_RANGE: Record<DriveMaterial, SourcedRange> = {
  gravel: { low: 10, typical: 15, high: 100, status: "verified", sources: [S.hdGravelLife, S.lsGravel], note: "House Digest: 10–15 years; RemodelCostCalc: a full refresh every 8–12 years; LawnStarter: up to 100 years with maintenance (the base, not the surface stone). The model refreshes the stone at the install price every 10 years." },
  "grid-pavers": { low: 15, typical: 25, high: 60, status: "verified", sources: [S.tamura, S.truegridFaq], note: "Tamura Designs: 15–25 years; TRUEGRID (manufacturer claim): 25–60+." },
  "tar-and-chip": { low: 7, typical: 10, high: 15, status: "verified", sources: [S.gacTarChip, S.asphaproChip, S.hunkerTarChip, S.cbrooks], note: "Single seal 7–10 years, double seal 12–15 (GetAsphaltCalculator); 7–10 before reapplication (AsphaPro, C. Brooks); 10–15 (Hunker). In hot and mild climates the model re-chips over the existing base; in freeze-thaw it rebuilds the surface (AsphaPro: performs poorly in severe freeze-thaw)." },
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
 * Years of service before the surface is rebuilt at the install price (plus removal where the spec has one);
 * 0 = never rebuilt inside the horizon (tar and chip in hot and mild climates is re-chipped over its base).
 */
export const DRIVE_LIFE: Record<DriveMaterial, Record<DriveClimate, SourcedValue>> = {
  gravel: {
    "freeze-thaw": v(10, "verified", [S.remodelPerYear, S.hdGravelLife], "RemodelCostCalc: full refresh every 8–12 years; House Digest: 10–15 years."),
    hot: v(10, "verified", [S.remodelPerYear, S.hdGravelLife], "RemodelCostCalc 8–12; House Digest 10–15."),
    mild: v(10, "verified", [S.remodelPerYear, S.hdGravelLife], "RemodelCostCalc 8–12; House Digest 10–15."),
  },
  "grid-pavers": {
    "freeze-thaw": v(25, "pending", [S.tamura, S.truegridFaq], "Where Tamura Designs (15–25) and the manufacturer claim (25–60+) meet; no independent test data."),
    hot: v(25, "pending", [S.tamura, S.truegridFaq], "As freeze-thaw."),
    mild: v(25, "pending", [S.tamura, S.truegridFaq], "As freeze-thaw."),
  },
  "tar-and-chip": {
    "freeze-thaw": v(8, "verified", [S.asphaproChip, S.gacTarChip, S.cbrooks, S.hunkerTarChip], "AsphaPro: lasts 7–10 years, performs poorly in severe freeze-thaw where stones loosen each winter, and counts 2 full cycles in 20 years; GetAsphaltCalculator: 7–10 years single seal, a weak base shows through as potholes; Hunker: tar softens and shrinks with extreme temperature swings. Rebuilt at the install price."),
    hot: v(0, "verified", [S.gacTarChip, S.cbrooks], "Re-chipped over a sound base instead (see TARCHIP_RESEAL_YEARS)."),
    mild: v(0, "verified", [S.gacTarChip, S.cbrooks], "Re-chipped over a sound base instead."),
  },
  asphalt: {
    "freeze-thaw": v(20, "verified", [S.bvConcreteVsAsphalt, S.bvAsphaltVsConcrete, S.asphaproChip, S.usecalcproAvc], "Bob Vila: 20–30 years in a suitable climate and a shortened lifespan in colder climates; AsphaPro: 15–20 with sealcoating; UseCalcPro: harsh freeze-thaw may need resurfacing by year 12."),
    hot: v(20, "pending", [S.truegridOptions, S.asphaproChip], "TRUEGRID: softening and surface bleeding in warm climates; AsphaPro: 15–20. Climate split is a planning value."),
    mild: v(25, "verified", [S.usecalcproAvc, S.bvConcreteVsAsphalt], "UseCalcPro: 25–30 years in a moderate climate with a proper base and sealcoating every 3 years; Bob Vila: 20–30."),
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

/**
 * Surfaces shown in every table but left out of the cheapest-surface verdict: their upkeep and lifespan
 * rest on manufacturer statements only (no independent cost or interval).
 */
export const VERDICT_EXCLUDED: Partial<Record<DriveMaterial, string>> = {
  "grid-pavers": "Upkeep cost, interval and lifespan come from the manufacturer (TRUEGRID) and one installer page only; no independent figures.",
};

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
  sources: [S.honestResurfacing, S.usecalcproAvc, S.asphaproResurfacing],
  note: "The Honest Reviewers: $1–4 per linear ft (about 50–75 ft of cracks per visit); UseCalcPro: crack filling $100–400, $250 in its lifecycle example. AsphaPro's $25–100 is a years 2–3 crack-fill and inspection line in its timeline, not a per-visit price.",
};
export const ASPHALT_CRACKFILL_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(4, "verified", [S.usecalcproAvc], "UseCalcPro lifecycle example: crack filling every 4 years (single source)."),
  hot: v(4, "verified", [S.usecalcproAvc], "UseCalcPro: every 4 years."),
  mild: v(4, "verified", [S.usecalcproAvc], "UseCalcPro: every 4 years."),
};
/** 1.5–2 in asphalt overlay (resurfacing), per sq ft. */
export const ASPHALT_OVERLAY_PER_SQFT: SourcedRange = {
  low: 3, typical: 4.5, high: 7, status: "verified",
  sources: [S.asphaproResurfacing, S.honestResurfacing],
  note: "AsphaPro $3–6; The Honest Reviewers $3–7; an overlay lasts 10–15 years.",
};
/** Year of the one overlay inside each asphalt life. */
export const ASPHALT_OVERLAY_YEAR: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(12, "verified", [S.usecalcproAvc, S.asphaproResurfacing], "UseCalcPro: harsh freeze-thaw may need resurfacing by year 12; AsphaPro: resurface at 8–15 years."),
  hot: v(12, "pending", [S.asphaproResurfacing], "Inside AsphaPro's 8–15 years; planning value."),
  mild: v(17, "verified", [S.usecalcproAvc], "UseCalcPro lifecycle example (moderate climate): resurfacing at year 17."),
};
export const ASPHALT_REMOVAL_PER_SQFT: SourcedRange = {
  low: 2, typical: 4, high: 7, status: "verified",
  sources: [S.dcgRemoval, S.dropcurbRemoval],
  note: "DrivewayCostGuide $2–6; Dropcurb (citing Angi) $3–7.",
};

/* ---------- Gravel, grid and tar-and-chip upkeep ---------- */

/** Who does the recurring gravel work: the owner (rented box blade, stone bought by the ton) or a contractor. */
export type UpkeepMode = "diy" | "pro";

/**
 * One gravel regrade. DIY: per pass (rental and fuel, roughly size-independent); pro: per sq ft per pass, so it
 * scales with size, up to a per-pass ceiling (jobCap) for large and long drives.
 */
export const GRAVEL_REGRADE: Record<UpkeepMode, { perJob?: SourcedRange; perSqft?: SourcedRange; jobCap?: SourcedRange }> = {
  diy: {
    perJob: {
      low: 60, typical: 100, high: 180, status: "verified",
      sources: [S.chGravelUpkeep],
      note: "CalculatedHome: DIY about $60–180 per pass for a box-blade or drag rental plus fuel, roughly the same for small and large drives. Typical = geometric middle.",
    },
  },
  pro: {
    perSqft: {
      low: 0.5, typical: 1, high: 2.2, status: "verified",
      sources: [S.chGravelUpkeep, S.hunkerGravelUpkeep, S.hbaGravel],
      note: "CalculatedHome: hire a pro about $0.50–2.20 per sq ft per regrade; Hunker: $700–800, more over 300 ft; HomeBuild Atlas: occasional regrading $100–400. Typical = geometric middle.",
    },
    jobCap: {
      low: 1000, typical: 2000, high: 4000, status: "pending",
      sources: [S.chGravelUpkeep, S.hunkerGravelUpkeep],
      note:
        "Ceiling per hired pass. No source prices regrading per sq ft (or per linear ft) for drives of several thousand sq ft; CalculatedHome's per-sq-ft rate is shown for drives up to 1,800 sq ft, and its FAQ puts the contractor route for a larger drive maintained frequently at often $1,000–4,000 a year. Hunker: $700–800 per pro regrade, higher over 300 ft, no figure given. PourCanvas uses $1,000–4,000 (typical = geometric middle) as the per-pass ceiling, which binds from about 1,800–2,000 sq ft. Planning value.",
    },
  },
};
export const GRAVEL_REGRADE_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(1, "verified", [S.chGravelUpkeep, S.hunkerGravelUpkeep], "CalculatedHome: once a year for a typical drive; Hunker: annually or every other year depending on rain and slope."),
  hot: v(2, "verified", [S.chGravelUpkeep, S.hunkerGravelUpkeep], "CalculatedHome: every 2 years on a well-drained drive; Hunker: every other year. Assigning it to hot and mild climates is a PourCanvas planning choice."),
  mild: v(2, "verified", [S.chGravelUpkeep, S.hunkerGravelUpkeep], "As hot."),
};
/** Gravel top-up per sq ft of driveway. */
export const GRAVEL_TOPUP_PER_SQFT: Record<UpkeepMode, SourcedRange> = {
  diy: {
    low: 0.2, typical: 0.45, high: 0.9, status: "verified",
    sources: [S.chGravelUpkeep],
    note: "CalculatedHome: DIY about $0.20–0.90 per sq ft for the stone, bought by the ton and spread yourself. Typical = geometric middle.",
  },
  pro: {
    low: 0.6, typical: 1.2, high: 2.5, status: "verified",
    sources: [S.chGravelUpkeep, S.hbaGravel],
    note: "CalculatedHome: hire a pro about $0.60–2.50 per sq ft for delivered, machine-spread gravel; HomeBuild Atlas: a $300–600 topping load. Typical = geometric middle.",
  },
};
export const GRAVEL_TOPUP_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(2, "verified", [S.hbaGravel, S.bvGravel, S.hdGravelLife, S.chGravelUpkeep], "HomeBuild Atlas: every 1–3 years; CalculatedHome: every one to three years; Bob Vila: every 2–4; House Digest: snowy areas need more refilling. We use 2."),
  hot: v(3, "verified", [S.hbaGravel, S.bvGravel], "Overlap of 1–3 and 2–4: 3."),
  mild: v(3, "verified", [S.hbaGravel, S.bvGravel], "Overlap of 1–3 and 2–4: 3."),
};
/** Topping off the stone in a gravel-filled grid; half the pro gravel top-up rate. */
export const GRID_TOPUP_PER_SQFT: SourcedRange = {
  low: 0.25, typical: 0.5, high: 1.25, status: "pending",
  sources: [S.truegridOptions, S.truegridFaq, S.truegridBudget],
  note: "Planning allowance: half of a loose-gravel top-up. TRUEGRID's FAQ says no refilling should be required with proper installation; its options and budget pages say the fill can be topped off. No published cost or interval.",
};
export const GRID_TOPUP_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(5, "pending", [S.truegridOptions], "Planning allowance; the manufacturer gives no interval."),
  hot: v(5, "pending", [S.truegridOptions], "Planning allowance."),
  mild: v(5, "pending", [S.truegridOptions], "Planning allowance."),
};
/** Re-chipping a tar-and-chip driveway over its existing base, per sq ft (hot and mild climates). */
export const TARCHIP_RESEAL_PER_SQFT: SourcedRange = {
  low: 1, typical: 2, high: 3, status: "verified",
  sources: [S.gacTarChip, S.asphaproChip],
  note: "GetAsphaltCalculator (citing HomeGuide): resurfacing with tar and chip $1–3 per sq ft, excluding base work, which a re-chip over a sound base does not repeat; AsphaPro: a $1,500 re-chip on 600 sq ft.",
};
/** Spot repairs between re-chips: crack and edge repairs plus stone re-embedding, per sq ft per visit. */
export const TARCHIP_REPAIR_PER_SQFT: SourcedRange = {
  low: 0.3, typical: 0.3, high: 0.3, status: "pending",
  sources: [S.asphaproChip],
  note: "AsphaPro's 10-year lifecycle for a 600 sq ft chip seal driveway (re-checked 2026-12-29): crack filling and edge repairs $200 plus stone re-embedding (years 1–2) $150, so $350 per 10 years ($0.58 per sq ft). PourCanvas books it as two equal visits per 10 years (every 5 years), rounded to $0.30 per sq ft per visit ($180 on 600 sq ft, the $10 display step; $360 vs the source's $350 per 10 years). Single source, no range, and the visit timing is a PourCanvas allocation: pending.",
};
export const TARCHIP_REPAIR_YEARS = 5;
/** Years between re-chips; 0 in freeze-thaw, where the surface is rebuilt instead (DRIVE_LIFE). */
export const TARCHIP_RESEAL_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(0, "verified", [S.asphaproChip], "Not re-chipped: rebuilt every 8 years (DRIVE_LIFE)."),
  hot: v(10, "verified", [S.gacTarChip, S.cbrooks, S.hunkerTarChip], "GetAsphaltCalculator (citing Angi): a new coat about every 10 years while the base is sound; C. Brooks Paving (TX): 7–10; Hunker: 10–15."),
  mild: v(10, "verified", [S.gacTarChip, S.cbrooks, S.hunkerTarChip], "As hot."),
};

/* ---------- Concrete and permeable upkeep ---------- */

/** Professional sealing of a plain or exposed-aggregate concrete driveway, per sq ft. */
export const CONCRETE_SEAL_PER_SQFT: SourcedRange = {
  low: 0.85, typical: 1, high: 2.13, status: "verified",
  sources: [S.lsSealing, S.uhcSealing],
  note: "LawnStarter: $0.85–2.13 per sq ft to seal concrete; US Home Costs: $1–3. Typical = the low end of the 2026 national range.",
};
/** Plain (broom) concrete. */
export const CONCRETE_SEAL_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(5, "verified", [S.cmyFinishes], "CostMyYard (broom finish): sealing every 5–10 years, sooner in salt country. Short end for freeze-thaw."),
  hot: v(7, "verified", [S.cmyFinishes], "Inside CostMyYard's 5–10 years."),
  mild: v(7, "verified", [S.cmyFinishes], "Inside CostMyYard's 5–10 years."),
};
/** Exposed aggregate. */
export const EXPOSED_SEAL_YEARS: Record<DriveClimate, SourcedValue> = {
  "freeze-thaw": v(4, "verified", [S.cmyFinishes], "CostMyYard (exposed aggregate): reseal every 3–5 years to keep the stone colors fresh."),
  hot: v(4, "verified", [S.cmyFinishes], "CostMyYard: 3–5 years."),
  mild: v(4, "verified", [S.cmyFinishes], "CostMyYard: 3–5 years."),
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
/** Lifting out grid or paver units at replacement, from state DOT brick-paver removal bids. */
export const UNIT_REMOVAL_PER_SQFT: SourcedRange = {
  low: 2, typical: 4, high: 6, status: "verified",
  sources: [S.mdotBids, S.idotBids, S.mndotBids],
  note: "Paver removal bids, Michigan, Illinois and Minnesota DOT, lettings 2023–2026, 40 contracts of 300–5,000 sq ft, contract medians: quartiles $2.81–7.37, median $5.00 per sq ft. SlabCalc's public-to-residential factors for Chicago, Detroit and Minneapolis (0.66–0.69) put the median at $3.30–3.45, so typical $4 sits between the adjusted and raw medians. The bids are for pavers; grids use the same figure.",
};

/* ---------- Cost factors and build specs (tables only, not in the totals) ---------- */

/** Site grading before a new driveway, per job. */
export const GRADING_JOB: SourcedRange = {
  low: 100, typical: 1000, high: 3400, status: "verified",
  sources: [S.lsGravel],
  note: "LawnStarter: grading $100–3,400 (resloping $400–5,000, excavation $500–6,000). Single source; shown as a range only.",
};
/** Recycled asphalt (millings), per sq ft. Two sources with different scopes, so not a priced material in the totals. */
export const MILLINGS_PER_SQFT: SourcedRange = {
  low: 3, typical: 4.5, high: 6, status: "pending",
  sources: [S.truegridBudget, S.hdMillings],
  note: "TRUEGRID (manufacturer): recycled asphalt about $3–6 per sq ft DIY, compacts tightly and resists washout; House Digest: up to $5 per sq ft including installation. No lifespan or upkeep figures, so not modelled over time.",
};
/** Base depth and surface thickness per surface, inches (paver thickness in mm). null = no source. */
export const DRIVE_BUILD_SPECS: Record<DriveMaterial, { base: [number, number] | null; surface: string | null; sources: Source[]; note?: string }> = {
  // Gravel has no separate base course in the sources: LawnStarter's 4–12 in is the total depth of the gravel
  // layers, so it sits in the surface (layer thickness) column, not in the compacted-base column.
  gravel: { base: null, surface: "4–12 in", sources: [S.lsGravel], note: "LawnStarter: at least 4 in deep, experts recommend 8–12 in, in about 4 in layers (total depth of all gravel layers; no separate base course)." },
  "grid-pavers": { base: null, surface: null, sources: [] },
  "tar-and-chip": { base: [6, 8], surface: "0.5–0.75 in", sources: [S.hunkerTarChip], note: "Hunker: 6–8 in compacted gravel, then bitumen and ½–¾ in stone chips." },
  asphalt: { base: [6, 8], surface: "2–3 in", sources: [S.usecalcproAvc], note: "UseCalcPro: 6–8 in of compacted gravel base; standard 2–3 in asphalt." },
  "plain-concrete": { base: [4, 6], surface: "4–5 in", sources: [S.usecalcproAvc, S.muthler], note: "UseCalcPro: 4–6 in base, 4 in slab; Muthler: 4–6 in crushed stone; Concrete Network: 5 in typical for driveways (STAMPED_SLAB_IN)." },
  "exposed-aggregate": { base: [4, 6], surface: "4–5 in", sources: [S.usecalcproAvc, S.muthler], note: "Same pour as plain concrete." },
  "stamped-concrete": { base: [4, 6], surface: "4–5 in", sources: [S.usecalcproAvc, S.muthler], note: "Same pour as plain concrete." },
  "concrete-pavers": { base: [6, 8], surface: "60 mm (2⅜ in)", sources: [S.muthler], note: "Muthler citing ICPI: 6–8 in compacted aggregate base under paver driveways; 60 mm pavers are rated for residential driveways (PAVER_THICKNESS)." },
  "permeable-pavers": { base: null, surface: null, sources: [] },
};

/** Typical two-car driveway sizes (default input 20 × 30 ft = 600 sq ft). */
export const TWO_CAR_SOURCES: Source[] = [
  { label: "Concrete Network: driveway design tips (2-car 20×20 minimum, 20×24 preferred)", url: "https://www.concretenetwork.com/concrete/concrete_driveways/design-tips.html", date: "2020-04-10" },
  { label: "The Honest Reviewers: typical 600 sq ft two-car driveway", url: "https://www.thehonestreviewers.com/driveway-resurfacing-cost/", date: "2026-11-25" },
  { label: "Inch Calculator: typical two-car driveway 24×20", url: "https://www.inchcalculator.com/cost-to-seal-asphalt-driveway/", date: "2023-07-18" },
];
