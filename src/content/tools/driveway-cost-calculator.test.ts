import { describe, expect, it } from "vitest";
import copyJson from "./driveway-cost-calculator.copy.json";
import {
  buildDrivewayTool,
  collapseRange,
  driveCopyText,
  driveRateRange,
  sizeText,
  usDate,
  yearList,
  driveUi,
  drivewayCostCalculator,
  drivewayMethodology,
  DRIVEWAY_TOKENS,
  paverHandoffHref,
  uiPreview,
  validateDrivewayCopy,
  widgetPreview,
  widgetTeaser,
} from "./driveway-cost-calculator";
import { capitalizeAtSentenceStart, fillTokens, isPlaceholderCopy, SECTION_IDS, templateTokensFor, walkStrings, type DrivewayCopy } from "./drivewayCopy";
import { calculateDriveway, DRIVE_DEFAULT_INPUTS } from "@/lib/tools/driveway";
import { money, moneyRange, roundCost } from "@/lib/format";
import { SLABCALC } from "./_shared";

const copy = copyJson as DrivewayCopy;
const placeholder = isPlaceholderCopy(copy);
const strip = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const words = (s: string) => strip(s).split(" ").filter(Boolean).length;

/** Every rendered string of the page, tool, widget and methodology rows for the default inputs. */
function renderedText(c: DrivewayCopy): string {
  const t = buildDrivewayTool(c);
  const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
  return [
    t.title, t.h1, t.summary, t.metaDescription, t.intro, ...t.tips,
    ...t.sections.flatMap((s) => [s.heading, s.body]),
    ...t.faqs.flatMap((f) => [f.question, f.answer]),
    ...t.relatedGuides.map((g) => g.label),
    ...uiPreview(c), ...widgetPreview(c),
    ...drivewayMethodology(c).rows.map((x) => x.label),
    driveCopyText(r, DRIVE_DEFAULT_INPUTS, "https://pourcanvas.com/tools/driveway-cost-calculator", true, c),
    widgetTeaser({ length: 12, width: 50 }, c),
  ].join("\n");
}

describe("copy file contract", () => {
  it("matches the DrivewayCopy interface and uses only known tokens", () => {
    expect(validateDrivewayCopy(copyJson)).toEqual([]);
  });

  it("token map values are all filled", () => {
    for (const [k, v] of Object.entries(DRIVEWAY_TOKENS)) {
      expect(v, k).not.toBe("");
      expect(v, k).not.toMatch(/undefined|NaN|null/);
    }
  });

  it("rejects unknown tokens, wrong shapes and misplaced tables", () => {
    const bad = structuredClone(copy) as DrivewayCopy;
    bad.intro = "{{nope}}";
    bad.ui.result.eyebrow = "{{YEAR}}"; // a static token is not allowed in a runtime template
    bad.sections.perSqft.body = "{{table:bySize}}";
    expect(validateDrivewayCopy(bad).length).toBe(3);
    const missing = structuredClone(copy) as unknown as Record<string, unknown>;
    delete missing.widget;
    expect(validateDrivewayCopy(missing).some((e) => e.startsWith("widget"))).toBe(true);
  });

  it("fills every allowed token: no unresolved {{ in the rendered output", () => {
    // Synthetic copy that uses every token each key may use.
    const full = structuredClone(copy) as DrivewayCopy;
    const staticTokens = Object.keys(DRIVEWAY_TOKENS).map((k) => `{{${k}}}`).join(" ");
    const set = (obj: Record<string, unknown>, path: string[], v: string) => {
      const last = path.pop()!;
      const parent = path.reduce<Record<string, unknown>>((o, k) => o[k] as Record<string, unknown>, obj);
      parent[last] = v;
    };
    for (const [path, s] of walkStrings(full)) {
      const allowed = templateTokensFor(path);
      const tokens = allowed === null ? staticTokens : allowed.map((k) => `{{${k}}}`).join(" ");
      set(full as unknown as Record<string, unknown>, path.split("."), `${s} ${tokens}`);
    }
    expect(validateDrivewayCopy(full)).toEqual([]);
    expect(renderedText(full)).not.toContain("{{");
  });

  it.runIf(placeholder)("placeholder mode: every value is its own key path (no wording written by the builder)", () => {
    for (const [path, s] of walkStrings(copy)) expect(s, path).toBe(path);
  });

  it("renders without unresolved tokens and shows the engine's default result", () => {
    expect(renderedText(copy)).not.toContain("{{");
    const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
    expect(drivewayCostCalculator.expectedDefaultResult).toBe(moneyRange(r.byId[r.cheapestUpfront].upfront));
    expect(DRIVEWAY_TOKENS.cheapUpfrontTotal).toBe(drivewayCostCalculator.expectedDefaultResult);
    expect(DRIVEWAY_TOKENS["upfront:asphalt"]).toBe(moneyRange(r.byId.asphalt.upfront));
    expect(drivewayCostCalculator.sections).toHaveLength(SECTION_IDS.length);
    for (const s of drivewayCostCalculator.sections) expect(s.body).toContain("<table>");
  });
});

/** Deep copy of the placeholder copy with some values swapped for token-only test markers (not page wording). */
function withMarkers(edit: (c: DrivewayCopy) => void): DrivewayCopy {
  const c = JSON.parse(JSON.stringify(copy)) as DrivewayCopy;
  edit(c);
  return c;
}
/** Breakdown-line tests: no restart notes; singular variants follow the plural marker template. */
const plainLines = (c: DrivewayCopy, valid = false) => {
  // valid = keep the copy buildable (non-empty restart notes, marked "RS").
  c.ui.breakdown.restart = valid ? "RS{{restartYears}}" : "";
  c.ui.breakdown.restartOne = valid ? "RS{{restartYear}}" : "";
  c.ui.breakdown.everySingle = c.ui.breakdown.every;
  c.ui.breakdown.replaceSingle = c.ui.breakdown.replace;
};

describe("rendering rules", () => {
  it("collapses ranges whose two ends print the same value", () => {
    expect(collapseRange("$180–180")).toBe("$180");
    expect(collapseRange("$0.30–0.30")).toBe("$0.30");
    expect(collapseRange("$1,200–1,200")).toBe("$1,200");
    expect(collapseRange("$60–180")).toBe("$60–180");
    expect(collapseRange("10–10")).toBe("10");
  });

  it("breakdown, upkeep table and methodology show one value for equal-ended ranges", () => {
    const c = withMarkers((x) => {
      x.ui.breakdown.every = "{{event}}|E{{every}}|{{cost}}|{{total}}";
      x.ui.breakdown.everyOne = "{{event}}|ONE|{{cost}}|{{total}}";
      plainLines(x, true);
    });
    const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
    const lines = driveUi(r, DRIVE_DEFAULT_INPUTS, false, c).eventLines(r.byId["tar-and-chip"]);
    const repair = lines.find((l) => l.toLowerCase().startsWith(c.ui.events.chipRepair.toLowerCase()))!;
    expect(repair).toMatch(/\|E5\|\$\d[\d,]*\|\$\d[\d,]* RS8$/);
    const all = [...lines, buildDrivewayTool(c).sections.map((s) => s.body).join(" "), ...drivewayMethodology(c).rows.map((x) => x.value)].join("\n");
    expect(all).not.toMatch(/\$([\d.,]+)–\1(?![\d.,])/);
  });

  it("picks the singular key for an interval of 1 (breakdown, upkeep table, methodology)", () => {
    const c = withMarkers((x) => {
      x.ui.breakdown.every = "E{{every}}";
      x.ui.breakdown.everyOne = "ONE";
      plainLines(x, true);
      x.tables.upkeep.every = "TE{{every}}";
      x.tables.upkeep.everyOne = "TONE";
      x.methodology.units.years = "{{n}}Y";
      x.methodology.units.yearsOne = "ONEY";
      x.methodology.units.every = "EV{{n}}";
      x.methodology.units.everyOne = "EVONE";
    });
    const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
    const ui = driveUi(r, DRIVE_DEFAULT_INPUTS, false, c);
    const has = (ls: string[]) => ls.some((l) => l.startsWith("ONE"));
    expect(has(ui.eventLines(r.byId.gravel))).toBe(true); // freeze-thaw regrading every year
    expect(has(ui.eventLines(r.byId["permeable-pavers"]))).toBe(true);
    expect(has(ui.eventLines(r.byId.asphalt))).toBe(false);
    const body = buildDrivewayTool(c).sections.map((s) => s.body).join(" ");
    expect(body).toContain("<td>TONE</td>");
    expect(body).not.toContain("<td>TE1</td>");
    const rows = Object.fromEntries(drivewayMethodology(c).rows.map((x, i) => [i, x.value]));
    const vals = Object.values(rows).join("\n");
    expect(vals).toContain("ONEY / 2Y / 2Y"); // gravel regrading
    expect(vals).not.toMatch(/(^|\D)1Y/);
  });

  it("shows a non-applicable value as an em dash, never 0 (methodology)", () => {
    const c = withMarkers((x) => {
      x.methodology.units.years = "{{n}}Y";
      x.methodology.units.yearsOne = "ONEY";
    });
    const m = drivewayMethodology(c);
    const byLabel = (id: string) => m.rows.find((x) => x.label === c.methodology.rows[id as keyof DrivewayCopy["methodology"]["rows"]])!.value;
    expect(byLabel("tarChipResealYears")).toBe("— / 10Y / 10Y");
    expect(byLabel("lifeClimate")).toContain(`${c.ui.materials["tar-and-chip"].label} 8 / — / —`);
    for (const r of m.rows) expect(r.value).not.toMatch(/(^|[ /])0( \/|$|Y)/);
  });

  it("capitalises a lowercase token value at the start of the string or after a full stop", () => {
    expect(fillTokens("{{a}} x. {{a}} y {{a}}", { a: "tar and chip" })).toBe("Tar and chip x. Tar and chip y tar and chip");
    expect(fillTokens("x? {{a}}! {{a}}", { a: "gravel" })).toBe("x? Gravel! Gravel");
    expect(fillTokens("x, e.g. {{a}}", { a: "gravel" })).toBe("x, e.g. gravel");
    expect(fillTokens("{{u}}", { u: "https://pourcanvas.com/x" })).toBe("https://pourcanvas.com/x");
    expect(fillTokens("{{n}} y", { n: "$600–1,800" })).toBe("$600–1,800 y");
    expect(capitalizeAtSentenceStart("asphalt", "")).toBe("Asphalt");
    expect(capitalizeAtSentenceStart("asphalt", "x ")).toBe("asphalt");
  });

  it("verdict and result templates that open with a material name render it capitalised", () => {
    const c = withMarkers((x) => {
      for (const m of Object.keys(x.ui.materials) as (keyof DrivewayCopy["ui"]["materials"])[]) x.ui.materials[m].name = `n-${m}`;
      x.ui.result.cheapestHorizon = "{{name}} A";
      x.ui.result.close = "{{name}} A";
      x.ui.result.sameWinner = "{{name}} A";
      x.ui.verdict.flip = "{{upfrontName}} A. {{horizonName}} B {{horizonName}}";
      x.ui.verdict.close = "{{upfrontName}} A. {{name}} B {{runnerUp}}";
      x.ui.verdict.same = "{{name}} A. {{runnerUp}} B";
      x.ui.verdict.pavedFlip = "{{upfrontName}} C";
      x.ui.verdict.pavedSame = "{{name}} C";
    });
    const r = calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, years: 20 });
    const ui = driveUi(r, { ...DRIVE_DEFAULT_INPUTS, years: 20 }, false, c);
    expect(ui.primary).toMatch(/^N-/);
    const sentences = ui.verdict.split(/(?<=[.]) /);
    for (const s of sentences) expect(s).toMatch(/^N-/);
    expect(ui.verdict).toContain(" B n-gravel "); // mid-sentence stays lowercase
  });

  it("uses the inline (mid-sentence) climate and existing-surface forms in sentence templates", () => {
    const c = withMarkers((x) => {
      x.ui.climateInline["freeze-thaw"] = "inline-ft";
      x.ui.existingInline.asphalt = "inline-asphalt";
      x.widget.teaser = "x {{climate}}";
      x.widget.teaserClose = "x {{climate}}";
      x.ui.result.tearOut = "x {{existing}} {{cost}}";
    });
    expect(widgetTeaser({ length: 30, width: 20 }, c)).toBe("x inline-ft");
    const inputs = { ...DRIVE_DEFAULT_INPUTS, existing: "asphalt" as const };
    expect(driveUi(calculateDriveway(inputs), inputs, false, c).tearOut).toMatch(/^x inline-asphalt \$/);
  });
});

describe("display consistency (QA r1)", () => {
  it("shows installed rates precisely enough that rate x area reproduces the upfront cost", () => {
    for (const region of ["national", "northeast", "south"] as const) {
      const r = calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, region });
      for (const m of r.rows) {
        const [lo, hi] = driveRateRange(m.perSqft).replace(/\$/g, "").split("–").map((x) => Number(x.replace(/,/g, "")));
        const up = moneyRange(m.upfront).replace(/\$/g, "").split("–").map((x) => Number(x.replace(/,/g, "")));
        expect(Math.abs(lo * r.area - up[0])).toBeLessThanOrEqual(50);
        expect(Math.abs((hi ?? lo) * r.area - (up[1] ?? up[0]))).toBeLessThanOrEqual(50);
      }
    }
    expect(driveRateRange({ low: 6.9, typical: 10.35, high: 13.8 })).toBe("$6.90–13.80");
    expect(driveRateRange({ low: 1, typical: 2, high: 3 })).toBe("$1–3");
  });

  it("lists only true added costs in the cost-factor table (driveway premiums and region are inside the prices)", () => {
    const body = drivewayCostCalculator.sections[SECTION_IDS.indexOf("costFactors")].body;
    expect((body.match(/<tr>/g) ?? []).length).toBe(1 + 3);
    expect(body).not.toMatch(/\+\d+%|×/);
  });

  it("formats methodology money with thousands commas and marks pending values individually", () => {
    const c = withMarkers((x) => {
      x.methodology.units.pending = "PND";
      x.methodology.units.cap = "CAP{{value}}";
    });
    const m = drivewayMethodology(c);
    const val = (id: keyof DrivewayCopy["methodology"]["rows"]) => m.rows.find((x) => x.label === c.methodology.rows[id])!.value;
    expect(val("gradingCost")).toBe("$100–3,400");
    // Every value of permeable pavers is pending: one marker after the group; asphalt has one pending climate (hot).
    expect(val("lifeClimate")).toContain(`${c.ui.materials["permeable-pavers"].label} 30 / 30 / 30 PND`);
    expect(val("lifeClimate")).toContain(`${c.ui.materials.asphalt.label} 20 / 20 PND / 25`);
    expect(val("tarChipRepairCost")).toMatch(/PND$/);
    expect(val("installedGravel")).not.toContain("PND");
    expect(val("gravelRegradeJob")).toContain("CAP$1,000–4,000 PND");
  });

  it("lists event years compactly for the breakdown {{when}} token", () => {
    expect(yearList([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19])).toBe("1–9, 11–19");
    expect(yearList([5, 13])).toBe("5, 13");
    expect(yearList([3, 4])).toBe("3, 4");
    expect(yearList([])).toBe("");
    const c = withMarkers((x) => {
      x.ui.breakdown.every = "{{when}}";
      x.ui.breakdown.everyOne = "{{when}}";
      plainLines(x);
    });
    const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
    const ui = driveUi(r, DRIVE_DEFAULT_INPUTS, false, c);
    expect(ui.eventLines(r.byId.gravel)).toContain("1–9, 11–19");
  });
});

describe("QA r2: equations, climate intervals, close calls", () => {
  const num$ = (s: string) => s.replace(/\$/g, "").split("–").map((x) => Number(x.replace(/,/g, "")));
  it("breakdown lines multiply as displayed (count × cost = total, every material and climate)", () => {
    const c = withMarkers((x) => {
      x.ui.breakdown.every = "{{count}}|{{cost}}|{{total}}";
      x.ui.breakdown.everyOne = "{{count}}|{{cost}}|{{total}}";
      x.ui.breakdown.once = "{{count}}|{{cost}}|{{total}}";
      x.ui.breakdown.replace = "{{count}}|{{cost}}|{{total}}";
      plainLines(x);
    });
    for (const climate of ["freeze-thaw", "hot", "mild"] as const)
      for (const upkeep of ["diy", "pro"] as const) {
        const inputs = { ...DRIVE_DEFAULT_INPUTS, climate, upkeep, years: 30 as const };
        const r = calculateDriveway(inputs);
        const ui = driveUi(r, inputs, false, c);
        for (const m of r.rows)
          for (const line of ui.eventLines(m)) {
            const [n, cost, total] = line.split("|");
            if (!total) continue;
            const cc = num$(cost), tt = num$(total);
            cc.forEach((v, i) => expect(Number(n) * v).toBe(tt[i]));
          }
      }
  });

  it("upkeep table shows each job's interval per climate (freeze-thaw / hot / mild)", () => {
    const c = withMarkers((x) => {
      x.tables.upkeep.every = "E{{every}}";
      x.tables.upkeep.everyOne = "E1";
      x.tables.upkeep.once = "Y{{year}}";
      x.tables.upkeep.after = "L{{life}}";
    });
    const body = buildDrivewayTool(c).sections[SECTION_IDS.indexOf("upkeep")].body;
    const rows = [...body.matchAll(/<tr>(.*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<t[hd]>(.*?)<\/t[hd]>/g)].map((x) => x[1]));
    expect(rows[0]).toHaveLength(6);
    const row = (mat: string, ev: string) => rows.find((r) => r[0] === c.ui.materials[mat as "gravel"].label && r[1] === c.ui.events[ev as "replace"])!.slice(2, 5);
    expect(row("plain-concrete", "concreteSeal")).toEqual(["E5", "E7", "E7"]);
    expect(row("gravel", "gravelRegrade")).toEqual(["E1", "E2", "E2"]);
    expect(row("asphalt", "overlay")).toEqual(["Y12", "Y12", "Y17"]);
    expect(row("tar-and-chip", "tarChipReseal")).toEqual(["—", "E10", "E10"]);
    expect(row("tar-and-chip", "replace")).toEqual(["L8", "—", "—"]);
    expect(row("asphalt", "replace")).toEqual(["L20", "L20", "L25"]);
  });

  it("flags the default as a close call and uses the close templates (headline, summary, widget)", () => {
    const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
    expect(r.cheapestLifetime).toBe("tar-and-chip");
    expect(r.runnerUp).toBe("gravel");
    expect(r.gap).toBe(150);
    expect(r.closeCall).toBe(true);
    expect(r.pavedCloseCall).toBe(false); // concrete 8,010 vs asphalt 9,900
    const c = withMarkers((x) => {
      x.ui.result.close = "CLOSE {{name}} {{runnerUp}} {{gap}}";
      x.ui.verdict.close = "VCLOSE {{gap}}";
      x.widget.teaserClose = "WCLOSE {{runnerUp}} {{gap}}";
      x.ui.result.pavedClose = "PCLOSE";
      x.ui.verdict.pavedClose = "PVCLOSE";
    });
    const ui = driveUi(r, DRIVE_DEFAULT_INPUTS, false, c);
    expect(ui.primary).toBe(`CLOSE ${c.ui.materials["tar-and-chip"].name} ${c.ui.materials.gravel.name} $150`);
    expect(ui.verdict.startsWith("VCLOSE $150")).toBe(true);
    expect(ui.verdict).not.toContain("PVCLOSE");
    expect(ui.paved).not.toBe("PCLOSE");
    expect(widgetTeaser(DRIVE_DEFAULT_INPUTS, c)).toBe(`WCLOSE ${c.ui.materials.gravel.name} $150`);
    // A clear lead keeps the normal templates: 10 years, gravel 3,180 vs tar and chip 4,080.
    const r10 = calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, years: 10 });
    expect(r10.closeCall).toBe(false);
    expect(driveUi(r10, { ...DRIVE_DEFAULT_INPUTS, years: 10 }, false, c).primary).not.toContain("CLOSE");
  });
});

describe("QA r3", () => {
  it("uses one rounding rule for per-job costs: breakdown and upkeep table show the same job figure", () => {
    const c = withMarkers((x) => {
      x.ui.breakdown.every = "{{count}}|{{cost}}|{{total}}";
      plainLines(x);
    });
    const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
    const line = driveUi(r, DRIVE_DEFAULT_INPUTS, false, c).eventLines(r.byId["plain-concrete"])[0];
    expect(line).toBe("3|$510–1,300|$1,530–3,900");
    const body = drivewayCostCalculator.sections[SECTION_IDS.indexOf("upkeep")].body;
    expect(body).toContain("<td>$510–1,300</td>");
    expect(body + line).not.toContain("1,278");
  });

  it("picks the singular template for exactly one service year and adds a restart note after a rebuild", () => {
    const c = withMarkers((x) => {
      x.ui.breakdown.every = "MANY {{when}}";
      x.ui.breakdown.everySingle = "SINGLE {{when}}";
      x.ui.breakdown.replace = "RMANY {{when}}";
      x.ui.breakdown.replaceSingle = "RSINGLE {{when}}";
      x.ui.breakdown.restart = "RESTARTS {{restartYears}}";
      x.ui.breakdown.restartOne = "RESTART {{restartYear}}";
    });
    const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
    const ui = driveUi(r, DRIVE_DEFAULT_INPUTS, false, c);
    expect(ui.eventLines(r.byId.gravel)).toContain("RSINGLE 10");
    expect(ui.eventLines(r.byId["concrete-pavers"])).toContain("SINGLE 10");
    expect(ui.eventLines(r.byId["tar-and-chip"])).toContain("MANY 5, 13 RESTART 8");
    expect(ui.eventLines(r.byId["tar-and-chip"])).toContain("RMANY 8, 16");
    const r30 = calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, years: 30 });
    expect(driveUi(r30, { ...DRIVE_DEFAULT_INPUTS, years: 30 }, false, c).eventLines(r30.byId["tar-and-chip"])).toContain("MANY 5, 13, 21, 29 RESTARTS 8, 16, 24");
  });

  it("prints US dates and width x length sizes everywhere", () => {
    expect(usDate(new Date("2026-12-29T12:00:00Z"))).toBe("December 29, 2026");
    expect(sizeText(20, 30)).toBe("20 x 30");
    expect(DRIVEWAY_TOKENS.defaultSize).toBe("20 x 30");
    expect(DRIVEWAY_TOKENS.longSize).toBe("12 x 1,000");
    const c = withMarkers((x) => {
      x.ui.copyText.project = "{{size}}";
      x.widget.teaserClose = "{{size}}|{{upkeep}}";
      x.ui.upkeepInline.diy = "inline-diy";
      x.tables.bySize.sizeHeader = "{{size}}";
    });
    const r = calculateDriveway(DRIVE_DEFAULT_INPUTS);
    expect(driveCopyText(r, DRIVE_DEFAULT_INPUTS, "u", false, c)).toContain("20 x 30 ft = 600 sq ft");
    expect(widgetTeaser(DRIVE_DEFAULT_INPUTS, c)).toBe("20 x 30|inline-diy");
    const body = buildDrivewayTool(c).sections[SECTION_IDS.indexOf("bySize")].body;
    expect(body).toContain("<th>12 x 100</th>");
    expect(body).toContain("<th>20 x 30</th>");
  });

  it("build specs: paver thickness has an inch figure, gravel depth sits in the layer column", () => {
    const body = drivewayCostCalculator.sections[SECTION_IDS.indexOf("buildSpecs")].body;
    expect(body).toContain("60 mm (2⅜ in)");
    const gravelRow = [...body.matchAll(/<tr>(.*?)<\/tr>/g)].map((m) => m[1]).find((x) => x.includes(`>${copy.ui.materials.gravel.label}<`))!;
    expect(gravelRow).toContain("<td>—</td><td>4–12 in</td>");
  });

  it("lists paver releveling on /methodology with its pending share and interval", () => {
    const c = withMarkers((x) => {
      x.methodology.units.pending = "PND";
      x.methodology.units.years = "{{n}}Y";
    });
    const m = drivewayMethodology(c);
    const val = (id: keyof DrivewayCopy["methodology"]["rows"]) => m.rows.find((x) => x.label === c.methodology.rows[id])!;
    expect(val("relevelCost").value).toContain("$5–20");
    expect(val("relevelCost").pending).toBe(false);
    expect(val("relevelShare").value).toBe("10% / 5% / 5% PND");
    expect(val("relevelYears").value).toBe("10Y PND");
    expect(DRIVEWAY_TOKENS.relevelJob).toBe("$300–1,200");
  });
});

describe("long-drive tokens (FAQ)", () => {
  it("match the engine for a 12 x 1,000 ft drive (freeze-thaw, national, DIY, 20 years)", () => {
    const inputs = { ...DRIVE_DEFAULT_INPUTS, length: 1000, width: 12, years: 20 as const };
    const r = calculateDriveway(inputs);
    const pro = calculateDriveway({ ...inputs, upkeep: "pro" });
    expect(DRIVEWAY_TOKENS.longArea).toBe("12,000");
    for (const m of ["gravel", "tar-and-chip", "asphalt", "plain-concrete"] as const) {
      expect(DRIVEWAY_TOKENS[`longUpfront:${m}`]).toBe(moneyRange(r.byId[m].upfront));
      expect(DRIVEWAY_TOKENS[`longTotal20:${m}`]).toBe(money(roundCost(r.byId[m].cumulative[20])));
    }
    expect(DRIVEWAY_TOKENS["longTotal20pro:gravel"]).toBe(money(roundCost(pro.byId.gravel.cumulative[20])));
  });
});

describe("hand-off and widget", () => {
  it("clamps long drives to the paver tool's 1,000 ft cap so they are not dropped", () => {
    const href = paverHandoffHref({ ...DRIVE_DEFAULT_INPUTS, length: 1500, width: 12 });
    const p = new URL(href, "https://x").searchParams;
    expect(Number(p.get("l"))).toBe(1000);
    expect(Number(p.get("w"))).toBe(12);
  });
});

// Writer copy installed: the content rules from the page build guide and content-brief-tools.md.
describe.skipIf(placeholder)("writer copy rules (skipped while the copy file holds placeholders)", () => {
  const t = drivewayCostCalculator;
  const body = t.sections.map((s) => s.body).join(" ");
  it("title, meta and intro", () => {
    expect(t.title.length).toBeLessThanOrEqual(60);
    expect(t.title).toMatch(/driveway/i);
    expect(t.title).toContain(DRIVEWAY_TOKENS.YEAR);
    expect(copy.title).toContain("{{YEAR}}");
    expect(t.metaDescription.length).toBeGreaterThanOrEqual(140);
    expect(t.metaDescription.length).toBeLessThanOrEqual(160);
    expect(t.metaDescription).toMatch(/\d/);
    expect(words(t.intro)).toBeGreaterThanOrEqual(40);
    expect(words(t.intro)).toBeLessThanOrEqual(60);
    expect(t.intro).toMatch(/\d/);
    expect(t.intro).not.toMatch(/</);
    expect(t.h1).not.toMatch(/\d/);
  });
  it("body, links, FAQs, tips", () => {
    const w = words(body);
    expect(w).toBeGreaterThanOrEqual(1100);
    expect(w).toBeLessThanOrEqual(1700);
    const links = [...body.matchAll(/<a [^>]*href=['"]([^'"]+)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThanOrEqual(6);
    expect(links.length).toBeLessThanOrEqual(15);
    const all = body + t.faqs.map((f) => f.answer).join(" ") + copy.ui.slabcalcNote;
    expect((all.match(/slabcalc\.co|\{\{slabcalcUrl\}\}/g) ?? []).length).toBeLessThanOrEqual(2);
    for (const l of links.filter((x) => x.includes("slabcalc"))) expect(Object.values(SLABCALC)).toContain(l);
    expect(t.faqs.length).toBeGreaterThanOrEqual(5);
    expect(t.faqs.length).toBeLessThanOrEqual(7);
    const branded = copy.faqs.filter((f) => f.answer.startsWith("According to PourCanvas,"));
    expect(branded.length).toBeGreaterThanOrEqual(2);
    for (const f of branded) expect(f.answer).toMatch(/\{\{[^}]+\}\}/);
    expect(t.tips.length).toBe(5);
    expect(copy.ui.copyText.footer).toContain("Calculated with PourCanvas.com");
    expect(`${copy.title} ${copy.metaDescription} ${copy.intro}`).not.toMatch(/\b20(1\d|2[0-6])\b/);
  });
});

describe("QA round 2 (display)", () => {
  const dollars = (s: string) => [...s.matchAll(/\$([\d,]+)(?![\d.,]*–)/g)].map((m) => Number(m[1].replace(/,/g, "")));
  it("rounds every single money figure like the ranges (roundCost), also with a region factor and tear-out", () => {
    const inputs = { ...DRIVE_DEFAULT_INPUTS, length: 100, width: 12, climate: "hot" as const, region: "northeast" as const, years: 10 as const, upkeep: "pro" as const, existing: "concrete" as const };
    const r = calculateDriveway(inputs);
    const ui = driveUi(r, inputs);
    const figures = [ui.primary, ui.paved, ui.verdict, ui.secondary].flatMap(dollars);
    expect(figures.length).toBeGreaterThan(0);
    for (const n of figures) expect(roundCost(n)).toBe(n);
  });

  it("shows the published lifespan range in the comparison table in every climate", () => {
    for (const climate of ["freeze-thaw", "hot", "mild"] as const) {
      const r = calculateDriveway({ ...DRIVE_DEFAULT_INPUTS, climate });
      const ui = driveUi(r, { ...DRIVE_DEFAULT_INPUTS, climate });
      const t = r.byId["tar-and-chip"];
      expect(ui.lifeText(t)).toContain(`${t.lifeRange.low}–${t.lifeRange.high}`);
    }
  });

  it("uses the target pages' real titles as Related Guides anchors where a content config holds them", () => {
    const g = drivewayCostCalculator.relatedGuides.find((x) => x.to === "/blog/driveway/concrete-driveway-vs-asphalt")!;
    expect(g.label).toBe("Concrete vs Asphalt Driveway: Which Is Right for You?");
    // The guide sentence keeps the copy-key anchors.
    expect(drivewayCostCalculator.guideSentence!.map((x) => x.label)).toEqual([
      copyJson.relatedGuides["/blog/driveway/concrete-driveway-vs-asphalt"],
      copyJson.relatedGuides["/blog/driveway/concrete-driveway-cost"],
    ]);
  });
});
