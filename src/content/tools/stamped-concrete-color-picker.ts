import type { ToolConfig } from "../types";
import { CURRENT_YEAR } from "@/lib/year";
import {
  calculateColor,
  COLOR_DEFAULT_INPUTS,
  degreesFor,
  evaluatePair,
  matchChips,
  nearestBaseFamily,
  VERDICT_LABELS,
  type ColorInputs,
} from "@/lib/tools/stampedColor";
import {
  BASE_FAMILIES,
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
  DOCUMENTED_COMBOS.find((c) => c.patternName === "Large Stone Fan")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "Herringbone Brick")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "New Brick Running Bond")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "6\" Wood Plank" && c.base.code === "P23")!,
  DOCUMENTED_COMBOS.find((c) => c.patternName === "Fox Valley Flagstone" && c.base.code === "P17")!,
];

const GRAYS: BaseFamily[] = ["light-gray", "medium-gray", "bluestone", "charcoal"];
const grayCombos = DOCUMENTED_COMBOS.filter((c) => GRAYS.includes(nearestBaseFamily(c.base.hex).id)).filter(
  (c, i, arr) => arr.findIndex((x) => x.base === c.base && x.release === c.release) === i,
);

const STYLE: Record<BaseFamily, string> = {
  white: "Bright, coolest underfoot; shows dirt",
  cream: "Soft travertine look; pool decks",
  "light-gray": "Modern, lets plants and house lead",
  buff: "Natural stone; the safest all-rounder",
  tan: "Warm earth tone for ashlar and wood",
  "medium-gray": "Slate and bluestone looks",
  bluestone: "Cool, formal bluestone",
  brown: "Deep earth tone; hides wear",
  "terra-cotta": "Mediterranean and Southwestern homes",
  "brick-red": "Brick patterns, traditional homes",
  charcoal: "Bold modern look, borders and accents",
};

const pairingsFor = (id: BaseFamily) => {
  const rel = DOCUMENTED_COMBOS.filter((c) => nearestBaseFamily(c.base.hex).id === id).map((c) => c.release.name);
  return [...new Set(rel)].slice(0, 3).join(", ") || "None printed";
};

const houseRows = HOUSES.map((h) => {
  const scored = BASE_FAMILIES.map((f) => ({ f, ev: at({ base: f.id, house: h.id }).evaluation }));
  const good = scored.filter((s) => !s.ev.notes.some((n) => n.kind === "warn" && /clash|close to the house/.test(n.text))).sort((p, q) => q.ev.score - p.ev.score);
  const bad = scored.filter((s) => s.ev.notes.some((n) => n.kind === "warn" && /clash|close to the house/.test(n.text)));
  const worst = bad.sort((p, q) => p.ev.score - q.ev.score).slice(0, 3).map((s) => s.f.label.toLowerCase());
  return [h.label, good.slice(0, 2).map((s) => s.f.label.toLowerCase()).join(", "), worst.join(", ") || "None"];
});

const heatRows = (["white", "cream", "light-gray", "buff", "terra-cotta", "tan", "medium-gray", "brick-red", "brown", "bluestone", "charcoal"] as BaseFamily[]).map((id) => {
  const f = fam(id);
  return [f.label, srRange(id), `+${degreesFor(white - f.sr.typical)}°F`];
});

const nameRows = BASE_FAMILIES.map((f) => {
  const m = (s: "brickform" | "butterfield") => {
    const x = matchChips(f.ref.hex, s, "base", 1)[0];
    return s === "brickform" ? `${x.chip.name} ${x.chip.code}` : `${x.chip.code} ${x.chip.name}`;
  };
  return [f.label, m("brickform"), m("butterfield")];
});

export const stampedConcreteColorPicker: ToolConfig = {
  slug: "stamped-concrete-color-picker",
  engine: "stamped-color",
  category: "finish",
  title: `Stamped Concrete Colors: ${CHIPS.length} Chart Colors + Combo Picker`,
  h1: "Stamped Concrete Color Picker",
  summary: "Preview a base and release color on 8 stamped patterns, get matching Brickform, Butterfield and Solomon names, heat and a verdict for your house.",
  metaDescription: `Which stamped concrete colors go together? Preview buff with walnut release on ashlar slate (${pct(d.evaluation.sr)} sunlight reflected) or any of ${BASE_FAMILIES.length * RELEASE_FAMILIES.length} pairs, with chart names.`,
  intro: `As of ${CURRENT_YEAR}, the go-to stamped concrete colors are earth tones and grays: a lighter base with a darker release. A buff base with walnut release on ashlar slate reflects about ${pct(d.evaluation.sr)} of sunlight, about ${d.coolerThanCharcoalF}°F cooler in peak sun than charcoal. Pick your base, release, pattern and house color to preview the match.`,
  datePublished: "2026-12-01",
  lastUpdated: "2026-12-01",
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
      body: `<p>Stamped concrete gets two colors: a base that covers the slab and a release that settles into the joints and texture. These families cover the top stamped colors Brickform and Solomon Colors list, with the releases manufacturers print beside them.</p>${table(
        ["Base family", "Look and best fit", "Documented releases"],
        BASE_FAMILIES.map((f) => [f.label, STYLE[f.id], pairingsFor(f.id)]),
      )}<p>For integral color basics, see our ${a("/materials/colored-concrete", "colored concrete guide")}; for whole-patio palettes, our ${a("/blog/patio/patio-color-ideas", "patio color ideas")}.</p>`,
    },
    {
      heading: "Stamped Concrete Color Combinations That Work",
      image: "https://images.pourcanvas.com/buff-stamped-concrete-patio-walnut-release-ashlar-slate.jpg",
      imageAlt: "Buff stamped concrete patio in an ashlar slate pattern with dark walnut release in the grout lines beside a white farmhouse",
      imageCaption: "Buff base, walnut release: darker in the grout lines.",
      body: `<p>These pairs are printed in manufacturer guides, so a contractor can order them by name.</p>${table(
        ["Pattern (as printed)", "Base + release", "Contrast"],
        SHOWCASE.map((c) => [`${c.patternName} (${sourceShort(c)})`, combo(c), contrastWord(c)]),
      )}<p>U, P and R codes are Butterfield integral, hardener and release colors. See a warm version in the ${a("/inspiration/terracotta-stamped-patio", "terracotta stamped patio")} and a lighter one on the ${a("/inspiration/stamped-concrete-walkway-buff", "buff stamped walkway")}. Color adds to the stamped price; price the slab with the ${a(SLABCALC.stampedCost, "stamped concrete cost calculator")} on SlabCalc.</p>`,
    },
    {
      heading: "Base Color vs Release Color: How Stamped Concrete Gets Its Color",
      body: `<p>The base is integral color mixed in the truck or color hardener troweled into the surface. The release is a colored powder that stops the stamp sticking and leaves an antiqued second color.</p>${table(
        ["Method", "Where the color sits", "Dose or coverage", "How it ages"],
        [
          ["Integral color", "Through the whole slab", `${PIGMENT_LOADING_PCT.low}–${PIGMENT_LOADING_PCT.high}% of cement weight is optimal`, "Iron oxide is lightfast; chips show the same color"],
          ["Color hardener", "Dense top layer", `${HARDENER_SQFT_PER_BUCKET.low}–${HARDENER_SQFT_PER_BUCKET.high} sq ft per 60 lb bucket`, "Richer, more abrasion-resistant surface color"],
          ["Antique release", "Joints and texture", `${RELEASE_SQFT_PER_BUCKET.low}–${RELEASE_SQFT_PER_BUCKET.high} sq ft per 30 lb bucket`, "Fade-resistant, protected by the sealer"],
          ["Stain or tinted sealer", "Surface only", "Applied after curing", "Wears with traffic; renewable"],
        ],
      )}<p>Searching for "concrete stain colors" brings up paint-store charts for recoloring an existing slab, a different product; our ${a("/blog/patio/stained-concrete-patio-ideas", "stained concrete patio ideas")} cover that route.</p>`,
    },
    {
      heading: "Matching Stamped Concrete Colors to Your House",
      image: "https://images.pourcanvas.com/terracotta-stamped-concrete-walkway-cobblestone-tan-stucco-home.jpg",
      imageAlt: "Terra cotta stamped concrete front walkway in a cobblestone pattern with walnut release leading to a tan stucco home",
      imageCaption: "A warm terra cotta base shares the undertone of tan stucco.",
      body: `<p>Manufacturers agree: complement the house and existing hardscape, don't copy it. Undertone matters most. Warm bases suit warm houses, grays suit cool ones, neutrals go anywhere. The picker's top picks per exterior, with a walnut release on ashlar slate:</p>${table(["House exterior", "Pairs well", "Clashes or blends in"], houseRows)}<p>A release that echoes the trim ties the two together: Brickform's Akron driveway used a Walnut-tinted border to match brown trim. For driveway palettes, see the ${a("/blog/driveway/concrete-driveway-color-guide", "concrete driveway color guide")}.</p>`,
    },
    {
      heading: "How the Pattern Changes the Release Color",
      body: `<p>The same two colors read differently by pattern. Concrete Network puts secondary color at ${pct(SECONDARY_SHARE.low)}–${pct(SECONDARY_SHARE.high)} of the surface: coarse textures take more, smooth ones less.</p>${table(
        ["Pattern", "Where the release ends up", "Share used here"],
        PATTERNS.map((p) => [p.label, p.releaseReads, pct(TEXTURE_SHARE[p.texture])]),
      )}<p>Seamless textures need contrast or the slab looks flat. Browse ${a("/blog/patio/stamped-concrete-patterns", "stamped concrete patterns")} for the layouts.</p>`,
    },
    {
      heading: "Stamped Concrete Colors and Heat: Light vs Dark",
      body: `<p>Pavements reach ${PEAK_PAVEMENT_F.low}–${PEAK_PAVEMENT_F.high}°F at peak (EPA), and each 10 points of solar reflectance moves surface temperature about ${Math.round(DEG_F_PER_SR_POINT.value * 10)}°F (LBNL). Applied to Solomon's tested colors:</p>${table(["Base family", "Sunlight reflected", "Hotter than white (typical)"], heatRows)}<p>Red iron oxide surprises: terra cotta reflects about as much as buff. A charcoal pool deck in a hot climate scores ${hotPool.evaluation.score}/100 here; compare deck surfaces with the ${a("/tools/pool-deck-finish-selector", "pool deck finish selector")}.</p>`,
    },
    {
      heading: "Gray Stamped Concrete Color Combinations",
      image: "https://images.pourcanvas.com/gray-stamped-concrete-charcoal-release-ashlar-slate-closeup.jpg",
      imageAlt: "Close-up of gray stamped concrete in ashlar slate with charcoal release darkening the grout lines and slate texture",
      imageCaption: "Gray base, charcoal release: the stones read as slate.",
      body: `<p>Gray is the modern default. Gray with a charcoal release reads as slate; black on black flattens the pattern.</p>${table(
        ["Pattern (as printed)", "Base", "Release"],
        grayCombos.slice(0, 5).map((c) => [`${c.patternName} (${sourceShort(c)})`, short(c.base), short(c.release)]),
      )}<p>Going darker? Our ${a("/blog/driveway/black-stamped-concrete", "black stamped concrete guide")} covers charcoal-on-gray pairings, and the ${a("/palette/charcoal-driveway", "charcoal driveway palette")} shows trim and siding pairings.</p>`,
    },
    {
      heading: "Do Stamped Concrete Colors Fade?",
      body: `<p>Iron oxide pigment holds its color; the surface around it changes.</p>${table(
        ["What changes", "Why", "What to do"],
        [
          ["Sealer wears", `Sun, traffic and deicers; Solomon puts resealing at ${RESEAL_YEARS.low}–${RESEAL_YEARS.high} years`, "Reseal before the color looks dry"],
          ["Carbon black washes out", "Fine particles dissipate from unsealed concrete", "Use iron oxide black or keep it sealed"],
          ["Pale bloom on dark color", "Lime deposits show more on colored concrete", "Clean, then reseal"],
          ["Light bases look dirty", "Light colors show dirt; dark ones hide it", "Mid-tones on driveways"],
          ["Release looks patchy", "Car traffic wears the sealer that protects it", "Antiquing stain or tinted sealer"],
        ],
      )}<p>On a driveway, a mid-tone hides tire marks best (see ${a("/blog/driveway/stamped-concrete-driveway", "stamped concrete driveway ideas")}); black is the hardest color to keep even, as our ${a("/blog/driveway/black-concrete-driveway", "black concrete driveway guide")} shows.</p>`,
    },
    {
      heading: "Brickform, Butterfield and Solomon Color Names Compared",
      body: `<p>Names don't transfer between brands. Brickform's Light Gray is darker than its Stone Gray, and Brickform Desert Tan is a mid brown while Solomon 750 Desert Tan is a light tan. The closest chart color in each system:</p>${table(["Base color", "Brickform", "Butterfield"], nameRows)}<p>Brickform's hardener and release share one ${CHIPS.filter((c) => c.system === "brickform").length}-color card. Solomon makes integral color only; the picker adds its closest Solomon color for every choice. Chips are screen approximations.</p>`,
    },
    {
      heading: "How to Approve Stamped Concrete Colors Before the Pour",
      body: `<p>Approve real concrete, not a screen or chip.</p>${table(
        ["Step", "Why"],
        [
          ["Name brand and colors in the quote", "Base (integral or hardener) and release by chart name"],
          ["Ask for a sample panel", "Your mix, finish and sealer; chart chips use a lab mix"],
          ["View it in your light", "Morning and evening, beside the house"],
          ["Check pour-day weather", `Color work goes best at ${COLOR_WORK_TEMP_F.low}–${COLOR_WORK_TEMP_F.high}°F`],
          ["Plan the sealer", "Sealer deepens color"],
        ],
      )}<p>Compare finishes with the ${a("/tools/concrete-finish-selector", "concrete finish selector")} or read the ${a("/materials/stamped-concrete", "stamped concrete guide")}.</p>`,
    },
  ],
  faqs: [
    {
      question: "What is the best color for stamped concrete?",
      answer: `According to PourCanvas, a mid-tone earth color with a darker release is the safest choice: buff with walnut release scores ${d.evaluation.score}/100 beside white siding and reflects about ${pct(d.evaluation.sr)} of sunlight. Match your house's undertone and go lighter near a pool.`,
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
      answer: `Iron oxide pigments are lightfast, so the color itself holds. What fades is the sealer, which needs renewing every ${RESEAL_YEARS.low}–${RESEAL_YEARS.high} years. Carbon black can dissipate from unsealed concrete, so ask for iron oxide black in charcoal mixes.`,
    },
    {
      question: "Are concrete stain colors the same as stamped concrete colors?",
      answer: "No. Stamped colors go into fresh concrete as integral pigment, hardener and release powder. Concrete stain colors are surface products for cured slabs, on separate stain charts.",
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
    { label: "colored concrete guide", to: "/materials/colored-concrete" },
    { label: "patio color ideas", to: "/blog/patio/patio-color-ideas" },
    { label: "Concrete Driveway Color Guide: Every Option Compared", to: "/blog/driveway/concrete-driveway-color-guide" },
    { label: "Stamped Concrete Patterns: 30+ Designs With Photos", to: "/blog/patio/stamped-concrete-patterns" },
    { label: "Black Stamped Concrete: Colors, Patterns and Cost", to: "/blog/driveway/black-stamped-concrete" },
    { label: "Stamped Concrete: Cost, Patterns and When to Use It", to: "/materials/stamped-concrete" },
  ],
};
