import { describe, expect, it } from "vitest";
import {
  AREA_MAX,
  calculatePatterns,
  maxPoints,
  colorPickerHref,
  PATTERN_DEFAULT_INPUTS as D,
  patternInputsFromParams,
  patternParamsFromInputs,
  specOf,
  W,
  type PatternInputs,
} from "./stampedPattern";
import { PATTERN_SPECS, STYLE_FIT, SURFACE_FIT } from "./data/stampedPattern";
import { STAMPED_TIER } from "./data/lifetime";
import { DRIVEWAY_MULTIPLIER, REGION_MULTIPLIER } from "./data/paving";

const at = (o: Partial<PatternInputs> = {}) => calculatePatterns({ ...D, ...o });
const order = (o: Partial<PatternInputs> = {}) => at(o).ranked.map((p) => p.spec.id);
const find = (o: Partial<PatternInputs>, id: string) => at(o).ranked.find((p) => p.spec.id === id)!;

describe("stamped pattern engine", () => {
  it("ranks all 10 patterns with a fit entry for every style and surface", () => {
    expect(PATTERN_SPECS).toHaveLength(10);
    expect(at().ranked).toHaveLength(10);
    for (const fits of [...Object.values(STYLE_FIT), ...Object.values(SURFACE_FIT)])
      for (const p of PATTERN_SPECS) expect(fits[p.id]).toBeDefined();
  });

  it("computes the default top pick by hand", () => {
    const r = at();
    // ashlar: traditional good 12 + patio signature 30 + coarse grip 3 + standard labor 1 + popular 3 = 49 of 66 max
    const raw = W.style.good + W.surface.signature + W.grip.normal.coarse + W.budget.standard.standard + W.popular;
    expect(r.top.spec.id).toBe("ashlar-slate");
    expect(r.top.raw).toBe(raw);
    expect(maxPoints(D, false)).toBe(W.surface.signature + W.style.signature + W.grip.normal.coarse + W.budget.standard.simple + W.popular);
    expect(r.top.score).toBe(Math.round((raw / maxPoints(D, false)) * 100));
    expect(r.top.perSqFt).toEqual({ low: STAMPED_TIER.standard.low, high: STAMPED_TIER.standard.high });
    expect(r.top.total).toEqual({ low: 300 * STAMPED_TIER.standard.low, high: 300 * STAMPED_TIER.standard.high });
  });

  it("changes the ranking when inputs change", () => {
    const base = order();
    expect(order({ surface: "driveway" })[0]).toBe("cobblestone");
    expect(order({ style: "farmhouse" })[0]).toBe("wood-plank");
    expect(order({ style: "modern", surface: "driveway" })[0]).toBe("texture");
    expect(order({ surface: "walkway" })[0]).toBe("running-bond-brick");
    expect(order({ install: "diy" })).not.toEqual(base);
    expect(order({ budget: "basic" })).not.toEqual(base);
    expect(order({ budget: "custom" })[0]).toBe("wood-plank");
    expect(order({ style: "farmhouse", surface: "pool-deck" })[0]).toBe("wood-plank");
    expect(order({ slip: "high" })).not.toEqual(base);
  });

  it("applies slip, DIY and budget adjustments", () => {
    expect(find({ slip: "high" }, "random-stone").raw - find({}, "random-stone").raw).toBe(W.grip.high.coarse - W.grip.normal.coarse);
    expect(find({ slip: "high" }, "basket-weave").raw - find({}, "basket-weave").raw).toBe(W.grip.high.smooth - W.grip.normal.smooth);
    expect(at({ surface: "pool-deck" }).slipHigh).toBe(true);
    expect(find({ install: "diy" }, "texture").raw - find({}, "texture").raw).toBe(W.diy.easy);
    expect(find({ install: "diy" }, "european-fan").raw - find({}, "european-fan").raw).toBe(W.diy.hard);
    expect(find({ budget: "basic" }, "texture").notes.some((n) => /most affordable/.test(n.text))).toBe(true);
  });

  it("prices by labor position, driveway and region", () => {
    expect(find({}, "texture").perSqFt).toEqual({ low: STAMPED_TIER.standard.low, high: STAMPED_TIER.standard.typical });
    expect(find({}, "wood-plank").perSqFt).toEqual({ low: STAMPED_TIER.standard.typical, high: STAMPED_TIER.standard.high });
    const f = DRIVEWAY_MULTIPLIER.concrete.value * REGION_MULTIPLIER.pacific.value;
    const p = find({ surface: "driveway", region: "pacific" }, "ashlar-slate").perSqFt;
    expect(p.low).toBeCloseTo(STAMPED_TIER.standard.low * f, 2);
    expect(p.high).toBeCloseTo(STAMPED_TIER.standard.high * f, 2);
  });

  it("handles small and huge areas", () => {
    expect(at({ area: 20 }).top.total.low).toBe(20 * STAMPED_TIER.standard.low);
    expect(at({ area: AREA_MAX }).top.total.high).toBe(AREA_MAX * STAMPED_TIER.standard.high);
    expect(at({ area: 20 }).top.spec.id).toBe(at({ area: AREA_MAX }).top.spec.id);
  });

  it("never saturates, keeps fair-grip patterns off #1 under high slip and hard patterns off #1 for DIY", () => {
    const surfaces = ["patio", "driveway", "pool-deck", "walkway", "steps"] as const;
    const styles = ["modern", "traditional", "farmhouse", "mediterranean", "rustic", "victorian"] as const;
    let ties = 0;
    for (const surface of surfaces)
      for (const style of styles)
        for (const slip of ["normal", "high"] as const)
          for (const budget of ["basic", "standard", "custom"] as const)
            for (const install of ["pro", "diy"] as const) {
              const r = at({ surface, style, slip, budget, install });
              expect(r.top.score).toBeLessThan(100);
              if (r.slipHigh) expect(r.top.slip).not.toBe("fair");
              if (install === "diy") expect(r.top.spec.diy).not.toBe("hard");
              if (r.ranked[0].score === r.ranked[1].score) ties++;
            }
    expect(ties).toBeLessThanOrEqual(10);
  });

  it("separates the top two for the defaults and the FAQ scenarios", () => {
    for (const o of [{}, { surface: "driveway" }, { surface: "pool-deck" }, { style: "farmhouse" }, { style: "modern", surface: "driveway" }, { area: 400 }, { area: 400, budget: "basic" }] as Partial<PatternInputs>[]) {
      const r = at(o);
      expect(r.ranked[0].score, JSON.stringify(o)).toBeGreaterThan(r.ranked[1].score);
    }
  });

  it("scores stay within 0-100", () => {
    for (const s of ["patio", "driveway", "pool-deck", "walkway", "steps"] as const)
      for (const p of at({ surface: s, install: "diy", budget: "basic", slip: "high" }).ranked) {
        expect(p.score).toBeGreaterThanOrEqual(0);
        expect(p.score).toBeLessThanOrEqual(100);
      }
  });

  it("round-trips URL params and falls back on invalid values", () => {
    const input: PatternInputs = { surface: "pool-deck", style: "rustic", slip: "high", budget: "custom", install: "diy", area: 640, region: "south" };
    expect(patternInputsFromParams(patternParamsFromInputs(input))).toEqual(input);
    expect(patternParamsFromInputs(D, D).toString()).toBe("");
    expect(patternParamsFromInputs({ ...D, area: 450 }, D).toString()).toBe("a=450");
    const bad = new URLSearchParams("s=roof&h=gothic&w=x&b=cheap&d=robot&a=-5&r=mars");
    expect(patternInputsFromParams(bad)).toEqual(D);
    expect(patternInputsFromParams(new URLSearchParams("a=99999")).area).toBe(D.area);
    expect(patternInputsFromParams(new URLSearchParams("a=")).area).toBe(D.area);
    expect(patternInputsFromParams(new URLSearchParams("a=12.6&s=steps")).area).toBe(D.area);
    expect(patternInputsFromParams(new URLSearchParams("a=250.4&s=steps"))).toEqual({ ...D, area: 250, surface: "steps" });
  });

  it("hands off to the color picker with a supported pattern and surface", () => {
    expect(colorPickerHref(specOf("large-tile"), "steps")).toBe("/tools/stamped-concrete-color-picker?p=ashlar-slate&u=walkway");
    expect(colorPickerHref(specOf("wood-plank"), "pool-deck")).toBe("/tools/stamped-concrete-color-picker?p=wood-plank&u=pool-deck");
  });
});
