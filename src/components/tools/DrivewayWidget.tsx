import { useState } from "react";
import { Link } from "react-router-dom";
import { NumberInput } from "./NumberInput";
import { track } from "@/lib/track";
import type { ToolWidgetRef } from "@/content/types";
import { DRIVE_DEFAULT_INPUTS, driveParamsFromInputs } from "@/lib/tools/driveway";
import { drivewayCopy, widgetTeaser } from "@/content/tools/driveway-cost-calculator";

const inputCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring";

/** Lean driveway cost widget: length + width, teaser = cheapest upfront and over the default horizon, same-tab hand-off. */
export function DrivewayWidget({ widget, source }: { widget: ToolWidgetRef; source: string }) {
  const w = drivewayCopy.widget;
  const [size, setSize] = useState({ length: DRIVE_DEFAULT_INPUTS.length, width: DRIVE_DEFAULT_INPUTS.width });
  const [done, setDone] = useState(false);
  const params = driveParamsFromInputs({ ...DRIVE_DEFAULT_INPUTS, ...size }, DRIVE_DEFAULT_INPUTS);
  params.set("l", String(size.length));
  params.set("w", String(size.width));
  const href = `/tools/${widget.tool}?${params}`;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setDone(true);
    track("widget_submit", { tool: widget.tool, source });
  };

  return (
    <aside className="my-10 rounded-2xl border border-border bg-muted/30 p-5 md:p-6" aria-label={widget.heading}>
      <p className="text-base font-semibold text-foreground mb-4">{widget.heading}</p>
      <form onSubmit={submit} className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
        {(["length", "width"] as const).map((k) => (
          <label key={k} className="space-y-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <span>{w[k]}</span>
            <NumberInput
              value={size[k]}
              onValue={(n) => {
                setSize((p) => ({ ...p, [k]: n }));
                setDone(false);
              }}
              className={inputCls}
            />
          </label>
        ))}
        <button
          type="submit"
          className="col-span-2 sm:col-span-1 rounded-pill px-5 py-2.5 text-sm font-semibold text-[#2d2a26]"
          style={{ background: "linear-gradient(135deg,#90d1bf,#9dde90)" }}
        >
          {w.submit}
        </button>
      </form>
      {done && (
        <div className="mt-4 rounded-xl bg-background border border-border px-4 py-3" aria-live="polite">
          <p className="text-sm font-medium text-foreground">{widgetTeaser(size)}</p>
          <Link to={href} onClick={() => track("widget_handoff", { tool: widget.tool, source })} className="inline-block mt-2 text-sm font-semibold text-primary hover:underline">
            {w.handoff}
          </Link>
        </div>
      )}
    </aside>
  );
}
