import { describe, expect, it } from "vitest";
import {
  calculateDriveway,
  CLOSE_CALL_SHARE,
  CLOSE_CALL_PENDING_MAX_SHARE,
  isCloseCall,
  crossing,
  DRIVE_CLIMATES,
  DRIVE_DEFAULT_INPUTS,
  DRIVE_HORIZONS,
  DRIVE_MATERIALS,
  driveInputsFromParams,
  DRIVE_MAX_AREA_SQFT,
  schedule,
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
  ASPHALT_CRACKFILL_YEARS,
  CONCRETE_SEAL_YEARS,
  DRIVE_LIFE,
  EXPOSED_SEAL_YEARS,
  GRAVEL_REFRESH_PER_SQFT,
  UNIT_REMOVAL_PER_SQFT,
  GRAVEL_REGRADE,
  GRAVEL_REGRADE_YEARS,
  GRAVEL_TOPUP_PER_SQFT,
  GRAVEL_TOPUP_YEARS,
  TARCHIP_REPAIR_PER_SQFT,
  TARCHIP_RESEAL_PER_SQFT,
  TARCHIP_RESEAL_YEARS,
  VERDICT_EXCLUDED,
} from "./data/driveway";

const run = (over: Partial<DriveInputs> = {}) => calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, ...over });

describe("defaults", () => {
  it("are a 600 sq ft two-car driveway, freeze-thaw, national, 20 years, DIY gravel upkeep, no tear-out", () => {
    expect(DRIVE_DEFAULT_INPUTS).toEqual({ length: 30, width: 20, climate: "freeze-thaw", region: "national", years: 20, upkeep: "diy", existing: "none" });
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
    const L = DRIVE_LIFE.asphalt["freeze-thaw"].value;
    // Upkeep falls strictly inside the life cycle (years < L) and not in the overlay year (the overlay does its work).
    const O = ASPHALT_OVERLAY_YEAR["freeze-thaw"].value;
    const inside = (every: number) => {
      let n = 0;
      for (let y = every; y < Math.min(20, L); y += every) if (y !== O) n++;
      return n;
    };
    const expected =
      DRIVE_INSTALLED.asphalt.typical * 600 +
      inside(ASPHALT_SEALCOAT_YEARS["freeze-thaw"].value) * ASPHALT_SEALCOAT_PER_SQFT.typical * 600 +
      inside(ASPHALT_CRACKFILL_YEARS["freeze-thaw"].value) * ASPHALT_CRACKFILL_JOB.typical +
      ASPHALT_OVERLAY_PER_SQFT.typical * 600;
    expect(ASPHALT_OVERLAY_YEAR["freeze-thaw"].value).toBeLessThanOrEqual(20);
    expect(a.lifetime.typical).toBe(expected);
    expect(a.replacements).toBe(0);
  });

  it("rebuilds a worn-out surface after its life (removal + new install), counted from the next horizon year", () => {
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

  it("starts the next cycle's upkeep from the rebuild year (no off-by-one)", () => {
    const a = run({ years: 30 }).byId.asphalt;
    const L = DRIVE_LIFE.asphalt["freeze-thaw"].value;
    const every = ASPHALT_SEALCOAT_YEARS["freeze-thaw"].value;
    const seal = ASPHALT_SEALCOAT_PER_SQFT.typical * 600;
    // Rebuild dated L shows from horizon L + 1; the next sealcoat is dated L + every and shows from L + every + 1.
    for (let y = L + 2; y < L + 1 + every; y++) expect(a.cumulative[y]).toBe(a.cumulative[L + 1]);
    expect(a.cumulative[L + 1 + every] - a.cumulative[L + every]).toBe(seal);
  });

  it("refreshes gravel at the install price every 10 years, with DIY regrades per pass and top-ups per sq ft", () => {
    const g = run({ years: 20 }).byId.gravel;
    const L = DRIVE_LIFE.gravel["freeze-thaw"].value;
    expect(g.life).toBe(L);
    expect(g.replacements).toBe(1);
    // Upkeep dated every..L-1 in cycle 1, refresh dated L, cycle 2 upkeep dated L+every.. and counted while < 20 (same count as below).
    const count = (every: number) => {
      let n = 0;
      for (let y = every; y < L; y += every) n++;
      for (let y = L + 1 + every; y <= 20; y += every) n++;
      return n;
    };
    const regrade = GRAVEL_REGRADE.diy.perJob!.typical;
    const topup = GRAVEL_TOPUP_PER_SQFT.diy.typical * 600;
    expect(g.lifetime.typical).toBeCloseTo(1200 * 2 + count(GRAVEL_REGRADE_YEARS["freeze-thaw"].value) * regrade + count(GRAVEL_TOPUP_YEARS["freeze-thaw"].value) * topup, 6);
  });

  it("prices hired-out gravel regrades per sq ft (scales with size) and DIY passes flat", () => {
    const pro = (l: number) => run({ upkeep: "pro", length: l, width: 12, years: 10 }).byId.gravel.events.find((e) => e.key === "gravelRegrade")!;
    const diy = (l: number) => run({ length: l, width: 12, years: 10 }).byId.gravel.events.find((e) => e.key === "gravelRegrade")!;
    expect(pro(100).perEvent.typical).toBe(GRAVEL_REGRADE.pro.perSqft!.typical * 1200);
    expect(pro(150).perEvent.typical).toBe(GRAVEL_REGRADE.pro.perSqft!.typical * 1800);
    // Large and long drives: the per-pass ceiling binds (no per-sq-ft scaling past it).
    const cap = GRAVEL_REGRADE.pro.jobCap!;
    expect(pro(1000).perEvent).toEqual({ low: cap.low, typical: cap.typical, high: cap.high });
    expect(pro(2000).perEvent).toEqual(pro(1000).perEvent);
    expect(diy(200).perEvent.typical).toBe(diy(100).perEvent.typical);
    expect(run({ upkeep: "pro" }).byId.gravel.lifetime.typical).toBeGreaterThan(run().byId.gravel.lifetime.typical);
    // Upkeep mode only touches gravel.
    for (const m of DRIVE_MATERIALS.filter((x) => x !== "gravel")) expect(run({ upkeep: "pro" }).byId[m].lifetime).toEqual(run().byId[m].lifetime);
  });

  it("rebuilds tar and chip every 8 years in freeze-thaw and re-chips it every 10 elsewhere", () => {
    const ft = run({ years: 30 }).byId["tar-and-chip"];
    expect(ft.life).toBe(8);
    expect(ft.events.find((e) => e.key === "tarChipReseal")).toBeUndefined();
    expect(ft.replacements).toBe(3);
    const repair = TARCHIP_REPAIR_PER_SQFT.typical * 600;
    // Rebuilds dated 8, 16, 24; one spot repair at year 5 of each cycle (5, 13, 21, 29), all inside 30 years.
    expect(ft.events.find((e) => e.key === "replace")!.years).toEqual([8, 16, 24]);
    expect(ft.events.find((e) => e.key === "chipRepair")!.years).toEqual([5, 13, 21, 29]);
    expect(ft.lifetime.typical).toBeCloseTo(4 * ft.upfront.typical + 4 * repair, 6);
    const hot = run({ climate: "hot", years: 30 }).byId["tar-and-chip"];
    expect(hot.life).toBeNull();
    expect(TARCHIP_RESEAL_YEARS.hot.value).toBe(10);
    // Re-chips dated 10, 20 (30 is the horizon's end); repairs 5, 15, 25 (none in a re-chip year).
    expect(hot.events.find((e) => e.key === "chipRepair")!.years).toEqual([5, 15, 25]);
    expect(hot.lifetime.typical).toBeCloseTo(hot.upfront.typical + 2 * TARCHIP_RESEAL_PER_SQFT.typical * 600 + 3 * TARCHIP_REPAIR_PER_SQFT.typical * 600, 6);
  });

  it("applies one horizon rule to every event type: an event dated N counts only in horizons longer than N", () => {
    for (const climate of DRIVE_CLIMATES)
      for (const years of DRIVE_HORIZONS) {
        const r = run({ climate, years });
        for (const m of r.rows) {
          for (const e of m.events) for (const y of e.years) expect(y).toBeLessThan(years);
          // Nothing (upkeep or rebuild) is dated in the horizon year itself and left uncounted elsewhere.
          const all = run({ climate, years: 30 }).byId[m.id].events.flatMap((e) => e.years);
          expect(m.events.reduce((n, e) => n + e.count, 0)).toBe(all.filter((y) => y < years).length);
        }
      }
    // Concrete seal every 5 (freeze-thaw) and gravel refresh every 10: both stop before year 20 in a 20-year horizon.
    const r = run();
    expect(r.byId["plain-concrete"].events.find((e) => e.key === "concreteSeal")!.years).toEqual([5, 10, 15]);
    expect(r.byId.gravel.events.find((e) => e.key === "replace")!.years).toEqual([10]);
    expect(r.byId.asphalt.replacements).toBe(0);
  });

  it("seals plain and exposed-aggregate concrete on their own intervals", () => {
    const r = run();
    expect(r.byId["plain-concrete"].events.find((e) => e.key === "concreteSeal")!.every).toBe(CONCRETE_SEAL_YEARS["freeze-thaw"].value);
    expect(r.byId["exposed-aggregate"].events.find((e) => e.key === "concreteSeal")!.every).toBe(EXPOSED_SEAL_YEARS["freeze-thaw"].value);
    expect(CONCRETE_SEAL_YEARS.mild.value).not.toBe(EXPOSED_SEAL_YEARS.mild.value);
  });

  it("adds the same tear-out to every surface's upfront cost", () => {
    const base = run();
    for (const ex of ["asphalt", "concrete"] as const) {
      const r = run({ existing: ex });
      const per = ex === "asphalt" ? ASPHALT_REMOVAL_PER_SQFT : REMOVAL_PER_SQFT.concrete;
      for (const m of DRIVE_MATERIALS) {
        expect(r.byId[m].tearOut.typical).toBe(per.typical * 600);
        expect(r.byId[m].upfront.typical - base.byId[m].upfront.typical).toBe(per.typical * 600);
      }
    }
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
      const ranked = r.rows.filter((x) => x.ranked);
      expect(r.cheapestLifetime).toBe(ranked[0].id);
      expect(Math.min(...ranked.map((x) => x.upfront.typical))).toBe(r.byId[r.cheapestUpfront].upfront.typical);
      for (const h of DRIVE_HORIZONS) expect(Math.min(...ranked.map((x) => x.cumulative[h]))).toBe(r.byId[r.byHorizon[h]].cumulative[h]);
      expect(r.byId[r.cheapestPaved].surface).toBe("paved");
      expect(r.byHorizon[20]).toBe(r.cheapestLifetime);
      if (r.crossYear !== null) expect(r.byId[r.cheapestLifetime].cumulative[r.crossYear]).toBeLessThanOrEqual(r.byId[r.cheapestUpfront].cumulative[r.crossYear]);
    }
  });

  it("climate changes upkeep: freeze-thaw costs gravel and asphalt more than mild", () => {
    expect(run().byId.gravel.lifetime.typical).toBeGreaterThan(run({ climate: "mild" }).byId.gravel.lifetime.typical);
    expect(run().byId.asphalt.lifetime.typical).toBeGreaterThan(run({ climate: "mild" }).byId.asphalt.lifetime.typical);
  });

  it("keeps surfaces with manufacturer-only data out of every verdict but in the rows", () => {
    for (const m of Object.keys(VERDICT_EXCLUDED) as (keyof typeof VERDICT_EXCLUDED)[]) {
      for (const c of DRIVE_CLIMATES)
        for (const y of DRIVE_HORIZONS) {
          const r = run({ climate: c, years: y });
          expect(r.byId[m].ranked).toBe(false);
          expect([r.cheapestUpfront, r.cheapestLifetime, r.cheapestPaved, r.cheapestPavedUpfront, ...Object.values(r.byHorizon)]).not.toContain(m);
        }
    }
  });

  it("shows the default story: gravel cheapest up front, asphalt the cheapest paved start, concrete cheaper by year 20", () => {
    const r = run({ years: 30 });
    expect(r.cheapestUpfront).toBe("gravel");
    expect(r.cheapestPavedUpfront).toBe("asphalt");
    expect(r.byHorizon[10]).toBe("gravel");
    expect(r.byId["plain-concrete"].cumulative[20]).toBeLessThan(r.byId.asphalt.cumulative[20]);
  });

  it("puts the freeze-thaw asphalt-to-concrete crossover inside UseCalcPro's 12–15 years", () => {
    const r = run({ years: 30 });
    const y = crossing(r.byId.asphalt, r.byId["plain-concrete"], 30)!;
    expect(y).toBeGreaterThanOrEqual(12);
    expect(y).toBeLessThanOrEqual(15);
  });

  it("changes the winner with size, horizon and upkeep mode", () => {
    const winners = new Set<string>();
    for (const [l, w] of [[20, 20], [30, 20], [100, 12], [200, 12]])
      for (const upkeep of ["diy", "pro"] as const)
        for (const climate of DRIVE_CLIMATES)
          for (const years of DRIVE_HORIZONS) winners.add(run({ length: l, width: w, upkeep, climate, years }).cheapestLifetime);
    expect(winners.size).toBeGreaterThanOrEqual(2);
    // DIY gravel wins short horizons; hiring the gravel work out hands the 10-year win to tar and chip.
    expect(run({ years: 10 }).cheapestLifetime).toBe("gravel");
    expect(run({ years: 10, upkeep: "pro" }).cheapestLifetime).not.toBe("gravel");
    // Long rural drives keep gravel ahead longer, since DIY regrades cost the same per pass at any size.
    expect(run({ length: 200, width: 12, years: 30 }).cheapestLifetime).toBe("gravel");
  });
});

describe("close-call rule", () => {
  const mk = (total: number, pendingCost: number) => ({ cumulative: Array(31).fill(total), pendingCost }) as unknown as Parameters<typeof isCloseCall>[0];
  it("is a near tie below 5% of the winner's total, or below the planning-value cost in either total and at most 15%", () => {
    expect(isCloseCall(mk(10000, 0), mk(10400, 0), 20)).toBe(true); // 4%
    expect(isCloseCall(mk(10000, 0), mk(10600, 0), 20)).toBe(false); // 6%, no planning values
    expect(isCloseCall(mk(10000, 0), mk(10600, 700), 20)).toBe(true); // gap 600 < runner-up's 700 pending
    expect(isCloseCall(mk(10000, 0), mk(11500, 3000), 20)).toBe(true); // 15%: below pending and at the limit
    expect(isCloseCall(mk(10000, 0), mk(11600, 3000), 20)).toBe(false); // 16%: below pending but too large a lead
    expect(CLOSE_CALL_SHARE).toBe(0.05);
    expect(CLOSE_CALL_PENDING_MAX_SHARE).toBe(0.15);
    const d = run();
    expect(d.byId["tar-and-chip"].pendingCost).toBe(2 * TARCHIP_REPAIR_PER_SQFT.typical * 600);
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
    const inputs: DriveInputs = { length: 42.5, width: 11, climate: "hot", region: "south", years: 30, upkeep: "pro", existing: "asphalt" };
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
    expect(driveInputsFromParams(new URLSearchParams("u=robot&ex=gravel"))).toEqual(DRIVE_DEFAULT_INPUTS);
  });

  it("ignores prototype keys in select params (no $NaN)", () => {
    for (const bad of ["toString", "__proto__", "constructor", "hasOwnProperty", "valueOf"]) {
      const p = new URLSearchParams({ rg: bad, cl: bad, u: bad, ex: bad });
      const inputs = driveInputsFromParams(p);
      expect(inputs).toEqual(DRIVE_DEFAULT_INPUTS);
      const r = calculateDriveway(inputs);
      for (const m of r.rows) expect(Number.isFinite(m.lifetime.typical)).toBe(true);
    }
    // Even a bad region passed straight to the engine falls back to national.
    const r = calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, region: "toString" as DriveInputs["region"] });
    expect(r.byId.asphalt.upfront.typical).toBe(4800);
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

describe("QA round 2", () => {
  it("prices the gravel refresh and paver removal from DOT bids, so the refresh does not count in pendingCost", () => {
    for (const r of [GRAVEL_REFRESH_PER_SQFT, UNIT_REMOVAL_PER_SQFT]) {
      expect(r.status).toBe("verified");
      expect(r.sources.length).toBeGreaterThan(1);
    }
    expect([GRAVEL_REFRESH_PER_SQFT.low, GRAVEL_REFRESH_PER_SQFT.typical, GRAVEL_REFRESH_PER_SQFT.high]).toEqual([1, 2, 3]);
    expect([UNIT_REMOVAL_PER_SQFT.low, UNIT_REMOVAL_PER_SQFT.typical, UNIT_REMOVAL_PER_SQFT.high]).toEqual([2, 4, 6]);
    const spec = materialSpecs("freeze-thaw").find((s) => s.id === "gravel")!;
    const refresh = schedule(spec, 600, 1).filter((d) => d.key === "replace");
    expect(refresh.length).toBeGreaterThan(0);
    for (const d of refresh) {
      expect(d.pending).toBe(false);
      expect(d.cost.typical).toBe(GRAVEL_REFRESH_PER_SQFT.typical * 600);
    }
    const g = run({ years: 30 }).byId.gravel;
    expect(g.pendingCost).toBe(0);
  });

  it("skips a tar-and-chip spot repair in a re-chip year and asphalt crack filling and sealcoat in an overlay year", () => {
    for (const climate of DRIVE_CLIMATES) {
      const r = run({ climate, years: 30 });
      const t = r.byId["tar-and-chip"];
      const rechip = t.events.find((e) => e.key === "tarChipReseal")?.years ?? [];
      for (const y of t.events.find((e) => e.key === "chipRepair")!.years) expect(rechip).not.toContain(y);
      const a = r.byId.asphalt;
      const overlay = a.events.find((e) => e.key === "overlay")!.years;
      for (const k of ["sealcoat", "crackFill"]) for (const y of a.events.find((e) => e.key === k)!.years) expect(overlay).not.toContain(y);
    }
  });

  it("caps the priced area; over-cap URL sides round-trip and reproduce the same capped result", () => {
    expect(run({ length: 2000, width: 2000 }).area).toBe(DRIVE_MAX_AREA_SQFT);
    const typed = { ...DRIVE_DEFAULT_INPUTS, length: 1000, width: 100 };
    const p = driveInputsFromParams(driveParamsFromInputs(typed, DRIVE_DEFAULT_INPUTS));
    expect([p.length, p.width]).toEqual([1000, 100]);
    expect(calculateDriveway(p).byId.gravel.lifetime).toEqual(calculateDriveway(typed).byId.gravel.lifetime);
    expect(calculateDriveway(p).area).toBe(DRIVE_MAX_AREA_SQFT);
    const ok = driveInputsFromParams(new URLSearchParams("l=1000&w=12"));
    expect([ok.length, ok.width]).toEqual([1000, 12]);
  });
});

describe("QA round 2 re-check: close calls", () => {
  it("never calls a lead above CLOSE_CALL_PENDING_MAX_SHARE of the winner's total a close call", () => {
    for (const climate of DRIVE_CLIMATES)
      for (const years of DRIVE_HORIZONS)
        for (const upkeep of ["diy", "pro"] as const)
          for (const [length, width] of [[30, 20], [36, 24], [100, 12], [200, 12], [1000, 12]]) {
            const r = run({ climate, years, upkeep, length, width });
            const total = r.byId[r.cheapestLifetime].cumulative[years];
            if (r.closeCall) expect(r.gap).toBeLessThanOrEqual(CLOSE_CALL_PENDING_MAX_SHARE * total);
            if (r.gap < CLOSE_CALL_SHARE * total) expect(r.closeCall).toBe(true);
          }
  });
  it("is not a close call for tar and chip vs gravel at 30 years in hot and mild at the default size", () => {
    for (const climate of ["hot", "mild"] as const) expect(run({ climate, years: 30 }).closeCall).toBe(false);
  });
});
