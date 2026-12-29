import type { Pillar, ToolWidgetRef } from "../types";
import type { FinishId } from "@/lib/tools/data/finish";
import type { Surface } from "@/lib/tools/finish";
// The copy JSON directly (not driveway-cost-calculator.ts): that config reads article titles, and the driveway
// articles import this file, so going through it would create an import cycle.
import drivewayCopyJson from "./driveway-cost-calculator.copy.json";
import type { DrivewayCopy } from "./drivewayCopy";

const drivewayCopy = drivewayCopyJson as DrivewayCopy;

const SURFACE_LABEL: Record<Surface, string> = { patio: "patio", driveway: "driveway", walkway: "walkway", "pool-deck": "pool deck" };

/** Finish named in the slug (first match wins); stamped covers the brick/stone/wood patterns. */
const FINISH_KEYWORDS: [RegExp, FinishId, string][] = [
  [/stamped|cobblestone|herringbone|brick|wood-plank|ashlar|travertine/, "stamped", "stamped concrete"],
  [/salt/, "salt", "a salt finish"],
  [/aggregate/, "exposed-aggregate", "exposed aggregate"],
  [/broom|brushed/, "broom", "a broom finish"],
];

/** Host pages for the driveway cost widget (guide §9: additive block below the intro). */
const DRIVEWAY_COST_HOSTS = ["concrete-driveway-vs-asphalt"];

/**
 * Lean widget for image-led pages (inspiration, palette, before/after, articles without one),
 * picked from the slug: real flagstone → flagstone calculator, otherwise the finish selector
 * for the surface, focused on the finish the page shows.
 */
export function widgetForSlug(slug: string, pillar?: Pillar): ToolWidgetRef {
  // Material-choice driveway pages hand off to the multi-material driveway cost calculator.
  if (DRIVEWAY_COST_HOSTS.includes(slug)) return { tool: "driveway-cost-calculator", variant: "driveway", heading: drivewayCopy.widget.heading };
  const surface: Surface = slug.includes("pool")
    ? "pool-deck"
    : (pillar ??
      (slug.includes("driveway") ? "driveway" : /walkway|path|steps|entry/.test(slug) ? "walkway" : "patio"));
  const label = SURFACE_LABEL[surface];

  if (slug.includes("flagstone") && !slug.includes("stamped") && surface !== "driveway") {
    return {
      tool: "flagstone-calculator",
      variant: "flagstone",
      heading: `How much flagstone does your ${label} need?`,
      defaults: surface === "walkway" ? { length: 30, width: 4 } : undefined,
    };
  }

  const tool = surface === "pool-deck" ? "pool-deck-finish-selector" : surface === "driveway" ? "driveway-finish-selector" : "concrete-finish-selector";
  const finish = FINISH_KEYWORDS.find(([re]) => re.test(slug));
  return {
    tool,
    variant: "finish",
    heading: finish ? `Is ${finish[2]} right for your ${label}?` : `Which concrete finish suits your ${label}?`,
    finishDefaults: { surface },
    focusFinish: finish?.[1],
  };
}
