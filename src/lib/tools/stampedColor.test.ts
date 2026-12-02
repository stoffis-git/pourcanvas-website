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
  familyMatches,
  heatComparison,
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
    expect(CHIPS.filter((c) => c.system === "increte" && c.product === "increte-card")).toHaveLength(35);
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
    expect(r.releaseMatches.brickform[0].chip.name).toBe("Walnut");
    expect(r.releaseMatches.butterfield[0].chip.code).toBe("R14");
    expect(r.baseMatches.solomon.length).toBe(2);
    for (const m of [...r.baseMatches.butterfield, ...r.releaseMatches.butterfield]) expect(m.chip.system).toBe("butterfield");
    expect(r.releaseMatches.brickform.every((m) => m.chip.product === "brickform-card")).toBe(true);
  });

  it("matches only base products for the base and release products for the release", () => {
    const base = familyMatches("base", "charcoal", "butterfield", 5);
    expect(base.every((m) => m.chip.product !== "release")).toBe(true);
    const rel = familyMatches("release", "charcoal", "butterfield", 5);
    expect(rel.every((m) => m.chip.product === "release")).toBe(true);
  });

  it("prefers same-name chart colors (QA cases)", () => {
    const first = (role: "base" | "release", id: string, s: "brickform" | "butterfield" | "solomon") =>
      familyMatches(role, id as never, s, 1)[0].chip.name;
    expect(first("release", "walnut", "brickform")).toBe("Walnut");
    expect(first("release", "walnut", "butterfield")).toBe("Walnut");
    expect(first("base", "terra-cotta", "brickform")).toBe("Terra Cotta");
    expect(first("base", "brick-red", "brickform")).toBe("Brick Red");
    expect(first("base", "brick-red", "butterfield")).toBe("Brick Red");
    expect(first("base", "light-gray", "brickform")).not.toBe("Dover Blue");
    expect(first("base", "buff", "butterfield")).toBe("Arena Buff");
    expect(familyMatches("base", "buff", "butterfield").map((m) => m.chip.name)).not.toContain("Smoke");
    expect(first("base", "buff", "solomon")).toBe("Sahara");
  });

  it("matches Increte by same name first, as base and as release", () => {
    const first = (role: "base" | "release", id: string) => familyMatches(role, id as never, "increte", 1)[0];
    expect(first("base", "buff").chip.name).toBe("Adobe Buff");
    expect(first("base", "terra-cotta").chip.name).toBe("Terra Cotta");
    expect(first("base", "brick-red").chip.name).toBe("Brick Red");
    expect(first("base", "charcoal").chip.name).toBe("Charcoal");
    expect(first("release", "walnut").chip.name).toBe("Walnut");
    expect(first("release", "walnut").closeness).toBe("chart equivalent");
    const r = run();
    expect(r.baseMatches.increte[0].chip.code).toBe("010");
    expect(r.releaseMatches.increte[0].chip.code).toBe("940");
    expect([...r.baseMatches.increte, ...r.releaseMatches.increte].every((m) => m.chip.system === "increte")).toBe(true);
  });

  it("never crosses families for Increte (no gray for a warm base, no warm color for a gray)", () => {
    const warm = new Set(["buff", "tan", "brown", "terra-cotta", "brick-red", "cream"]);
    const gray = new Set(["light-gray", "medium-gray", "bluestone", "charcoal"]);
    const fallbacks = (role: "base" | "release", id: string) => familyMatches(role, id as never, "increte", 4).filter((m) => m.closeness !== "chart equivalent");
    for (const id of ["buff", "tan", "brown", "terra-cotta", "brick-red"]) for (const m of fallbacks("base", id)) expect(gray.has(nearestBaseFamily(m.chip.hex).id)).toBe(false);
    for (const id of gray) for (const m of fallbacks("base", id)) expect(warm.has(nearestBaseFamily(m.chip.hex).id)).toBe(false);
    for (const id of ["chestnut", "brick-red", "buff", "tan"]) for (const m of fallbacks("release", id)) expect(gray.has(nearestBaseFamily(m.chip.hex).id)).toBe(false);
    const named = (role: "base" | "release", id: string) => familyMatches(role, id as never, "increte").map((m) => m.chip.name);
    for (const id of ["buff", "tan", "brown", "terra-cotta", "brick-red"]) for (const n of named("base", id)) expect(n).not.toMatch(/Gray|Charcoal|White|Blue|Slate/);
    for (const id of ["light-gray", "medium-gray", "bluestone", "charcoal"]) for (const n of named("base", id)) expect(n).not.toMatch(/Buff|Tan|Brown|Red|Cotta|White/);
    expect(named("release", "black")).toEqual(["Charcoal", "Gray"]);
  });

  it("never maps a buff or tan to a white or gray, and never suggests carbon black", () => {
    const off = ["white", "light-gray", "medium-gray", "bluestone", "charcoal"];
    for (const id of ["buff", "tan"] as const)
      for (const s of ["brickform", "butterfield", "increte", "solomon"] as const)
        for (const m of familyMatches("base", id, s)) {
          expect(["Ceramic", "Fog", "White", "Smoke", "Gray Linen", "Stone Gray"]).not.toContain(m.chip.name);
          if (m.closeness !== "chart equivalent") expect(off).not.toContain(nearestBaseFamily(m.chip.hex).id);
        }
    for (const b of BASE_FAMILIES) for (const m of familyMatches("base", b.id, "solomon", 4)) expect(m.chip.carbonBlack).toBeFalsy();
  });

  it("lists every chart name once and fills two slots per brand", () => {
    for (const b of BASE_FAMILIES)
      for (const s of ["brickform", "butterfield", "increte", "solomon"] as const) {
        const m = familyMatches("base", b.id, s);
        expect(m).toHaveLength(2);
        expect(new Set(m.map((x) => x.chip.name)).size).toBe(2);
      }
  });

  it("never prints 0°F comparisons", () => {
    expect(heatComparison({ hotterThanWhiteF: 13, coolerThanCharcoalF: 13 })).toBe("13°F hotter than a white base, 13°F cooler than charcoal in peak sun");
    expect(heatComparison({ hotterThanWhiteF: 26, coolerThanCharcoalF: 0 })).toMatch(/about as hot as a charcoal base/);
    expect(heatComparison({ hotterThanWhiteF: 0, coolerThanCharcoalF: -1 + 27 })).toMatch(/about as cool as a white base/);
    expect(heatComparison(run({ base: "charcoal", release: "black" }))).not.toMatch(/\b-?0°F/);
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
