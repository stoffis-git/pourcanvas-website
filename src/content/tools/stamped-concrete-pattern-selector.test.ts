import { describe, expect, it } from "vitest";
import { stampedConcretePatternSelector as cfg } from "./stamped-concrete-pattern-selector";
import { calculatePatterns, PATTERN_DEFAULT_INPUTS } from "@/lib/tools/stampedPattern";
import { PATTERN_SPECS } from "@/lib/tools/data/stampedPattern";
import { moneyRange } from "@/lib/format";
import { toolPages } from "./index";
import { SLABCALC } from "./_shared";

const d = calculatePatterns({ ...PATTERN_DEFAULT_INPUTS, ...cfg.patternDefaults });
const drive = calculatePatterns({ ...PATTERN_DEFAULT_INPUTS, surface: "driveway" });
const body = cfg.sections.map((s) => s.body).join(" ");
const words = (h: string) => h.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
const total = (r: { low: number; high: number }) => moneyRange({ ...r, typical: r.low });

describe("stamped-concrete-pattern-selector config", () => {
  it("uses engine numbers for the defaults in title, meta and intro", () => {
    expect(cfg.title).toContain(`${PATTERN_SPECS.length} Ranked`);
    expect(cfg.metaDescription).toContain(d.top.spec.label);
    expect(cfg.metaDescription).toContain(total(d.top.total));
    expect(cfg.metaDescription).toContain(`${d.inputs.area} sq ft`);
    expect(cfg.intro).toContain(`${d.inputs.area} sq ft`);
    expect(cfg.metaDescription.toLowerCase()).toContain(drive.top.spec.label.toLowerCase());
    expect(cfg.intro).toContain(total(d.top.total));
    expect(cfg.intro).toContain(d.top.spec.label.toLowerCase());
    expect(cfg.intro).toContain(drive.top.spec.label.toLowerCase());
    expect(cfg.expectedDefaultResult).toBe(d.top.spec.label);
    expect(d.inputs.area).toBe(300);
  });

  it("meets the content brief limits", () => {
    expect(cfg.title.length).toBeLessThanOrEqual(60);
    expect(cfg.title.toLowerCase()).toContain("stamped concrete patterns");
    expect(cfg.metaDescription.length).toBeGreaterThanOrEqual(140);
    expect(cfg.metaDescription.length).toBeLessThanOrEqual(160);
    const iw = cfg.intro.split(/\s+/).length;
    expect(iw).toBeGreaterThanOrEqual(40);
    expect(iw).toBeLessThanOrEqual(60);
    expect(cfg.sections.length).toBeGreaterThanOrEqual(8);
    expect(cfg.sections.length).toBeLessThanOrEqual(11);
    const bw = words(body);
    expect(bw).toBeGreaterThanOrEqual(1100);
    expect(bw).toBeLessThanOrEqual(1700);
    expect(cfg.sections.filter((s) => s.body.includes("<table>")).length).toBeGreaterThanOrEqual(cfg.sections.length - 1);
    const links = (body.match(/<a href=/g) ?? []).length;
    expect(links).toBeGreaterThanOrEqual(6);
    expect(links).toBeLessThanOrEqual(15);
    expect((body.match(/slabcalc\.co/g) ?? []).length).toBeLessThanOrEqual(2);
    expect(Object.values(SLABCALC).some((u) => body.includes(u))).toBe(true);
    expect(body).toContain("/tools/stamped-concrete-color-picker");
    expect(body).toContain("/blog/patio/stamped-concrete-patterns");
    expect(cfg.faqs.length).toBeGreaterThanOrEqual(5);
    expect(cfg.faqs.length).toBeLessThanOrEqual(7);
    expect(cfg.faqs.filter((f) => f.answer.startsWith("According to PourCanvas,")).length).toBeGreaterThanOrEqual(2);
    expect(cfg.tips).toHaveLength(5);
    expect(`${cfg.title} ${cfg.metaDescription} ${cfg.intro} ${body}`).not.toMatch(/\b20(1\d|2[0-5])\b/);
  });

  it("links only to registered tools and never itself", () => {
    const slugs = new Set(toolPages.map((t) => t.slug));
    for (const s of cfg.relatedTools) {
      expect(slugs.has(s)).toBe(true);
      expect(s).not.toBe(cfg.slug);
    }
    expect(cfg.relatedTools.length).toBeGreaterThanOrEqual(6);
    expect(cfg.relatedGuides.length).toBeGreaterThanOrEqual(5);
  });
});
