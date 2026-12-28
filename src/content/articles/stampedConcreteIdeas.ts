import type { Article } from "../types";
import { CURRENT_YEAR } from "@/lib/year";
import { moneyRange, perSqftRange } from "@/lib/format";
import { INSTALLED, type Range } from "@/lib/tools/data/paving";
import { LIFESPAN_YEARS, STAMPED_RESEAL_PER_SQFT, STAMPED_RESEAL_YEARS, STAMPED_TIER } from "@/lib/tools/data/lifetime";
import { calculatePatterns, PATTERN_DEFAULT_INPUTS, perSqFtFor, specOf, type SlipRating } from "@/lib/tools/stampedPattern";
import { PATTERN_SPECS, type Difficulty, type PatternId } from "@/lib/tools/data/stampedPattern";
import { baseFamily, degreesFor } from "@/lib/tools/stampedColor";
import { DEG_F_PER_SR_POINT, PEAK_PAVEMENT_F, type BaseFamily } from "@/lib/tools/data/stampedColor";
import { htmlTable } from "../tools/_shared";
import copyJson from "./stamped-concrete-ideas.json";

/**
 * All published wording lives in stamped-concrete-ideas.json. That file is delivered whole by the writer model
 * (see the unwatermarked-copy skill) and must not be edited by hand. This file only holds images, links and numbers;
 * the copy refers to numbers as {{token}}.
 */
export interface IdeasCopy {
  title: string;
  headline: string;
  metaDescription: string;
  intro: string;
  /** "Which one to pick" table between the intro and idea 1. */
  picks: { heading: string; headers: string[]; rows: string[][] };
  ideas: { id: string; heading: string; priceLine: string; body: string; imageAlt: string; imageCaption: string }[];
  patternTable: { headers: string[]; patterns: Record<string, string>; grip: Record<string, string>; diy: Record<string, string> };
  colorTable: { headers: string[]; colors: Record<string, string> };
  sections: { id: string; heading: string; body: string }[];
  faqs: { question: string; answer: string }[];
}

const mul = (r: Range, f: number): Range => ({ low: r.low * f, typical: r.typical * f, high: r.high * f });
const add = (x: Range, y: Range): Range => ({ low: x.low + y.low, typical: x.typical + y.typical, high: x.high + y.high });
const ideaPsf = (id: PatternId): Range => {
  const p = perSqFtFor(specOf(id), "standard", 1);
  return { low: p.low, typical: (p.low + p.high) / 2, high: p.high };
};
const reflects = (id: BaseFamily) => `${Math.round(baseFamily(id).sr.typical * 100)}%`;
const hotter = (id: BaseFamily) => `${degreesFor(baseFamily("white").sr.typical - baseFamily(id).sr.typical)}°F`;
const slip = Object.fromEntries(calculatePatterns(PATTERN_DEFAULT_INPUTS).ranked.map((r) => [r.spec.id, r.slip])) as Record<PatternId, SlipRating>;

/** 20 × 20 ft patio with an 18 in stamped band around a plain field. */
const FIELD = 17 * 17;
const BAND = 20 * 20 - FIELD;
const TABLE_COLORS = ["cream", "terra-cotta", "buff", "light-gray", "tan", "medium-gray", "brick-red", "brown", "charcoal"] as const satisfies readonly BaseFamily[];

export const IDEAS_TOKENS: Record<string, string> = {
  YEAR: String(CURRENT_YEAR),
  basic: perSqftRange(STAMPED_TIER.basic),
  midrange: perSqftRange(STAMPED_TIER.standard),
  custom: perSqftRange(STAMPED_TIER.custom),
  basic300: moneyRange(mul(STAMPED_TIER.basic, 300)),
  midrange300: moneyRange(mul(STAMPED_TIER.standard, 300)),
  custom300: moneyRange(mul(STAMPED_TIER.custom, 300)),
  seamlessBasic: perSqftRange({ ...STAMPED_TIER.basic, high: STAMPED_TIER.basic.typical }),
  plain: perSqftRange(INSTALLED["plain-concrete"]),
  concretePaver: perSqftRange(INSTALLED["concrete-paver"]),
  clayBrick: perSqftRange(INSTALLED["clay-brick"]),
  flagstone: perSqftRange(INSTALLED["flagstone-dry"]),
  travertine: perSqftRange(INSTALLED.travertine),
  ...Object.fromEntries(PATTERN_SPECS.map((p) => [`cost:${p.id}`, perSqftRange(ideaPsf(p.id))])),
  bandArea: String(BAND),
  bandShare: `${Math.round((BAND / 400) * 100)}%`,
  bandTotal: moneyRange(add(mul(INSTALLED["plain-concrete"], FIELD), mul(STAMPED_TIER.standard, BAND))),
  basic400: moneyRange(mul(STAMPED_TIER.basic, 400)),
  full400: moneyRange(mul(STAMPED_TIER.standard, 400)),
  circleArea: String(Math.round(Math.PI * 64)),
  circleTotal: moneyRange(mul(STAMPED_TIER.custom, Math.PI * 64)),
  ...Object.fromEntries(TABLE_COLORS.map((id) => [`reflect:${id}`, reflects(id)])),
  ...Object.fromEntries(TABLE_COLORS.map((id) => [`hotter:${id}`, hotter(id)])),
  peakPavement: `${PEAK_PAVEMENT_F.low}–${PEAK_PAVEMENT_F.high}°F`,
  reflectWhite: reflects("white"),
  degPer10: `${Math.round(DEG_F_PER_SR_POINT.value * 10)}°F`,
  resealFreeze: String(STAMPED_RESEAL_YEARS["freeze-thaw"].value),
  resealMild: String(STAMPED_RESEAL_YEARS.mild.value),
  resealPsf: `$${STAMPED_RESEAL_PER_SQFT.low.toFixed(2)}–${STAMPED_RESEAL_PER_SQFT.high.toFixed(2)}`,
  reseal300: moneyRange(mul(STAMPED_RESEAL_PER_SQFT, 300)),
  lifespan: `${LIFESPAN_YEARS.stamped.low}–${LIFESPAN_YEARS.stamped.high}`,
};

const IMG = "https://images.pourcanvas.com/";
/** Photo and inspiration links per idea, in page order. */
const IDEAS: { id: string; image: string; inspirationSlugs?: string[] }[] = [
  { id: "ashlar-slate", image: "gray-ashlar-slate-stamped-concrete-patio-traditional-home.jpg", inspirationSlugs: ["ashlar-slate-patio-charcoal", "stamped-concrete-patio-grey"] },
  { id: "herringbone", image: "herringbone-brick-stamped-concrete-patio-brick-colonial.jpg", inspirationSlugs: ["herringbone-brick-patio"] },
  { id: "flagstone", image: "random-flagstone-stamped-concrete-patio-garden.jpg", inspirationSlugs: ["flagstone-patio-grey", "flagstone-stamped-patio-buff"] },
  { id: "wood-plank", image: "wood-plank-stamped-concrete-patio-farmhouse.jpg", inspirationSlugs: ["patio-wood-plank-concrete", "wood-plank-stamped-walkway"] },
  { id: "cobblestone-border", image: "concrete-patio-with-cobblestone-stamped-border.jpg", inspirationSlugs: ["cobblestone-stamped-patio", "cobblestone-driveway-border"] },
  { id: "terracotta", image: "terracotta-stamped-concrete-patio-spanish-style-home.jpg", inspirationSlugs: ["terracotta-stamped-patio"] },
  { id: "travertine", image: "ivory-travertine-look-stamped-concrete-patio.jpg", inspirationSlugs: ["pool-deck-travertine"] },
  { id: "seamless-slate", image: "modern-stamped-concrete-patio-seamless-slate-gray.jpg", inspirationSlugs: ["concrete-patio-ideas-modern-grey"] },
  { id: "slate-tile-grid", image: "large-slate-tile-stamped-concrete-patio-modern-grid.jpg", inspirationSlugs: ["scored-grid-concrete-patio"] },
  { id: "running-bond", image: "running-bond-brick-stamped-concrete-patio-backyard.jpg" },
  { id: "european-fan", image: "european-fan-stamped-concrete-patio-courtyard.jpg" },
  { id: "basket-weave", image: "basket-weave-brick-stamped-concrete-patio.jpg" },
  { id: "fire-pit-circle", image: "circular-stamped-concrete-patio-fire-pit.jpg", inspirationSlugs: ["circle-patio-pattern"] },
  { id: "two-tone-border", image: "two-tone-stamped-concrete-patio-charcoal-border.jpg" },
  { id: "stamped-steps", image: "stamped-concrete-patio-steps-ashlar-treads-cobblestone-risers.jpg", inspirationSlugs: ["stamped-concrete-steps-entry"] },
];

const must = <T>(v: T | undefined, what: string): T => {
  if (v === undefined || v === "") throw new Error(`stamped-concrete-ideas copy: missing ${what}`);
  return v;
};

export function buildIdeasArticle(copy: IdeasCopy): Article {
  const pt = copy.patternTable;
  const ct = copy.colorTable;
  const tables: Record<string, string> = {
    patternTable: `<div class="overflow-x-auto">${htmlTable(
      pt.headers,
      PATTERN_SPECS.map((p) => [
        must(pt.patterns[p.id], `pattern ${p.id}`),
        perSqftRange(ideaPsf(p.id)),
        moneyRange(mul(ideaPsf(p.id), 300)),
        must(pt.grip[slip[p.id]], `grip ${slip[p.id]}`),
        must(pt.diy[p.diy as Difficulty], `diy ${p.diy}`),
      ]),
    )}</div>`,
    colorTable: htmlTable(ct.headers, TABLE_COLORS.map((id) => [must(ct.colors[id], `color ${id}`), reflects(id), hotter(id)])),
  };
  const fill = (s: string) => s.replace(/\{\{([^}]+)\}\}/g, (_, k: string) => must(IDEAS_TOKENS[k] ?? tables[k], `token ${k}`));
  if (copy.picks.rows.some((row) => row.length !== copy.picks.headers.length)) throw new Error("stamped-concrete-ideas copy: uneven picks table");
  if (pt.headers.length !== 5 || ct.headers.length !== 3) throw new Error("stamped-concrete-ideas copy: wrong table header count");
  if (copy.ideas.map((i) => i.id).join() !== IDEAS.map((i) => i.id).join()) throw new Error("stamped-concrete-ideas copy: ideas missing or out of order");

  return {
    slug: "stamped-concrete-ideas",
    pillar: "patio",
    title: fill(copy.title),
    headline: fill(copy.headline),
    metaDescription: fill(copy.metaDescription),
    targetKeywords: ["stamped concrete patio ideas", "stamped concrete patio designs", "modern stamped concrete patio", "stamped concrete patterns"],
    ogImage: `${IMG}patio-stamped-concrete-ideas.jpg`,
    publishedAt: "2026-03-31",
    updatedAt: "2026-12-28",
    intro: fill(copy.intro),
    sections: [
      { heading: fill(copy.picks.heading), body: htmlTable(copy.picks.headers.map(fill), copy.picks.rows.map((row) => row.map(fill))) },
      ...copy.ideas.map((idea, i) => ({
        heading: `${i + 1}. ${fill(idea.heading)}`,
        image: IMG + IDEAS[i].image,
        imageAlt: fill(idea.imageAlt),
        imageCaption: fill(idea.imageCaption),
        body: `<p class="mb-3 text-sm font-semibold text-foreground">${fill(must(idea.priceLine, `price line ${idea.id}`))}</p>${fill(idea.body)}`,
        ...(IDEAS[i].inspirationSlugs && { inspirationSlugs: IDEAS[i].inspirationSlugs }),
      })),
      ...copy.sections.map((s) => ({ heading: fill(s.heading), body: fill(s.body) })),
    ],
    relatedSlugs: ["stamped-concrete-patterns", "concrete-patio-cost", "patio-color-ideas"],
    relatedMaterials: ["stamped-concrete"],
    relatedTools: ["stamped-concrete-pattern-selector", "stamped-concrete-color-picker", "stamped-concrete-vs-pavers-cost-calculator", "patio-cost-calculator"],
    faqs: copy.faqs.map((f) => ({ question: fill(f.question), answer: fill(f.answer) })),
  };
}

export const stampedConcreteIdeas = buildIdeasArticle(copyJson as IdeasCopy);
