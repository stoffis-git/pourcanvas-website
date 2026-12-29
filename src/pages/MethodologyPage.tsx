import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SeoHead } from "@/components/SeoHead";
import {
  BASE_BAG_PRICE,
  BASE_DEPTH_IN,
  COMPACTOR_RENTAL_PER_DAY,
  FLAGSTONE_WASTE,
  PATTERN_WASTE_SOURCES,
  SAND_BAG_PRICE,
  BEDDING_SAND_IN,
  COMPACTION_FACTOR,
  DELIVERY_FLAT,
  DRIVEWAY_MULTIPLIER,
  EDGING_PRICE_PER_LF,
  FLAGSTONE_SQFT_PER_TON,
  GRAVEL_PRICE_PER_TON,
  GRAVEL_TONS_PER_YD3,
  INSTALLED,
  MATERIAL_LABELS,
  MATERIAL_ONLY,
  PATTERN_LABELS,
  PATTERN_WASTE,
  POLY_BAG_PRICE,
  POLY_COVERAGE,
  REGION_LABELS,
  REGION_MULTIPLIER,
  REMOVAL_PER_SQFT,
  SAND_PRICE_PER_TON,
  SAND_TONS_PER_YD3,
  type Source,
  type SourcedRange,
  type SourcedValue,
} from "@/lib/tools/data/paving";
import { FINISH_SOURCES } from "@/lib/tools/data/finish";
import {
  COPING_PER_LF,
  CRACK_REPAIR,
  DECK_CONDITION_LABELS,
  DECK_DIY,
  DECK_JOB_DAYS,
  DECK_LIFESPAN,
  DECK_METHOD_LABELS,
  DECK_PRO,
  HEAT_SLIP_SOURCES,
  RESURFACER_WALK_ON_HOURS,
  SAVING_SOURCES,
  SOLAR_REFLECTANCE,
} from "@/lib/tools/data/poolDeck";
import {
  LIFESPAN_YEARS,
  PAVER_RELEVEL_PER_SQFT,
  PAVER_RELEVEL_SHARE,
  PAVER_RELEVEL_YEARS,
  PAVER_RESAND_PER_SQFT,
  PAVER_RESAND_YEARS,
  PAVER_SEAL_PER_SQFT,
  PAVER_SEAL_YEARS,
  STAMPED_CRACK_REPAIR_JOB,
  STAMPED_CRACK_REPAIR_YEARS,
  STAMPED_DESIGN_LABELS,
  STAMPED_RESEAL_PER_SQFT,
  STAMPED_RESEAL_YEARS,
  STAMPED_TIER,
  STAMPED_SLAB_IN,
  PAVER_THICKNESS,
} from "@/lib/tools/data/lifetime";
import {
  BASE_FAMILIES,
  CHIPS,
  COLOR_SOURCES,
  COLOR_WORK_TEMP_F,
  CONTRAST_SOURCES,
  DEG_F_PER_SR_POINT,
  DOCUMENTED_COMBOS,
  FADE_SOURCES,
  HARDENER_SQFT_PER_BUCKET,
  HARMONY_SOURCES,
  PEAK_PAVEMENT_F,
  PIGMENT_LOADING_PCT,
  RELEASE_SQFT_PER_BUCKET,
  RESEAL_YEARS,
  SECONDARY_SHARE,
  SYSTEM_LABELS,
  SYSTEM_SOURCES,
  TEXTURE_SHARE,
  type ColorSystem,
} from "@/lib/tools/data/stampedColor";
import {
  BUDGET_SOURCES,
  DIY_SOURCES,
  DRIVEWAY_SOURCES,
  MAINTENANCE_SOURCES,
  PATTERN_SPECS,
  POPULARITY_SOURCES,
  SLIP_SOURCES,
  STAMPS_PER_JOB,
  STYLE_FIT,
  SURFACE_FIT,
} from "@/lib/tools/data/stampedPattern";
import { CURRENT_YEAR } from "@/lib/year";
import { drivewayMethodology } from "@/content/tools/driveway-cost-calculator";

type Row = { label: string; value: string; sources: Source[]; note?: string; pending?: boolean };

const range = (r: SourcedRange, unit: string) => `${unit}${r.low}–${r.high} (typical ${unit}${r.typical})`;
const rr = (label: string, r: SourcedRange, unit = "$", suffix = ""): Row => ({ label, value: `${range(r, unit)}${suffix}`, sources: r.sources, note: r.note, pending: r.status === "pending" });
const rv = (label: string, v: SourcedValue, fmt: (n: number) => string): Row => ({ label, value: fmt(v.value), sources: v.sources, note: v.note, pending: v.status === "pending" });

const groups: { title: string; rows: Row[] }[] = [
  {
    title: "Installed cost per square foot (patio / walkway, U.S. average)",
    rows: (Object.keys(INSTALLED) as (keyof typeof INSTALLED)[]).map((m) => rr(MATERIAL_LABELS[m], INSTALLED[m], "$", " / sq ft")),
  },
  {
    title: "Material-only cost per square foot (DIY)",
    rows: (Object.keys(MATERIAL_ONLY) as (keyof typeof MATERIAL_ONLY)[]).map((m) => rr(MATERIAL_LABELS[m], MATERIAL_ONLY[m], "$", " / sq ft")),
  },
  {
    title: "Adjustments",
    rows: [
      rv("Driveway multiplier, pavers", DRIVEWAY_MULTIPLIER.pavers, (n) => `×${n}`),
      rv("Driveway multiplier, poured concrete", DRIVEWAY_MULTIPLIER.concrete, (n) => `×${n}`),
      ...(Object.keys(REGION_MULTIPLIER) as (keyof typeof REGION_MULTIPLIER)[])
        .filter((r) => r !== "national")
        .map((r) => rv(`Region: ${REGION_LABELS[r]}`, REGION_MULTIPLIER[r], (n) => `×${n}`)),
      rr("Remove lawn / sod", REMOVAL_PER_SQFT.sod, "$", " / sq ft"),
      rr("Remove old concrete", REMOVAL_PER_SQFT.concrete, "$", " / sq ft"),
    ],
  },
  {
    title: "Base, sand and joints",
    rows: [
      rv("Base depth, patio / walkway", BASE_DEPTH_IN.patio, (n) => `${n} in compacted`),
      rv("Base depth, driveway", BASE_DEPTH_IN.driveway, (n) => `${n} in compacted`),
      rv("Extra base on clay / freeze-thaw soil", BASE_DEPTH_IN.poorSoilExtra, (n) => `+${n} in`),
      rv("Bedding sand layer", BEDDING_SAND_IN, (n) => `${n} in`),
      rv("Compaction allowance", COMPACTION_FACTOR, (n) => `+${Math.round((n - 1) * 100)}%`),
      rv("Gravel weight", GRAVEL_TONS_PER_YD3, (n) => `${n} tons / yd³`),
      rv("Sand weight", SAND_TONS_PER_YD3, (n) => `${n} tons / yd³`),
      rr("Gravel price", GRAVEL_PRICE_PER_TON, "$", " / ton"),
      rr("Bedding sand price", SAND_PRICE_PER_TON, "$", " / ton"),
      rr("Bulk delivery", DELIVERY_FLAT, "$", " per load"),
      rv("Polymeric sand coverage, narrow joints", POLY_COVERAGE.narrow, (n) => `${n} sq ft per 50 lb bag`),
      rv("Polymeric sand coverage, wide joints", POLY_COVERAGE.wide, (n) => `${n} sq ft per 50 lb bag`),
      rr("Polymeric sand price", POLY_BAG_PRICE, "$", " per 50 lb bag"),
      rr("Edge restraint", EDGING_PRICE_PER_LF, "$", " / linear ft"),
      rr("Paver base, 0.5 cu ft bag", BASE_BAG_PRICE, "$", " per bag"),
      rr("Paver sand, 0.5 cu ft bag", SAND_BAG_PRICE, "$", " per bag"),
      rr("Plate compactor rental (DIY estimate includes one day)", COMPACTOR_RENTAL_PER_DAY, "$", " per day"),
      rv("Flagstone waste allowance", FLAGSTONE_WASTE, (n) => `${Math.round(n * 100)}%`),
      ...(Object.keys(FLAGSTONE_SQFT_PER_TON) as (keyof typeof FLAGSTONE_SQFT_PER_TON)[]).map((t) =>
        rv(`Flagstone coverage, ${t} in thick`, FLAGSTONE_SQFT_PER_TON[t], (n) => `${n} sq ft per ton`),
      ),
    ],
  },
  {
    title: "Pool deck resurfacing: installed cost per square foot over an existing slab",
    rows: [
      ...(Object.keys(DECK_PRO) as (keyof typeof DECK_PRO)[]).map((m) => rr(DECK_METHOD_LABELS[m], DECK_PRO[m], "$", " / sq ft")),
      {
        label: DECK_METHOD_LABELS.replace,
        value: `Remove old concrete + plain concrete installed (tables above): $${INSTALLED["plain-concrete"].low + REMOVAL_PER_SQFT.concrete.low}–${INSTALLED["plain-concrete"].high + REMOVAL_PER_SQFT.concrete.high} / sq ft`,
        sources: [...REMOVAL_PER_SQFT.concrete.sources, ...INSTALLED["plain-concrete"].sources],
      },
    ],
  },
  {
    title: "Pool deck resurfacing: lifespan, DIY materials, repairs and coping",
    rows: [
      ...(Object.keys(DECK_LIFESPAN) as (keyof typeof DECK_LIFESPAN)[]).map((m) => rr(`Lifespan: ${DECK_METHOD_LABELS[m]}`, DECK_LIFESPAN[m], "", " years")),
      ...(Object.keys(DECK_DIY) as (keyof typeof DECK_DIY)[]).map((m) => rr(`DIY materials: ${DECK_METHOD_LABELS[m]}`, DECK_DIY[m]!, "$", " / sq ft")),
      ...(Object.keys(CRACK_REPAIR) as (keyof typeof CRACK_REPAIR)[]).map((c) => rr(`Repair before resurfacing: ${DECK_CONDITION_LABELS[c].toLowerCase()}`, CRACK_REPAIR[c], "$", " per deck")),
      rr("Replace pool coping", COPING_PER_LF, "$", " / linear ft"),
      rr("Days on site, coating or overlay job", DECK_JOB_DAYS, "", " days"),
      rv("Walk-on time, cement resurfacer", RESURFACER_WALK_ON_HOURS, (n) => `${n} hours`),
      ...Object.values(SOLAR_REFLECTANCE).map((c) => rr(`Solar reflectance: ${c.label.toLowerCase()}`, c, "", "")),
      {
        label: "Surface heat and wet-grip notes",
        value: "Qualitative, per method; deck area from pool size uses rectangle or ellipse geometry",
        sources: HEAT_SLIP_SOURCES,
      },
      {
        label: "Ways to lower the cost",
        value: "Qualitative: book off-season, keep patterns simple, resurface only what needs it",
        sources: SAVING_SOURCES,
      },
    ],
  },
  {
    title: "Stamped concrete vs pavers: design tiers, upkeep and lifespan",
    rows: [
      ...(Object.keys(STAMPED_TIER) as (keyof typeof STAMPED_TIER)[]).map((t) => rr(`Stamped concrete, ${STAMPED_DESIGN_LABELS[t].toLowerCase()}`, STAMPED_TIER[t], "$", " / sq ft installed")),
      rr("Stamped concrete: clean and reseal (pro)", STAMPED_RESEAL_PER_SQFT, "$", " / sq ft"),
      rv("Stamped reseal interval, mild climate", STAMPED_RESEAL_YEARS.mild, (n) => `every ${n} years`),
      rv("Stamped reseal interval, freeze-thaw", STAMPED_RESEAL_YEARS["freeze-thaw"], (n) => `every ${n} years`),
      rr("Stamped concrete crack repair (per job)", STAMPED_CRACK_REPAIR_JOB, "$"),
      rv("Crack repair allowance, mild climate", STAMPED_CRACK_REPAIR_YEARS.mild, (n) => `one job every ${n} years`),
      rv("Crack repair allowance, freeze-thaw", STAMPED_CRACK_REPAIR_YEARS["freeze-thaw"], (n) => `one job every ${n} years`),
      rr("Pavers: refresh polymeric joint sand (pro)", PAVER_RESAND_PER_SQFT, "$", " / sq ft"),
      rv("Joint sand interval, mild climate", PAVER_RESAND_YEARS.mild, (n) => `every ${n} years`),
      rv("Joint sand interval, freeze-thaw", PAVER_RESAND_YEARS["freeze-thaw"], (n) => `every ${n} years`),
      rr("Pavers: lift and relevel (pro)", PAVER_RELEVEL_PER_SQFT, "$", " / sq ft"),
      rv("Releveling allowance, mild climate", PAVER_RELEVEL_SHARE.mild, (n) => `${Math.round(n * 100)}% of the area every ${PAVER_RELEVEL_YEARS.value} years`),
      rv("Releveling allowance, freeze-thaw", PAVER_RELEVEL_SHARE["freeze-thaw"], (n) => `${Math.round(n * 100)}% of the area every ${PAVER_RELEVEL_YEARS.value} years`),
      rr("Pavers: clean, re-sand and seal (optional, pro)", PAVER_SEAL_PER_SQFT, "$", " / sq ft"),
      rv("Paver sealing interval, mild climate", PAVER_SEAL_YEARS.mild, (n) => `every ${n} years`),
      rv("Paver sealing interval, freeze-thaw", PAVER_SEAL_YEARS["freeze-thaw"], (n) => `every ${n} years`),
      rr("Lifespan, stamped concrete", LIFESPAN_YEARS.stamped, "", " years"),
      rr("Lifespan, concrete pavers", LIFESPAN_YEARS.pavers, "", " years"),
      rv("Stamped slab thickness, patio", STAMPED_SLAB_IN.patio, (n) => `${n} in`),
      rv("Stamped slab thickness, driveway", STAMPED_SLAB_IN.driveway, (n) => `${n} in`),
      rv("Paver thickness, patio", PAVER_THICKNESS.patio, (n) => `${n} mm`),
      rv("Paver thickness, residential driveway", PAVER_THICKNESS.driveway, (n) => `${n} mm`),
      rv("Paver thickness, heavier vehicle traffic", PAVER_THICKNESS.heavy, (n) => `${n} mm`),
    ],
  },
  // Driveway cost calculator: labels come from its writer-delivered copy file.
  drivewayMethodology(),
  {
    title: "Stamped concrete color picker: chart colors and heat",
    rows: [
      ...(["brickform", "butterfield", "increte", "solomon"] as ColorSystem[]).map((s) => ({
        label: `${SYSTEM_LABELS[s]} chart colors`,
        value: `${CHIPS.filter((c) => c.system === s).length} names and codes as printed; swatches are screen approximations sampled from the online chart, not color matches`,
        sources: SYSTEM_SOURCES[s],
      })),
      {
        label: "Documented base + release combinations",
        value: `${DOCUMENTED_COMBOS.length} pairs as printed in manufacturer guides`,
        sources: [COLOR_SOURCES.sikaGuide, COLOR_SOURCES.brickformBlog, COLOR_SOURCES.brickformRelease, COLOR_SOURCES.solomonBlog, COLOR_SOURCES.brickformWalkway],
      },
      ...BASE_FAMILIES.map((f) => rr(`Solar reflectance: ${f.label.toLowerCase()} base`, f.sr, "", "")),
      rv("Surface temperature per 10 points of solar reflectance", DEG_F_PER_SR_POINT, (n) => `${Math.round(n * 10)}°F`),
      rr("Peak summer surface temperature, conventional pavements", PEAK_PAVEMENT_F, "", "°F"),
      rr("Share of the surface in secondary (release) color", SECONDARY_SHARE, "", ""),
      {
        label: "Release share used by the picker (coarse / medium / smooth texture)",
        value: `${TEXTURE_SHARE.coarse} / ${TEXTURE_SHARE.medium} / ${TEXTURE_SHARE.smooth}`,
        note: "PourCanvas assumption inside the published range; the blended reflectance and preview use it",
        sources: SECONDARY_SHARE.sources,
      },
      rr("Integral pigment loading, optimum", PIGMENT_LOADING_PCT, "", "% of cement weight"),
      rr("Color hardener coverage", HARDENER_SQFT_PER_BUCKET, "", " sq ft per 60 lb bucket"),
      rr("Antique release coverage", RELEASE_SQFT_PER_BUCKET, "", " sq ft per 30 lb bucket"),
      rr("Air temperature for surface color work", COLOR_WORK_TEMP_F, "", "°F"),
      rr("Reseal interval, colored stamped concrete", RESEAL_YEARS, "", " years"),
      { label: "Release vs base contrast rule", value: "Qualitative: darker release over a lighter base; similar shades read subtle, contrasting ones dramatic", sources: CONTRAST_SOURCES },
      { label: "House and trim harmony", value: "Qualitative: complement rather than match, coordinate with trim and landscape; house and trim swatches are illustrative, scoring weights are editorial", sources: HARMONY_SOURCES },
      { label: "Fade and upkeep notes", value: "Qualitative: carbon black dissipation, lightfast iron oxide, lime bloom on dark color, dirt on light color, sealer wear", sources: FADE_SOURCES },
    ],
  },
  {
    title: "Stamped concrete pattern selector: stamp specs, fit and scoring",
    rows: [
      ...PATTERN_SPECS.map((p) => ({
        label: `${p.label} (${p.stamp})`,
        value: `Grout lines ${p.grout}; contractor set ${p.toolSet} (${p.tools} tools); price position in a design tier: ${p.labor === "simple" ? "low to typical" : p.labor === "standard" ? "low to high" : "typical to high"}; DIY ${p.diy}`,
        note: "Labor position and DIY rating are PourCanvas editorial except seamless texture and large slates (Brickform: easiest) and seamless pricing (Concrete Network: most affordable)",
        sources: p.sources,
      })),
      {
        label: "Pattern fit by home style and surface",
        value: "Surface: signature +30, good +15, neutral 0, poor −15. Style: signature +25, good +12, neutral 0, poor −15. Sourced fits restate the cited page; fits without a source are labelled PourCanvas guidance",
        sources: [...new Map([...Object.values(STYLE_FIT), ...Object.values(SURFACE_FIT)].flatMap((f) => Object.values(f)).filter((e) => e.source).map((e) => [e.source!.url, e.source!])).values()],
      },
      { label: "Grip (pool decks always high slip priority)", value: "Normal: coarse +3, medium +1, smooth 0. High: coarse +10, medium +3, smooth brick −30; always add grit to the sealer", sources: SLIP_SOURCES },
      { label: "Budget fit", value: "Basic: seamless +12, standard patterns +4, detailed −8; mid-range: +2 / +1 / 0; custom: detailed +8, seamless −4 (editorial); costs use the stamped design tiers above × driveway multiplier × region", sources: BUDGET_SOURCES },
      { label: "DIY fit", value: "Easy +15, moderate 0, hard −25 (editorial weights)", sources: DIY_SOURCES },
      { label: "Popularity", value: "Ashlar slate +3: top-selling and most requested pattern", sources: POPULARITY_SOURCES },
      {
        label: "Fit score",
        value: "Raw points ÷ the most points any pattern could get for the same inputs × 100. Ties rank by raw points, then grip, then the lower price, then popularity",
        note: "PourCanvas method, not a published figure",
        sources: [],
        pending: true,
      },
      { label: "Patio maintenance", value: "Cobblestone −5 on patios: deep grooves collect dirt, less stable for furniture", sources: MAINTENANCE_SOURCES },
      { label: "Driveway notes", value: "Stamped border around a broom-finished center as a cheaper option; avoid very dark colors", sources: DRIVEWAY_SOURCES },
      { label: "Stamps needed for a job", value: `Slab width in stamps + ${STAMPS_PER_JOB.extra}; sets sized for about ${STAMPS_PER_JOB.setLinearFt} linear ft`, sources: STAMPS_PER_JOB.sources },
    ],
  },
];

const MethodologyPage = () => (
  <>
    <SeoHead
      title="Methodology: How PourCanvas Calculators Are Built"
      description={`Every number behind the PourCanvas calculators with its source and date: installed costs, base depths, coverage rates and regional adjustments (${CURRENT_YEAR}).`}
      canonical="/methodology"
      breadcrumbs={[{ name: "Methodology", url: "/methodology" }]}
    />
    <Header />
    <main className="max-w-4xl mx-auto px-5 py-28 md:py-36">
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground leading-tight mb-4">Methodology</h1>
      <div className="space-y-4 text-base font-body text-foreground/80 leading-relaxed mb-10">
        <p>
          Every number in our <Link to="/tools" className="text-primary hover:underline">calculators</Link> comes from the tables on this page. Each value lists its sources and the date we checked them. Where sources disagree, we use the range most of them share and note the outliers.
        </p>
        <p>
          Installed costs are U.S. national averages for professional installation on a prepared, level site. Your local quote can differ with access, slope, drainage, permits and season. Regional multipliers shift the whole estimate; they are approximations, not ZIP-level pricing. Quantities include waste for cuts and breakage, and the base includes a compaction allowance.
        </p>
      </div>
      {groups.map((g) => (
        <section key={g.title} className="mb-10">
          <h2 className="text-xl md:text-2xl font-display font-bold text-foreground mb-3">{g.title}</h2>
          <div className="prose-table">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Value</th>
                  <th>Sources</th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map((r) => (
                  <tr key={r.label}>
                    <td>{r.label}</td>
                    <td>
                      {r.value}
                      {r.note && <span className="block text-xs text-muted-foreground">{r.note}</span>}
                    </td>
                    <td className="text-xs">
                      {r.sources.length === 0
                        ? r.pending
                          ? "PourCanvas planning allowance (no published figure)"
                          : "Standard reference value"
                        : r.sources.map((s, i) => (
                            <span key={s.url + i}>
                              {i > 0 && "; "}
                              <a href={s.url} rel="nofollow noopener" className="text-primary hover:underline">{s.label}</a> ({s.date})
                            </span>
                          ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <section className="mb-10">
        <h2 className="text-xl md:text-2xl font-display font-bold text-foreground mb-3">Laying pattern waste</h2>
        <div className="prose-table">
          <table>
            <thead>
              <tr><th>Pattern</th><th>Waste allowance</th></tr>
            </thead>
            <tbody>
              {(Object.keys(PATTERN_WASTE) as (keyof typeof PATTERN_WASTE)[]).map((p) => (
                <tr key={p}><td>{PATTERN_LABELS[p]}</td><td>{Math.round(PATTERN_WASTE[p] * 100)}% (+5% for curved edges)</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Sources:{" "}
          {PATTERN_WASTE_SOURCES.map((s, i) => (
            <span key={s.url}>
              {i > 0 && "; "}
              <a href={s.url} rel="nofollow noopener" className="text-primary hover:underline">{s.label}</a> ({s.date})
            </span>
          ))}
          . No manufacturer publishes a figure for random/ashlar layouts; 10% is our estimate between basketweave and herringbone.
        </p>
      </section>
      {FINISH_SOURCES.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl md:text-2xl font-display font-bold text-foreground mb-3">Finish selector sources</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {FINISH_SOURCES.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="nofollow noopener" className="text-primary hover:underline">{s.label}</a> ({s.date})
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
    <Footer />
  </>
);

export default MethodologyPage;
