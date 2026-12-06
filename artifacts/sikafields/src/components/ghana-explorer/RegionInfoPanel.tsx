import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "wouter";
import { MapPin, Sprout, Radar, Layers, ArrowUpRight, CircleDashed } from "lucide-react";
import { fmtHa, fmtInt } from "@/data/projectDistribution";
import { STANDARD_META, type GhanaRegion } from "./data";

interface RegionInfoPanelProps {
  region: GhanaRegion | null;
}

const STATUS_LABEL = {
  complete: "All districts reported",
  partial: "Partial figures",
  awaiting: "Awaiting update",
  pipeline: "Pipeline pending",
} as const;

export default function RegionInfoPanel({ region }: RegionInfoPanelProps) {
  const reduce = useReducedMotion();
  const s = region?.summary;
  return (
    <div
      className="relative rounded-3xl border border-border/60 bg-white/60 dark:bg-white/5 backdrop-blur-xl shadow-lg p-6 md:p-7 min-h-[360px] overflow-hidden"
      aria-live="polite"
      data-testid="panel-region-info"
    >
      <AnimatePresence mode="wait">
        {!region ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
            className="h-full flex flex-col items-center justify-center text-center py-16"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <p className="text-foreground font-semibold mb-1">Select a region to see its programmes and mapping figures.</p>
            <p className="text-sm text-muted-foreground max-w-xs">
              Seven regions carry SikaFields programmes. Figures are summed from the reported district rows only.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key={region.id}
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -12 }}
            transition={{ duration: reduce ? 0 : 0.3 }}
          >
            <div className="flex items-center justify-between mb-1 gap-2">
              <span
                className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full text-white"
                style={{ backgroundColor: STANDARD_META[region.standard].color }}
              >
                <Layers className="w-3 h-3" /> {STANDARD_META[region.standard].shortLabel}
              </span>
              <span
                className={
                  region.status === "Field mapping"
                    ? "text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full"
                    : "text-xs font-semibold text-muted-foreground bg-muted px-2.5 py-1 rounded-full"
                }
                data-testid="status-region"
              >
                {region.status}
              </span>
            </div>

            <h4 className="text-2xl font-display font-bold text-foreground mt-3 mb-1">{region.name} Region</h4>
            <p className="text-sm text-muted-foreground mb-5">{STANDARD_META[region.standard].label}</p>

            {!s ? (
              <div className="rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground leading-relaxed">
                No SikaFields programme is listed for this region in the current portfolio, so no figures are shown.
              </div>
            ) : (
              <>
                {s.farms !== null ? (
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {[
                      { v: fmtInt(s.farms), l: "Farms mapped" },
                      { v: fmtInt(s.farmers ?? 0), l: "Farmers" },
                      { v: fmtHa(s.hectares ?? 0), l: "Hectares mapped" },
                    ].map((x) => (
                      <div key={x.l} className="rounded-xl bg-muted/60 p-3">
                        <p className="text-base md:text-lg font-bold text-foreground tabular-nums leading-tight">{x.v}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{x.l}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 mb-2 text-sm text-muted-foreground">
                    <CircleDashed className="w-4 h-4 mt-0.5 shrink-0" />
                    Mapping figures not yet reported.
                  </div>
                )}
                <p className="text-xs text-muted-foreground mb-5">
                  <span className="font-semibold text-foreground">{STATUS_LABEL[s.dataStatus]}.</span>{" "}
                  {s.districtsReported} of {s.districtsInScope} districts reported. {s.dataStatus === "partial" || s.dataStatus === "awaiting" || s.dataStatus === "pipeline" ? s.note : ""}
                </p>

                <div className="space-y-4">
                  {region.programmes && (
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-bold text-foreground mb-2">
                        <Layers className="w-3.5 h-3.5 text-primary" /> Programmes
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {region.programmes.map((p) => (
                          <span key={p} className="text-xs font-medium bg-primary/10 text-primary px-2.5 py-1 rounded-full">{p}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-bold text-foreground mb-2">
                      <Sprout className="w-3.5 h-3.5 text-primary" /> Activities
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {region.activities.map((a) => (
                        <span key={a} className="text-xs font-medium bg-secondary/15 text-secondary-foreground px-2.5 py-1 rounded-full">{a}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-bold text-foreground mb-2">
                      <Radar className="w-3.5 h-3.5 text-accent" /> Field data
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {region.monitoring.map((m) => (
                        <span key={m} className="text-xs font-medium bg-accent/10 text-accent px-2.5 py-1 rounded-full">{m}</span>
                      ))}
                    </div>
                  </div>
                  {region.districts && region.districts.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-foreground mb-2">Districts in scope</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{region.districts.join(", ")}</p>
                    </div>
                  )}
                </div>

                <Link
                  href="/how-it-works/project-distribution#districts"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary rounded-md hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  data-testid="link-region-districts"
                >
                  See district rows <ArrowUpRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
