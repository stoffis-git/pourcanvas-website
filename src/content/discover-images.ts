/**
 * Large landscape images for Google Discover (>=1200 px wide, served with max-image-preview:large).
 * Key = canonical path, value = R2 file stem. Each stem has -16x9, -4x3 and -1x1 crops on R2
 * (16:9 resized to 1536x864; made 2026-12-03). Pages listed here use the 16:9 crop as og:image
 * and get all three crops first in their Article image schema.
 */
export const DISCOVER_IMAGES: Record<string, string> = {
  "/blog/driveway/black-concrete-driveway": "black-concrete-driveway-front-white-modern-farmhouse-black",
  "/blog/driveway/circular-driveway-ideas": "circular-driveway-aerial-full-loop-concrete-center-island",
  "/blog/driveway/driveway-border-ideas": "light-grey-concrete-driveway-double-row-charcoal-pavers",
  "/blog/driveway/modern-driveway-ideas": "modern-driveway-ideas-pictures-flat-roof-house-dark-slab",
  "/blog/driveway/stamped-concrete-driveway": "modern-stamped-concrete-driveway-charcoal-slate-smooth-border",
  "/blog/patio/best-concrete-finish-pool-deck": "travertine-look-stamped-concrete-pool-deck",
  "/blog/patio/patio-color-ideas": "slate-blue-concrete-patio",
  "/blog/patio/stamped-concrete-patterns": "stamped-concrete-patterns-six-sample-panels",
  "/blog/walkway/concrete-walkway-ideas": "modern-concrete-walkway-large-slabs-gravel-joints",
  "/blog/walkway/flagstone-vs-concrete-walkway": "flagstone-walkway-meeting-concrete-driveway",
  "/inspiration/stamped-concrete-driveway-cobblestone": "cobblestone-stamped-concrete-driveway-close-up",
  "/materials/broom-finish": "broom-finish-concrete-driveway-raking-light",
  "/materials/colored-concrete": "colored-concrete-driveway-sandstone-integral-color",
  "/materials/exposed-aggregate": "white-exposed-aggregate-concrete-close-up",
  "/tools/stamped-concrete-color-picker": "buff-stamped-concrete-patio-walnut-release-ashlar-slate",
  "/tools/stamped-concrete-vs-pavers-cost-calculator": "stamped-concrete-that-looks-like-pavers-grey",
  "/blog/driveway/black-stamped-concrete": "black-stamped-concrete-driveway-ashlar-slate-charcoal-modern-home",
  "/blog/driveway/concrete-driveway-cost": "stamped-concrete-driveway-ashlar-slate-two-car-front-view",
  "/blog/patio/concrete-patio-ideas": "modern-concrete-patio-ideas-dark-grey-scored",
  "/blog/walkway/concrete-walkway-cost": "concrete-walkway-30-ft-straight-to-front-door",
  "/materials/stamped-concrete": "stamped-concrete-patio-300-sq-ft-ashlar-slate-backyard",
};

const R2 = "https://images.pourcanvas.com";

export const discoverImages = (canonical?: string) => {
  const stem = canonical ? DISCOVER_IMAGES[canonical] : undefined;
  if (!stem) return undefined;
  return {
    wide: { url: `${R2}/${stem}-16x9.jpg`, width: 1536, height: 864 },
    crops: [`${R2}/${stem}-16x9.jpg`, `${R2}/${stem}-4x3.jpg`, `${R2}/${stem}-1x1.jpg`],
  };
};
