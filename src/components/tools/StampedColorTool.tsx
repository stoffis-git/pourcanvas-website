import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  calculateColor,
  chipLabel,
  CLIMATE_LABELS,
  COLOR_DEFAULT_INPUTS,
  COLOR_PARAM_KEYS,
  colorInputsFromParams,
  colorParamsFromInputs,
  HEAT_LABELS,
  heatComparison,
  houseData,
  patternData,
  SUN_LABELS,
  trimData,
  USE_LABELS,
  VERDICT_LABELS,
  type ColorInputs,
  type ColorResult,
  type ChipMatch,
} from "@/lib/tools/stampedColor";
import { BASE_FAMILIES, HOUSES, PATTERNS, RELEASE_FAMILIES, SYSTEM_LABELS, TRIMS, type Family } from "@/lib/tools/data/stampedColor";
import { track } from "@/lib/track";
import { replaceToolParams } from "@/lib/tools/url";
import { CURRENT_YEAR } from "@/lib/year";
import type { ToolConfig } from "@/content/types";
import { StampedSwatch } from "./StampedSwatch";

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

/** Radio group of swatches with roving tabindex: Tab enters at the checked swatch, arrow keys / Home / End move and select. */
function SwatchPicker<T extends string>({ name, families, value, onChange }: { name: string; families: Family<T>[]; value: T; onChange: (v: T) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = families.length - 1;
    const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const j = next > last ? 0 : next < 0 ? last : next;
    onChange(families[j].id);
    refs.current[j]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={name} className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {families.map((f, i) => (
        <button
          key={f.id}
          ref={(el) => (refs.current[i] = el)}
          type="button"
          role="radio"
          aria-checked={value === f.id}
          tabIndex={value === f.id ? 0 : -1}
          data-value={f.id}
          onKeyDown={(e) => onKeyDown(e, i)}
          onClick={() => onChange(f.id)}
          className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 text-[11px] leading-tight text-foreground ${value === f.id ? "border-foreground ring-1 ring-foreground" : "border-border"}`}
        >
          <span className="block h-7 w-full rounded" style={{ background: f.ref.hex }} />
          <span className="text-center">{f.label}</span>
        </button>
      ))}
    </div>
  );
}

const Chip = ({ hex }: { hex: string }) => <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-sm border border-black/10 align-[-2px]" style={{ background: hex }} />;

const chipName = (c: ChipMatch["chip"]) => (c.system === "brickform" || c.system === "increte" ?`${c.name} ${c.code}${c.madeToOrder ? "*" : ""}` : `${c.code} ${c.name}`);

function MatchLine({ m }: { m: ChipMatch }) {
  return (
    <span className="block">
      <Chip hex={m.chip.hex} /> {chipName(m.chip)}
      {m.closeness !== "chart equivalent" && <span className="text-xs text-muted-foreground"> (nearest shade)</span>}
    </span>
  );
}

const matchLine = (m: ChipMatch[]) => m.map((x) => `${chipLabel(x.chip)}${x.closeness === "chart equivalent" ? "" : " (nearest shade)"}`).join("; ");

export function colorCopyText(r: ColorResult, inputs: ColorInputs, url: string) {
  const ev = r.evaluation;
  return [
    `STAMPED CONCRETE COLOR PICK - PourCanvas.com (${new Date().toISOString().split("T")[0]})`,
    `Base: ${r.base.label} - ${matchLine([r.baseMatches.brickform[0], r.baseMatches.butterfield[0], r.baseMatches.increte[0], r.baseMatches.solomon[0]])}`,
    `Release: ${r.release.label} - ${matchLine([r.releaseMatches.brickform[0], r.releaseMatches.butterfield[0], r.releaseMatches.increte[0]])}`,
    `Pattern: ${patternData(inputs.pattern).label} | House: ${houseData(inputs.house).label}, ${trimData(inputs.trim).label.toLowerCase()} trim | ${USE_LABELS[inputs.use]}, ${SUN_LABELS[inputs.sun].toLowerCase()}, ${CLIMATE_LABELS[inputs.climate].toLowerCase()}`,
    `Verdict: ${VERDICT_LABELS[ev.verdict]} (${ev.score}/100)`,
    ...ev.notes.map((n) => `  - ${n.text}`),
    `Heat: reflects about ${Math.round(ev.sr * 100)}% of sunlight; ${heatComparison(r)} (estimate)`,
    ...r.alternatives.map((a, i) => `${r.alternativesAreUpgrades ? "Better match" : "Also documented"} ${i + 1}: ${chipLabel(a.combo.base)} + ${chipLabel(a.combo.release)} release (${a.combo.patternName}, ${a.combo.source.label.startsWith("SikaStamp") ? "Butterfield" : a.combo.source.label.split(":")[0]})`),
    "Colors are screen approximations of the manufacturer charts; confirm with a physical sample.",
    `Calculated with PourCanvas.com · ${url}`,
  ].join("\n");
}

const NOTE_ICON = { good: "✓", warn: "!", info: "i" } as const;
const NOTE_CLS = { good: "text-emerald-700", warn: "text-amber-700", info: "text-muted-foreground" } as const;

export function StampedColorTool({ config }: { config: ToolConfig }) {
  const defaults = useMemo(() => ({ ...COLOR_DEFAULT_INPUTS, ...config.colorDefaults }), [config]);
  const [inputs, setInputs] = useState<ColorInputs>(defaults);
  const [copied, setCopied] = useState(false);
  const mounted = useRef(false);
  const tracked = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputs(colorInputsFromParams(new URLSearchParams(window.location.search), defaults));
    mounted.current = true;
  }, [defaults]);

  useEffect(() => {
    if (!mounted.current) return;
    replaceToolParams(COLOR_PARAM_KEYS, colorParamsFromInputs(inputs, defaults));
  }, [inputs, defaults]);

  const set = (p: Partial<ColorInputs>) => {
    setInputs((prev) => ({ ...prev, ...p }));
    if (!tracked.current) {
      tracked.current = true;
      track("tool_calculate", { tool: config.slug });
    }
  };

  const r = useMemo(() => calculateColor(inputs), [inputs]);
  const ev = r.evaluation;
  const pat = patternData(inputs.pattern);

  const onCopy = async () => {
    const text = colorCopyText(r, inputs, window.location.href);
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

  return (
    <section aria-label={config.h1} className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start">
      <div className="rounded-2xl border border-border bg-muted/30 p-5 md:p-6 space-y-5">
        <h2 className="text-base font-semibold text-foreground">Your colors</h2>
        <Field label="Base color (integral or hardener)">
          <SwatchPicker name="Base color" families={BASE_FAMILIES} value={inputs.base} onChange={(v) => set({ base: v })} />
        </Field>
        <Field label="Release (antiquing) color">
          <SwatchPicker name="Release color" families={RELEASE_FAMILIES} value={inputs.release} onChange={(v) => set({ release: v })} />
        </Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Pattern" htmlFor="sc-pattern">
            <Select id="sc-pattern" value={inputs.pattern} onChange={(v) => set({ pattern: v })} options={PATTERNS.map((p) => [p.id, p.label])} />
          </Field>
          <Field label="Surface" htmlFor="sc-use">
            <Select id="sc-use" value={inputs.use} onChange={(v) => set({ use: v })} options={Object.entries(USE_LABELS) as [ColorInputs["use"], string][]} />
          </Field>
          <Field label="House exterior" htmlFor="sc-house">
            <Select id="sc-house" value={inputs.house} onChange={(v) => set({ house: v })} options={HOUSES.map((h) => [h.id, h.label])} />
          </Field>
          <Field label="Trim color" htmlFor="sc-trim">
            <Select id="sc-trim" value={inputs.trim} onChange={(v) => set({ trim: v })} options={TRIMS.map((t) => [t.id, t.label])} />
          </Field>
          <Field label="Sun" htmlFor="sc-sun">
            <Select id="sc-sun" value={inputs.sun} onChange={(v) => set({ sun: v })} options={Object.entries(SUN_LABELS) as [ColorInputs["sun"], string][]} />
          </Field>
          <Field label="Climate" htmlFor="sc-climate">
            <Select id="sc-climate" value={inputs.climate} onChange={(v) => set({ climate: v })} options={Object.entries(CLIMATE_LABELS) as [ColorInputs["climate"], string][]} />
          </Field>
        </div>
        <button
          type="button"
          onClick={() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="lg:hidden w-full rounded-pill py-2.5 text-sm font-semibold text-[#2d2a26]"
          style={{ background: "linear-gradient(135deg,#90d1bf,#9dde90)" }}
        >
          See my combination
        </button>
        {config.tips.length > 0 && (
          <div className="pt-2 border-t border-border">
            <h3 className="text-sm font-semibold text-foreground mt-4 mb-2">Pro Tips</h3>
            <ul className="space-y-1.5 text-sm text-foreground/80 list-disc pl-5">
              {config.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div ref={resultRef} className="space-y-4 scroll-mt-24 min-w-0">
        <div className="rounded-2xl bg-[#2d2a26] text-[#faf8f5] overflow-hidden">
          <StampedSwatch
            id="sc-main"
            base={r.base.ref.hex}
            release={r.release.ref.hex}
            pattern={inputs.pattern}
            texture={pat.texture}
            label={`Preview: ${r.base.label} base with ${r.release.label} release on ${pat.label}`}
            className="block w-full aspect-[8/5]"
          />
          <div className="p-5 md:p-6">
            <p className="text-xs uppercase tracking-wide text-[#faf8f5]/60">
              {r.base.label} + {r.release.label} release · {pat.label}
            </p>
            <p className="text-2xl md:text-3xl font-bold mt-1" data-testid="primary-result" aria-live="polite">
              {VERDICT_LABELS[ev.verdict]}
            </p>
            <p className="text-sm text-[#faf8f5]/80 mt-2">
              Score {ev.score}/100 · reflects about {Math.round(ev.sr * 100)}% of sunlight ({HEAT_LABELS[ev.heat].toLowerCase()}) · {heatComparison(r)}
            </p>
            <p className="text-xs text-[#faf8f5]/60 mt-2">{pat.releaseReads}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-muted/30 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Why</p>
          <ul className="space-y-1.5 text-sm text-foreground" data-testid="verdict">
            {ev.notes.map((n) => (
              <li key={n.text} className="flex gap-2">
                <span aria-hidden className={`font-bold ${NOTE_CLS[n.kind]}`}>{NOTE_ICON[n.kind]}</span>
                <span>{n.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-3 bg-muted/40 text-sm font-semibold text-foreground">Ask for these chart colors</div>
          <table className="w-full text-sm" data-testid="chart-names">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="px-5 py-2 text-left font-medium">Brand</th>
                <th className="px-3 py-2 text-left font-medium">Base</th>
                <th className="px-5 py-2 text-left font-medium">Release</th>
              </tr>
            </thead>
            <tbody>
              {(["brickform", "butterfield", "increte", "solomon"] as const).map((s) => (
                <tr key={s} className="border-t border-border align-top">
                  <td className="px-5 py-2.5 font-medium">{SYSTEM_LABELS[s]}</td>
                  <td className="px-3 py-2.5">
                    {r.baseMatches[s].map((m) => (
                      <MatchLine key={m.chip.code + m.chip.name} m={m} />
                    ))}
                  </td>
                  <td className="px-5 py-2.5">
                    {s === "solomon" ? (
                      <span className="text-xs text-muted-foreground">Integral color only; pair with a Brickform release</span>
                    ) : (
                      r.releaseMatches[s].map((m) => <MatchLine key={m.chip.code + m.chip.name} m={m} />)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-5 py-3 border-t border-border text-xs text-muted-foreground">
            * Made to order. Swatches are screen approximations; confirm with a physical sample.
          </p>
        </div>

        {r.alternatives.length > 0 && (
          <div className="rounded-2xl border border-border p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              {r.alternativesAreUpgrades ? "Better-matching documented combinations" : "Documented variations that also work"}
            </p>
            <div className="grid sm:grid-cols-2 gap-4" data-testid="alternatives">
              {r.alternatives.map((a, i) => (
                <div key={i} className="space-y-2">
                  <StampedSwatch
                    id={`sc-alt${i}`}
                    base={a.combo.base.hex}
                    release={a.combo.release.hex}
                    pattern={inputs.pattern}
                    texture={pat.texture}
                    label={`${chipLabel(a.combo.base)} with ${chipLabel(a.combo.release)} release`}
                    className="block w-full aspect-[8/5] rounded-lg"
                  />
                  <p className="text-sm text-foreground">
                    {chipLabel(a.combo.base)} + {chipLabel(a.combo.release)} release
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {VERDICT_LABELS[a.evaluation.verdict]} ({a.evaluation.score}/100) · {a.combo.patternName} ({a.combo.source.label.startsWith("SikaStamp") ? "Butterfield" : a.combo.source.label.split(":")[0]})
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <Link to="/tools/stamped-concrete-vs-pavers-cost-calculator" className="inline-block text-sm font-semibold text-primary hover:underline">
          Price it: stamped concrete vs pavers for your size →
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={onCopy} className="rounded-pill border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
            {copied ? "Copied" : "Copy result"}
          </button>
          <p className="text-xs text-muted-foreground">
            Based on Brickform, Butterfield, Increte and Solomon Colors charts checked in {CURRENT_YEAR} and tested solar reflectance (Solomon, LBNL, EPA). <Link to="/methodology" className="underline">See methodology</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
