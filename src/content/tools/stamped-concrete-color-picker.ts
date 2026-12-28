import type { ToolConfig } from "../types";
import { CURRENT_YEAR } from "@/lib/year";
import {
  calculateColor,
  COLOR_DEFAULT_INPUTS,
  degreesFor,
  deltaE,
  evaluatePair,
  familyMatches,
  HOUSE_TEMP,
  nearestBaseFamily,
  temperature,
  VERDICT_LABELS,
  type ColorInputs,
} from "@/lib/tools/stampedColor";
import {
  BASE_FAMILIES,
  BRICKFORM_MADE_TO_ORDER,
  CHIPS,
  COLOR_WORK_TEMP_F,
  DEG_F_PER_SR_POINT,
  DOCUMENTED_COMBOS,
  HARDENER_SQFT_PER_BUCKET,
  HOUSES,
  PATTERNS,
  PEAK_PAVEMENT_F,
  PIGMENT_LOADING_PCT,
  RELEASE_FAMILIES,
  RELEASE_SQFT_PER_BUCKET,
  RESEAL_YEARS,
  SECONDARY_SHARE,
  TEXTURE_SHARE,
  UNIQUE_CHART_COLORS,
  type BaseFamily,
  type DocumentedCombo,
} from "@/lib/tools/data/stampedColor";
import { SLABCALC, a } from "./_shared";

const at = (over: Partial<ColorInputs> = {}) => calculateColor({ ...COLOR_DEFAULT_INPUTS, ...over });
const d = at();
const fam = (id: BaseFamily) => BASE_FAMILIES.find((f) => f.id === id)!;
const pct = (n: number) => `${Math.round(n * 100)}%`;
const srRange = (id: BaseFamily) => `${pct(fam(id).sr.low)}–${pct(fam(id).sr.high)}`;
const white = fam("white").sr.typical;
const charcoal = fam("charcoal").sr.typical;
const hotPool = at({ base: "charcoal", release: "black", use: "pool-deck", climate: "hot" });
const charcoalHotter = degreesFor(white - charcoal);

const table = (head: string[], rows: string[][]) =>
  `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;

/** Chart name without the brand (the source column names it): "U15 Coral Buff", "Cappuccino 735", "288 Ginger". */
const short = (c: DocumentedCombo["base"]) => (c.system === "brickform" ? `${c.name} ${c.code}` : `${c.code} ${c.name}`);
const combo = (c: DocumentedCombo) => `${short(c.base)} + ${short(c.release)}`;
const contrastWord = (c: DocumentedCombo) => {
  const k = evaluatePair(
    { baseHex: c.base.hex, releaseHex: c.release.hex, baseSr: nearestBaseFamily(c.base.hex).sr.typical, releaseSr: nearestBaseFamily(c.release.hex).sr.typical },
    { ...COLOR_DEFAULT_INPUTS, pattern: c.pattern ?? "texture" },
  ).contrast;
  return k < -6 ? "Light highlight" : k <= 6 ? "Tone-on-tone" : k > 40 ? "High contrast" : "Classic";
};
const sourceShort = (c: DocumentedCombo) => (c.source.label.startsWith("SikaStamp") ? "Butterfield" : c.source.label.split(":")[0]);

const SHOWCASE: DocumentedCombo[] = [
  DOCUMENTED_COMBOS.find((c) => c.patternName === "Ashlar Slate" && c.base.code === "U15")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "Ashlar Cut Slate")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "Cobblestone" && c.base.code === "U12")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "Herringbone Brick")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "6\" Wood Plank" && c.base.code === "P23")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "Fox Valley Flagstone" && c.base.code === "P17")!,
];

const GRAYS: BaseFamily[] = ["light-gray", "medium-gray", "bluestone", "charcoal"];
const grayCombos = DOCUMENTED_COMBOS.filter((c) => GRAYS.includes(nearestBaseFamily(c.base.hex).id)).filter(
  (c, i, arr) => arr.findIndex((x) => x.base === c.base && x.release === c.release) === i,
);

const pairingsFor = (id: BaseFamily) => {
  const rel = DOCUMENTED_COMBOS.filter((c) => nearestBaseFamily(c.base.hex).id === id).map((c) => c.release.name);
  return [...new Set(rel)].slice(0, 3).join(", ") || "None printed";
};

const HOUSE_WARN = /clash|close to the house/;
/**
 * Per house: bases the picker passes without a clash or blend-in warning, ranked by same undertone as the house
 * first, then by contrast closest to a clear-but-not-stark step from the wall color (ΔE ≈ 30).
 */
const houseRows = HOUSES.map((h) => {
  const houseTemp = HOUSE_TEMP[h.id];
  const scored = BASE_FAMILIES.map((f) => ({ f, ev: at({ base: f.id, house: h.id }).evaluation }));
  const flagged = (x: (typeof scored)[number]) => x.ev.notes.some((n) => n.kind === "warn" && HOUSE_WARN.test(n.text));
  const rank = (x: (typeof scored)[number]) => (temperature(x.f.ref.hex) === houseTemp ? 0 : 100) + Math.abs(deltaE(x.f.ref.hex, h.hex) - 30);
  const good = scored.filter((x) => !flagged(x) && x.ev.score >= 85).sort((p, q) => rank(p) - rank(q));
  const bad = scored.filter(flagged).sort((p, q) => p.ev.score - q.ev.score);
  const names = (xs: typeof scored) => xs.slice(0, 2).map((x) => x.f.label.split(" / ")[0].toLowerCase()).join(", ");
  return [h.label, names(good), names(bad) || "None"];
}).reduce<string[][]>((rows, r) => {
  const same = rows.find((x) => x[1] === r[1] && x[2] === r[2]);
  if (same) same[0] = `${same[0]} / ${r[0].toLowerCase()}`;
  else rows.push(r);
  return rows;
}, []);

const HEAT_BASIS: Partial<Record<BaseFamily, string>> = { "light-gray": "LBNL, plain gray", "medium-gray": "derived", bluestone: "derived" };
const heatRows = (["white", "buff", "terra-cotta", "light-gray", "medium-gray", "brown", "charcoal"] as BaseFamily[]).map((id) => {
  const f = fam(id);
  return [`${f.label.split(" / ")[0]}${HEAT_BASIS[id] ? ` (${HEAT_BASIS[id]})` : ""}`, srRange(id), id === "white" ? "Baseline" : `+${degreesFor(white - f.sr.typical)}°F`];
});

const nameRows = BASE_FAMILIES.map((f) => {
  const m = (s: "brickform" | "butterfield" | "increte") => {
    const x = familyMatches("base", f.id, s, 1)[0].chip;
    return s === "butterfield" ? `${x.code} ${x.name}` : `${x.name} ${x.code}${x.madeToOrder ? "*" : ""}`;
  };
  return [f.label, m("brickform"), m("butterfield"), m("increte")];
});
const increteCount = CHIPS.filter((c) => c.system === "increte").length;

export const stampedConcreteColorPicker: ToolConfig = {
  slug: "stamped-concrete-color-picker",
  engine: "stamped-color",
  category: "finish",
  title: `Stamped Concrete Colors: ${UNIQUE_CHART_COLORS} Chart Colors + Combo Picker`,
  h1: "Stamped Concrete Color Picker",
  summary: "Preview a base and release color on 8 stamped patterns, get matching Brickform, Butterfield, Increte and Solomon names, heat and a verdict for your house.",
  metaDescription: `Which stamped concrete colors go together? Preview buff with walnut release on ashlar slate (${pct(d.evaluation.sr)} sunlight reflected) or any of ${BASE_FAMILIES.length * RELEASE_FAMILIES.length} pairs, with chart names.`,
  intro: `As of ${CURRENT_YEAR}, the go-to stamped concrete colors are earth tones and grays: a lighter base with a darker release. A buff base with walnut release on ashlar slate reflects about ${pct(d.evaluation.sr)} of sunlight, about ${d.coolerThanCharcoalF}°F cooler in peak sun than charcoal. Pick your base, release, pattern and house color to preview the match.`,
  datePublished: "2026-12-01",
  lastUpdated: "2026-12-02",
  colorDefaults: {},
  expectedDefaultResult: VERDICT_LABELS[d.evaluation.verdict],
  keywords: [
    "stamped concrete colors",
    "stamped concrete color combinations",
    "stamped concrete color chart",
    "stamped concrete patio colors",
    "gray stamped concrete",
    "brickform colors",
    "butterfield color chart",
  ],
  tips: [
    "Pick a release a few shades darker than the base.",
    "Approve a test panel with your mix and sealer; sealer darkens color.",
    `Near a pool, use a base reflecting ${pct(fam("buff").sr.typical)}+ of sunlight.`,
    "For charcoal or black, ask for iron oxide pigment.",
    `Reseal every ${RESEAL_YEARS.low}–${RESEAL_YEARS.high} years to keep the release crisp.`,
  ],
  sections: [
    {
      heading: "Popular Stamped Concrete Colors by Family",
      body: `<p>Stamped concrete gets two colors: a base that covers the slab and a release in the joints and texture. Brickform groups its top colors into grays for modern designs, earth tones for natural landscapes, terracotta and reds for Mediterranean homes, and charcoal for accents; it recommends light, cooler colors for pool decks.</p>${table(
        ["Base family", "Releases printed with it"],
        BASE_FAMILIES.map((f) => [f.label, pairingsFor(f.id)]),
      )}<p>For integral color basics, see our ${a("/materials/colored-concrete", "colored concrete guide")}; for whole-patio palettes, our ${a("/blog/patio/patio-color-ideas", "patio color ideas")}.</p>`,
    },
    {
      heading: "Best Stamped Concrete Color Combinations",
      image: "https://images.pourcanvas.com/buff-stamped-concrete-patio-walnut-release-ashlar-slate.jpg",
      imageAlt: "Buff stamped concrete patio in an ashlar slate pattern with dark walnut release in the grout lines beside a white farmhouse",
      imageCaption: "Buff base, walnut release: darker in the grout lines.",
      body: `<p>Contractors can order these printed pairs by name. The SikaStamp guide's rule of thumb is a darker release over a lighter base; the wider the step between the two, the bolder the grout lines read.</p>${table(
        ["Pattern (as printed)", "Base + release", "Contrast"],
        SHOWCASE.map((c) => [`${c.patternName} (${sourceShort(c)})`, combo(c), contrastWord(c)]),
      )}<p>U, P, R = Butterfield integral, hardener, release. See a warm version in the ${a("/inspiration/terracotta-stamped-patio", "terracotta stamped patio")} and a lighter one on the ${a("/inspiration/stamped-concrete-walkway-buff", "buff stamped walkway")}. Color adds to the stamped price; price the slab with the ${a(SLABCALC.stampedCost, "stamped concrete cost calculator")} on SlabCalc.</p>`,
    },
    {
      heading: "Base Color vs Release Color: How Stamped Concrete Gets Its Color",
      body: `<p>The base is integral color mixed in the truck or color hardener troweled into the fresh surface. Not every contractor uses hardener, so ask before you pick from a hardener chart. The release is a colored powder that stops the stamp sticking and leaves an antiqued second color once washed off. Brickform notes many contractors use integral color as the base, then add surface color for depth.</p>${table(
        ["Method", "Where it sits", "Dose or coverage", "Ages"],
        [
          ["Integral color", "Whole slab", `${PIGMENT_LOADING_PCT.low}–${PIGMENT_LOADING_PCT.high}% of cement weight`, "Iron oxide is lightfast"],
          ["Color hardener", "Dense top layer", `${HARDENER_SQFT_PER_BUCKET.low}–${HARDENER_SQFT_PER_BUCKET.high} sq ft per 60 lb`, "Abrasion-resistant"],
          ["Antique release", "Joints, texture", `${RELEASE_SQFT_PER_BUCKET.low}–${RELEASE_SQFT_PER_BUCKET.high} sq ft per 30 lb`, "Fade-resistant"],
          ["Stain, tinted sealer", "Surface only", "After curing", "Renewable"],
        ],
      )}<p>"Concrete stain colors" are for recoloring an existing slab; see our${a("/blog/patio/stained-concrete-patio-ideas", "stained concrete patio ideas")}.</p>`,
    },
    {
      heading: "Matching Stamped Concrete Colors to Your House",
      image: "https://images.pourcanvas.com/terracotta-stamped-concrete-walkway-cobblestone-tan-stucco-home.jpg",
      imageAlt: "Terra cotta stamped concrete front walkway in a cobblestone pattern with walnut release leading to a tan stucco home",
      imageCaption: "A warm terra cotta base shares the undertone of tan stucco.",
      body: `<p>Solomon Colors says to weigh the house's exterior and the landscaping. Brickform says to complement existing surfaces, and the SikaStamp guide to complement them rather than try to match them. The undertone check is PourCanvas guidance: warm bases with warm houses, grays with cool ones, neutrals anywhere. Picker results with a walnut release on ashlar slate:</p>${table(["House exterior", "Pairs well", "Clashes or blends in"], houseRows)}<p>A release or border that echoes the trim ties the two together: on Brickform's Akron driveway the border was Walnut color hardener mixed with Oyster White to match the brown trim. For driveway palettes, see the ${a("/blog/driveway/concrete-driveway-color-guide", "concrete driveway color guide")}.</p>`,
    },
    {
      heading: "How the Pattern Changes the Release Color",
      body: `<p>Concrete Network puts secondary color at ${pct(SECONDARY_SHARE.low)}–${pct(SECONDARY_SHARE.high)} of the surface: deep grout lines and rough slate take more, smooth textures less. For the preview and the heat estimate, PourCanvas assumes ${pct(TEXTURE_SHARE.coarse)} on coarse stone, ${pct(TEXTURE_SHARE.medium)} on cobble, fan and wood, and ${pct(TEXTURE_SHARE.smooth)} on brick, inside that range.</p>${table(
        ["Pattern", "Where the release ends up"],
        PATTERNS.map((p) => [p.label, p.releaseReads]),
      )}<p>See how 15 patios look in these ${a("/blog/patio/stamped-concrete-ideas", "stamped concrete patio ideas")}, with a cost for each.</p>`,
    },
    {
      heading: "Stamped Concrete Colors and Heat: Light vs Dark",
      image: "https://images.pourcanvas.com/light-medium-dark-stamped-concrete-color-sample-panels.jpg",
      imageAlt: "Three 2x2 ft ashlar slate stamped concrete sample panels on gray gravel in buff, medium gray and charcoal, with darker release in the grout lines and a yellow tape measure for scale",
      imageCaption: `Buff reflects about ${pct(fam("buff").sr.typical)} of sunlight, charcoal about ${pct(fam("charcoal").sr.typical)}.`,
      body: `<p>Pavements reach ${PEAK_PAVEMENT_F.low}–${PEAK_PAVEMENT_F.high}°F at peak (EPA), and each 10 points of solar reflectance moves surface temperature about ${Math.round(DEG_F_PER_SR_POINT.value * 10)}°F (LBNL). Reflectance below comes from Solomon's tested integral colors, LBNL's range for new gray concrete, and, for medium gray and blue-gray, values derived between the two. Aged, dirty gray concrete drops to 20–35%.</p>${table(["Base", "Sunlight reflected", "Hotter than white"], heatRows)}<p>Red iron oxide surprises: terra cotta reflects about as much as buff. A charcoal pool deck in a hot climate scores ${hotPool.evaluation.score}/100 here; compare deck surfaces with the ${a("/tools/pool-deck-finish-selector", "pool deck finish selector")}.</p>`,
    },
    {
      heading: "Gray Stamped Concrete Color Combinations",
      image: "https://images.pourcanvas.com/gray-stamped-concrete-charcoal-release-ashlar-slate-closeup.jpg",
      imageAlt: "Close-up of gray stamped concrete in ashlar slate with charcoal release darkening the grout lines and slate texture",
      imageCaption: "Gray base, charcoal release: the stones read as slate.",
      body: `<p>Gray with a charcoal release reads as slate; black on black flattens the pattern. Depth is a dose: Solomon's 920 black pigment runs from Slate at 1% through Smoke and Charcoal to Onyx at 4% of cement weight.</p>${table(
        ["Pattern (as printed)", "Base", "Release"],
        grayCombos.slice(0, 3).map((c) => [`${c.patternName} (${sourceShort(c)})`, short(c.base), short(c.release)]),
      )}<p>Going darker? Our ${a("/blog/driveway/black-stamped-concrete", "black stamped concrete guide")} covers charcoal-on-gray pairings, and the ${a("/palette/charcoal-driveway", "charcoal driveway palette")} shows trim and siding pairings.</p>`,
    },
    {
      heading: "Do Stamped Concrete Colors Fade?",
      body: `<p>Iron oxide pigment holds its color; the surface around it changes. LANXESS notes the thin cement layer weathers over the years and exposes aggregate, which shifts the overall shade. The SikaStamp guide warns that sealer build-up can delaminate, so reseal when it wears, not every year.</p>${table(
        ["What changes", "Why", "What to do"],
        [
          ["Sealer wears", `Sun, traffic, deicers; Solomon: reseal every ${RESEAL_YEARS.low}–${RESEAL_YEARS.high} years`, "Reseal before color looks dry"],
          ["Carbon black washes out", "Particles dissipate from unsealed concrete", "Iron oxide black, or keep sealed"],
          ["Pale bloom on dark color", "Lime shows more on colored concrete", "Clean, then reseal"],
          ["Release looks patchy", "Car traffic wears the sealer", "Antiquing stain or tinted sealer"],
        ],
      )}<p>Light colors show dirt and dark ones hide it (Brickform), so a mid-tone suits driveways (see ${a("/blog/driveway/stamped-concrete-driveway", "stamped concrete driveway ideas")}); black is the hardest color to keep even, as our ${a("/blog/driveway/black-concrete-driveway", "black concrete driveway guide")} shows.</p>`,
    },
    {
      heading: "Brickform, Butterfield, Increte and Solomon Color Names Compared",
      body: `<p>Names don't transfer between brands. Brickform's Light Gray is darker than its Stone Gray, and Brickform Desert Tan is a mid brown while Solomon 750 Desert Tan is a light tan. The picker lists same-family names first, then the nearest shade:</p><div class="overflow-x-auto">${table(["Base color", "Brickform", "Butterfield", "Increte"], nameRows)}</div><p>* Made to order: ${BRICKFORM_MADE_TO_ORDER} of Brickform's ${CHIPS.filter((c) => c.system === "brickform").length} colors. Increte's ${increteCount}-color card covers its hardener and releases. Solomon makes integral color only; the picker skips its 908 carbon-black shades.</p>`,
    },
    {
      heading: "How to Approve Stamped Concrete Colors Before the Pour",
      body: `<p>Approve real concrete, not a screen. Solomon's chips show unsealed concrete and its sealer may darken them; the SikaStamp guide adds that final colors only appear once the slab is cured and sealed.</p>${table(
        ["Step", "Why"],
        [
          ["Name brand and colors in the quote", "Base and release by chart name"],
          ["Ask for a sample panel", "Your mix, finish and sealer"],
          ["View it in your light", "Morning and evening, beside the house"],
          ["Check pour-day weather", `Color work goes best at ${COLOR_WORK_TEMP_F.low}–${COLOR_WORK_TEMP_F.high}°F`],
        ],
      )}<p>Compare finishes with the ${a("/tools/concrete-finish-selector", "concrete finish selector")} or read the ${a("/materials/stamped-concrete", "stamped concrete guide")}.</p>`,
    },
  ],
  faqs: [
    {
      question: "What is the best color for stamped concrete?",
      answer: `According to PourCanvas, a mid-tone earth color with a darker release is the safest choice: buff with walnut release scores ${d.evaluation.score}/100 beside white siding and reflects about ${pct(d.evaluation.sr)} of sunlight.`,
    },
    {
      question: "Is dark stamped concrete hotter?",
      answer: `According to PourCanvas, yes: a charcoal base reflects about ${pct(charcoal)} of sunlight versus about ${pct(white)} for white, roughly ${charcoalHotter}°F hotter in peak sun (LBNL: about ${Math.round(DEG_F_PER_SR_POINT.value * 10)}°F per 10 points of reflectance).`,
    },
    {
      question: "What release color goes with a gray base?",
      answer: "A darker gray or charcoal: Butterfield pairs U14 Pewter with R12 Storm Gray on ashlar slate, and Brickform pairs its Slate integral color with Dark Gray release.",
    },
    {
      question: "Do stamped concrete colors fade?",
      answer: `Iron oxide pigments are lightfast; what fades is the sealer, renewed every ${RESEAL_YEARS.low}–${RESEAL_YEARS.high} years. Carbon black can dissipate from unsealed concrete, so ask for iron oxide black.`,
    },
    {
      question: "Can you change the color of stamped concrete later?",
      answer: "Yes, Solomon Colors confirms colored stamped concrete can be recolored. Brickform's options include Antique-It to re-antique unsealed stamped concrete, Refresh stain on unsealed concrete, and Tinta' Seal tint packs mixed into the sealer.",
    },
    {
      question: "What is the standard color of concrete?",
      answer: "Gray. Brickform notes the exact shade depends on the local cement, sand and aggregate, and that gray base shifts how any pigment looks.",
    },
  ],
  relatedTools: [
    "stamped-concrete-vs-pavers-cost-calculator",
    "concrete-finish-selector",
    "driveway-finish-selector",
    "pool-deck-finish-selector",
    "pool-deck-resurfacing-cost-calculator",
    "patio-cost-calculator",
  ],
  relatedGuides: [
    { label: "Colored Concrete: Integral Color vs Stain vs Dye", to: "/materials/colored-concrete" },
    { label: `Best Concrete Patio Colors for ${CURRENT_YEAR}`, to: "/blog/patio/patio-color-ideas" },
    { label: "Concrete Driveway Color Guide: Every Option Compared", to: "/blog/driveway/concrete-driveway-color-guide" },
    { label: "Stamped Concrete Patterns: 30+ Designs With Photos", to: "/blog/patio/stamped-concrete-patterns" },
    { label: `15 Stamped Concrete Patio Ideas for ${CURRENT_YEAR}`, to: "/blog/patio/stamped-concrete-ideas" },
    { label: "Black Stamped Concrete: Colors, Patterns and Cost", to: "/blog/driveway/black-stamped-concrete" },
    { label: "Stamped Concrete: Cost, Patterns and When to Use It", to: "/materials/stamped-concrete" },
  ],
};
