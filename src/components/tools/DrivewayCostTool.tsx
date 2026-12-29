import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  calculateDriveway,
  DRIVE_CLIMATES,
  DRIVE_DEFAULT_INPUTS,
  DRIVE_EXISTING,
  DRIVE_HORIZONS,
  DRIVE_REGIONS,
  DRIVE_UPKEEP_MODES,
  DRIVE_PARAM_KEYS,
  driveInputsFromParams,
  driveParamsFromInputs,
  type DriveInputs,
} from "@/lib/tools/driveway";
import { money } from "@/lib/format";
import { track } from "@/lib/track";
import { replaceToolParams } from "@/lib/tools/url";
import { NumberInput } from "./NumberInput";
import type { ToolConfig } from "@/content/types";
import { drivewayCopy, driveUi, driveCopyText, driveMoneyRange as moneyRange, FT_PER_M, SQFT_PER_M2, paverHandoffHref } from "@/content/tools/driveway-cost-calculator";

const selectCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring";

/** Chart segment colors: categorical slots 1–3 of the dataviz reference palette (upfront, upkeep, replacement). */
const SEG = ["#257de0", "#f47230", "#00b894"] as const;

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

export function DrivewayCostTool({ config }: { config: ToolConfig }) {
  const c = drivewayCopy.ui;
  const defaults = useMemo(() => ({ ...DRIVE_DEFAULT_INPUTS, ...config.driveDefaults }), [config]);
  const [inputs, setInputs] = useState<DriveInputs>(defaults);
  const [metric, setMetric] = useState(false);
  const [copied, setCopied] = useState(false);
  const mounted = useRef(false);
  const tracked = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputs(driveInputsFromParams(new URLSearchParams(window.location.search), defaults));
    mounted.current = true;
  }, [defaults]);

  useEffect(() => {
    if (!mounted.current) return;
    replaceToolParams(DRIVE_PARAM_KEYS, driveParamsFromInputs(inputs, defaults));
  }, [inputs, defaults]);

  const set = (p: Partial<DriveInputs>) => {
    setInputs((prev) => ({ ...prev, ...p }));
    if (!tracked.current) {
      tracked.current = true;
      track("tool_calculate", { tool: config.slug });
    }
  };

  const r = useMemo(() => calculateDriveway(inputs), [inputs]);
  const ui = useMemo(() => driveUi(r, inputs, metric), [r, inputs, metric]);
  const toDisplay = (ft: number) => (metric ? Math.round((ft / FT_PER_M) * 100) / 100 : ft);
  const fromDisplay = (v: number) => (metric ? Math.round(v * FT_PER_M * 100) / 100 : v);

  const onCopy = async () => {
    const text = driveCopyText(r, inputs, window.location.href, metric);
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

  const maxLifetime = Math.max(1, ...r.rows.map((m) => m.lifetime.typical));
  const marks = [0, ...[5, 10, 15, 20, 25, 30].filter((y) => y <= inputs.years)];

  return (
    <section aria-label={config.h1} className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start">
      <div className="rounded-2xl border border-border bg-muted/30 p-5 md:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-foreground">{c.projectHeading}</h2>
          <div className="inline-flex rounded-pill border border-border p-0.5 text-xs" role="group">
            {[false, true].map((m) => (
              <button
                key={String(m)}
                type="button"
                aria-pressed={metric === m}
                onClick={() => setMetric(m)}
                className={`px-3 py-1 rounded-pill ${metric === m ? "bg-foreground text-background" : "text-muted-foreground"}`}
              >
                {m ? c.units.metric : c.units.imperial}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(["length", "width"] as const).map((k) => (
            <Field key={k} label={`${c.inputs[k]} (${metric ? "m" : "ft"})`} htmlFor={`drive-${k}`}>
              <NumberInput id={`drive-${k}`} value={toDisplay(inputs[k])} onValue={(n) => set({ [k]: fromDisplay(n) } as Partial<DriveInputs>)} className={selectCls} />
            </Field>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label={c.inputs.climate} htmlFor="drive-climate">
            <Select id="drive-climate" value={inputs.climate} onChange={(v) => set({ climate: v })} options={DRIVE_CLIMATES.map((cl) => [cl, c.climateOptions[cl]])} />
          </Field>
          <Field label={c.inputs.region} htmlFor="drive-region">
            <Select id="drive-region" value={inputs.region} onChange={(v) => set({ region: v })} options={DRIVE_REGIONS.map((rg) => [rg, c.regionOptions[rg]])} />
          </Field>
          <Field label={c.inputs.years} htmlFor="drive-years">
            <Select
              id="drive-years"
              value={String(inputs.years) as `${DriveInputs["years"]}`}
              onChange={(v) => set({ years: Number(v) as DriveInputs["years"] })}
              options={DRIVE_HORIZONS.map((y) => [String(y) as `${DriveInputs["years"]}`, ui.yearsOption(y)])}
            />
          </Field>
          <Field label={c.inputs.existing} htmlFor="drive-existing">
            <Select id="drive-existing" value={inputs.existing} onChange={(v) => set({ existing: v })} options={DRIVE_EXISTING.map((e) => [e, c.existingOptions[e]])} />
          </Field>
          <Field label={c.inputs.upkeep} htmlFor="drive-upkeep">
            <Select id="drive-upkeep" value={inputs.upkeep} onChange={(v) => set({ upkeep: v })} options={DRIVE_UPKEEP_MODES.map((m) => [m, c.upkeepOptions[m]])} />
          </Field>
        </div>
        <p className="text-xs text-muted-foreground">{c.upkeepHint}</p>
        <p className="text-xs text-muted-foreground">{c.climateHints[inputs.climate]}</p>
        <button
          type="button"
          onClick={() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="lg:hidden w-full rounded-pill py-2.5 text-sm font-semibold text-[#2d2a26]"
          style={{ background: "linear-gradient(135deg,#90d1bf,#9dde90)" }}
        >
          {c.calculate}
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

      <div ref={resultRef} className="space-y-4 scroll-mt-24 min-w-0" aria-live="polite">
        <div className="rounded-2xl bg-[#2d2a26] text-[#faf8f5] p-6 md:p-7">
          <p className="text-xs uppercase tracking-wide text-[#faf8f5]/60">{ui.eyebrow}</p>
          {r.area > 0 ? (
            <>
              <p className="text-2xl md:text-3xl font-bold mt-2 break-words" data-testid="primary-result">
                {ui.primary}
              </p>
              {ui.secondary && <p className="text-sm text-[#faf8f5]/80 mt-2">{ui.secondary}</p>}
              <p className="text-sm text-[#faf8f5]/80 mt-1">{ui.paved}</p>
              {ui.tearOut && <p className="text-xs text-[#faf8f5]/60 mt-2" data-testid="tear-out">{ui.tearOut}</p>}
            </>
          ) : (
            <p className="text-lg mt-2">{c.result.empty}</p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-muted/30 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">{c.verdict.heading}</p>
          <p className="text-sm text-foreground" data-testid="verdict">{ui.verdict}</p>
        </div>

        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-3 bg-muted/40 text-sm font-semibold text-foreground">{c.compareTable.heading}</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="compare">
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th className="px-4 py-2 text-left font-medium">{c.compareTable.material}</th>
                  <th className="px-3 py-2 text-right font-medium hidden sm:table-cell">{c.compareTable.perSqft}</th>
                  <th className="px-3 py-2 text-right font-medium">{c.compareTable.upfront}</th>
                  <th className="px-4 py-2 text-right font-medium">{ui.lifetimeHeader}</th>
                  <th className="px-4 py-2 text-right font-medium hidden sm:table-cell">{c.compareTable.life}</th>
                </tr>
              </thead>
              <tbody>
                {r.rows.map((m) => (
                  <tr key={m.id} data-material={m.id} className={`border-t border-border ${m.id === r.cheapestLifetime ? "bg-primary/10" : ""}`}>
                    <td className="px-4 py-2.5">
                      <span className="font-medium text-foreground">{c.materials[m.id].label}</span>
                      <span className="block text-xs text-muted-foreground sm:hidden">{ui.lifeText(m)}</span>
                      {!m.ranked && <span className="block text-xs text-muted-foreground" data-testid="not-ranked">{c.compareTable.notRanked}</span>}
                    </td>
                    <td className="px-3 py-2.5 text-right text-muted-foreground whitespace-nowrap hidden sm:table-cell">{ui.rate(m.perSqft)}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">{moneyRange(m.upfront)}</td>
                    <td className="px-4 py-2.5 text-right font-medium whitespace-nowrap">{moneyRange(m.lifetime)}</td>
                    <td className="px-4 py-2.5 text-right text-muted-foreground whitespace-nowrap hidden sm:table-cell">{ui.lifeText(m)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 border-t border-border text-xs text-muted-foreground" dangerouslySetInnerHTML={{ __html: ui.slabcalcNote }} />
        </div>

        <figure className="rounded-2xl border border-border p-5" aria-label={ui.chartHeading}>
          <figcaption className="text-sm font-semibold text-foreground mb-3">{ui.chartHeading}</figcaption>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mb-3 text-xs text-muted-foreground">
            {[c.chart.upfront, c.chart.upkeep, c.chart.replace].map((l, i) => (
              <span key={l} className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: SEG[i] }} />
                {l}
              </span>
            ))}
          </div>
          <ul className="space-y-2.5">
            {r.rows.map((m) => {
              const replace = m.events.find((e) => e.key === "replace")?.total.typical ?? 0;
              const parts = [m.upfront.typical, m.lifetime.typical - m.upfront.typical - replace, replace];
              return (
                <li key={m.id} className="text-xs">
                  <div className="flex justify-between gap-2 mb-1">
                    <span className="text-foreground">{c.materials[m.id].label}</span>
                    <span className="text-foreground font-medium whitespace-nowrap">{money(m.lifetime.typical)}</span>
                  </div>
                  <div className="flex h-2.5 gap-[2px]" style={{ width: `${Math.max(2, (m.lifetime.typical / maxLifetime) * 100)}%` }}>
                    {parts.map((v, i) =>
                      v > 0 ? (
                        <span
                          key={i}
                          title={`${[c.chart.upfront, c.chart.upkeep, c.chart.replace][i]}: ${money(v)}`}
                          className={`h-full ${i === 0 ? "rounded-l" : ""} ${i === parts.length - 1 || parts.slice(i + 1).every((x) => x <= 0) ? "rounded-r" : ""}`}
                          style={{ flexGrow: v, flexBasis: 0, background: SEG[i] }}
                        />
                      ) : null,
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">{c.chart.note}</p>
        </figure>

        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-3 bg-muted/40 text-sm font-semibold text-foreground">{c.running.heading}</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground">
                  <th className="px-4 py-2 text-left font-medium">{c.running.material}</th>
                  {marks.map((y) => (
                    <th key={y} className="px-3 py-2 text-right font-medium whitespace-nowrap">
                      {y === 0 ? c.running.install : ui.yearLabel(y)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {r.rows.map((m) => (
                  <tr key={m.id} className="border-t border-border">
                    <td className="px-4 py-2">{c.materials[m.id].label}</td>
                    {marks.map((y) => {
                      const best = Math.min(...r.rows.map((x) => x.cumulative[y]));
                      return (
                        <td key={y} className={`px-3 py-2 text-right whitespace-nowrap ${m.cumulative[y] === best ? "font-semibold" : ""}`}>
                          {money(m.cumulative[y])}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <details className="rounded-2xl border border-border">
          <summary className="px-5 py-3 text-sm font-semibold text-foreground cursor-pointer">{ui.breakdownHeading}</summary>
          <div className="px-5 pb-4 space-y-3 text-sm">
            {r.rows.map((m) => (
              <div key={m.id}>
                <p className="font-medium text-foreground">
                  {c.materials[m.id].label}: {moneyRange({ low: m.lifetime.low - m.upfront.low, typical: m.lifetime.typical - m.upfront.typical, high: m.lifetime.high - m.upfront.high })}
                </p>
                <p className="text-xs text-muted-foreground">{ui.note(m)}</p>
                <ul className="mt-1 space-y-0.5 text-foreground/80">
                  {ui.eventLines(m).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>

        <Link to={paverHandoffHref(inputs)} className="inline-block text-sm font-semibold text-primary hover:underline">
          {c.cta}
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={onCopy} className="rounded-pill border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
            {copied ? "Copied" : "Copy result"}
          </button>
          <p className="text-xs text-muted-foreground" dangerouslySetInnerHTML={{ __html: ui.dataBasis }} />
        </div>
      </div>
    </section>
  );
}
