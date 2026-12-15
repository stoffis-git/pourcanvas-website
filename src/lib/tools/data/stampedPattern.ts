// Stamped concrete pattern selector data. Same Source / SourcedRange pattern as data/paving.ts; /methodology renders this file.
// Pattern names, textures and release notes come from data/stampedColor.ts (shared with the color picker); costs reuse
// STAMPED_TIER (data/lifetime.ts), DRIVEWAY_MULTIPLIER and REGION_MULTIPLIER (data/paving.ts).
// Grout widths and tool sets were read from each Butterfield stamp page on 2026-12-15. Fit levels restate what the cited
// pages say about a pattern; "poor" fits and the scoring weights in the engine are PourCanvas editorial judgement.
import type { Source } from "./paving";
import { PATTERNS as COLOR_PATTERNS, type Pattern, type Texture } from "./stampedColor";

const S = {
  bfAshlar: { label: "Butterfield Color: Ashlar Slate stamp (grout line, contractor set)", url: "https://www.butterfieldcolor.com/tool/ashlar-slate/", date: "2026-12-15" },
  bfFlagstone: { label: "Butterfield Color: Fox Valley Flagstone stamp", url: "https://www.butterfieldcolor.com/tool/fox-valley-flagstone/", date: "2026-12-15" },
  bfWood6: { label: "Butterfield Color: 6\" Wood Plank stamp", url: "https://www.butterfieldcolor.com/tool/6-wood-plank/", date: "2026-12-15" },
  bfWood12: { label: "Butterfield Color: 12\" Wood Plank stamp", url: "https://www.butterfieldcolor.com/tool/12-wood-plank/", date: "2026-12-15" },
  bfCobble: { label: "Butterfield Color: Cobblestone stamp", url: "https://www.butterfieldcolor.com/tool/cobblestone/", date: "2026-12-15" },
  bfHerringbone: { label: "Butterfield Color: New Brick Herringbone stamp", url: "https://www.butterfieldcolor.com/tool/new-brick-herringbone/", date: "2026-12-15" },
  bfRunningBond: { label: "Butterfield Color: Old Chicago Running Bond Brick stamp", url: "https://www.butterfieldcolor.com/tool/old-chicago-running-bond-brick/", date: "2026-12-15" },
  bfTexture: { label: "Butterfield Color: Italian Slate texture mats and touch-up skin", url: "https://www.butterfieldcolor.com/tool/italian-slate-texture-mats-touch-skin/", date: "2026-12-15" },
  bfFan: { label: "Butterfield Color: Large Stone Fan stamp", url: "https://www.butterfieldcolor.com/tool/large-stone-fan/", date: "2026-12-15" },
  bfSlate18: { label: "Butterfield Color: 18\" x 18\" Slate stamp", url: "https://www.butterfieldcolor.com/tool/18-x-18-slate/", date: "2026-12-15" },
  bfBasket: { label: "Butterfield Color: New Brick Basket Weave stamp", url: "https://www.butterfieldcolor.com/tool/new-brick-basket-weave/", date: "2026-12-15" },
  brickformStamps: { label: "Brickform: concrete stamps (FAQ: easiest patterns, stamps needed, buy vs rent, stamp cost)", url: "https://www.brickform.com/product-category/concrete-stamping/", date: "2026-12-15" },
  cnPatterns: { label: "Concrete Network: stamped concrete patterns and designs (patios, driveways, home styles)", url: "https://www.concretenetwork.com/stamped-concrete/patterns.html", date: "2026-08-10" },
  cnPatio: { label: "Concrete Network: 7 popular stamped concrete patio patterns (home style, practicality, budget, slip FAQ)", url: "https://www.concretenetwork.com/concrete-patio/stamped-patterns.html", date: "2026-12-15" },
  cnStyles: { label: "Concrete Network: stamped concrete styles (modern, Old World, rustic, traditional)", url: "https://www.concretenetwork.com/stamped-concrete/styles.html", date: "2026-12-15" },
  cnCost: { label: "Concrete Network: stamped concrete cost (tiers, seamless skins, borders)", url: "https://www.concretenetwork.com/stamped-concrete/cost.html", date: "2026-01-26" },
  lnPatterns: { label: "Landscaping Network: stamped concrete patterns (uses per pattern)", url: "https://landscapingnetwork.com/concrete/patterns.html", date: "2010" },
  breen: { label: "Patrick Breen Masonry: stamped concrete patio ideas (patterns by project type)", url: "https://www.patrickbreenstampedconcrete.com/blog/stamped-concrete-patio-ideas", date: "2026-02-20" },
  concreteDecorSlip: { label: "Concrete Decor: A slippery problem, stamped concrete near pools", url: "https://www.concretedecor.net/departments/stamping-texturing-concrete/a-slippery-problem-stamped-concrete-near-pools/", date: "2013-08" },
  solomonPatterns: { label: "Solomon Colors: the many patterns of stamped concrete", url: "https://www.solomoncolors.com/blog/stamped-concrete/patterns.html", date: "2026-12-15" },
} satisfies Record<string, Source>;

export const PATTERN_SOURCES = S;

/** The color picker's 8 patterns plus two the selector adds (they draw in the shared SVG swatch). */
export type ExtraPattern = "basket-weave" | "large-tile";
export type PatternId = Pattern | ExtraPattern;

/** How much hand detailing a pattern needs, which sets where it sits inside a design tier's price range. */
export type Labor = "simple" | "standard" | "detailed";
export type Difficulty = "easy" | "moderate" | "hard";

export interface PatternSpec {
  id: PatternId;
  label: string;
  texture: Texture;
  /** One line: what it imitates. */
  look: string;
  /** Where the release color ends up (shared with the color picker). */
  releaseReads: string;
  /** Representative stamp the spec numbers come from. */
  stamp: string;
  grout: string;
  /** Recommended contractor set as printed. */
  toolSet: string;
  tools: number;
  labor: Labor;
  diy: Difficulty;
  /** Pattern to preselect when handing off to the color picker. */
  colorPattern: Pattern;
  sources: Source[];
}

const color = (id: Pattern) => COLOR_PATTERNS.find((p) => p.id === id)!;
const shared = (id: Pattern) => ({ id, label: color(id).label, texture: color(id).texture, releaseReads: color(id).releaseReads, colorPattern: id });

/** Ordered by popularity (Brickform contractor favorites, Patrick Breen's most-requested list, Concrete Network); ties in the ranking keep this order. */
export const PATTERN_SPECS: PatternSpec[] = [
  { ...shared("ashlar-slate"), look: "Cut slate in mixed rectangles and squares", stamp: "Ashlar Slate", grout: "3/16–5/16 in", toolSet: "12 rigid, 2 flex, 1 skin, 1 roller sleeve", tools: 16, labor: "standard", diy: "moderate", sources: [S.bfAshlar, S.brickformStamps, S.breen] },
  { ...shared("random-stone"), look: "Irregular natural flagstone", stamp: "Fox Valley Flagstone", grout: "1/2–1 in", toolSet: "9 rigid, 2 half flex, 1 skin, 1 roller sleeve", tools: 13, labor: "standard", diy: "moderate", sources: [S.bfFlagstone, S.breen, S.lnPatterns] },
  { ...shared("wood-plank"), look: "Wood boards with grain and staggered seams", stamp: "6\" Wood Plank", grout: "1/8 in", toolSet: "6 rigid, 3 flex, 1 skin", tools: 10, labor: "detailed", diy: "moderate", sources: [S.bfWood6, S.bfWood12, S.cnPatio] },
  { ...shared("cobblestone"), look: "Rounded cobbles with wide joints", stamp: "Cobblestone", grout: "1/4–1/2 in", toolSet: "10 rigid, 2 flex, 1 skin, 1 roller sleeve", tools: 14, labor: "standard", diy: "moderate", sources: [S.bfCobble, S.cnPatio] },
  { ...shared("herringbone-brick"), look: "Brick pavers set at 45 or 90 degrees", stamp: "New Brick Herringbone", grout: "1/4–3/8 in", toolSet: "10 rigid, 2 flex, 1 skin, 1 roller sleeve", tools: 14, labor: "detailed", diy: "hard", sources: [S.bfHerringbone, S.lnPatterns] },
  { ...shared("running-bond-brick"), look: "Brick in offset straight rows", stamp: "Old Chicago Running Bond Brick", grout: "1/4–7/8 in", toolSet: "10 rigid, 2 flex, 1 skin, 1 roller sleeve", tools: 14, labor: "standard", diy: "moderate", sources: [S.bfRunningBond, S.lnPatterns] },
  { ...shared("texture"), look: "Stone texture with no joints", stamp: "Italian Slate texture mats", grout: "None", toolSet: "4 mats (48 × 48 in), 1 touch-up skin, 1 roller sleeve", tools: 6, labor: "simple", diy: "easy", sources: [S.bfTexture, S.cnCost, S.brickformStamps] },
  { ...shared("european-fan"), look: "Small stones laid in overlapping arcs", stamp: "Large Stone Fan", grout: "3/16 in", toolSet: "10 rigid, 2 flex, 1 skin, 1 roller sleeve", tools: 14, labor: "detailed", diy: "hard", sources: [S.bfFan, S.cnPatio] },
  { id: "large-tile", label: "Large slate tile", texture: "coarse", colorPattern: "ashlar-slate", look: "Uniform square slate tiles in a grid", releaseReads: "Straight grout grid and slate texture: a calm, tiled look.", stamp: "18\" x 18\" Slate", grout: "3/8–1/2 in", toolSet: "9 rigid, 2 flex, 1 skin, 1 roller sleeve", tools: 13, labor: "standard", diy: "easy", sources: [S.bfSlate18, S.brickformStamps, S.cnPatio] },
  { id: "basket-weave", label: "Basket weave brick", texture: "smooth", colorPattern: "herringbone-brick", look: "Pairs of bricks alternating direction", releaseReads: "Mortar lines around each brick pair: a woven, formal grid.", stamp: "New Brick Basket Weave", grout: "1/4–1/2 in", toolSet: "10 rigid, 2 flex, 1 skin, 1 roller sleeve", tools: 14, labor: "detailed", diy: "hard", sources: [S.bfBasket, S.cnPatio] },
];

export type Surface = "patio" | "driveway" | "pool-deck" | "walkway" | "steps";
export type Style = "modern" | "traditional" | "farmhouse" | "mediterranean" | "rustic" | "victorian";
export type Fit = "signature" | "good" | "neutral" | "poor";

export const SURFACE_LABELS: Record<Surface, string> = { patio: "Patio", driveway: "Driveway", "pool-deck": "Pool deck", walkway: "Walkway", steps: "Steps / porch" };
export const STYLE_LABELS: Record<Style, string> = {
  modern: "Modern / contemporary",
  traditional: "Traditional / colonial",
  farmhouse: "Farmhouse",
  mediterranean: "Mediterranean / Old World",
  rustic: "Rustic / ranch / cabin",
  victorian: "Victorian / English cottage",
};

interface FitEntry {
  fit: Fit;
  source?: Source;
}
const f = (fit: Fit, source?: Source): FitEntry => ({ fit, source });
const N = f("neutral");

/**
 * What the cited page says about the pattern for this home style. Entries without a source are PourCanvas guidance
 * (shown as such on the page): "poor" = the style's opposite look, "good" = a fit no publisher states outright.
 */
export const STYLE_FIT: Record<Style, Record<PatternId, FitEntry>> = {
  modern: {
    texture: f("signature", S.cnStyles), "large-tile": f("good"), "ashlar-slate": f("good", S.cnPatio), "wood-plank": f("good", S.cnPatterns),
    "running-bond-brick": f("good", S.cnPatio), "herringbone-brick": N, "basket-weave": N, "random-stone": N, cobblestone: f("poor"), "european-fan": f("poor"),
  },
  traditional: {
    "running-bond-brick": f("signature", S.cnStyles), "herringbone-brick": f("signature", S.breen), cobblestone: f("signature", S.cnPatio), "basket-weave": f("good"),
    "ashlar-slate": f("good", S.cnPatio), "wood-plank": f("good", S.cnPatterns), texture: f("good", S.cnPatio), "large-tile": N, "random-stone": N, "european-fan": N,
  },
  farmhouse: {
    "wood-plank": f("signature", S.cnPatio), "ashlar-slate": f("good"), texture: f("good", S.cnPatio), "random-stone": N, "running-bond-brick": N,
    "herringbone-brick": N, cobblestone: N, "basket-weave": N, "large-tile": N, "european-fan": f("poor"),
  },
  mediterranean: {
    "european-fan": f("signature", S.cnStyles), cobblestone: f("signature", S.cnStyles), "ashlar-slate": f("good", S.cnStyles), "large-tile": N, "random-stone": N,
    texture: N, "running-bond-brick": N, "herringbone-brick": N, "basket-weave": N, "wood-plank": f("poor"),
  },
  rustic: {
    "random-stone": f("signature", S.cnStyles), texture: f("signature", S.cnStyles), "wood-plank": f("signature", S.cnPatio), "ashlar-slate": f("good"),
    cobblestone: N, "european-fan": N, "running-bond-brick": N, "herringbone-brick": N, "basket-weave": N, "large-tile": f("poor"),
  },
  victorian: {
    "herringbone-brick": f("signature", S.lnPatterns), "european-fan": f("signature", S.cnPatio), cobblestone: f("good"), "running-bond-brick": f("good"),
    "basket-weave": f("good"), "ashlar-slate": N, "wood-plank": N, texture: N, "random-stone": N, "large-tile": N,
  },
};

/** What the cited page says about the pattern on this surface; entries without a source are PourCanvas guidance. */
export const SURFACE_FIT: Record<Surface, Record<PatternId, FitEntry>> = {
  patio: {
    "ashlar-slate": f("signature", S.cnPatterns), "random-stone": f("signature", S.cnPatterns), "wood-plank": f("signature", S.cnPatterns), texture: f("good", S.cnPatio),
    "large-tile": f("good"), "running-bond-brick": f("good", S.lnPatterns), "herringbone-brick": f("good", S.cnPatio), "basket-weave": f("good", S.cnPatio),
    cobblestone: f("good", S.cnPatio), "european-fan": f("good", S.cnPatio),
  },
  driveway: {
    texture: f("signature", S.cnPatterns), cobblestone: f("signature", S.cnPatterns), "european-fan": f("signature", S.cnPatterns), "ashlar-slate": f("signature", S.breen),
    "random-stone": f("good", S.lnPatterns), "running-bond-brick": f("good", S.lnPatterns), "herringbone-brick": N, "basket-weave": N, "large-tile": N, "wood-plank": N,
  },
  "pool-deck": {
    "ashlar-slate": f("signature", S.lnPatterns), "wood-plank": f("signature", S.breen), texture: f("good", S.cnPatio), "random-stone": f("good", S.lnPatterns),
    "running-bond-brick": f("good", S.lnPatterns), "large-tile": N, cobblestone: N, "european-fan": N, "herringbone-brick": N, "basket-weave": N,
  },
  walkway: {
    "herringbone-brick": f("signature", S.lnPatterns), "random-stone": f("signature", S.breen), "running-bond-brick": f("signature", S.lnPatterns), cobblestone: f("good", S.breen),
    "ashlar-slate": f("good"), texture: f("good", S.solomonPatterns), "wood-plank": N, "basket-weave": N, "european-fan": N, "large-tile": N,
  },
  steps: {
    "ashlar-slate": f("signature", S.breen), cobblestone: f("signature", S.breen), "wood-plank": f("good", S.brickformStamps), texture: f("good", S.brickformStamps),
    "large-tile": N, "random-stone": N, "running-bond-brick": N, "herringbone-brick": N, "basket-weave": N, "european-fan": N,
  },
};

/** Sources behind the slip, budget, DIY and maintenance adjustments (qualitative). */
export const SLIP_SOURCES: Source[] = [S.cnPatio, S.concreteDecorSlip, S.brickformStamps, S.breen];
export const BUDGET_SOURCES: Source[] = [S.cnCost, S.cnPatio];
export const DIY_SOURCES: Source[] = [S.brickformStamps, S.bfAshlar, S.bfTexture];
export const MAINTENANCE_SOURCES: Source[] = [S.cnPatio];
export const POPULARITY_SOURCES: Source[] = [S.brickformStamps, S.breen];
export const DRIVEWAY_SOURCES: Source[] = [S.breen, S.cnPatterns];

/** Stamps for a job: project width in stamps plus two more; sets are sized for about 20 linear feet (Brickform). */
export const STAMPS_PER_JOB = { extra: 2, setLinearFt: 20, sources: [S.brickformStamps] };
