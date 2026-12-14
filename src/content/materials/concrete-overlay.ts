import type { MaterialPage } from "../types";
import { CURRENT_YEAR } from "@/lib/year";
import { money, moneyRange, num, perSqftRange } from "@/lib/format";
import { calculatePoolDeck, DEFAULT_POOL_DECK_INPUTS, proPerSqft, type PoolDeckInputs } from "@/lib/tools/poolDeck";
import {
  CRACK_REPAIR,
  DECK_DIY,
  DECK_HEAT_SLIP,
  DECK_JOB_DAYS,
  DECK_LIFESPAN,
  DECK_METHOD_SHORT,
  DECK_PRO,
  RESURFACER_WALK_ON_HOURS,
  type DeckMethod,
} from "@/lib/tools/data/poolDeck";
import { REMOVAL_PER_SQFT, type Range } from "@/lib/tools/data/paving";
import { SLABCALC, a, htmlTable } from "../tools/_shared";

// Every figure below comes from the pool deck resurfacing data (data/poolDeck.ts): the same installed
// resurfacing rates (Angi, HomeGuide, SKIN, Concrete Network) apply to any sound exterior slab.
const at = (area: number, over: Partial<PoolDeckInputs> = {}) =>
  calculatePoolDeck({ ...DEFAULT_POOL_DECK_INPUTS, mode: "area", area, ...over });
const row = (area: number, m: DeckMethod) => at(area).compare.find((c) => c.method === m)!;
const yrs = (r: Range) => `${num(r.low)}–${num(r.high)} years`;
const sq = (n: number) => `${num(n)} sq ft`;
const ps = (m: DeckMethod) => perSqftRange(proPerSqft(m));
const diy = (m: DeckMethod) => (DECK_DIY[m] ? `$${num(DECK_DIY[m]!.low, 2)}–${num(DECK_DIY[m]!.high, 2)}` : "Pro only");

const OVERLAYS: DeckMethod[] = ["resurfacer", "spray", "stamped"];
const overlaySpan: Range = { low: DECK_PRO.resurfacer.low, typical: DECK_PRO.spray.typical, high: DECK_PRO.stamped.high };
const P300 = 300;
const replace300 = row(P300, "replace");
const stamped300 = row(P300, "stamped");
const resurfacer300 = row(P300, "resurfacer");
const byLowestCost = (["reseal", "resurfacer", "paint", "spray", "stamped"] as DeckMethod[]).sort((x, y) => proPerSqft(x).typical - proPerSqft(y).typical);

/** [surface, example size label, sq ft] */
const surfaces: [string, string, number][] = [
  ["Walkway", "4 × 30 ft", 120],
  ["Patio", "12 × 16 ft", 192],
  ["Driveway", "20 × 24 ft", 480],
  ["Pool deck", "6 ft deck around a 16 × 32 pool", at(0, { mode: "pool" }).area],
];

export const concreteOverlayPage: MaterialPage = {
  slug: "concrete-overlay",
  title: `Concrete Overlay (${CURRENT_YEAR}): Types, Cost per Sq Ft & Lifespan`,
  headline: "Concrete Overlay",
  summary:
    "A concrete overlay is a thin resurfacing layer bonded to an existing slab. It restores a worn surface or adds a decorative finish for less than tear-out, but only on a structurally sound base.",
  metaDescription: `A concrete overlay costs ${perSqftRange(overlaySpan)}/sq ft installed: ${moneyRange(resurfacer300.total)} to resurface a 300 sq ft patio, ${moneyRange(stamped300.total)} stamped. Types, lifespan, and when to replace.`,
  targetKeywords: ["concrete overlay", "concrete overlay cost", "concrete resurfacing cost", "stamped concrete overlay cost", "concrete overlay patio"],
  ogImage: "https://images.pourcanvas.com/patio-resurfacing.jpg",
  publishedAt: "2025-06-15",
  updatedAt: "2026-12-14",
  intro: `As of ${CURRENT_YEAR}, a concrete overlay costs ${ps("resurfacer")} per sq ft for a resurfacer (microtopping), ${ps("spray")} for a spray-knockdown texture and ${ps("stamped")} for a stamped overlay. A 300 sq ft patio runs ${moneyRange(resurfacer300.total)} resurfaced versus ${moneyRange(replace300.total)} to tear out and repour. It only works on a sound slab.`,
  relatedTools: ["pool-deck-resurfacing-cost-calculator", "concrete-finish-selector", "stamped-concrete-color-picker", "pool-deck-finish-selector", "patio-cost-calculator"],
  sections: [
    {
      heading: "Types of Concrete Overlay: Cost and Lifespan",
      body: `<p>Overlays differ by thickness, texture and how they go on. Installed national averages over a sound slab, with DIY material cost where a kit or bagged product exists:</p>${htmlTable(
        ["Overlay type", "What it is", "Pro installed / sq ft", "DIY materials / sq ft", "Lasts"],
        [
          ["Resurfacer, microtopping or skim coat", "Thin cement-polymer coat, squeegeed or troweled; can be broomed, stained or sealed", ps("resurfacer"), diy("resurfacer"), yrs(DECK_LIFESPAN.resurfacer)],
          ["Spray knockdown (cool deck texture)", "Light acrylic-cement coat sprayed on and knocked down into a splatter texture", ps("spray"), diy("spray"), yrs(DECK_LIFESPAN.spray)],
          ["Stampable overlay", "Thicker overlay stamped like new concrete to mimic stone, slate or wood", ps("stamped"), diy("stamped"), yrs(DECK_LIFESPAN.stamped)],
        ],
      )}<p>A cement resurfacer such as Quikrete Re-Cap covers about 40 sq ft per 40 lb bag at 1/8 in, or 80 sq ft as a skim coat. Self-leveling toppings are not priced here because our sources don't publish an outdoor per-square-foot figure for them. For pattern and color choices on a stamped overlay, see ${a("/materials/stamped-concrete", "stamped concrete")} and the ${a("/tools/stamped-concrete-color-picker", "stamped concrete color picker")}.</p>`,
    },
    {
      heading: "How Much Does a Concrete Overlay Cost per Square Foot?",
      body: `<p>The type sets the rate; the area sets the total. These are installed totals for a sound slab with no crack repair:</p>${htmlTable(
        ["Area", "Resurfacer", "Spray knockdown", "Stamped overlay"],
        [100, 200, 300, 500, 800].map((sf) => [sq(sf), moneyRange(row(sf, "resurfacer").total), moneyRange(row(sf, "spray").total), moneyRange(row(sf, "stamped").total)]),
      )}<p>Crack repair comes on top: ${moneyRange(CRACK_REPAIR.minor)} for hairline cracks and chips, ${moneyRange(CRACK_REPAIR.major)} for wide cracks and spalling. Most coating and overlay jobs take ${DECK_JOB_DAYS.low}–${DECK_JOB_DAYS.high} days on site. Around a pool, the ${a("/tools/pool-deck-resurfacing-cost-calculator", "pool deck resurfacing cost calculator")} prices every method from your pool size.</p>`,
    },
    {
      heading: "Concrete Overlay vs Replacement",
      body: `<p>Tear-out runs ${perSqftRange(REMOVAL_PER_SQFT.concrete)} per sq ft before the new pour, so a new slab costs ${ps("replace")} per sq ft all in. Typical price divided by typical life, same ${sq(P300)} slab:</p>${htmlTable(
        ["Option", "Per sq ft", `${sq(P300)} total`, "Typical life", "Cost per year"],
        (["resurfacer", "spray", "stamped", "replace"] as DeckMethod[]).map((m) => {
          const r = row(P300, m);
          return [m === "replace" ? "Tear out + new plain concrete" : r.label, ps(m), moneyRange(r.total), `${num(r.lifespan.typical, 1)} years`, money(r.perYear)];
        }),
      )}<p>An overlay costs less up front; a new slab lasts longer and also renews the structure, so it is the only fix for heaving, settling or a failed base. According to PourCanvas, a resurfacer on a 300 sq ft patio costs about ${money(resurfacer300.total.typical)} versus ${money(replace300.total.typical)} for tear-out and a new plain slab. For a full new-slab estimate, use SlabCalc's ${a(SLABCALC.patioCost, "concrete patio cost calculator")}. Our ${a("/blog/patio/concrete-patio-resurfacing", "resurface or replace guide")} walks through the checks.</p>`,
    },
    {
      heading: "Can You Put a Layer of Concrete Over Existing Concrete?",
      body: `<p>Yes, if the old slab is stable. An overlay bonds to the surface, so it copies whatever the slab underneath does. Concrete Network lists the deal-breakers: heaving or lifting sections, settling, widespread structural cracks, a washed-out sub-base and cracks wider than about 1/4 inch.</p>${htmlTable(
        ["Slab condition", "What to do", `Added cost (${sq(P300)})`],
        [
          ["Sound, faded, stained or worn", "Any overlay", "None"],
          ["Hairline cracks, small chips", "Repair, then overlay", moneyRange(CRACK_REPAIR.minor)],
          ["Wide cracks, heaving, sinking", "Level and repair, or replace", `${moneyRange(CRACK_REPAIR.major)}, or ${moneyRange(replace300.total)} to replace`],
        ],
      )}<p>Tap the slab with a hammer: a hollow sound means the top is delaminating and an overlay will fail with it. Our ${a("/blog/patio/concrete-patio-crack-repair", "concrete crack repair guide")} covers the fixes.</p>`,
    },
    {
      heading: "Concrete Overlay by Surface: Patio, Driveway, Walkway, Pool Deck",
      body: `<p>Same rates, different sizes. Installed totals for a common example of each surface:</p>${htmlTable(
        ["Surface", "Example", "Area", "Resurfacer", "Spray knockdown", "Stamped overlay"],
        surfaces.map(([s, ex, sf]) => [s, ex, sq(sf), moneyRange(row(sf, "resurfacer").total), moneyRange(row(sf, "spray").total), moneyRange(row(sf, "stamped").total)]),
      )}<p>Grip and heat follow the finish: a spray knockdown is "${DECK_HEAT_SLIP.spray.heat.toLowerCase()}" with ${DECK_HEAT_SLIP.spray.slip.toLowerCase()} slip resistance, while a stamped overlay needs grit in the sealer. Data basis: these rates and lifespans were measured on pool decks and patios. A driveway under vehicle load needs a stampable or polymer overlay rated for traffic, and any overlay may wear faster there. More on each surface: ${a("/blog/patio/patio-resurfacing-cost", "patio resurfacing cost")}, ${a("/blog/driveway/driveway-resurfacing", "driveway resurfacing")} and ${a("/blog/patio/cool-deck-vs-kool-deck", "cool deck vs Kool Deck")}.</p>`,
    },
    {
      heading: "Cheapest Way to Resurface a Concrete Driveway or Patio",
      body: `<p>Ranked by typical installed price per sq ft:</p>${htmlTable(
        ["Method", "Pro / sq ft", "DIY materials / sq ft", "Lasts"],
        byLowestCost.map((m) => [DECK_METHOD_SHORT[m], ps(m), diy(m), yrs(DECK_LIFESPAN[m])]),
      )}<p>A clean and reseal is the cheapest refresh but changes only the sheen, not the surface. The cheapest true resurface is a cement resurfacer: ${diy("resurfacer")} per sq ft in materials if you apply it yourself, ${ps("resurfacer")} from a pro. Paint is cheap up front but wears fastest (${yrs(DECK_LIFESPAN.paint)}) and is a poor fit for driveway traffic.</p>`,
    },
    {
      heading: "How a Concrete Overlay Is Applied",
      body: `<p>Prep decides whether the overlay bonds. The usual sequence:</p>${htmlTable(
        ["Step", "What happens", "Why it matters"],
        [
          ["1. Clean", "Pressure wash; strip old sealer, oil and paint", "Contaminants are the top cause of delamination"],
          ["2. Profile", "Acid-etch or grind to open the surface", "Gives the overlay something to grip"],
          ["3. Repair", "Fill cracks and patch spalls", "Base cracks telegraph through the overlay"],
          ["4. Apply", "Squeegee, trowel, spray or stamp the overlay", "Working time is short, so plan the pour"],
          ["5. Cure and seal", `Foot traffic after about ${RESURFACER_WALK_ON_HOURS.value} hours (Quikrete Re-Cap); seal about a month later (Angi)`, "Sealer protects color and grip"],
        ],
      )}<p>Keep stamped and decorative overlays sealed; our ${a("/blog/patio/concrete-patio-sealing", "concrete sealing guide")} covers sealer types and reseal intervals (${yrs(DECK_LIFESPAN.reseal)}).</p>`,
    },
    {
      heading: "Why Concrete Overlays Fail",
      body: `${htmlTable(
        ["Failure", "Cause", "Prevention"],
        [
          ["Delamination (overlay peels off)", "Oil, paint or curing compound left on the slab; skipped bonding primer; hollow-sounding base", "Clean and profile fully; tap-test first"],
          ["Reflective cracking", "Unrepaired or moving cracks in the base slab", "Repair cracks first; replace a moving slab"],
          ["Worn or slick surface", "Sealer worn off, or a glossy sealer without grit", `Reseal every ${yrs(DECK_LIFESPAN.reseal)}; add grit near water`],
        ],
      )}<p>Most failures trace back to prep, not the product. A perfectly applied overlay on a poorly prepped slab still fails.</p>`,
    },
    {
      heading: "DIY vs Contractor Concrete Overlay",
      body: `<p>Material cost against a pro quote, for a ${sq(200)} patio:</p>${htmlTable(
        ["Overlay", "DIY materials", "Pro installed", "DIY difficulty"],
        [
          ["Resurfacer / skim coat", moneyRange(row(200, "resurfacer").diy!), moneyRange(row(200, "resurfacer").total), "Moderate; prep is most of the work"],
          ["Spray knockdown (kit)", moneyRange(row(200, "spray").diy!), moneyRange(row(200, "spray").total), "Moderate; needs a hopper gun"],
          ["Stamped overlay", "Pro only", moneyRange(row(200, "stamped").total), "Hard; narrow stamping window"],
        ],
      )}<p>Try DIY on a low-visibility area first (side walkway, back patio). Stamped overlays are contractor work: color and stamp timing are hard to fix once set. For a decorative finish on a new pour instead, compare options in the ${a("/tools/concrete-finish-selector", "concrete finish selector")}.</p>`,
    },
    {
      heading: "Key Takeaways",
      body: `<ul><li>Concrete overlays cost ${perSqftRange(overlaySpan)} per sq ft installed: resurfacer ${ps("resurfacer")}, spray knockdown ${ps("spray")}, stamped ${ps("stamped")}.</li><li>Tear-out and a new plain slab cost ${ps("replace")} per sq ft, so an overlay saves the most at the budget end.</li><li>Overlays last ${num(DECK_LIFESPAN.resurfacer.low)}–${num(DECK_LIFESPAN.stamped.high)} years depending on type; a new slab lasts ${yrs(DECK_LIFESPAN.replace)}.</li><li>Only overlay a sound slab: no heaving, settling or cracks wider than about 1/4 inch.</li><li>Prep (clean, profile, repair) decides whether the overlay bonds.</li></ul>`,
    },
  ],
  prosAndCons: {
    pros: [
      `Cheaper than tear-out and repour (${ps("resurfacer")} vs ${ps("replace")} per sq ft)`,
      "Can add a decorative finish (stamped, stained, textured) to an existing slab",
      "No demolition and no concrete to haul away",
      `Fast: most jobs take ${DECK_JOB_DAYS.low}–${DECK_JOB_DAYS.high} days on site`,
      `Lasts ${num(DECK_LIFESPAN.resurfacer.low)}–${num(DECK_LIFESPAN.stamped.high)} years depending on type`,
    ],
    cons: [
      "Only works on structurally sound bases; won't fix heaving or settling",
      "Cracks in the base slab telegraph through the overlay",
      "Delamination risk if prep is inadequate",
      "Too thin to correct significant grade or drainage problems",
      "Stamped overlays need an experienced crew; the stamping window is narrow",
    ],
  },
  relatedPillars: ["patio", "driveway"],
  relatedArticles: [
    { pillar: "patio", slug: "concrete-patio-resurfacing" },
    { pillar: "patio", slug: "patio-resurfacing-cost" },
    { pillar: "driveway", slug: "driveway-resurfacing" },
    { pillar: "patio", slug: "cool-deck-vs-kool-deck" },
  ],
  faqs: [
    {
      question: "How much does a concrete overlay cost per square foot?",
      answer: `A concrete overlay costs ${ps("resurfacer")} per sq ft for a resurfacer or microtopping, ${ps("spray")} for a spray-knockdown texture and ${ps("stamped")} for a stamped overlay, installed. On a 300 sq ft patio that is ${moneyRange(resurfacer300.total)} for a resurfacer and ${moneyRange(stamped300.total)} for a stamped overlay.`,
    },
    {
      question: "Can you put a layer of concrete over existing concrete?",
      answer: `Yes, as a bonded overlay, if the old slab is sound: no heaving, no settling and no cracks wider than about 1/4 inch. Repair hairline cracks first (${moneyRange(CRACK_REPAIR.minor)} per job). A slab that moves needs replacement, about ${ps("replace")} per sq ft including tear-out.`,
    },
    {
      question: "What is the cheapest way to resurface a concrete driveway?",
      answer: `A DIY cement resurfacer is the cheapest true resurface at about ${diy("resurfacer")} per sq ft in materials; a pro charges ${ps("resurfacer")}. A clean and reseal (${ps("reseal")} per sq ft) is cheaper still but only refreshes the existing surface.`,
    },
    {
      question: "How long does a concrete overlay last?",
      answer: `According to PourCanvas data, a resurfacer lasts ${yrs(DECK_LIFESPAN.resurfacer)}, a spray-knockdown texture ${yrs(DECK_LIFESPAN.spray)} and a stamped overlay ${yrs(DECK_LIFESPAN.stamped)}, assuming a reseal every ${yrs(DECK_LIFESPAN.reseal)}.`,
    },
    {
      question: "Is a stamped overlay cheaper than new stamped concrete?",
      answer: `Usually, because it skips tear-out (${perSqftRange(REMOVAL_PER_SQFT.concrete)} per sq ft). A stamped overlay runs ${ps("stamped")} per sq ft installed. New stamped concrete prices are on SlabCalc's stamped concrete cost calculator.`,
    },
    {
      question: "Can a concrete overlay be applied over cracked concrete?",
      answer: "Only over narrow, stable cracks that are repaired first. Any crack in the base slab will telegraph through the overlay. Slabs with heaving, settling or widespread structural cracking need replacement, not resurfacing.",
    },
    {
      question: "How soon can you walk on a concrete overlay?",
      answer: `A cement resurfacer such as Quikrete Re-Cap takes foot traffic after about ${RESURFACER_WALK_ON_HOURS.value} hours. Angi suggests sealing about a month after resurfacing.`,
    },
  ],
};
