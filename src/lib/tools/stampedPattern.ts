// Stamped concrete pattern selector engine: ranks 10 stamp patterns for a surface, home style, slip priority,
// budget and install method, and prices each for the area. Pure functions. The fit facts are sourced in
// data/stampedPattern.ts; the point weights below are PourCanvas editorial judgement.
import {
  PATTERN_SPECS,
  STYLE_FIT,
  SURFACE_FIT,
  STYLE_LABELS,
  SURFACE_LABELS,
  type Difficulty,
  type Fit,
  type Labor,
  type PatternId,
  type PatternSpec,
  type Style,
  type Surface,
} from "./data/stampedPattern";
import { STAMPED_TIER, STAMPED_DESIGN_LABELS, type StampedDesign } from "./data/lifetime";
import { DRIVEWAY_MULTIPLIER, REGION_LABELS, REGION_MULTIPLIER, type Range, type Region } from "./data/paving";
import { DECK_PRO } from "./data/poolDeck";

export type Slip = "normal" | "high";
export type Install = "pro" | "diy";

export interface PatternInputs {
  surface: Surface;
  style: Style;
  slip: Slip;
  budget: StampedDesign;
  install: Install;
  area: number;
  region: Region;
}

export const PATTERN_DEFAULT_INPUTS: PatternInputs = {
  surface: "patio",
  style: "traditional",
  slip: "normal",
  budget: "standard",
  install: "pro",
  area: 300,
  region: "national",
};

export const AREA_MIN = 20;
export const AREA_MAX = 5000;

export const SLIP_LABELS: Record<Slip, string> = { normal: "Normal", high: "High (wet, barefoot, slopes)" };
export const INSTALL_LABELS: Record<Install, string> = { pro: "Hire a contractor", diy: "Stamp it myself" };
export const BUDGET_LABELS: Record<StampedDesign, string> = { basic: "Basic: 1 pattern", standard: "Mid-range", custom: "Custom" };
export const FIT_LABELS: Record<Fit, string> = { signature: "Signature look", good: "Good fit", neutral: "Neutral", poor: "Poor fit" };
export const DIFFICULTY_LABELS: Record<Difficulty, string> = { easy: "Easy", moderate: "Moderate", hard: "Hard" };
export { STYLE_LABELS, SURFACE_LABELS, REGION_LABELS, STAMPED_DESIGN_LABELS };

/* ---------- Editorial weights ---------- */

/**
 * Points per factor. The fit score shown is raw points ÷ the most points any pattern could get for these inputs × 100,
 * so 100 means "best on every factor" and scores never saturate. Surface fit weighs a little more than style fit.
 */
export const W = {
  surface: { signature: 30, good: 15, neutral: 0, poor: -15 } as Record<Fit, number>,
  style: { signature: 25, good: 12, neutral: 0, poor: -15 } as Record<Fit, number>,
  /** Grip always counts a little; with high slip priority it counts a lot. */
  grip: {
    normal: { coarse: 3, medium: 1, smooth: 0 },
    high: { coarse: 10, medium: 3, smooth: -30 },
  } as Record<"normal" | "high", Record<PatternSpec["texture"], number>>,
  budget: {
    basic: { simple: 12, standard: 4, detailed: -8 },
    standard: { simple: 2, standard: 1, detailed: 0 },
    custom: { simple: -4, standard: 0, detailed: 8 },
  } as Record<StampedDesign, Record<Labor, number>>,
  diy: { easy: 15, moderate: 0, hard: -25 } as Record<Difficulty, number>,
  popular: 3,
  patioDeepJoints: -5,
};

/** Most raw points any pattern could collect for these inputs (the 100 mark). */
export function maxPoints(input: Pick<PatternInputs, "budget" | "install">, slipHigh: boolean) {
  const grip = W.grip[slipHigh ? "high" : "normal"];
  return (
    W.surface.signature +
    W.style.signature +
    Math.max(...Object.values(grip)) +
    Math.max(...Object.values(W.budget[input.budget])) +
    (input.install === "diy" ? W.diy.easy : 0) +
    W.popular
  );
}

/** Share of the design tier's price range a pattern lands in (simple patterns sit low, detailed ones high). */
export const LABOR_POSITION: Record<Labor, [keyof Range, keyof Range]> = {
  simple: ["low", "typical"],
  standard: ["low", "high"],
  detailed: ["typical", "high"],
};

export const specOf = (id: PatternId) => PATTERN_SPECS.find((p) => p.id === id)!;

export type NoteKind = "good" | "warn" | "info";
export interface Note {
  kind: NoteKind;
  text: string;
}

export type SlipRating = "best" | "good" | "fair";
export const SLIP_RATING_LABELS: Record<SlipRating, string> = { best: "Best grip", good: "Good grip", fair: "Fair grip" };
const SLIP_RATING: Record<PatternSpec["texture"], SlipRating> = { coarse: "best", medium: "good", smooth: "fair" };

const GRIP_ORDER: Record<SlipRating, number> = { best: 2, good: 1, fair: 0 };

export interface RankedPattern {
  spec: PatternSpec;
  rank: number;
  /** Fit score 0–100: raw points ÷ maxPoints × 100. */
  score: number;
  /** Raw points before normalising (ranking key). */
  raw: number;
  styleFit: Fit;
  surfaceFit: Fit;
  slip: SlipRating;
  /** Installed $ per sq ft (pro), after driveway and region factors. */
  perSqFt: { low: number; high: number };
  /** Installed total for the area. */
  total: { low: number; high: number };
  notes: Note[];
}

export interface PatternResult {
  inputs: PatternInputs;
  ranked: RankedPattern[];
  top: RankedPattern;
  /** Price multiplier applied to the design tier (driveway × region). */
  factor: number;
  /** Effective slip priority (pool decks are always high). */
  slipHigh: boolean;
}

const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const round2 = (n: number) => Math.round(n * 100) / 100;

export function priceFactor(input: Pick<PatternInputs, "surface" | "region">) {
  return (input.surface === "driveway" ? DRIVEWAY_MULTIPLIER.concrete.value : 1) * REGION_MULTIPLIER[input.region].value;
}

export function perSqFtFor(spec: PatternSpec, budget: StampedDesign, factor: number) {
  const tier = STAMPED_TIER[budget];
  const [lo, hi] = LABOR_POSITION[spec.labor];
  return { low: round2(tier[lo] * factor), high: round2(tier[hi] * factor) };
}

function scorePattern(spec: PatternSpec, input: PatternInputs, slipHigh: boolean) {
  const style = STYLE_FIT[input.style][spec.id];
  const surface = SURFACE_FIT[input.surface][spec.id];
  const notes: Note[] = [];
  let score = W.style[style.fit] + W.surface[surface.fit];
  const styleName = lc(STYLE_LABELS[input.style]).split(" / ")[0];
  const surfaceName = lc(SURFACE_LABELS[input.surface]).split(" / ")[0];
  const by = (src?: { label: string }) => ` (${src ? src.label.split(":")[0] : "PourCanvas guidance"})`;

  if (style.fit === "signature") notes.push({ kind: "good", text: `A signature look for ${styleName} homes${by(style.source)}.` });
  else if (style.fit === "good") notes.push({ kind: "good", text: `Fits ${styleName} homes${by(style.source)}.` });
  else if (style.fit === "poor") notes.push({ kind: "warn", text: `Clashes with a ${styleName} home (PourCanvas guidance).` });

  if (surface.fit === "signature") notes.push({ kind: "good", text: `A go-to pattern for a ${surfaceName}${by(surface.source)}.` });
  else if (surface.fit === "good") notes.push({ kind: "good", text: `Works on a ${surfaceName}${by(surface.source)}.` });
  else notes.push({ kind: "info", text: `Not a usual pick for a ${surfaceName}; no source recommends it there.` });

  score += W.grip[slipHigh ? "high" : "normal"][spec.texture];
  if (slipHigh) {
    if (spec.texture === "coarse") notes.push({ kind: "good", text: "Deep stone texture grips best when wet; still add a non-slip grit to the sealer." });
    else if (spec.texture === "smooth") notes.push({ kind: "warn", text: "Smooth brick faces grip least when wet, so brick drops down the list; if you still want it, use a non-slip sealer additive and a light sealer coat." });
    else notes.push({ kind: "info", text: "Medium texture: add a non-slip grit to the sealer for wet, barefoot use." });
    if (spec.id === "random-stone") notes.push({ kind: "info", text: "Pick a deep-textured flagstone stamp: contractors warn some random stone stamps are too flat near pools (Concrete Decor)." });
  }

  const b = W.budget[input.budget][spec.labor];
  score += b;
  if (spec.labor === "simple" && input.budget === "basic") notes.push({ kind: "good", text: "Seamless texture is the most affordable stamped look: the skins are faster to use (Concrete Network)." });
  else if (b < 0) notes.push({ kind: "warn", text: `More joints and edges to hand-detail, so it prices at the top of the ${lc(STAMPED_DESIGN_LABELS[input.budget])} range.` });
  else if (b > 0 && input.budget === "custom") notes.push({ kind: "good", text: "Rewards a custom budget: borders and hand staining make it read most real." });

  if (input.install === "diy") {
    score += W.diy[spec.diy];
    const tools = `${spec.tools} tools (${spec.toolSet})`;
    if (spec.diy === "easy") notes.push({ kind: "good", text: `Forgiving for a first job: Brickform names seamless textures and large slates as the easiest. ${tools}.` });
    else if (spec.diy === "hard") notes.push({ kind: "warn", text: `Hard to keep aligned over a whole slab; misplaced stamps show. ${tools}.` });
    else notes.push({ kind: "info", text: `Moderate: the pattern must line up stamp to stamp. ${tools}.` });
  }

  if (spec.id === "ashlar-slate") {
    score += W.popular;
    notes.push({ kind: "info", text: "The most requested pattern: Ashlar Cut Slate leads Brickform's top sellers, and Patrick Breen calls ashlar slate its most requested." });
  }
  if (spec.id === "cobblestone" && input.surface === "patio") {
    score += W.patioDeepJoints;
    notes.push({ kind: "warn", text: "Deep grooves collect dirt and give patio furniture a less stable base (Concrete Network)." });
  }
  if (spec.id === "cobblestone" && input.surface === "driveway") notes.push({ kind: "info", text: "Deep grooves collect dirt; seal and sweep the joints." });
  if (input.surface === "driveway" && spec.id === "texture") notes.push({ kind: "info", text: "No grout lines to fill with grit, and it reads clean at driveway scale." });

  return { raw: score, styleFit: style.fit, surfaceFit: surface.fit, notes };
}

export function calculatePatterns(input: PatternInputs): PatternResult {
  const slipHigh = input.slip === "high" || input.surface === "pool-deck";
  const factor = priceFactor(input);
  const max = maxPoints(input, slipHigh);
  const ranked = PATTERN_SPECS.map((spec, order) => {
    const s = scorePattern(spec, input, slipHigh);
    const perSqFt = perSqFtFor(spec, input.budget, factor);
    return {
      order,
      r: {
        spec,
        rank: 0,
        score: Math.max(0, Math.round((s.raw / max) * 100)),
        raw: s.raw,
        styleFit: s.styleFit,
        surfaceFit: s.surfaceFit,
        slip: SLIP_RATING[spec.texture],
        perSqFt,
        total: { low: perSqFt.low * input.area, high: perSqFt.high * input.area },
        notes: s.notes,
      } as RankedPattern,
    };
  })
    // Ties: higher raw points, then better grip, then the cheaper pattern, then popularity order.
    .sort((p, q) => q.r.raw - p.r.raw || GRIP_ORDER[q.r.slip] - GRIP_ORDER[p.r.slip] || p.r.perSqFt.low - q.r.perSqFt.low || p.order - q.order)
    .map((x, i) => ({ ...x.r, rank: i + 1 }));
  return { inputs: input, ranked, top: ranked[0], factor, slipHigh };
}

/** One-line reason the top pick wins: its strongest fit. */
export function whyTop(r: PatternResult) {
  const t = r.top;
  const style = lc(STYLE_LABELS[r.inputs.style]).split(" / ")[0];
  const surface = lc(SURFACE_LABELS[r.inputs.surface]).split(" / ")[0];
  const parts = [
    t.styleFit === "signature" ? `a signature look for ${style} homes` : t.styleFit === "good" ? `fits ${style} homes` : null,
    t.surfaceFit === "signature" ? `a go-to ${surface} pattern` : t.surfaceFit === "good" ? `works on a ${surface}` : null,
    r.slipHigh && t.slip === "best" ? "deep texture for wet grip" : null,
    r.inputs.install === "diy" && t.spec.diy === "easy" ? "forgiving to stamp yourself" : null,
  ].filter(Boolean);
  return parts.length ? parts.join(", ") : "the best balance of fit, grip and cost for these inputs";
}

/** Pool deck over an existing slab: stamped overlay pricing from the pool deck resurfacing data. */
export const OVERLAY_PER_SQFT = DECK_PRO.stamped;

/* ---------- URL params ---------- */

const PARAM_KEYS: Record<keyof PatternInputs, string> = { surface: "s", style: "h", slip: "w", budget: "b", install: "d", area: "a", region: "r" };
export const PATTERN_PARAM_KEYS = Object.values(PARAM_KEYS);

const ALLOWED: Record<Exclude<keyof PatternInputs, "area">, readonly string[]> = {
  surface: Object.keys(SURFACE_LABELS),
  style: Object.keys(STYLE_LABELS),
  slip: Object.keys(SLIP_LABELS),
  budget: Object.keys(STAMPED_TIER),
  install: Object.keys(INSTALL_LABELS),
  region: Object.keys(REGION_MULTIPLIER),
};

export function patternInputsFromParams(params: URLSearchParams, defaults: PatternInputs = PATTERN_DEFAULT_INPUTS): PatternInputs {
  const out: PatternInputs = { ...defaults };
  for (const [key, short] of Object.entries(PARAM_KEYS) as [keyof PatternInputs, string][]) {
    const raw = params.get(short);
    if (raw === null) continue;
    if (key === "area") {
      const n = Number(raw);
      if (raw.trim() !== "" && Number.isFinite(n) && n >= AREA_MIN && n <= AREA_MAX) out.area = Math.round(n);
    } else if (ALLOWED[key].includes(raw)) (out as unknown as Record<string, string>)[key] = raw;
  }
  return out;
}

export function patternParamsFromInputs(input: PatternInputs, defaults?: PatternInputs): URLSearchParams {
  const p = new URLSearchParams();
  for (const [key, short] of Object.entries(PARAM_KEYS) as [keyof PatternInputs, string][]) {
    if (defaults && defaults[key] === input[key]) continue;
    p.set(short, String(input[key]));
  }
  return p;
}

/** Color picker link for a pattern: its pattern and the closest surface it supports. */
export function colorPickerHref(spec: PatternSpec, surface: Surface) {
  const u = surface === "steps" ? "walkway" : surface;
  return `/tools/stamped-concrete-color-picker?p=${spec.colorPattern}&u=${u}`;
}
