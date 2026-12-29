// Verdict matrix: cheapest ranked surface by size × climate × horizon × upkeep mode (national, no tear-out).
// Run from the repo root: npx vite-node _planning/tools-2026-11/driveway-cost-calculator/verdict-matrix.ts [--with-grid]
import { calculateDriveway, DRIVE_CLIMATES, DRIVE_DEFAULT_INPUTS, DRIVE_HORIZONS, DRIVE_UPKEEP_MODES } from "../../../src/lib/tools/driveway";

const withGrid = process.argv.includes("--with-grid");
const SIZES: [number, number][] = [[10, 20], [20, 20], [20, 30], [24, 36], [12, 100], [12, 200], [12, 1000]];
const short: Record<string, string> = { gravel: "gravel", "tar-and-chip": "tar&chip", asphalt: "asphalt", "plain-concrete": "concrete", "grid-pavers": "grid" };
const header = ["size", "upkeep", ...DRIVE_CLIMATES.flatMap((c) => DRIVE_HORIZONS.map((h) => `${c === "freeze-thaw" ? "ft" : c} ${h}y`))];
console.log(`| ${header.join(" | ")} |\n|${header.map(() => "---").join("|")}|`);
const tally: Record<string, number> = {};
for (const [l, w] of SIZES)
  for (const upkeep of DRIVE_UPKEEP_MODES) {
    const cells = DRIVE_CLIMATES.flatMap((climate) =>
      DRIVE_HORIZONS.map((years) => {
        const r = calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, length: l, width: w, climate, upkeep, years });
        const id = withGrid ? r.rows.reduce((a, b) => (b.lifetime.typical < a.lifetime.typical ? b : a)).id : r.cheapestLifetime;
        tally[id] = (tally[id] ?? 0) + 1;
        return short[id] ?? id;
      }),
    );
    console.log(`| ${l}×${w} (${l * w}) | ${upkeep} | ${cells.join(" | ")} |`);
  }
console.log("\ntally:", JSON.stringify(tally));
