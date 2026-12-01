import { describe, expect, it } from "vitest";
import {
  calculateColor,
  COLOR_DEFAULT_INPUTS,
  colorInputsFromParams,
  colorParamsFromInputs,
  deltaE,
  degreesFor,
  evaluatePair,
  hexToLab,
  matchChips,
  mixHex,
  nearestBaseFamily,
  temperature,
  type ColorInputs,
} from "./stampedColor";
import { BASE_FAMILIES, CHIPS, DOCUMENTED_COMBOS, RELEASE_FAMILIES, TEXTURE_SHARE, chip, chipId } from "./data/stampedColor";

const run = (over: Partial<ColorInputs> = {}) => calculateColor({ ...COLOR_DEFAULT_INPUTS, ...over });

describe("chart data", () => {
  it("has the published chart sizes and unique chips", () => {
    expect(CHIPS.filter((c) => c.system === "brickform")).toHaveLength(42);
    expect(CHIPS.filter((c) => c.system === "butterfield" && c.product === "release")).toHaveLength(14);
    expect(CHIPS.filter((c) => c.system === "butterfield" && c.product === "hardener")).toHaveLength(24);
    expect(CHIPS.filter((c) => c.system === "butterfield" && c.product === "integral")).toHaveLength(24);
    expect(new Set(CHIPS.map(chipId)).size).toBe(CHIPS.length);
    for (const c of CHIPS) expect(c.hex).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("keeps Solomon SR and SRI consistent (higher SR, higher SRI)", () => {
    const tested = CHIPS.filter((c) => c.sr !== undefined && c.sri !== undefined).sort((p, q) => p.sr! - q.sr!);
    expect(tested.length).toBeGreaterThan(30);
    for (let i = 1; i < tested.length; i++) expect(tested[i].sri!).toBeGreaterThanOrEqual(tested[i - 1].sri! - 1);
  });

  it("orders family reflectance low ≤ typical ≤ high, inside 0–1", () => {
    for (const f of BASE_FAMILIES) {
      expect(f.sr.low).toBeLessThanOrEqual(f.sr.typical);
      expect(f.sr.typical).toBeLessThanOrEqual(f.sr.high);
      expect(f.sr.low).toBeGreaterThan(0);
      expect(f.sr.high).toBeLessThan(1);
    }
    const typ = (id: string) => BASE_FAMILIES.find((f) => f.id === id)!.sr.typical;
    expect(typ("white")).toBeGreaterThan(typ("buff"));
    expect(typ("buff")).toBeGreaterThan(typ("charcoal"));
  });

  it("documents every combination with a base-capable and release-capable chip", () => {
    for (const c of DOCUMENTED_COMBOS) {
      expect(c.base.product).not.toBe("release");
      expect(["release", "brickform-card"]).toContain(c.release.product);
      expect(c.source.url).toMatch(/^https:\/\//);
    }
  });
});

describe("color math", () => {
  it("converts known sRGB values to CIELAB", () => {
    expect(hexToLab("#ffffff").L).toBeCloseTo(100, 0);
    expect(hexToLab("#000000").L).toBeCloseTo(0, 5);
    const g = hexToLab("#777777");
    expect(g.L).toBeCloseTo(50, 0);
    expect(Math.abs(g.a)).toBeLessThan(0.01);
    expect(deltaE("#123456", "#123456")).toBe(0);
  });

  it("mixes in linear light and classifies undertones", () => {
    expect(mixHex("#000000", "#ffffff", 0)).toBe("#000000");
    expect(mixHex("#000000", "#ffffff", 1)).toBe("#ffffff");
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#bcbcbc");
    expect(temperature("#bfb09a")).toBe("warm");
    expect(temperature("#939393")).toBe("neutral");
    expect(temperature("#677276")).toBe("cool");
  });

  it("converts reflectance to degrees with LBNL's 7°F per 10 points", () => {
    expect(degreesFor(0.1)).toBe(7);
    expect(degreesFor(0.37)).toBe(26);
    expect(degreesFor(0)).toBe(0);
  });
});

describe("calculateColor", () => {
  it("finds the reference chip itself as the closest chart color", () => {
    const r = run();
    expect(r.baseMatches.brickform[0].chip.name).toBe("Adobe Buff");
    expect(r.baseMatches.brickform[0].deltaE).toBe(0);
    expect(r.releaseMatches.butterfield[0].chip.code).toBe("R14");
    expect(r.baseMatches.solomon.length).toBe(2);
    for (const m of [...r.baseMatches.butterfield, ...r.releaseMatches.butterfield]) expect(m.chip.system).toBe("butterfield");
    expect(r.releaseMatches.brickform.every((m) => m.chip.product === "brickform-card")).toBe(true);
  });

  it("matches only base products for the base and release products for the release", () => {
    const base = matchChips("#5f6062", "butterfield", "base", 5);
    expect(base.every((m) => m.chip.product !== "release")).toBe(true);
    const rel = matchChips("#5f6062", "butterfield", "release", 5);
    expect(rel.every((m) => m.chip.product === "release")).toBe(true);
  });

  it("computes the default heat estimate by hand", () => {
    const r = run();
    const buff = BASE_FAMILIES.find((f) => f.id === "buff")!.sr.typical;
    const walnutSr = nearestBaseFamily(RELEASE_FAMILIES.find((f) => f.id === "walnut")!.ref.hex).sr.typical;
    const s = TEXTURE_SHARE.coarse;
    expect(r.evaluation.sr).toBeCloseTo(Math.round((buff * (1 - s) + walnutSr * s) * 100) / 100, 5);
    expect(r.hotterThanWhiteF).toBe(Math.round((0.55 - r.evaluation.sr) * 70));
    expect(r.coolerThanCharcoalF).toBe(Math.round((r.evaluation.sr - 0.18) * 70));
    expect(r.evaluation.verdict).toBe("strong");
  });

  it("changes the result with the inputs", () => {
    const hotPool = run({ base: "charcoal", release: "black", use: "pool-deck", climate: "hot" });
    expect(hotPool.evaluation.score).toBeLessThan(run().evaluation.score);
    expect(hotPool.evaluation.notes.some((n) => n.kind === "warn" && /pool deck/.test(n.text))).toBe(true);
    expect(hotPool.evaluation.notes.some((n) => /iron oxide/.test(n.text))).toBe(true);
    expect(hotPool.alternativesAreUpgrades).toBe(true);
    for (const a of hotPool.alternatives) expect(a.evaluation.score).toBeGreaterThan(hotPool.evaluation.score);

    const clash = run({ base: "terra-cotta", release: "charcoal", house: "dark" });
    expect(clash.evaluation.notes.some((n) => /clash/.test(n.text))).toBe(true);
    expect(clash.evaluation.verdict).not.toBe("strong");

    const shade = run({ base: "charcoal", release: "black", use: "pool-deck", climate: "hot", sun: "shade" });
    expect(shade.evaluation.score).toBeGreaterThan(hotPool.evaluation.score);

    // Pattern changes the release share and so the blended reflectance.
    expect(run({ pattern: "running-bond-brick" }).evaluation.sr).toBeGreaterThan(run({ pattern: "random-stone" }).evaluation.sr);
  });

  it("flags tone-on-tone, reversed and high-contrast pairs", () => {
    const ctx = { ...COLOR_DEFAULT_INPUTS };
    const tone = evaluatePair({ baseHex: "#8a8a8a", releaseHex: "#868686", baseSr: 0.3, releaseSr: 0.3 }, ctx);
    expect(tone.notes[0].text).toMatch(/Tone-on-tone/);
    const rev = evaluatePair({ baseHex: "#555555", releaseHex: "#bbbbbb", baseSr: 0.2, releaseSr: 0.4 }, ctx);
    expect(rev.notes[0].text).toMatch(/lighter than the base/);
    const high = evaluatePair({ baseHex: "#f2ebe3", releaseHex: "#2e2a2b", baseSr: 0.55, releaseSr: 0.18 }, { ...ctx, pattern: "herringbone-brick" });
    expect(high.notes[0].text).toMatch(/High contrast/);
  });

  it("never offers the user's own combination as an alternative", () => {
    for (const base of BASE_FAMILIES)
      for (const release of RELEASE_FAMILIES) {
        const r = run({ base: base.id, release: release.id });
        expect(r.alternatives.length).toBeLessThanOrEqual(2);
        for (const a of r.alternatives) expect(nearestBaseFamily(a.combo.base.hex).id === base.id && deltaE(a.combo.release.hex, release.ref.hex) < 8).toBe(false);
        expect(r.evaluation.score).toBeGreaterThanOrEqual(0);
        expect(r.evaluation.score).toBeLessThanOrEqual(100);
      }
  });
});

describe("URL params", () => {
  it("round-trips every input", () => {
    const input: ColorInputs = { base: "charcoal", release: "black", pattern: "wood-plank", house: "dark", trim: "white", use: "driveway", sun: "part", climate: "coastal" };
    const p = colorParamsFromInputs(input, COLOR_DEFAULT_INPUTS);
    expect(colorInputsFromParams(p)).toEqual(input);
  });

  it("omits defaults and falls back on invalid values", () => {
    expect(colorParamsFromInputs(COLOR_DEFAULT_INPUTS, COLOR_DEFAULT_INPUTS).toString()).toBe("");
    const p = new URLSearchParams("b=purple&r=charcoal&p=zigzag&u=pool-deck&s=night&c=hot&h=&t=black");
    const out = colorInputsFromParams(p);
    expect(out.base).toBe(COLOR_DEFAULT_INPUTS.base);
    expect(out.release).toBe("charcoal");
    expect(out.pattern).toBe(COLOR_DEFAULT_INPUTS.pattern);
    expect(out.use).toBe("pool-deck");
    expect(out.sun).toBe(COLOR_DEFAULT_INPUTS.sun);
    expect(out.climate).toBe("hot");
    expect(out.house).toBe(COLOR_DEFAULT_INPUTS.house);
  });

  it("looks up chips by system and code", () => {
    expect(chip("butterfield", "R14").name).toBe("Walnut");
    expect(chip("solomon", "750", "Desert Tan").sri).toBe(45);
    expect(() => chip("brickform", "9999")).toThrow();
  });
});
