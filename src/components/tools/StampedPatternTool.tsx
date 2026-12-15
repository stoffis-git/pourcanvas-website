import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  AREA_MAX,
  AREA_MIN,
  BUDGET_LABELS,
  calculatePatterns,
  colorPickerHref,
  DIFFICULTY_LABELS,
  FIT_LABELS,
  INSTALL_LABELS,
  PATTERN_DEFAULT_INPUTS,
  PATTERN_PARAM_KEYS,
  patternInputsFromParams,
  patternParamsFromInputs,
  REGION_LABELS,
  SLIP_LABELS,
  SLIP_RATING_LABELS,
  STYLE_LABELS,
  SURFACE_LABELS,
  whyTop,
  type PatternInputs,
  type PatternResult,
  type RankedPattern,
} from "@/lib/tools/stampedPattern";
import { BASE_FAMILIES, RELEASE_FAMILIES } from "@/lib/tools/data/stampedColor";
import { STAMPS_PER_JOB } from "@/lib/tools/data/stampedPattern";
import { moneyRange, perSqftRange } from "@/lib/format";
import { track } from "@/lib/track";
import { replaceToolParams } from "@/lib/tools/url";
import { CURRENT_YEAR } from "@/lib/year";
import type { ToolConfig } from "@/content/types";
import { StampedSwatch } from "./StampedSwatch";

const BASE = BASE_FAMILIES.find((f) => f.id === "buff")!.ref.hex;
const RELEASE = RELEASE_FAMILIES.find((f) => f.id === "walnut")!.ref.hex;

const selectCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring";

function Field({ label, children, htmlFor }: { label: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

function Select<T extends string>({ id, value, onChange, options }: { id: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <select id={id} className={selectCls} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </select>
  );
}

const opts = <T extends string>(labels: Record<T, string>) => Object.entries(labels) as [T, string][];
const range = (r: { low: number; high: number }) => moneyRange({ ...r, typical: r.low });
const perSqFt = (r: { low: number; high: number }) => perSqftRange({ ...r, typical: r.low });

const priceWord = (i: PatternInputs) => (i.install === "diy" ? "if hired out" : "installed");
const stampRule = `stamps to span the slab's width + ${STAMPS_PER_JOB.extra}; sets cover about ${STAMPS_PER_JOB.setLinearFt} linear ft; rent for a one-time job (Brickform)`;

export function patternCopyText(r: PatternResult, url: string) {
  const i = r.inputs;
  return [
    `STAMPED CONCRETE PATTERN PICK - PourCanvas.com (${new Date().toISOString().split("T")[0]})`,
    `${SURFACE_LABELS[i.surface]}, ${i.area} sq ft | ${STYLE_LABELS[i.style]} home | Slip priority: ${r.slipHigh ? "high" : "normal"} | ${BUDGET_LABELS[i.budget]} | ${INSTALL_LABELS[i.install]} | ${REGION_LABELS[i.region]}`,
    `Best match: ${r.top.spec.label} (${r.top.score}/100) - ${whyTop(r)}`,
    ...r.ranked.slice(0, 5).map(
      (p) => `${p.rank}. ${p.spec.label}: ${p.score}/100, ${perSqFt(p.perSqFt)}/sq ft ${priceWord(i)} (${range(p.total)}), ${SLIP_RATING_LABELS[p.slip].toLowerCase()}, DIY ${DIFFICULTY_LABELS[p.spec.diy].toLowerCase()} (${p.spec.tools} tools)`,
    ),
    ...(i.install === "diy" ? [`DIY: ${r.top.spec.stamp} contractor set ${r.top.spec.toolSet}; ${stampRule}.`] : []),
    `Costs: U.S. stamped concrete design tiers, ${i.install === "diy" ? "if hired out" : "pro installed"}; confirm with local quotes.`,
    "Fit score = PourCanvas weighting of sourced fits (see pourcanvas.com/methodology).",
    `Calculated with PourCanvas.com · ${url}`,
  ].join("\n");
}

const NOTE_ICON = { good: "✓", warn: "!", info: "i" } as const;
const NOTE_CLS = { good: "text-emerald-700", warn: "text-amber-700", info: "text-muted-foreground" } as const;
const NOTE_CLS_DARK = { good: "text-[#9dde90]", warn: "text-[#f5c26b]", info: "text-[#faf8f5]/60" } as const;

function Notes({ notes, light }: { notes: RankedPattern["notes"]; light?: boolean }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {notes.map((n) => (
        <li key={n.text} className="flex gap-2">
          <span aria-hidden className={`font-bold ${(light ? NOTE_CLS_DARK : NOTE_CLS)[n.kind]}`}>{NOTE_ICON[n.kind]}</span>
          <span>{n.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function StampedPatternTool({ config }: { config: ToolConfig }) {
  const defaults = useMemo(() => ({ ...PATTERN_DEFAULT_INPUTS, ...config.patternDefaults }), [config]);
  const [inputs, setInputs] = useState<PatternInputs>(defaults);
  const [areaText, setAreaText] = useState(String(defaults.area));
  const [copied, setCopied] = useState(false);
  const mounted = useRef(false);
  const tracked = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromUrl = patternInputsFromParams(new URLSearchParams(window.location.search), defaults);
    setInputs(fromUrl);
    setAreaText(String(fromUrl.area));
    mounted.current = true;
  }, [defaults]);

  useEffect(() => {
    if (!mounted.current) return;
    replaceToolParams(PATTERN_PARAM_KEYS, patternParamsFromInputs(inputs, defaults));
  }, [inputs, defaults]);

  const set = (p: Partial<PatternInputs>) => {
    setInputs((prev) => ({ ...prev, ...p }));
    if (!tracked.current) {
      tracked.current = true;
      track("tool_calculate", { tool: config.slug });
    }
  };

  const onArea = (v: string) => {
    setAreaText(v);
    const n = Number(v);
    if (v.trim() !== "" && Number.isFinite(n) && n >= AREA_MIN && n <= AREA_MAX) set({ area: Math.round(n) });
  };

  const r = useMemo(() => calculatePatterns(inputs), [inputs]);
  const t = r.top;

  const onCopy = async () => {
    const text = patternCopyText(r, window.location.href);
    try {
      if (!navigator.clipboard) throw new Error("no clipboard");
      await navigator.clipboard.writeText(text);
      setCopied(true);
      track("tool_copy", { tool: config.slug });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy your result:", text);
    }
  };

  const areaInvalid = areaText.trim() === "" || !(Number(areaText) >= AREA_MIN && Number(areaText) <= AREA_MAX);

  return (
    <section aria-label={config.h1} className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start">
      <div className="rounded-2xl border border-border bg-muted/30 p-5 md:p-6 space-y-5">
        <h2 className="text-base font-semibold text-foreground">Your project</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Surface" htmlFor="sp-surface">
            <Select id="sp-surface" value={inputs.surface} onChange={(v) => set({ surface: v })} options={opts(SURFACE_LABELS)} />
          </Field>
          <Field label="Home style" htmlFor="sp-style">
            <Select id="sp-style" value={inputs.style} onChange={(v) => set({ style: v })} options={opts(STYLE_LABELS)} />
          </Field>
          <Field label="Slip priority" htmlFor="sp-slip">
            <Select id="sp-slip" value={inputs.slip} onChange={(v) => set({ slip: v })} options={opts(SLIP_LABELS)} />
          </Field>
          <Field label="Budget / design" htmlFor="sp-budget">
            <Select id="sp-budget" value={inputs.budget} onChange={(v) => set({ budget: v })} options={opts(BUDGET_LABELS)} />
          </Field>
          <Field label="Install" htmlFor="sp-install">
            <Select id="sp-install" value={inputs.install} onChange={(v) => set({ install: v })} options={opts(INSTALL_LABELS)} />
          </Field>
          <Field label="Area (sq ft)" htmlFor="sp-area">
            <input
              id="sp-area"
              type="number"
              inputMode="numeric"
              min={AREA_MIN}
              max={AREA_MAX}
              value={areaText}
              onChange={(e) => onArea(e.target.value)}
              aria-invalid={areaInvalid}
              className={`${selectCls} ${areaInvalid ? "border-amber-600" : ""}`}
            />
          </Field>
          <Field label="Region" htmlFor="sp-region">
            <Select id="sp-region" value={inputs.region} onChange={(v) => set({ region: v })} options={opts(REGION_LABELS)} />
          </Field>
        </div>
        {areaInvalid && <p className="text-xs text-amber-700">Enter {AREA_MIN}–{AREA_MAX.toLocaleString("en-US")} sq ft; showing {inputs.area} sq ft.</p>}
        {inputs.surface === "pool-deck" && <p className="text-xs text-muted-foreground">Pool decks always rank with high slip priority.</p>}
        <button
          type="button"
          onClick={() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="lg:hidden w-full rounded-pill py-2.5 text-sm font-semibold text-[#2d2a26]"
          style={{ background: "linear-gradient(135deg,#90d1bf,#9dde90)" }}
        >
          See my patterns
        </button>
        {config.tips.length > 0 && (
          <div className="pt-2 border-t border-border">
            <h3 className="text-sm font-semibold text-foreground mt-4 mb-2">Pro Tips</h3>
            <ul className="space-y-1.5 text-sm text-foreground/80 list-disc pl-5">
              {config.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div ref={resultRef} className="space-y-4 scroll-mt-24 min-w-0">
        <div className="rounded-2xl bg-[#2d2a26] text-[#faf8f5] overflow-hidden">
          <StampedSwatch
            id="sp-main"
            base={BASE}
            release={RELEASE}
            pattern={t.spec.id}
            texture={t.spec.texture}
            label={`${t.spec.label} stamped concrete pattern, drawn in a buff base with walnut release`}
            className="block w-full aspect-[8/5]"
          />
          <div className="p-5 md:p-6">
            <p className="text-xs uppercase tracking-wide text-[#faf8f5]/60">
              Best match · {SURFACE_LABELS[inputs.surface]} · {STYLE_LABELS[inputs.style]}
            </p>
            <p className="text-2xl md:text-3xl font-bold mt-1" data-testid="primary-result" aria-live="polite">
              {t.spec.label}
            </p>
            <p className="text-sm text-[#faf8f5]/80 mt-2">
              Fit {t.score}/100 · about {range(t.total)} {priceWord(inputs)} for {inputs.area.toLocaleString("en-US")} sq ft ({perSqFt(t.perSqFt)}/sq ft) · {SLIP_RATING_LABELS[t.slip].toLowerCase()} · DIY {DIFFICULTY_LABELS[t.spec.diy].toLowerCase()}
            </p>
            <p className="text-sm text-[#faf8f5]/80 mt-2">Why: {whyTop(r)}.</p>
            {inputs.install === "diy" && (
              <p className="text-sm text-[#faf8f5]/80 mt-2" data-testid="diy-kit">
                DIY kit: {t.spec.toolSet} ({t.spec.stamp}); you need {stampRule}.
              </p>
            )}
            <div className="mt-3 text-[#faf8f5]/85" data-testid="why">
              <Notes notes={t.notes} light />
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3" data-testid="runners-up">
          {r.ranked.slice(1, 4).map((p) => (
            <div key={p.spec.id} className="rounded-2xl border border-border overflow-hidden">
              <StampedSwatch
                id={`sp-${p.spec.id}`}
                base={BASE}
                release={RELEASE}
                pattern={p.spec.id}
                texture={p.spec.texture}
                label={`${p.spec.label} stamped concrete pattern`}
                className="block w-full aspect-[8/5]"
              />
              <div className="p-3">
                <p className="text-sm font-semibold text-foreground">
                  #{p.rank} {p.spec.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Fit {p.score}/100 · {perSqFt(p.perSqFt)}/sq ft
                </p>
                <p className="text-xs text-foreground/80 mt-1">{p.notes[0]?.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-3 bg-muted/40 text-sm font-semibold text-foreground">All 10 patterns, ranked for your project</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="ranking">
              <thead>
                <tr className="text-xs text-muted-foreground text-left">
                  <th className="px-4 py-2 font-medium">#</th>
                  <th className="px-2 py-2 font-medium">Pattern</th>
                  <th className="px-2 py-2 font-medium">Fit</th>
                  <th className="px-2 py-2 font-medium">$/sq ft</th>
                  <th className="px-2 py-2 font-medium">Grip</th>
                  <th className="px-4 py-2 font-medium">DIY</th>
                </tr>
              </thead>
              <tbody>
                {r.ranked.map((p) => (
                  <tr key={p.spec.id} className="border-t border-border align-top">
                    <td className="px-4 py-2">{p.rank}</td>
                    <td className="px-2 py-2">
                      <span className="font-medium">{p.spec.label}</span>
                      <span className="block text-xs text-muted-foreground">
                        {FIT_LABELS[p.styleFit]} for the style · {FIT_LABELS[p.surfaceFit].toLowerCase()} on a {SURFACE_LABELS[inputs.surface].toLowerCase()}
                      </span>
                    </td>
                    <td className="px-2 py-2">{p.score}</td>
                    <td className="px-2 py-2 whitespace-nowrap">{perSqFt(p.perSqFt)}</td>
                    <td className="px-2 py-2">{SLIP_RATING_LABELS[p.slip].replace(" grip", "")}</td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {DIFFICULTY_LABELS[p.spec.diy]} · {p.spec.tools} tools
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 border-t border-border text-xs text-muted-foreground">
            {inputs.install === "diy" ? "Prices if hired out" : "Pro installed"}, {BUDGET_LABELS[inputs.budget].split(":")[0].toLowerCase()} design{inputs.surface === "driveway" ? ", driveway slab" : ""}, {REGION_LABELS[inputs.region]}. Tools = recommended contractor stamp set ({t.spec.stamp}: {t.spec.toolSet}; grout lines {t.spec.grout}). Fit score = PourCanvas weighting of sourced fits; <Link to="/methodology" className="underline">see methodology</Link>.
          </p>
        </div>

        <Link to={colorPickerHref(t.spec, inputs.surface)} className="inline-block text-sm font-semibold text-primary hover:underline">
          Pick colors for {t.spec.label.toLowerCase()} →
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={onCopy} className="rounded-pill border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
            {copied ? "Copied" : "Copy result"}
          </button>
          <p className="text-xs text-muted-foreground">
            Based on {CURRENT_YEAR} U.S. stamped concrete design-tier pricing (HomeAdvisor, HomeGuide, Concrete Network), Butterfield stamp specs and Brickform and Concrete Network pattern guidance. <Link to="/methodology" className="underline">See methodology</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
