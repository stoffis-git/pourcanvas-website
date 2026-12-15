import type { ToolConfig } from "../types";
import { CURRENT_YEAR } from "@/lib/year";
import { moneyRange, perSqftRange } from "@/lib/format";
import {
  calculatePatterns,
  DIFFICULTY_LABELS,
  OVERLAY_PER_SQFT,
  PATTERN_DEFAULT_INPUTS,
  SLIP_RATING_LABELS,
  specOf,
  STYLE_LABELS,
  SURFACE_LABELS,
  type PatternInputs,
} from "@/lib/tools/stampedPattern";
import { PATTERN_SPECS, STAMPS_PER_JOB, type Style, type Surface } from "@/lib/tools/data/stampedPattern";
import { STAMPED_TIER, STAMPED_SLAB_IN } from "@/lib/tools/data/lifetime";
import { DRIVEWAY_MULTIPLIER } from "@/lib/tools/data/paving";
import { SLABCALC, a, htmlTable as table } from "./_shared";

const at = (over: Partial<PatternInputs> = {}) => calculatePatterns({ ...PATTERN_DEFAULT_INPUTS, ...over });
const d = at();
const top = d.top;
const total = (r: { low: number; high: number }) => moneyRange({ ...r, typical: r.low });
const psf = (r: { low: number; high: number }) => perSqftRange({ ...r, typical: r.low });
const names = (r: ReturnType<typeof at>, n = 3) => r.ranked.slice(0, n).map((p) => p.spec.label).join(", ");
const short = (s: string) => s.split(" / ")[0];

const drive = at({ surface: "driveway" });
const pool = at({ surface: "pool-deck" });
const diy = at({ install: "diy" });
const twenty = at({ area: 400 });
const twentyBasic = at({ area: 400, budget: "basic" });
const wood = (r: ReturnType<typeof at>) => r.ranked.find((p) => p.spec.id === "wood-plank")!;
const tex = specOf("texture");
const ash = specOf("ashlar-slate");
const woodSpec = specOf("wood-plank");
const area = d.inputs.area;
const lower = (r: ReturnType<typeof at>) => r.top.spec.label.toLowerCase();
const modernDrive = at({ style: "modern", surface: "driveway" });
const ashDriveRank = drive.ranked.find((p) => p.spec.id === "ashlar-slate")!.rank;

const surfaces: Surface[] = ["patio", "driveway", "pool-deck", "walkway", "steps"];
const styles: Style[] = ["modern", "traditional", "farmhouse", "mediterranean", "rustic", "victorian"];

export const stampedConcretePatternSelector: ToolConfig = {
  slug: "stamped-concrete-pattern-selector",
  engine: "stamped-pattern",
  category: "finish",
  title: `Stamped Concrete Patterns: ${PATTERN_SPECS.length} Ranked for Your Project`,
  h1: "Stamped Concrete Pattern Selector",
  summary: `Rank ${PATTERN_SPECS.length} stamped concrete patterns for your surface, home style, slip needs, budget and DIY plans, with drawn previews and cost per sq ft.`,
  metaDescription: `Which stamped concrete pattern fits? ${top.spec.label} tops a ${area} sq ft traditional patio at ${total(top.total)}; ${lower(drive)} a driveway. See ${PATTERN_SPECS.length} patterns ranked.`,
  intro: `As of ${CURRENT_YEAR}, ${top.spec.label.toLowerCase()} is the most requested stamped concrete pattern and ranks first for a traditional patio: ${area} sq ft runs about ${total(top.total)} installed at mid-range design. On a driveway, ${lower(drive)} ranks first. Enter your surface, home style, slip priority, budget and install method to rank all ${PATTERN_SPECS.length}.`,
  datePublished: "2026-12-15",
  lastUpdated: "2026-12-15",
  patternDefaults: {},
  expectedDefaultResult: top.spec.label,
  keywords: [
    "stamped concrete patterns",
    "stamped concrete designs",
    "ashlar slate stamped concrete",
    "wood stamped concrete",
    "cobblestone stamped concrete",
    "modern stamped concrete patterns",
    "stamped concrete driveway patterns",
    "stamped concrete patterns and colors",
  ],
  tips: [
    "Ask for a sample panel in your pattern, color and sealer.",
    "Around pools, pick deep stone texture and add grit to the sealer.",
    "A stamped border around a plain field cuts the stamped area.",
    "Match walkways and steps to the patio pattern.",
    `Seamless texture needs ${tex.tools} tools; ashlar slate ${ash.tools}.`,
  ],
  sections: [
    {
      heading: "Most Popular Stamped Concrete Patterns",
      body: `<p>Ashlar slate is the pattern contractors sell most. Ashlar Cut Slate heads Brickform's top sellers, followed by Rough Stone, Roman Slate, Classic Wood, a step liner, Random Stone, Grand Ashlar, Large Ashlar, Cedar Wood Plank and London Cobble. Patrick Breen Masonry calls ashlar slate its most requested pattern and lists random flagstone, wood plank, cobblestone and herringbone brick as its other popular ones. The selector ranks these ${PATTERN_SPECS.length}, each drawn in the tool with a buff base and walnut release.</p>${table(
        ["Pattern", "Looks like", "Grout lines"],
        PATTERN_SPECS.map((p) => [p.label, p.look, p.grout]),
      )}<p>Grout widths are from the matching Butterfield stamp. For photos of every layout, browse our ${a("/blog/patio/stamped-concrete-patterns", "stamped concrete patterns gallery")} and ${a("/blog/patio/stamped-concrete-ideas", "stamped concrete ideas")}.</p>`,
    },
    {
      heading: "Stamped Concrete Patterns by Surface",
      image: "https://images.pourcanvas.com/inspiration-stamped-concrete-driveway-ashlar-slate.jpg",
      imageAlt: "Ashlar slate stamped concrete driveway in medium gray with a clean geometric stone pattern in front of a modern home",
      imageCaption: `Ashlar slate ranks #${ashDriveRank} for a traditional driveway.`,
      body: `<p>The surface changes the ranking more than anything else. Concrete Network names wood, slate and random stone for patios and seamless textures, cobblestone and European fan for driveways; Landscaping Network calls herringbone very popular for walkways; Patrick Breen pairs a cobblestone riser with an ashlar tread on steps. Top three for a traditional home at mid-range budget:</p>${table(
        ["Surface", "Top 3 patterns", "Best match costs"],
        surfaces.map((s) => {
          const r = at({ surface: s });
          return [SURFACE_LABELS[s], names(r), `${psf(r.top.perSqFt)}/sq ft`];
        }),
      )}<p>See matching walks in our ${a("/blog/walkway/concrete-walkway-patterns", "concrete walkway patterns")} guide and a ${a("/inspiration/cobblestone-stamped-patio", "cobblestone stamped patio")}.</p>`,
    },
    {
      heading: "Modern, Traditional and Rustic Stamped Concrete Patterns by Home Style",
      body: `<p>Concrete Network's style rules: simple is best for modern homes (one pattern, seamless skins, linear shapes); traditional homes suit brick and cobblestone; Old World and Mediterranean homes suit European fan, cobblestone and ashlar; rustic and ranch homes suit random stone and seamless skins; wood plank suits farmhouse and rustic homes. Top three on a patio:</p>${table(
        ["Home style", "Top 3 patterns"],
        styles.map((h) => [STYLE_LABELS[h], names(at({ style: h }))]),
      )}<p>Ashlar slate stays near the top almost everywhere because sources call it a fit for both traditional and contemporary homes. See a ${a("/inspiration/flagstone-stamped-patio-buff", "buff flagstone stamped patio")} for the rustic look and a ${a("/inspiration/circle-patio-pattern", "circle patio pattern")} for a medallion layout.</p>`,
    },
    {
      heading: "Stamped Concrete Pattern Cost per Square Foot",
      body: `<p>Design complexity, not the stamp name, sets the price. HomeAdvisor and HomeGuide put basic stamped concrete (one pattern, one color) at $${STAMPED_TIER.basic.low}–${STAMPED_TIER.basic.high} per sq ft, borders or a second color at $${STAMPED_TIER.standard.low}–${STAMPED_TIER.standard.high}, and hand-tooled custom work at $${STAMPED_TIER.custom.low}–${STAMPED_TIER.custom.high}. Inside a tier, seamless texture sits low (Concrete Network: skins are easier and faster), and patterns with many small joints sit high.</p><div class="overflow-x-auto">${table(
        ["Tier", "Seamless", "Ashlar, cobble, flagstone, running bond brick", "Wood, herringbone, weave, fan"],
        (["basic", "standard", "custom"] as const).map((b) => {
          const r = at({ budget: b });
          const p = (id: Parameters<typeof specOf>[0]) => psf(r.ranked.find((x) => x.spec.id === id)!.perSqFt);
          return [b === "standard" ? "Mid-range" : b[0].toUpperCase() + b.slice(1), p("texture"), p("ashlar-slate"), p("wood-plank")];
        }),
      )}</div><p>A 20x20 ft (400 sq ft) patio in ashlar slate runs about ${total(twentyBasic.top.total)} basic and ${total(twenty.top.total)} mid-range. For the slab itself, price it with the ${a(SLABCALC.stampedCost, "stamped concrete cost calculator")} on SlabCalc, or compare against pavers with our ${a("/tools/stamped-concrete-vs-pavers-cost-calculator", "stamped concrete vs pavers calculator")}.</p>`,
    },
    {
      heading: "Stamped Concrete Driveway Patterns",
      image: "https://images.pourcanvas.com/inspiration-stamped-concrete-driveway-cobblestone.jpg",
      imageAlt: "Cobblestone stamped concrete driveway with a warm charcoal color wash and clean edging",
      imageCaption: `${drive.top.spec.label} ranks first for a traditional driveway.`,
      body: `<p>For a traditional home, the selector ranks ${names(drive)} for driveways. Driveway slabs run thicker (${STAMPED_SLAB_IN.driveway.value} in typical vs ${STAMPED_SLAB_IN.patio.value} in for patios), and published price ranges put concrete driveways somewhat above patios, so the tool adds ${Math.round((DRIVEWAY_MULTIPLIER.concrete.value - 1) * 100)}%.</p>${table(
        ["Pattern", "Driveway fit", "$/sq ft (mid-range)", "Watch for"],
        drive.ranked.slice(0, 5).map((p) => [
          p.spec.label,
          p.surfaceFit === "signature" ? "Go-to" : p.surfaceFit === "good" ? "Works" : "Unusual",
          psf(p.perSqFt),
          p.spec.id === "cobblestone" ? "Deep joints hold dirt" : p.spec.id === "texture" ? "Plainest look" : p.spec.grout === "None" ? "-" : `Grout ${p.spec.grout}`,
        ]),
      )}<p>Patrick Breen's cheaper option: a 2–3 ft stamped border around a broom-finished center, and no very dark colors, which show tire marks. Ideas in our ${a("/blog/driveway/stamped-concrete-driveway", "stamped concrete driveway guide")} and ${a("/blog/driveway/black-stamped-concrete", "black stamped concrete")}; plain driveway pricing is on SlabCalc's ${a(SLABCALC.driveCost, "concrete driveway cost calculator")}.</p>`,
    },
    {
      heading: "Slip-Resistant Stamped Concrete Patterns for Pool Decks",
      body: `<p>Texture helps, but sealer decides. Concrete Network says stamped concrete gets slippery when wet under a high-gloss sealer and that textured patterns grip better; contractors quoted in Concrete Decor call the sealer the usual culprit: one advises a more aggressive stone texture, others a low-solids sealer with a slip-resistant additive. The tool ranks pool decks with high slip priority: ${names(pool)}.</p>${table(
        ["Texture", "Patterns", "Grip"],
        [
          ["Coarse stone", PATTERN_SPECS.filter((p) => p.texture === "coarse").map((p) => p.label).join(", "), SLIP_RATING_LABELS.best],
          ["Medium", PATTERN_SPECS.filter((p) => p.texture === "medium").map((p) => p.label).join(", "), SLIP_RATING_LABELS.good],
          ["Smooth brick face", PATTERN_SPECS.filter((p) => p.texture === "smooth").map((p) => p.label).join(", "), SLIP_RATING_LABELS.fair],
        ],
      )}<p>Some random stone stamps are too flat for wet feet, so choose a deep-textured one. Resurfacing an existing deck? A stamped overlay runs $${OVERLAY_PER_SQFT.low}–${OVERLAY_PER_SQFT.high} per sq ft in our ${a("/tools/pool-deck-resurfacing-cost-calculator", "pool deck resurfacing cost calculator")}.</p>`,
    },
    {
      heading: "Seamless Texture vs Patterned Stamps",
      body: `<p>Seamless texture skins press stone texture into the slab with no grout lines; patterned stamps add joints that read as individual stones, bricks or boards. Concrete Network calls seamless textures the most affordable stamped look, and Solomon Colors notes they don't repeat, which suits large areas and high-foot-traffic spots.</p>${table(
        ["", "Seamless texture", "Patterned stamp (ashlar slate)"],
        [
          ["Look", "Continuous stone, no joints", "Individual stones with grout lines"],
          ["Tools in a contractor set", `${tex.tools}`, `${ash.tools}`],
          ["Price in a tier", "Low end", "Full range"],
          ["Best for", "Modern homes, driveways, small spaces", "Most homes and surfaces"],
        ],
      )}<p>For small patios, Concrete Network suggests herringbone, cobblestone or a seamless texture so the space doesn't look busy.</p>`,
    },
    {
      heading: "Wood Plank Stamped Concrete",
      image: "https://images.pourcanvas.com/inspiration-wood-plank-stamped-walkway.jpg",
      imageAlt: "Wood plank stamped concrete walkway in a warm brown tone leading to a craftsman home entry",
      imageCaption: "Wood plank stamps press grain and staggered seams into the slab.",
      body: `<p>Wood plank stamps imitate boards with grain, in 6 in and 12 in widths with narrow ${woodSpec.grout} seams (Butterfield). Concrete Network recommends them for rustic or farmhouse homes and pool decks where real wood would be impractical. Because grain and staining are detail work, wood ranks at the high end of each price tier.</p>${table(
        ["Budget", "Wood plank $/sq ft", "Rank on a farmhouse patio"],
        (["basic", "standard", "custom"] as const).map((b) => {
          const r = at({ budget: b, style: "farmhouse" });
          return [b === "standard" ? "Mid-range" : b[0].toUpperCase() + b.slice(1), psf(wood(r).perSqFt), `#${wood(r).rank}`];
        }),
      )}<p>Its 6 in contractor set is ${woodSpec.toolSet}. See a ${a("/inspiration/patio-wood-plank-concrete", "wood plank concrete patio")} for the finished look, then choose stain-like colors with the ${a("/tools/stamped-concrete-color-picker", "stamped concrete color picker")}.</p>`,
    },
    {
      heading: "DIY Stamped Concrete: Easiest Patterns and Tools Needed",
      body: `<p>Brickform names seamless textures and large-patterned slates as the easiest for beginners and recommends renting stamps for a one-time job; a single stamp costs a few hundred dollars and a full set a few thousand. You need enough stamps to span the slab's width plus ${STAMPS_PER_JOB.extra}. With DIY selected, the tool ranks ${names(diy)} first.</p>${table(
        ["Pattern", "DIY difficulty", "Recommended contractor set"],
        PATTERN_SPECS.map((p) => [p.label, DIFFICULTY_LABELS[p.diy], p.toolSet]),
      )}<p>Concrete sets fast, so line up help and tools before the truck arrives. Our ${a("/materials/stamped-concrete", "stamped concrete guide")} covers the full process.</p>`,
    },
    {
      heading: "Stamped Concrete Borders and Mixing Patterns",
      body: `<p>A second pattern as a border frames the field and is what moves a job into the mid-range tier ($${STAMPED_TIER.standard.low}–${STAMPED_TIER.standard.high} per sq ft). Patrick Breen uses cobblestone as a border around larger patterns and a 12 in soldier course in a contrasting color as an edge; Concrete Network shows compass and lotus medallions and swirl borders, and notes that stamping only a border, in the same color as the field, saves labor.</p>${table(
        ["Design", "How it works", "Cost effect"],
        [
          ["Stamped border, plain center", "2–3 ft band around a broom finish (driveways)", "Least stamped area"],
          ["Cobblestone border", "Frames ashlar, flagstone or wood fields", "Mid-range tier"],
          ["Soldier-course brick edge", "12 in contrasting brick band along the slab edge", "Mid-range tier"],
          ["Medallion", "Compass or lotus inset in a patio field", "Custom tier"],
          ["Matching walk and steps", "Patio pattern carried onto paths; cobblestone riser, ashlar tread", "No extra pattern"],
        ],
      )}<p>According to PourCanvas, a field plus one border pattern is the simplest combination to get right; Breen notes that his most impressive projects use multiple patterns, which is custom-tier work.</p>`,
    },
    {
      heading: "Stamped Concrete Pattern Drawbacks and How to Avoid Them",
      body: `<p>Most complaints trace back to pattern choice or sealing, not the stamp. Approve a sample panel first, as Brickform and Concrete Network advise.</p>${table(
        ["Drawback", "Patterns most affected", "Fix"],
        [
          ["Slippery when wet", "Brick, glossy sealers", "Deep texture, grit in a low-solids sealer"],
          ["Dirt in joints", "Cobblestone, wide-joint flagstone", "Seal and sweep; pick ashlar or seamless"],
          ["Busy look in small spaces", "Fan, large flagstone", "Seamless texture or herringbone"],
          ["Uneven for furniture", "Cobblestone", "Less intricate pattern under seating"],
          ["Visible stamp mistakes", "Herringbone, basket weave, fan", "Hire an experienced crew"],
        ],
      )}<p>Rank your own project with the tool above; every number traces to the sources on our methodology page.</p>`,
    },
  ],
  faqs: [
    {
      question: "What is the most popular stamped concrete pattern?",
      answer: `According to PourCanvas, ashlar slate: it scores ${top.score}/100 for a traditional patio and runs about ${total(top.total)} for ${area} sq ft. Ashlar Cut Slate leads Brickform's top sellers, and Patrick Breen Masonry calls it its most requested pattern.`,
    },
    {
      question: "What pattern works best for stamped concrete?",
      answer: `It depends on the surface and home. The selector ranks ${drive.top.spec.label.toLowerCase()} first for a traditional driveway, ${pool.top.spec.label.toLowerCase()} for a pool deck, ${lower(at({ style: "farmhouse" }))} for a farmhouse patio and ${lower(modernDrive)} for a modern driveway.`,
    },
    {
      question: "How much would a 20x20 stamped concrete patio cost?",
      answer: `According to PourCanvas, a 400 sq ft ashlar slate patio runs about ${total(twentyBasic.top.total)} at basic design and ${total(twenty.top.total)} at mid-range, based on national design-tier pricing of $${STAMPED_TIER.basic.low}–${STAMPED_TIER.standard.high} per sq ft.`,
    },
    {
      question: "What kind of stamped concrete looks like wood?",
      answer: `Wood plank stamps, sold in 6 in and 12 in board widths with ${woodSpec.grout} seams (Butterfield). A darker release color settles into the grain and seams like a wood stain. They cost ${psf(wood(d).perSqFt)} per sq ft at mid-range design.`,
    },
    {
      question: "What is the best stamped concrete pattern for a pool deck?",
      answer: `Ashlar slate and wood plank are the usual pool deck patterns (Landscaping Network, Patrick Breen). Choose a deep stone texture and add a non-slip grit to the sealer; high-gloss sealer is what makes stamped concrete slick.`,
    },
    {
      question: "What is the best stamped concrete pattern for a driveway?",
      answer: `According to PourCanvas, ${lower(drive)} for a traditional home (fit ${drive.top.score}/100, ${psf(drive.top.perSqFt)} per sq ft at mid-range) and ${lower(modernDrive)} for a modern one (${modernDrive.top.score}/100). Concrete Network names seamless textures, cobblestone and European fan for driveways.`,
    },
    {
      question: "Can I stamp concrete myself?",
      answer: `Yes, on a small slab with help. Seamless texture is the easiest pattern (${tex.tools} tools in a contractor set) and large slate patterns come next. Rent the stamps for a one-time job and practice on a sample first (Brickform).`,
    },
  ],
  relatedTools: [
    "stamped-concrete-color-picker",
    "stamped-concrete-vs-pavers-cost-calculator",
    "pool-deck-resurfacing-cost-calculator",
    "concrete-finish-selector",
    "driveway-finish-selector",
    "pool-deck-finish-selector",
    "patio-cost-calculator",
  ],
  relatedGuides: [
    { label: "stamped concrete patterns gallery", to: "/blog/patio/stamped-concrete-patterns" },
    { label: "stamped concrete guide", to: "/materials/stamped-concrete" },
    { label: `15 Stamped Concrete Patio Ideas for ${CURRENT_YEAR}`, to: "/blog/patio/stamped-concrete-ideas" },
    { label: `Stamped Concrete Driveway Ideas (${CURRENT_YEAR}): 7 Patterns, Colors & Cost`, to: "/blog/driveway/stamped-concrete-driveway" },
    { label: "Concrete Walkway Patterns: 6 Options and Costs", to: "/blog/walkway/concrete-walkway-patterns" },
    { label: "Black Stamped Concrete Driveways & Patios: 8 Color Pairings + Cost", to: "/blog/driveway/black-stamped-concrete" },
  ],
};
