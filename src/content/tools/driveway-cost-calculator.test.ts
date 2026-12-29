import { describe, expect, it } from "vitest";
import copyJson from "./driveway-cost-calculator.copy.json";
import {
  buildDrivewayTool,
  driveCopyText,
  drivewayCostCalculator,
  drivewayMethodology,
  DRIVEWAY_TOKENS,
  paverHandoffHref,
  uiPreview,
  validateDrivewayCopy,
  widgetPreview,
  widgetTeaser,
} from "./driveway-cost-calculator";
import { isPlaceholderCopy, SECTION_IDS, templateTokensFor, walkStrings, type DrivewayCopy } from "./drivewayCopy";
import { calculateDriveway, DRIVE_DEFAULT_INPUTS } from "@/lib/tools/driveway";
import { moneyRange } from "@/lib/format";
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
