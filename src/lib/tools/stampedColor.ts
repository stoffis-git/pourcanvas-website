// Stamped concrete color picker engine: chart-name lookup, heat estimate and combination verdict.
// Pure functions; all inputs come from data/stampedColor.ts. Scoring weights are editorial (design judgement),
// the facts they act on are sourced there.
import {
  BASE_EQUIVALENTS,
  BASE_FAMILIES,
  CHIPS,
  COMPATIBLE,
  RELEASE_EQUIVALENTS,
  RELEASE_GROUP,
  DEG_F_PER_SR_POINT,
  DOCUMENTED_COMBOS,
  HOUSES,
  PATTERNS,
  RELEASE_FAMILIES,
  SYSTEM_LABELS,
  TEXTURE_SHARE,
  TRIMS,
  isBaseChip,
  isReleaseChip,
  type BaseFamily,
  type BaseFamilyData,
  type Chip,
  type ColorSystem,
  type DocumentedCombo,
  type House,
  type Pattern,
  type ReleaseFamily,
  type Trim,
} from "./data/stampedColor";

export type Use = "patio" | "pool-deck" | "driveway" | "walkway";
export type Sun = "full" | "part" | "shade";
export type Climate = "hot" | "mixed" | "cold" | "coastal";

export interface ColorInputs {
  base: BaseFamily;
  release: ReleaseFamily;
  pattern: Pattern;
  house: House;
  trim: Trim;
  use: Use;
  sun: Sun;
  climate: Climate;
}

export const COLOR_DEFAULT_INPUTS: ColorInputs = {
  base: "buff",
  release: "walnut",
  pattern: "ashlar-slate",
  house: "white",
  trim: "black",
  use: "patio",
  sun: "full",
  climate: "mixed",
};

export const USE_LABELS: Record<Use, string> = { patio: "Patio", "pool-deck": "Pool deck", driveway: "Driveway", walkway: "Walkway" };
export const SUN_LABELS: Record<Sun, string> = { full: "Full sun", part: "Part sun", shade: "Mostly shade" };
export const CLIMATE_LABELS: Record<Climate, string> = { hot: "Hot and sunny", mixed: "Four seasons, mild", cold: "Cold winters (freeze-thaw)", coastal: "Coastal or rainy" };

/** Design temperature of each house option (editorial). */
export const HOUSE_TEMP: Record<House, Temp> = {
  white: "neutral",
  "light-gray": "neutral",
  greige: "warm",
  tan: "warm",
  "red-brick": "warm",
  "brown-stone": "warm",
  dark: "cool",
  green: "neutral",
};

/* ---------- Color math (sRGB → CIELAB D65, ΔE 1976) ---------- */

export interface Lab {
  L: number;
  a: number;
  b: number;
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

const toLinear = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (l: number) => Math.round(255 * Math.min(1, Math.max(0, l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055)));

export function hexToLab(hex: string): Lab {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const [fx, fy, fz] = [f(x), f(y), f(z)];
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

export const deltaE = (p: string, q: string) => {
  const A = hexToLab(p);
  const B = hexToLab(q);
  return Math.hypot(A.L - B.L, A.a - B.a, A.b - B.b);
};

/**
 * Chart-matching distance: lightness weighted half, as in the CMC 2:1 acceptability convention, because printed and
 * photographed chips differ more in overall depth than in hue between brands.
 */
export const matchDistance = (p: string, q: string) => {
  const A = hexToLab(p);
  const B = hexToLab(q);
  return Math.hypot((A.L - B.L) / 2, A.a - B.a, A.b - B.b);
};

/** Mix two colors in linear light (what the eye averages from a distance). */
export function mixHex(p: string, q: string, share: number): string {
  const A = hexToRgb(p).map(toLinear);
  const B = hexToRgb(q).map(toLinear);
  return `#${A.map((v, i) => toSrgb(v * (1 - share) + B[i] * share).toString(16).padStart(2, "0")).join("")}`;
}

export type Temp = "warm" | "neutral" | "cool";

/** Undertone from CIELAB b* (yellow–blue axis). */
export function temperature(hex: string): Temp {
  const { b } = hexToLab(hex);
  return b >= 8 ? "warm" : b <= -1.5 ? "cool" : "neutral";
}

/* ---------- Lookups ---------- */

export const baseFamily = (id: BaseFamily) => BASE_FAMILIES.find((f) => f.id === id)!;
export const releaseFamily = (id: ReleaseFamily) => RELEASE_FAMILIES.find((f) => f.id === id)!;
export const patternData = (id: Pattern) => PATTERNS.find((p) => p.id === id)!;
export const houseData = (id: House) => HOUSES.find((h) => h.id === id)!;
export const trimData = (id: Trim) => TRIMS.find((t) => t.id === id)!;

/** Family whose reference chip is closest to a color (used to give any chart color a reflectance). */
export function nearestBaseFamily(hex: string): BaseFamilyData {
  return BASE_FAMILIES.reduce((best, f) => (deltaE(hex, f.ref.hex) < deltaE(hex, best.ref.hex) ? f : best));
}

export interface ChipMatch {
  chip: Chip;
  deltaE: number;
  closeness: "chart equivalent" | "close" | "near" | "nearest available";
}

const closeness = (d: number): ChipMatch["closeness"] => (d < 8 ? "close" : d < 16 ? "near" : "nearest available");

type Role = "base" | "release";

/**
 * The n chart colors in one brand for a base or release family: same-name / same-family equivalents first,
 * then the closest shades by color distance, restricted to compatible families (a buff never maps to a white
 * or gray) and never a carbon-black pigment.
 */
export function familyMatches(role: Role, id: BaseFamily | ReleaseFamily, system: ColorSystem, n = 2): ChipMatch[] {
  const fits = (c: Chip) => c.system === system && !c.carbonBlack && (role === "base" ? isBaseChip(c) : isReleaseChip(c));
  const ref = role === "base" ? baseFamily(id as BaseFamily).ref : releaseFamily(id as ReleaseFamily).ref;
  const group = role === "base" ? (id as BaseFamily) : RELEASE_GROUP[id as ReleaseFamily];
  const named = (role === "base" ? BASE_EQUIVALENTS[id as BaseFamily] : RELEASE_EQUIVALENTS[id as ReleaseFamily]).filter(fits);
  const fallback = CHIPS.filter((c) => fits(c) && COMPATIBLE[group].includes(nearestBaseFamily(c.hex).id)).sort(
    (p, q) => matchDistance(ref.hex, p.hex) - matchDistance(ref.hex, q.hex),
  );
  const seen = new Set<string>();
  const out: ChipMatch[] = [];
  for (const [list, isNamed] of [[named, true], [fallback, false]] as const)
    for (const c of list) {
      // Butterfield sells some shades as both hardener and integral under one name: list each name once.
      if (seen.has(c.name) || out.length >= n) continue;
      seen.add(c.name);
      const d = matchDistance(ref.hex, c.hex);
      out.push({ chip: c, deltaE: Math.round(d), closeness: isNamed ? "chart equivalent" : closeness(d) });
    }
  return out;
}

/* ---------- Evaluation ---------- */

export type NoteKind = "good" | "warn" | "info";
export interface Note {
  kind: NoteKind;
  text: string;
}

export type Verdict = "strong" | "caveats" | "rethink";
export const VERDICT_LABELS: Record<Verdict, string> = { strong: "Strong combination", caveats: "Works, with caveats", rethink: "Rethink this pairing" };

export type HeatClass = "cooler" | "moderate" | "warm" | "hot";
export const HEAT_LABELS: Record<HeatClass, string> = { cooler: "Cooler", moderate: "Moderate", warm: "Warm", hot: "Hot" };

export interface Evaluation {
  score: number;
  verdict: Verdict;
  notes: Note[];
  /** Lightness difference base − release (CIELAB L*). Positive = darker release. */
  contrast: number;
  /** Estimated solar reflectance of the finished surface, 0–1. */
  sr: number;
  heat: HeatClass;
  /** Color the surface averages to from a distance. */
  blendHex: string;
}

/** High-contrast threshold (ΔL*) by texture: coarse textures carry more secondary color (Concrete Network). */
const HIGH_CONTRAST: Record<"coarse" | "medium" | "smooth", number> = { coarse: 45, medium: 40, smooth: 35 };
const TONE_ON_TONE = 6;
const BLEND_INTO_HOUSE = 10;
const ECHO_TRIM = 15;

const heatClass = (sr: number): HeatClass => (sr >= 0.4 ? "cooler" : sr >= 0.3 ? "moderate" : sr >= 0.22 ? "warm" : "hot");
const pct = (sr: number) => `${Math.round(sr * 100)}%`;

type Exposure = "high" | "moderate" | "low";
function exposure(sun: Sun, climate: Climate): Exposure {
  if (sun === "shade") return "low";
  if (climate === "hot") return sun === "full" ? "high" : "moderate";
  if (sun === "full" && (climate === "mixed" || climate === "coastal")) return "moderate";
  return "low";
}

interface Pair {
  baseHex: string;
  releaseHex: string;
  baseSr: number;
  releaseSr: number;
}

export function evaluatePair(pair: Pair, input: Omit<ColorInputs, "base" | "release">): Evaluation {
  const pat = patternData(input.pattern);
  const share = TEXTURE_SHARE[pat.texture];
  const B = hexToLab(pair.baseHex);
  const R = hexToLab(pair.releaseHex);
  const contrast = Math.round(B.L - R.L);
  const blendHex = mixHex(pair.baseHex, pair.releaseHex, share);
  const sr = Math.round((pair.baseSr * (1 - share) + pair.releaseSr * share) * 100) / 100;
  const heat = heatClass(sr);
  const notes: Note[] = [];
  let score = 100;

  // 1. Base vs release
  if (contrast < -TONE_ON_TONE) {
    score -= 10;
    notes.push({ kind: "warn", text: "The release is lighter than the base, so it reads as a pale, dusty highlight. Manufacturers note that a darker release over a lighter base usually works best." });
  } else if (Math.abs(contrast) <= TONE_ON_TONE) {
    score -= 8;
    notes.push({ kind: "info", text: `Tone-on-tone: base and release are close in depth, so the ${pat.label.toLowerCase()} pattern reads softly and mostly up close.` });
  } else if (contrast > HIGH_CONTRAST[pat.texture]) {
    score -= pat.texture === "smooth" ? 15 : 10;
    notes.push({ kind: "warn", text: `High contrast: on ${pat.label.toLowerCase()} the dark release ${pat.texture === "smooth" ? "outlines every joint and can look busy over a large area" : "dominates the texture"}. A release one or two shades lighter softens it.` });
  } else {
    notes.push({ kind: "good", text: `Darker release over a lighter base, clear but not harsh: the ${pat.label.toLowerCase()} pattern reads well.` });
  }

  // 2. House and trim
  const house = houseData(input.house);
  const houseTemp = HOUSE_TEMP[input.house];
  const baseTemp = temperature(pair.baseHex);
  if ((baseTemp === "warm" && houseTemp === "cool") || (baseTemp === "cool" && houseTemp === "warm")) {
    score -= 25;
    notes.push({ kind: "warn", text: `Undertone clash (PourCanvas guidance): a ${baseTemp} base next to ${house.label.toLowerCase()} (${houseTemp}) fights the house. Pick a ${houseTemp === "cool" ? "gray or cool" : "warm"} base, or a neutral one.` });
  } else {
    notes.push({ kind: "good", text: `Undertones agree with ${house.label.toLowerCase()} (PourCanvas guidance).` });
  }
  if (deltaE(blendHex, house.hex) < BLEND_INTO_HOUSE) {
    score -= 10;
    notes.push({ kind: "warn", text: "Very close to the house color, so the hardscape can blend into the walls. Brickform and Sika advise complementing existing surfaces rather than matching them: go a shade lighter or darker." });
  }
  const trim = trimData(input.trim);
  if (deltaE(pair.releaseHex, trim.hex) < ECHO_TRIM) {
    score += 5;
    notes.push({ kind: "good", text: `The release echoes your ${trim.label.toLowerCase()} trim, which ties the paving to the house.` });
  }

  // 3. Heat
  const exp = exposure(input.sun, input.climate);
  const barefoot = input.use === "patio" || input.use === "pool-deck";
  const heatText = `Reflects about ${pct(sr)} of sunlight (${HEAT_LABELS[heat].toLowerCase()})`;
  if (input.use === "pool-deck" && exp !== "low" && sr < 0.4) {
    const hot = exp === "high" && sr < 0.3;
    score -= hot ? 30 : exp === "high" ? 20 : 8;
    notes.push({ kind: "warn", text: `${heatText}: ${hot ? "too hot for bare feet in full sun" : "warm underfoot"} on a pool deck. Light colors are the usual pool-deck choice.` });
  } else if (barefoot && exp === "high" && sr < 0.33) {
    score -= sr < 0.25 ? 25 : 10;
    notes.push({ kind: "warn", text: `${heatText}: ${sr < 0.25 ? "hot" : "warm"} underfoot in full sun in a hot climate. A lighter base cools it.` });
  } else if (barefoot && exp === "moderate" && sr < 0.25) {
    score -= 10;
    notes.push({ kind: "warn", text: `${heatText}: dark surfaces get hot on summer afternoons in full sun.` });
  } else {
    notes.push({ kind: exp === "low" || sr >= 0.3 ? "good" : "info", text: `${heatText}, fine for a ${USE_LABELS[input.use].toLowerCase()} with ${SUN_LABELS[input.sun].toLowerCase()}.` });
  }

  // 4. Fade and upkeep
  const darkNeutral = B.L < 45 && Math.hypot(B.a, B.b) < 8;
  if (darkNeutral) {
    score -= input.climate === "coastal" ? 10 : 5;
    notes.push({ kind: "warn", text: `Ask for an iron oxide black in the base: carbon black can dissipate out of concrete unless the sealer is kept up${input.climate === "coastal" ? ", and wet coastal weather speeds that up" : ""}.` });
  }
  if (input.use === "driveway" && B.L > 78) {
    score -= 10;
    notes.push({ kind: "warn", text: "Very light bases show dirt and tire marks on a driveway; a mid-tone hides wear better." });
  } else if (input.use === "driveway" && B.L < 45) {
    notes.push({ kind: "info", text: "Dark driveways hide dirt well, but pale lime bloom (efflorescence) shows more on dark color." });
  }
  if (input.climate === "hot" && input.sun !== "shade") notes.push({ kind: "info", text: "Strong sun wears sealer faster: plan to reseal at the short end of the 2–3 year cycle to keep the color rich." });
  if (input.climate === "cold" && input.use === "driveway") notes.push({ kind: "info", text: "Deicing salts and car traffic wear the sealer faster on driveways; keep it maintained to protect the release color." });

  score = Math.max(0, Math.min(100, score));
  const verdict: Verdict = score >= 85 ? "strong" : score >= 65 ? "caveats" : "rethink";
  return { score, verdict, notes, contrast, sr, heat, blendHex };
}

/* ---------- Main calculation ---------- */

export interface Alternative {
  combo: DocumentedCombo;
  evaluation: Evaluation;
  samePattern: boolean;
}

export interface ColorResult {
  base: BaseFamilyData;
  release: (typeof RELEASE_FAMILIES)[number];
  evaluation: Evaluation;
  baseMatches: Record<ColorSystem, ChipMatch[]>;
  releaseMatches: Record<Exclude<ColorSystem, "solomon">, ChipMatch[]>;
  /** Degrees F hotter than a white base in peak sun (LBNL/EPA rule of thumb). */
  hotterThanWhiteF: number;
  /** Degrees F cooler than a charcoal base in peak sun. */
  coolerThanCharcoalF: number;
  alternatives: Alternative[];
  alternativesAreUpgrades: boolean;
}

const srOfHex = (hex: string) => nearestBaseFamily(hex).sr.typical;

export function degreesFor(srDiff: number) {
  return Math.round(srDiff * 100 * DEG_F_PER_SR_POINT.value);
}

/** "13°F hotter than a white base, 13°F cooler than charcoal in peak sun"; no "0°F" lines at either end. */
export function heatComparison(r: Pick<ColorResult, "hotterThanWhiteF" | "coolerThanCharcoalF">) {
  const vsWhite = r.hotterThanWhiteF > 0 ? `${r.hotterThanWhiteF}°F hotter than a white base` : "about as cool as a white base";
  const vsCharcoal = r.coolerThanCharcoalF > 0 ? `${r.coolerThanCharcoalF}°F cooler than charcoal` : "about as hot as a charcoal base";
  return `${vsWhite}, ${vsCharcoal} in peak sun`;
}

export function calculateColor(input: ColorInputs): ColorResult {
  const base = baseFamily(input.base);
  const release = releaseFamily(input.release);
  const ctx = { pattern: input.pattern, house: input.house, trim: input.trim, use: input.use, sun: input.sun, climate: input.climate };
  const evaluation = evaluatePair({ baseHex: base.ref.hex, releaseHex: release.ref.hex, baseSr: base.sr.typical, releaseSr: srOfHex(release.ref.hex) }, ctx);

  const systems: ColorSystem[] = ["brickform", "butterfield", "increte", "solomon"];
  const baseMatches = Object.fromEntries(systems.map((s) => [s, familyMatches("base", base.id, s)])) as ColorResult["baseMatches"];
  const releaseMatches = {
    brickform: familyMatches("release", release.id, "brickform"),
    butterfield: familyMatches("release", release.id, "butterfield"),
    increte: familyMatches("release", release.id, "increte"),
  };

  const white = baseFamily("white").sr.typical;
  const charcoal = baseFamily("charcoal").sr.typical;

  const candidates = DOCUMENTED_COMBOS.filter(
    (c) => !(nearestBaseFamily(c.base.hex).id === base.id && deltaE(c.release.hex, release.ref.hex) < 8),
  ).map((combo) => {
    const ev = evaluatePair({ baseHex: combo.base.hex, releaseHex: combo.release.hex, baseSr: srOfHex(combo.base.hex), releaseSr: srOfHex(combo.release.hex) }, ctx);
    const samePattern = combo.pattern === input.pattern;
    const rank = ev.score + (samePattern ? 8 : 0) - 0.5 * deltaE(combo.base.hex, base.ref.hex);
    return { combo, evaluation: ev, samePattern, rank };
  });
  const upgrades = evaluation.verdict !== "strong";
  const pool = upgrades ? candidates.filter((c) => c.evaluation.score > evaluation.score) : candidates.filter((c) => c.evaluation.verdict === "strong");
  const alternatives: Alternative[] = [];
  for (const c of pool.sort((p, q) => q.rank - p.rank)) {
    if (alternatives.some((a) => a.combo.base === c.combo.base && a.combo.release === c.combo.release)) continue;
    alternatives.push({ combo: c.combo, evaluation: c.evaluation, samePattern: c.samePattern });
    if (alternatives.length === 2) break;
  }

  return {
    base,
    release,
    evaluation,
    baseMatches,
    releaseMatches,
    hotterThanWhiteF: degreesFor(white - evaluation.sr),
    coolerThanCharcoalF: degreesFor(evaluation.sr - charcoal),
    alternatives,
    alternativesAreUpgrades: upgrades,
  };
}

/* ---------- URL params ---------- */

const PARAM_KEYS: Record<keyof ColorInputs, string> = { base: "b", release: "r", pattern: "p", house: "h", trim: "t", use: "u", sun: "s", climate: "c" };
export const COLOR_PARAM_KEYS = Object.values(PARAM_KEYS);

const ALLOWED: Record<keyof ColorInputs, readonly string[]> = {
  base: BASE_FAMILIES.map((f) => f.id),
  release: RELEASE_FAMILIES.map((f) => f.id),
  pattern: PATTERNS.map((p) => p.id),
  house: HOUSES.map((h) => h.id),
  trim: TRIMS.map((t) => t.id),
  use: Object.keys(USE_LABELS),
  sun: Object.keys(SUN_LABELS),
  climate: Object.keys(CLIMATE_LABELS),
};

export function colorInputsFromParams(params: URLSearchParams, defaults: ColorInputs = COLOR_DEFAULT_INPUTS): ColorInputs {
  const out: ColorInputs = { ...defaults };
  for (const [key, short] of Object.entries(PARAM_KEYS) as [keyof ColorInputs, string][]) {
    const raw = params.get(short);
    if (raw !== null && ALLOWED[key].includes(raw)) (out as unknown as Record<string, string>)[key] = raw;
  }
  return out;
}

export function colorParamsFromInputs(input: ColorInputs, defaults?: ColorInputs): URLSearchParams {
  const p = new URLSearchParams();
  for (const [key, short] of Object.entries(PARAM_KEYS) as [keyof ColorInputs, string][]) {
    if (defaults && defaults[key] === input[key]) continue;
    p.set(short, input[key]);
  }
  return p;
}

/** "Brickform Adobe Buff (1080)", "Butterfield U10 Sonoran Tan", "Increte Walnut (940)", "Solomon 750 Desert Tan". */
export function chipLabel(c: Chip) {
  if (c.system === "brickform" || c.system === "increte") return `${SYSTEM_LABELS[c.system]} ${c.name} (${c.code})`;
  if (c.system === "butterfield") return `Butterfield ${c.code} ${c.name}`;
  return `Solomon ${c.code} ${c.name}`;
}
