import { describe, expect, it } from "vitest";
import {
  calculateDriveway,
  crossing,
  DRIVE_CLIMATES,
  DRIVE_DEFAULT_INPUTS,
  DRIVE_HORIZONS,
  DRIVE_MATERIALS,
  driveInputsFromParams,
  driveParamsFromInputs,
  materialSpecs,
  type DriveInputs,
} from "./driveway";
import { calculatePaving, DEFAULT_INPUTS } from "./paving";
import { DRIVEWAY_MULTIPLIER, INSTALLED, REGION_MULTIPLIER, REMOVAL_PER_SQFT } from "./data/paving";
import { STAMPED_TIER } from "./data/lifetime";
import {
  ASPHALT_CRACKFILL_JOB,
  ASPHALT_OVERLAY_PER_SQFT,
  ASPHALT_OVERLAY_YEAR,
  ASPHALT_REMOVAL_PER_SQFT,
  ASPHALT_SEALCOAT_PER_SQFT,
  ASPHALT_SEALCOAT_YEARS,
  DRIVE_INSTALLED,
  DRIVE_LIFE,
  GRAVEL_REGRADE_JOB,
  GRAVEL_REGRADE_YEARS,
  GRAVEL_TOPUP_PER_SQFT,
  GRAVEL_TOPUP_YEARS,
} from "./data/driveway";

const run = (over: Partial<DriveInputs> = {}) => calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, ...over });

describe("defaults", () => {
  it("are a 600 sq ft two-car driveway, freeze-thaw, national, 20 years", () => {
    expect(DRIVE_DEFAULT_INPUTS).toEqual({ length: 30, width: 20, climate: "freeze-thaw", region: "national", years: 20 });
    expect(run().area).toBe(600);
  });
});

describe("upfront cost", () => {
  it("prices every surface by hand", () => {
    const r = run();
    expect(r.byId.gravel.upfront.typical).toBe(DRIVE_INSTALLED.gravel.typical * 600);
    expect(r.byId.asphalt.upfront).toEqual({ low: 5 * 600, typical: 8 * 600, high: 12 * 600 });
    expect(r.byId["plain-concrete"].upfront.typical).toBeCloseTo(INSTALLED["plain-concrete"].typical * DRIVEWAY_MULTIPLIER.concrete.value * 600, 0);
    expect(r.byId["stamped-concrete"].upfront.typical).toBeCloseTo(STAMPED_TIER.standard.typical * DRIVEWAY_MULTIPLIER.concrete.value * 600, 0);
    expect(r.byId["concrete-pavers"].upfront.typical).toBeCloseTo(INSTALLED["concrete-paver"].typical * DRIVEWAY_MULTIPLIER.pavers.value * 600, 0);
  });

  it("matches the paver driveway cost engine for concrete pavers and plain concrete", () => {
    for (const region of Object.keys(REGION_MULTIPLIER) as DriveInputs["region"][]) {
      const r = run({ region, length: 24, width: 18 });
      const p = calculatePaving({ ...DEFAULT_INPUTS, material: "concrete-paver", use: "driveway", region, length: 24, width: 18 });
      expect(r.byId["concrete-pavers"].upfront).toEqual(p.pro);
      const plain = p.compare.find((c) => c.material === "plain-concrete")!;
      expect(r.byId["plain-concrete"].upfront).toEqual(plain.total);
    }
  });

  it("applies the region factor to install and upkeep", () => {
    const n = run();
    const p = run({ region: "pacific" });
    const f = REGION_MULTIPLIER.pacific.value;
    expect(p.byId.asphalt.upfront.typical).toBeCloseTo(n.byId.asphalt.upfront.typical * f, 0);
    expect(p.byId.asphalt.lifetime.typical).toBeCloseTo(n.byId.asphalt.lifetime.typical * f, -1);
  });
});

describe("lifetime cost", () => {
  it("adds asphalt sealcoats, crack fills and one overlay over 20 freeze-thaw years (hand check)", () => {
    const a = run().byId.asphalt;
    const every = ASPHALT_SEALCOAT_YEARS["freeze-thaw"].value;
    const visits = Math.floor(20 / every);
    const expected =
      DRIVE_INSTALLED.asphalt.typical * 600 +
      visits * ASPHALT_SEALCOAT_PER_SQFT.typical * 600 +
      visits * ASPHALT_CRACKFILL_JOB.typical +
      ASPHALT_OVERLAY_PER_SQFT.typical * 600;
    expect(ASPHALT_OVERLAY_YEAR["freeze-thaw"].value).toBeLessThanOrEqual(20);
    expect(a.lifetime.typical).toBe(expected);
    expect(a.replacements).toBe(0);
  });

  it("replaces a worn-out surface in the year after its life ends (removal + new install)", () => {
    const r = run({ years: 30 });
    const a = r.byId.asphalt;
    const L = DRIVE_LIFE.asphalt["freeze-thaw"].value;
    expect(L).toBeLessThan(30);
    expect(a.replacements).toBe(1);
    const jump = a.cumulative[L + 1] - a.cumulative[L];
    expect(jump).toBe((DRIVE_INSTALLED.asphalt.typical + ASPHALT_REMOVAL_PER_SQFT.typical) * 600);
    const plain = materialSpecs("freeze-thaw").find((s) => s.id === "plain-concrete")!;
    expect(plain.removalPerSqft).toBe(REMOVAL_PER_SQFT.concrete);
  });

  it("never replaces gravel; it is topped up and regraded", () => {
    const g = run({ years: 30 }).byId.gravel;
    expect(g.life).toBeNull();
    expect(g.replacements).toBe(0);
    const regrades = Math.floor(30 / GRAVEL_REGRADE_YEARS["freeze-thaw"].value);
    const topups = Math.floor(30 / GRAVEL_TOPUP_YEARS["freeze-thaw"].value);
    expect(g.lifetime.typical).toBe(1200 + regrades * GRAVEL_REGRADE_JOB.typical + topups * GRAVEL_TOPUP_PER_SQFT.typical * 600);
  });

  it("running totals start at the install cost, never fall, and equal the lifetime at the horizon", () => {
    for (const c of DRIVE_CLIMATES) {
      for (const y of DRIVE_HORIZONS) {
        const r = run({ climate: c, years: y });
        for (const m of r.rows) {
          expect(m.cumulative[0]).toBe(m.upfront.typical);
          for (let i = 1; i < m.cumulative.length; i++) expect(m.cumulative[i]).toBeGreaterThanOrEqual(m.cumulative[i - 1]);
          expect(m.cumulative[y]).toBeCloseTo(m.lifetime.typical, 6);
          expect(m.lifetime.low).toBeLessThanOrEqual(m.lifetime.typical);
          expect(m.lifetime.typical).toBeLessThanOrEqual(m.lifetime.high);
        }
      }
    }
  });

  it("names the cheapest options consistently", () => {
    for (const c of DRIVE_CLIMATES) {
      const r = run({ climate: c });
      expect(r.rows.map((x) => x.id).sort()).toEqual([...DRIVE_MATERIALS].sort());
      expect(r.cheapestLifetime).toBe(r.rows[0].id);
      expect(Math.min(...r.rows.map((x) => x.upfront.typical))).toBe(r.byId[r.cheapestUpfront].upfront.typical);
      for (const h of DRIVE_HORIZONS) expect(Math.min(...r.rows.map((x) => x.cumulative[h]))).toBe(r.byId[r.byHorizon[h]].cumulative[h]);
      expect(r.byId[r.cheapestPaved].surface).toBe("paved");
      expect(r.byHorizon[20]).toBe(r.cheapestLifetime);
      if (r.crossYear !== null) expect(r.byId[r.cheapestLifetime].cumulative[r.crossYear]).toBeLessThanOrEqual(r.byId[r.cheapestUpfront].cumulative[r.crossYear]);
    }
  });

  it("climate changes upkeep: freeze-thaw costs gravel and asphalt more than mild", () => {
    expect(run().byId.gravel.lifetime.typical).toBeGreaterThan(run({ climate: "mild" }).byId.gravel.lifetime.typical);
    expect(run().byId.asphalt.lifetime.typical).toBeGreaterThan(run({ climate: "mild" }).byId.asphalt.lifetime.typical);
  });

  it("shows the default story: gravel cheapest up front, concrete overtakes asphalt by year 30", () => {
    const r = run({ years: 30 });
    expect(r.cheapestUpfront).toBe("gravel");
    expect(r.cheapestPavedUpfront).toBe("asphalt");
    expect(r.byId["plain-concrete"].cumulative[30]).toBeLessThan(r.byId.asphalt.cumulative[30]);
  });
});

describe("edge cases", () => {
  it("handles zero and negative sizes without events or NaN", () => {
    for (const [l, w] of [[0, 20], [-5, 10], [Number.NaN, 10]]) {
      const r = run({ length: l, width: w });
      expect(r.area).toBe(0);
      for (const m of r.rows) {
        expect(m.lifetime).toEqual({ low: 0, typical: 0, high: 0 });
        expect(m.events.every((e) => e.count === 0)).toBe(true);
      }
    }
  });

  it("scales linearly for huge driveways (except per-job items)", () => {
    const small = run({ length: 100, width: 12 });
    const big = run({ length: 1000, width: 12 });
    expect(big.byId.asphalt.upfront.typical).toBe(small.byId.asphalt.upfront.typical * 10);
    expect(Number.isFinite(big.byId["permeable-pavers"].lifetime.high)).toBe(true);
  });
});

describe("URL params", () => {
  it("round-trips every input", () => {
    const inputs: DriveInputs = { length: 42.5, width: 11, climate: "hot", region: "south", years: 30 };
    const p = driveParamsFromInputs(inputs, DRIVE_DEFAULT_INPUTS);
    expect(driveInputsFromParams(p)).toEqual(inputs);
  });

  it("writes only non-default params", () => {
    expect(driveParamsFromInputs(DRIVE_DEFAULT_INPUTS, DRIVE_DEFAULT_INPUTS).toString()).toBe("");
    expect(driveParamsFromInputs({ ...DRIVE_DEFAULT_INPUTS, years: 10 }, DRIVE_DEFAULT_INPUTS).toString()).toBe("y=10");
  });

  it("falls back to defaults for invalid params", () => {
    const p = new URLSearchParams("l=-3&w=abc&cl=arctic&rg=moon&y=15");
    expect(driveInputsFromParams(p)).toEqual(DRIVE_DEFAULT_INPUTS);
    expect(driveInputsFromParams(new URLSearchParams("l=99999"))).toEqual(DRIVE_DEFAULT_INPUTS);
  });

  it("keeps metric input stored in feet (m → ft → m round trip)", () => {
    const FT = 3.28084;
    const m = 6.1;
    const ft = Math.round(m * FT * 100) / 100;
    expect(Math.round((ft / FT) * 100) / 100).toBe(m);
  });
});

describe("crossing", () => {
  it("returns the year from which the later winner stays cheaper through the horizon", () => {
    for (const climate of DRIVE_CLIMATES) {
      const r = calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, climate, years: 30 });
      const a = r.byId["asphalt"], b = r.byId["plain-concrete"];
      const y = crossing(a, b, 30);
      if (y === null) { expect(b.cumulative[30]).toBeGreaterThan(a.cumulative[30]); continue; }
      for (let t = y; t <= 30; t++) expect(b.cumulative[t]).toBeLessThanOrEqual(a.cumulative[t]);
      if (y > 1) expect(b.cumulative[y - 1]).toBeGreaterThan(a.cumulative[y - 1]);
    }
  });
});
