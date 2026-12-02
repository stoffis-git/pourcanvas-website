import { Link } from "react-router-dom";
import { paverCalculator } from "@/content/tools/paver-calculator";
import { pavingAt } from "@/content/tools/_shared";
import { num } from "@/lib/format";
import { PAVER_SIZES } from "@/lib/tools/data/paving";
import { DEFAULT_INPUTS } from "@/lib/tools/paving";

const inputs = { ...DEFAULT_INPUTS, ...paverCalculator.pavingDefaults };
const d = pavingAt(inputs);
const size = PAVER_SIZES.find((p) => p.id === inputs.paverSize)!.label;

/** Featured first card for /tools/paver-calculator on the homepage and the tools hub (exact anchor "Paver Calculator"). */
export const FeaturedPaverCard = ({ headingTag: H = "h3" }: { headingTag?: "h2" | "h3" }) => (
  <div className="relative mb-8 rounded-2xl border-2 border-primary bg-muted/20 p-6 md:p-8 hover:bg-muted/40 transition-colors">
    <H className="text-2xl md:text-3xl font-display font-bold text-foreground mb-2">
      <Link to="/tools/paver-calculator" className="after:absolute after:inset-0">Paver Calculator</Link>
    </H>
    <p className="text-base md:text-lg font-body text-foreground/80 mb-1">
      How many pavers do you need? A {inputs.length}×{inputs.width} patio takes <strong>{num(d.paverCount)} pavers</strong> of {size}, with {Math.round(d.wastePct * 100)}% extra for cuts.
    </p>
    <p className="text-sm text-muted-foreground">{paverCalculator.summary}</p>
  </div>
);
