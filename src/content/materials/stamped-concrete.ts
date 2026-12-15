import type { MaterialPage } from "../types";
import { perSqftRange, moneyRange } from "@/lib/format";
import { CURRENT_YEAR } from "@/lib/year";
import { INSTALLED } from "@/lib/tools/data/paving";

const PAV = perSqftRange(INSTALLED["concrete-paver"]);
const ST = INSTALLED["stamped-concrete"];
const fullCost = (a: number) => moneyRange({ low: ST.low * a, typical: ST.typical * a, high: ST.high * a });
const STONE = `$${INSTALLED["flagstone-dry"].low}–${INSTALLED["flagstone-mortared"].high}`;

export const stampedConcretePage: MaterialPage = {
  slug: "stamped-concrete",
    relatedTools: ["patio-cost-calculator", "concrete-finish-selector", "stamped-concrete-color-picker", "stamped-concrete-vs-pavers-cost-calculator"],
  title: "Stamped Concrete: Cost ($12–18/sq ft), Patterns, Colors, Pros and Cons",
  headline: "Stamped Concrete",
  summary:
    "Stamped concrete mimics the look of stone, brick, and wood at a fraction of the cost. The most versatile decorative concrete finish for patios, driveways, and walkways.",
  metaDescription:
    "Stamped concrete costs $12–18 per sq ft installed, $3,600–5,400 for a 300 sq ft patio. See patterns, colors, pros and cons, and how it compares to pavers.",
  targetKeywords: [
    "stamped concrete",
    "decorative concrete",
    "stamped concrete patterns",
    "stamped concrete patio",
    "stamped concrete cost",
    "stamped concrete vs pavers",
    "what is stamped concrete",
  ],
  ogImage: "https://images.pourcanvas.com/patio-stamped-concrete-ideas.jpg",
  images: [
    { url: "https://images.pourcanvas.com/patio-stamped-concrete-ideas.jpg", alt: "Stamped concrete patio in an ashlar slate pattern with a grey and buff color wash" },
    { url: "https://images.pourcanvas.com/modern-grey-ashlar-slate-stamped-concrete-patio.jpg", alt: "Modern grey ashlar slate stamped concrete patio with a smooth charcoal border behind a flat-roof home" },
    { url: "https://images.pourcanvas.com/stamped-concrete-that-looks-like-pavers-grey.jpg", alt: "Grey stamped concrete patio that looks like pavers, stamped in a large running bond paver pattern" },
    { url: "https://images.pourcanvas.com/modern-stamped-concrete-driveway-charcoal-slate-smooth-border.jpg", alt: "Modern stamped concrete driveway in charcoal ashlar slate with smooth grey border bands" },
    { url: "https://images.pourcanvas.com/stamped-concrete-patterns-six-sample-panels.jpg", alt: "Six stamped concrete pattern sample panels: ashlar slate, cobblestone, European fan, herringbone brick, wood plank and random stone" },
    { url: "https://images.pourcanvas.com/cobblestone-stamped-concrete-pattern-close-up.jpg", alt: "Close-up of charcoal cobblestone stamped concrete with domed stones and deep rounded joints" },
    { url: "https://images.pourcanvas.com/herringbone-brick-stamped-concrete-pattern-close-up.jpg", alt: "Close-up of herringbone brick stamped concrete with a soldier-course border in muted brick red" },
    { url: "https://images.pourcanvas.com/buff-stamped-concrete-patio-walnut-release-ashlar-slate.jpg", alt: "Buff stamped concrete patio in an ashlar slate pattern with dark walnut release in the grout lines" },
    { url: "https://images.pourcanvas.com/light-medium-dark-stamped-concrete-color-sample-panels.jpg", alt: "Three ashlar slate stamped concrete sample panels in buff, medium gray and charcoal" },
    { url: "https://images.pourcanvas.com/terracotta-stamped-concrete-walkway-cobblestone-tan-stucco-home.jpg", alt: "Terra cotta stamped concrete front walkway in a cobblestone pattern with walnut release leading to a tan stucco home" },
    { url: "https://images.pourcanvas.com/travertine-look-stamped-concrete-pool-deck.jpg", alt: "Travertine-look stamped concrete pool deck in warm ivory around a freeform pool" },
    { url: "https://images.pourcanvas.com/running-bond-brick-stamped-concrete-driveway.jpg", alt: "Running bond brick stamped concrete driveway in red-brown with a soldier-course border" },
    { url: "https://images.pourcanvas.com/stamped-concrete-patio-300-sq-ft-ashlar-slate-backyard.jpg", alt: "300 sq ft grey ashlar slate stamped concrete patio behind a two-story home" },
    { url: "https://images.pourcanvas.com/stamped-concrete-walkway-running-bond-brick-front-yard.jpg", alt: "Buff running bond brick stamped concrete walkway leading to a craftsman front porch" },
    { url: "https://images.pourcanvas.com/stamped-vs-broom-finish-concrete-patio-border.jpg", alt: "Light grey broom-finish patio field framed by a stamped ashlar slate border" },
    { url: "https://images.pourcanvas.com/stamping-concrete-pressing-stamp-mat-wet-slab.jpg", alt: "Crew pressing a slate-pattern stamp mat into wet concrete with a tamper" },
  ],
  publishedAt: "2025-06-01",
  updatedAt: "2026-12-03",
  intro:
    "Stamped concrete (also called pressed, imprinted or embossed concrete) is decorative concrete pressed with rubber stamps to mimic stone, brick, or wood. It runs $12–18 per sq ft installed, so a 300 sq ft patio costs about $3,600–5,400. It's the most widely chosen decorative finish for patios, driveways, and walkways because it combines a custom look with a continuous sealed surface that needs no joint weeding.",
  sections: [
    {
      heading: "How Stamped Concrete Works",
      body: "Fresh concrete is poured into prepared forms and leveled with a screed. Before the surface loses workability — typically 1–3 hours after the pour depending on temperature, humidity, and mix design — a color hardener is broadcast across the surface and floated in. Color hardener is a dry-shake powder of cement, pigment, and fine aggregate that both colors the surface and increases its compressive strength. Next, a liquid or powdered release agent is applied (preview base and release pairs with our <a href='/tools/stamped-concrete-color-picker'>stamped concrete color picker</a>). The release agent serves two purposes: it prevents the rubber stamps from sticking to the fresh concrete, and it deposits a secondary accent color in the stamp impressions that gives the pattern realistic depth. Stamp mats — large flexible rubber or polyurethane tools weighing 15–30 lbs each — are then pressed into the surface using body weight or a tamper. The crew works outward from the starting point, interlocking each mat with the previous one to maintain a continuous pattern across the slab. Timing is critical: stamp too early and the concrete deforms unevenly, stamp too late and the mats won't leave a clean impression. Once the slab has cured for 24–48 hours, excess release agent is washed off with a pressure washer and a penetrating or film-forming sealer is applied to lock in the color and protect the surface from UV, staining, and moisture intrusion.",
    },
    {
      heading: "Common Patterns",
      body: "Ashlar slate (large irregular rectangles in a staggered layout) is the most popular residential stamped concrete pattern nationwide — it reads as cut stone and works equally well on modern homes and traditional colonials. The pattern's straight grout lines make alignment forgiving, which is one reason contractors prefer it. Random flagstone (organic, irregular shapes with wide grout lines) fits natural and cottage-style landscapes and hides slight alignment errors between stamp mats better than geometric patterns. Herringbone brick and running-bond brick give a traditional look that ages well and pairs naturally with existing brick facades or garden walls. Cobblestone is the standard choice for driveways — its smaller, rounded shapes disguise tire wear and minor cracking better than large-format patterns. Wood plank stamping is a specialist finish that, done well, is genuinely convincing — the grain detail in modern stamp mats captures knot patterns and saw marks that photograph as real wood. Less common options include European fan (a semicircular cobble pattern) and Roman texture (a rough natural stone face without defined grout lines). Most contractors stock ashlar slate, flagstone, and brick mats; specialty patterns may require renting or purchasing additional tooling, which adds $200–500 to the project. See all 30+ with photos in our <a href='/blog/patio/stamped-concrete-patterns'>stamped concrete patterns guide</a>, or rank them for your surface, home style and budget with the <a href='/tools/stamped-concrete-pattern-selector'>stamped concrete pattern selector</a>.",
    },
    {
      heading: "Cost",
      body: "Stamped concrete runs $12–18 per sq ft installed, compared to $6–10 for plain broom-finish concrete and $8–14 for exposed aggregate. The premium reflects skilled labor: stamping requires precise timing during the pour, a crew of at least 3–4 people working in coordination, and pattern alignment that can't be corrected once the concrete sets. Complex patterns, multiple colors, or detailed borders push toward the high end of the range. A single integral color with one release agent color is the baseline; adding a secondary accent color, hand-stained grout lines, or a contrasting stamped border increases material and labor cost by $2–5 per sq ft. On a 300 sq ft patio, budget $3,600–5,400 for a standard single-pattern job. A two-car driveway (400–600 sq ft) runs $4,800–10,800. Regional pricing varies: West Coast and Northeast markets typically run 15–25% above national averages. When comparing bids, confirm whether the quote includes sealing — some contractors price the pour and stamp separately from the sealer application, which can add $1–2 per sq ft.",
    },
    {
      heading: "Pros",
      body: "Lower cost than natural stone or pavers. No weeds between joints — the sealed surface is continuous. Large surface area pours faster than laying individual pavers. Color can be integral (throughout the slab) or applied as a surface wash for different effects. Repairs, while visible, are possible with a skilled contractor.",
    },
    {
      heading: "Cons",
      body: "Sealer must be reapplied every 2–3 years to maintain color and surface protection. Cracks, when they occur, require patching — invisible repairs are difficult because the stamped texture is hard to replicate exactly. In climates with severe freeze-thaw cycles, the sealer is especially important; a delaminating surface shows wear quickly.",
    },
    {
      heading: "Maintenance",
      body: "Sweep or rinse the surface regularly to prevent dirt from embedding in the stamp texture — a leaf blower or garden hose handles routine cleaning. Reapply a penetrating or film-forming sealer every 2–3 years, or when water stops beading on the surface. Film-forming sealers (acrylics) enhance color depth and give a slight sheen; penetrating sealers are invisible but protect against moisture intrusion without changing the appearance. In cold climates, avoid de-icing salt for the first two winters — use sand or calcium magnesium acetate (CMA) instead. Chloride-based salts accelerate scaling on new concrete, and the textured stamp impressions hold salt residue longer than smooth surfaces. Address cracks early: small cracks filled with a color-matched polyurethane sealant are much less visible than large ones left to widen over freeze-thaw cycles. For high-traffic areas like driveways, consider resealing on the shorter end of the 2-year cycle — vehicle tires wear through sealer faster than foot traffic. Our guide to <a href='/blog/patio/concrete-patio-sealing'>sealing a concrete patio</a> covers sealer types and timing.",
    },
    {
      heading: "On Driveways: Pattern, Thickness and Sealing",
      body: "For costs, patterns and photos, see our full <a href='/blog/driveway/stamped-concrete-driveway'>stamped concrete driveway guide</a>. In short: cobblestone is the most popular stamped concrete pattern for driveways — its small, rounded shapes disguise tire wear marks and minor cracking better than large-format patterns like ashlar slate. Budget $12–18 per sq ft installed, which puts a standard two-car driveway (400–600 sq ft) at $4,800–10,800. Contractor skill matters more on driveways than on patios: the slab is larger, the pour takes longer, and the crew must maintain consistent stamp alignment across a surface that's often 40–60 feet long. Any hesitation or misalignment in the stamping sequence is permanent. Sealing is especially critical on driveways because vehicle tires grind surface sealer away faster than foot traffic — plan on resealing every 18–24 months rather than the 2–3 year cycle typical for patios. Specify a minimum slab thickness of 5 inches with rebar reinforcement on 18-inch centers for standard passenger vehicles, or 6 inches for heavier loads like trucks or RVs. Proper sub-base preparation (4–6 inches of compacted gravel) prevents settlement cracking that would be difficult to repair on a stamped surface.",
    },
    {
      heading: "Stamped Concrete Patio: Best Uses",
      body: "Patios are where stamped concrete shines — the smaller scale makes pattern alignment easier, the surface sees foot traffic only, and the design flexibility lets you match the home's architecture. Ashlar slate and random flagstone are the most requested patio patterns because they replicate natural stone convincingly at half the material cost. Color layering adds realism: an integral base color (sandstone, buff, or gray) combined with a contrasting release agent in the stamp impressions creates the shadow and depth that makes stamped concrete read as real stone from a few feet away. For pool-adjacent patios, specify a texture mat with a slightly deeper impression for better wet grip — standard stamped concrete can be slippery when wet and over-sealed. A broom-finish border around the pool edge (2–3 ft wide) gives reliable traction where it matters most while preserving the stamped look across the main deck. On covered patios, stamped concrete holds its color longer because UV exposure is reduced, which extends the resealing interval. Budget $3,600–5,400 for a 300 sq ft stamped patio, roughly double the cost of broom finish for the same area.",
    },
    {
      heading: "Stamped Concrete vs Exposed Aggregate",
      body: `Stamped concrete and exposed aggregate are the two most popular decorative concrete finishes, but they solve different problems. Stamped concrete wins on design flexibility — dozens of patterns replicating stone, brick, and wood — while exposed aggregate is limited to whatever decorative stone is mixed into the concrete. For slip resistance, exposed aggregate has a clear advantage: the natural stone texture provides consistent grip even when wet, while stamped concrete's traction varies by pattern depth and sealer type. Stamped concrete costs more ($12–18/sq ft vs $8–14 for exposed aggregate) because the stamping process requires more labor, color hardener, release agents, and stamp tooling. Both finishes are difficult to patch invisibly — stamped because the pattern and color must be matched, exposed aggregate because new stone never matches weathered stone. The deciding factor is usually the project's primary purpose: if slip resistance and durability under vehicles are the priority (driveways, pool decks), exposed aggregate is the stronger choice. If design impact and pattern variety matter more (patios, entryways, outdoor living areas), stamped concrete delivers more visual range.

<table>
<tr><th>Factor</th><th>Stamped Concrete</th><th>Exposed Aggregate</th></tr>
<tr><td>Cost/sq ft</td><td>$12–18</td><td>$8–14</td></tr>
<tr><td>Pattern variety</td><td>Wide — dozens of stamp patterns</td><td>Limited to aggregate choice</td></tr>
<tr><td>Slip resistance</td><td>Medium — varies by pattern and sealer</td><td>High (natural stone texture)</td></tr>
<tr><td>Installation crew</td><td>3–4 people minimum</td><td>2–3 people</td></tr>
<tr><td>Repair difficulty</td><td>Hard — color and pattern match required</td><td>Hard — new stone won't match</td></tr>
<tr><td>Maintenance</td><td>Reseal every 2–3 years</td><td>Reseal every 2–3 years</td></tr>
<tr><td>Best for</td><td>Patios, walkways, entries</td><td>Driveways, pool decks</td></tr>
</table>`,
    },
    {
      heading: "Stamped Concrete vs Pavers",
      body: `Stamped concrete replicates the look of pavers at a similar or lower installed cost — $12–18/sq ft for stamped vs ${PAV}/sq ft for concrete pavers and ${STONE}/sq ft for natural stone. The trade-off is repairability: individual pavers can be lifted and replaced without affecting the surrounding surface, while a cracked stamped slab requires patching that's almost always visible. Pavers also flex with minor ground movement because the joints absorb shifting, whereas stamped concrete is a rigid slab that must rely on control joints and a stable sub-base to prevent cracking. For freeze-thaw climates, pavers have a structural advantage — they don't spall the way sealed concrete can. Stamped concrete's advantages are speed of installation (a crew can stamp a 300 sq ft patio in a day vs 2–3 days for pavers), no weed-prone joints to maintain, and a seamless surface that's easier to shovel and sweep. We cover this comparison in depth in our full stamped concrete vs pavers article — the short version is that stamped usually wins on cost and low maintenance, pavers win on repairability and longevity. To price both for your own size, region and climate, including resealing and repairs, use the <a href='/tools/stamped-concrete-vs-pavers-cost-calculator'>stamped concrete vs pavers cost calculator</a>. If you choose pavers, the <a href="/tools/paver-calculator">paver calculator</a> gives the unit count, base gravel and bedding sand for your size.`,
    },
    {
      heading: "DIY Stamped Concrete: Is It Realistic?",
      body: "No — stamped concrete is one of the few concrete finishes that genuinely requires professional installation. The core problem is timing: the stamps must be pressed into the concrete during a narrow workability window that shifts with temperature, humidity, wind, and mix design. On a hot day, that window can close in under an hour. A single person physically cannot stamp a slab larger than about 40 sq ft before the concrete sets past the point of accepting a clean impression — which is why professional crews run 3–4 people minimum. Stamp mat alignment is the other challenge: each mat must interlock seamlessly with the previous one to maintain a continuous pattern. Misalignment creates visible seams that telegraph \"DIY\" and can't be corrected after the fact. Color hardener application requires even broadcast coverage in a single pass — thin spots or heavy spots show permanently. For homeowners set on a hands-on project, a better approach is pouring a broom-finish slab (a manageable DIY project) and hiring a contractor to apply a stamped overlay later. Details are on our <a href='/materials/concrete-overlay'>stamped concrete overlay</a> page.",
    },
    {
      heading: "What Is Stamped Concrete? Pressed, Imprinted and Embossed Concrete Explained",
      body: "Stamped concrete is a standard poured slab whose surface is pressed with rubber or polyurethane mats while it is still plastic, so it keeps the strength of concrete but looks like slate, flagstone, brick, cobblestone or wood. \"Pressed concrete\", \"imprinted concrete\", \"embossed concrete\" and \"stampcrete\" all describe the same process; \"stamped\" is the common US term. Two coloring steps create the stone look: integral pigment or a color hardener sets the base tone, and a release agent in a contrasting shade settles into the impressions. A standard stamped slab is poured 4 inches thick on compacted gravel, reinforced, and sealed after curing. It is not a paving product you lay piece by piece, so it is poured as one continuous surface with control joints. If you only want a color change on an existing slab, a <a href='/materials/colored-concrete'>colored concrete</a> finish or a <a href='/materials/concrete-overlay'>stamped overlay</a> is the cheaper route.",
    },
    {
      heading: `Stamped Concrete Cost by Project Size (${CURRENT_YEAR})`,
      body: `<p>Stamped concrete costs $12–18 per sq ft installed for a standard single-pattern job. Across the full national range, quotes run ${perSqftRange(INSTALLED["stamped-concrete"])} per sq ft, with $${INSTALLED["stamped-concrete"].typical} as the typical midpoint, depending on pattern, number of colors, borders and region.</p><table><thead><tr><th>Project</th><th>Standard job ($12–18/sq ft)</th><th>Full national range (${perSqftRange(INSTALLED["stamped-concrete"])}/sq ft)</th></tr></thead><tbody><tr><td>100 sq ft entry or landing</td><td>$1,200–1,800</td><td>${fullCost(100)}</td></tr><tr><td>200 sq ft walkway</td><td>$2,400–3,600</td><td>${fullCost(200)}</td></tr><tr><td>300 sq ft patio</td><td>$3,600–5,400</td><td>${fullCost(300)}</td></tr><tr><td>500 sq ft driveway or large patio</td><td>$6,000–9,000</td><td>${fullCost(500)}</td></tr></tbody></table><p>Sealing and resealing are extra: budget about $1–3 per sq ft every 2–3 years. For your own square footage and a side-by-side with pavers, use the <a href="/tools/stamped-concrete-vs-pavers-cost-calculator">stamped concrete vs pavers cost calculator</a> or the <a href="/tools/patio-cost-calculator">patio cost calculator</a>. For plain-slab pricing and volume, see SlabCalc's <a href="https://www.slabcalc.co/calculators/stamped-concrete-cost-calculator" target="_blank" rel="noopener">stamped concrete cost calculator</a>. Driveway-specific pricing is in the <a href="/blog/driveway/stamped-concrete-driveway-cost">stamped concrete driveway cost guide</a>.</p>`,
    },
    {
      heading: "Stamped Concrete Patterns and Colors at a Glance",
      body: `<p>Six pattern families cover most installations, and each pairs with a base color plus a contrasting release color. The photos below show them on real patios, walkways and driveways; the <a href="/blog/patio/stamped-concrete-patterns">stamped concrete patterns guide</a> shows each one up close with cost per pattern.</p><table><thead><tr><th>Pattern</th><th>Typical look</th><th>Best on</th><th>Popular colors</th></tr></thead><tbody><tr><td>Ashlar slate</td><td>Staggered rectangles, cut-stone look</td><td>Patios, entries, modern homes</td><td>Charcoal, medium grey, buff</td></tr><tr><td>Random flagstone</td><td>Irregular organic stones</td><td>Gardens, walkways, patios</td><td>Grey, buff, sandstone</td></tr><tr><td>Cobblestone</td><td>Small domed stones</td><td>Driveways, borders</td><td>Charcoal, terracotta, tan</td></tr><tr><td>Herringbone / running-bond brick</td><td>Brick units in a zigzag or offset layout</td><td>Walkways, traditional homes</td><td>Brick red, buff, grey</td></tr><tr><td>Wood plank</td><td>Boards with grain and knots</td><td>Pool decks, patios</td><td>Three or more brown-grey tones</td></tr><tr><td>Roman / random slate</td><td>Large irregular slate shapes</td><td>Patios, driveways</td><td>Medium grey, warm sandstone</td></tr></tbody></table><p>To test a base and release color pair against your siding and roof, use the <a href="/tools/stamped-concrete-color-picker">stamped concrete color picker</a>. Light colors stay cooler in full sun, and dark colors such as charcoal hide stains but run hotter; more on that in <a href="/materials/colored-concrete">colored concrete</a>.</p>`,
    },
    {
      heading: "Stamped Concrete Walkways and Sidewalks",
      body: "Stamped concrete walkways follow the same pour-and-stamp process as patios, but the narrow width (3–4 feet) means a 50-foot front walk is only 150–200 sq ft, about $1,800–3,600 at $12–18 per sq ft. Running-bond brick and flagstone are the most common walkway patterns because they follow the line of the path; cobblestone works as a border band. A border row around a broom-finish center is a cheaper way to get the stamped look on a long path. Specify a slip-resistant sealer on any walk that stays wet or shaded, and avoid chloride de-icers for the first two winters. Sidewalks that connect to a public right of way often need a city permit and may have rules about decorative surfaces, so check with your local public works office before pouring. See <a href=\"/blog/walkway/concrete-walkway-patterns\">concrete walkway patterns and costs</a> for photos of each layout.",
    },
    {
      heading: "Stamped vs Brushed (Broom Finish) Concrete",
      body: `<p>A broom (brushed) finish is the plain, slip-resistant baseline: it costs about ${perSqftRange(INSTALLED["plain-concrete"])} per sq ft installed against $12–18 for stamped. The difference buys a pattern, color depth and a more finished look, not extra strength; both are the same concrete underneath.</p><table><thead><tr><th>Factor</th><th>Stamped concrete</th><th>Broom finish</th></tr></thead><tbody><tr><td>Installed cost</td><td>$12–18/sq ft</td><td>${perSqftRange(INSTALLED["plain-concrete"])}/sq ft</td></tr><tr><td>Look</td><td>Stone, brick or wood pattern with color</td><td>Fine lined grey or colored surface</td></tr><tr><td>Wet traction</td><td>Medium, depends on pattern depth and sealer</td><td>High</td></tr><tr><td>Sealing</td><td>Every 2–3 years</td><td>Optional</td></tr><tr><td>Best for</td><td>Visible patios, entries, walks</td><td>Driveways, pool edges, utility areas</td></tr></tbody></table><p>A common compromise is a broom-finish field with a stamped border. Details on the plain option are on the <a href="/materials/broom-finish">broom finish</a> page.</p>`,
    },
  ],
  prosAndCons: {
    pros: [
      "Significantly cheaper than natural stone, real brick, or pavers",
      "No weed-prone joints — continuous sealed surface",
      "Wide range of patterns and color options",
      "Durable when sealed and maintained",
      "Works on patios, driveways, walkways, and pool decks",
    ],
    cons: [
      "Requires resealing every 2–3 years",
      "Cracks are difficult to patch invisibly",
      "Skilled installation critical — poor timing during pour is hard to fix",
      "Surface can become slippery when wet if over-sealed",
      "Limited repairability compared to individual pavers",
    ],
  },
  relatedPillars: ["patio", "driveway", "walkway"],
  relatedArticles: [
    { pillar: "patio", slug: "stamped-concrete-ideas" },
    { pillar: "driveway", slug: "stamped-concrete-driveway" },
    { pillar: "patio", slug: "stamped-concrete-patterns" },
    { pillar: "walkway", slug: "concrete-walkway-patterns" },
    { pillar: "driveway", slug: "stamped-concrete-driveway-cost" },
  ],
  faqs: [
    {
      question: "How much does stamped concrete cost per square foot?",
      answer: "Stamped concrete runs $12–18 per sq ft installed. The premium over plain broom-finish ($6–10/sq ft) reflects skilled labor — stamping requires precise timing during the pour. Complex patterns, multiple colors, or detailed borders push toward $18+. On a 300 sq ft patio, budget $3,600–5,400.",
    },
    {
      question: "How often does stamped concrete need to be resealed?",
      answer: "Every 2–3 years, or when water stops beading on the surface. Resealing maintains the color depth and protects against UV fade, staining, and surface wear. In high-traffic areas or climates with harsh winters, reseal closer to the 2-year mark.",
    },
    {
      question: "Is stamped concrete cheaper than pavers?",
      answer: `Not always. Stamped concrete runs $12–18/sq ft installed vs. ${PAV}/sq ft for concrete pavers, so the two overlap; natural stone pavers (${STONE}/sq ft) cost more. Stamped concrete also has no weed-prone joints. The trade-off: individual pavers are easier to repair than a cracked stamped slab.`,
    },
    {
      question: "Does stamped concrete crack?",
      answer: "Yes — like all concrete, stamped concrete will eventually develop cracks. Control joints cut into the slab at regular intervals (every 8–10 feet) direct cracking to planned locations where it's less visible. A proper sub-base of 4–6 inches of compacted gravel, adequate slab thickness, and air entrainment (6–8% in freeze-thaw climates) minimize cracking. When cracks do appear, they're harder to repair on stamped concrete than on plain concrete because the pattern and color must be matched — a skilled contractor can fill small cracks with color-matched polyurethane sealant, but the repair is rarely invisible.",
    },
    {
      question: "Can you stamp existing concrete?",
      answer: "No — stamping requires fresh wet concrete that's still workable. You cannot stamp a cured slab. However, existing concrete can receive a stamped overlay: a thin layer (3/8 to 3/4 inch) of polymer-modified concrete is applied over the existing surface and stamped while wet. Overlays cost $4–8 per sq ft and add the look of stamped concrete without demolishing the original slab. The trade-off is durability — an overlay is thinner than a full stamped pour and more prone to delamination if the existing surface isn't properly prepared or if moisture migrates through the slab.",
    },
    {
      question: "What stamped concrete pattern is most popular?",
      answer: "Ashlar slate is the most requested stamped concrete pattern nationally — it reads as cut stone and works with both modern and traditional architecture. For driveways, cobblestone is the most popular choice because its small shapes disguise tire wear. For patios, random flagstone and ashlar slate dominate. For walkways, running-bond brick is the go-to because it follows the linear path naturally. Pattern availability varies by contractor — most stock ashlar slate, flagstone, and brick mats, while specialty patterns may require renting additional tooling.",
    },
    {
      question: "What are the pros and cons of stamped concrete?",
      answer: "Pros: it costs about half of natural stone or brick, it has no weed-prone joints, and it offers dozens of patterns and colors on a slab that handles foot and vehicle traffic. Cons: it needs resealing every 2–3 years, cracks are hard to patch invisibly, it can be slippery when wet if over-sealed, and it needs a skilled crew because stamping timing cannot be corrected. At $12–18 per sq ft it is worth it when you want a stone or brick look on a large surface and accept sealing upkeep; for a plain utility surface, a broom finish at a lower cost is the better value.",
    },
    {
      question: "What is stamped concrete?",
      answer: "Stamped concrete is a poured concrete slab pressed with rubber or polyurethane mats while still wet so it looks like slate, flagstone, brick, cobblestone or wood. Color comes from integral pigment or color hardener plus a contrasting release agent, and the surface is sealed after curing. It is also called pressed, imprinted or embossed concrete and typically costs $12–18 per sq ft installed.",
    },
    {
      question: "Is stamped concrete worth it?",
      answer: "For most patios, entries and front walks, yes: you get a stone or paver look for about the price of concrete pavers and well below natural stone, and the surface is continuous. It is less worth it on small, low-visibility pads where a $6–12 per sq ft broom finish does the job, or in places with severe freeze-thaw and heavy salt use where a paver system repairs more easily.",
    },
    {
      question: "How much does a stamped concrete patio cost?",
      answer: "A standard 300 sq ft stamped concrete patio costs about $3,600–5,400 at $12–18 per sq ft installed, and 200 sq ft runs $2,400–3,600. Across the full national range of quotes, the same 300 sq ft patio can run $2,400–8,400. Extra colors, borders and sealing push toward the higher end.",
    },
    {
      question: "What is the difference between stamped and brushed concrete?",
      answer: "Brushed (broom finish) concrete has a plain lined surface and costs roughly $6–12 per sq ft installed. Stamped concrete has a pattern pressed in plus color, and costs $12–18 per sq ft. Brushed gives better wet traction; stamped gives the stone or brick look. Many homeowners use a broom-finish field with a stamped border.",
    },
  ],
};
