import { describe, expect, it } from "vitest";
import { stampedConcreteColorPicker as cfg } from "./stamped-concrete-color-picker";
import { calculateColor, COLOR_DEFAULT_INPUTS, VERDICT_LABELS } from "@/lib/tools/stampedColor";
import { BASE_FAMILIES, CHIPS, RELEASE_FAMILIES, UNIQUE_CHART_COLORS } from "@/lib/tools/data/stampedColor";
import { toolPages } from "./index";
import { SLABCALC } from "./_shared";

const d = calculateColor({ ...COLOR_DEFAULT_INPUTS, ...cfg.colorDefaults });
const body = cfg.sections.map((s) => s.body).join(" ");
const words = (h: string) => h.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
const pct = (n: number) => `${Math.round(n * 100)}%`;

describe("stamped-concrete-color-picker config", () => {
  it("uses engine numbers for the defaults in title, meta and intro", () => {
    expect(cfg.title).toContain(`${UNIQUE_CHART_COLORS} Chart Colors`);
    expect(UNIQUE_CHART_COLORS).toBe(new Set(CHIPS.map((c) => `${c.system}:${c.name}`)).size);
    expect(UNIQUE_CHART_COLORS).toBeLessThan(CHIPS.length);
    const increte = CHIPS.filter((c) => c.system === "increte");
    expect(new Set(increte.map((c) => c.name)).size).toBe(increte.length);
    expect(UNIQUE_CHART_COLORS).toBe(new Set(CHIPS.filter((c) => c.system !== "increte").map((c) => `${c.system}:${c.name}`)).size + increte.length);
    expect(body).toContain("Increte");
    expect(cfg.summary).toContain("Increte");
    expect(cfg.metaDescription).toContain(pct(d.evaluation.sr));
    expect(cfg.metaDescription).toContain(String(BASE_FAMILIES.length * RELEASE_FAMILIES.length));
    expect(cfg.intro).toContain(pct(d.evaluation.sr));
    expect(cfg.intro).toContain(`${d.coolerThanCharcoalF}°F`);
    expect(cfg.expectedDefaultResult).toBe(VERDICT_LABELS[d.evaluation.verdict]);
    expect(d.evaluation.verdict).toBe("strong");
  });

  it("meets the content brief limits", () => {
    expect(cfg.title.length).toBeLessThanOrEqual(60);
    expect(cfg.title.toLowerCase()).toContain("stamped concrete colors");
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
