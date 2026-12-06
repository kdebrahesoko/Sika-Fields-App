import { CircleDashed, Info } from "lucide-react";
import { STANDARD_COLORS, fmtHa, fmtInt, type Programme } from "@/data/projectDistribution";

export default function ProgrammeSection({ p, index }: { p: Programme; index: number }) {
  const color = STANDARD_COLORS[p.standard];
  const mappedPct = p.totals.hectares !== null ? (p.totals.hectares / p.targetHa) * 100 : null;
  const hasFigures = p.districts.some((d) => d.farms !== null);

  return (
    <article id={p.id} className="scroll-mt-24 border-t border-border pt-12 md:pt-16" data-testid={`section-programme-${p.id}`}>
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14">
        {/* Left: identity */}
        <div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="font-display font-bold text-foreground tabular-nums">Programme {index + 1} of 3</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <h3 className="mt-5 font-display text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">{p.acronym}</h3>
          <p className="mt-2 text-lg text-foreground/80">{p.name}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full px-3 py-1 text-white" style={{ backgroundColor: color }}>{p.standardName}</span>
            <span className="rounded-full border border-border px-3 py-1 text-foreground">{p.methodologyFull}</span>
            <span className={p.status === "Field mapping" ? "rounded-full bg-primary/10 text-primary px-3 py-1" : "rounded-full bg-secondary/15 text-secondary-foreground px-3 py-1"}>
              {p.status}
            </span>
          </div>
          <p className="mt-6 text-muted-foreground leading-relaxed">{p.summary}</p>

          <div className="mt-8 rounded-2xl bg-muted/60 p-5">
            <div className="flex items-baseline justify-between">
              <p className="text-sm text-muted-foreground">Development target</p>
              <p className="font-display text-2xl font-bold tabular-nums text-foreground">{fmtInt(p.targetHa)} ha</p>
            </div>
            {p.regionalTargets && (
              <ul className="mt-3 space-y-1 text-sm">
                {p.regionalTargets.map((r) => (
                  <li key={r.region} className="flex justify-between text-foreground/80">
                    <span>{r.region} (indicative)</span><span className="tabular-nums">{fmtInt(r.ha)} ha</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4">
              <div className="h-2 rounded-full bg-background overflow-hidden" aria-hidden>
                {mappedPct !== null && <div className="h-full rounded-full" style={{ width: `${mappedPct}%`, backgroundColor: color }} />}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {mappedPct !== null
                  ? `${fmtHa(p.totals.hectares!)} ha mapped so far against the target. The target has not been reached.`
                  : "Mapping figures pending. Nothing is drawn here because no area has been reported, not because it is zero."}
              </p>
            </div>
            {p.targetNote && <p className="mt-3 text-xs text-muted-foreground">{p.targetNote}</p>}
          </div>

          <div className="mt-8">
            <p className="text-sm font-semibold text-foreground mb-3">What it aims to do</p>
            <ul className="space-y-2">
              {p.aims.map((a) => (
                <li key={a} className="flex gap-3 text-sm text-foreground/80">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />{a}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: district ledger */}
        <div>
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { l: "Farms mapped", v: p.totals.farms !== null ? fmtInt(p.totals.farms) : null },
              { l: "Farmers registered", v: p.totals.farmers !== null ? fmtInt(p.totals.farmers) : null },
              { l: "Hectares mapped", v: p.totals.hectares !== null ? fmtHa(p.totals.hectares) : null },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl border border-border bg-card p-4">
                <p className={s.v ? "font-display text-xl md:text-2xl font-bold tabular-nums text-foreground" : "font-display text-xl font-semibold text-muted-foreground"}>
                  {s.v ?? "Pending"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{s.l}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">{p.acronym} district-level farm mapping</caption>
                <thead className="bg-muted/50 text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="text-left font-semibold px-4 py-3">Region</th>
                    <th scope="col" className="text-left font-semibold px-4 py-3">District</th>
                    {hasFigures && <>
                      <th scope="col" className="text-right font-semibold px-4 py-3">Farms</th>
                      <th scope="col" className="text-right font-semibold px-4 py-3">Farmers</th>
                      <th scope="col" className="text-right font-semibold px-4 py-3">Area (ha)</th>
                    </>}
                    {!hasFigures && <th scope="col" className="text-right font-semibold px-4 py-3">Mapping</th>}
                  </tr>
                </thead>
                <tbody>
                  {p.districts.map((d) => {
                    const isPending = d.farms === null;
                    return (
                      <tr key={d.district} className="border-t border-border/70 transition-colors hover:bg-primary/[0.04]" data-testid={`row-district-${p.id}-${d.district.toLowerCase().replace(/\s+/g, "-")}`}>
                        <td className="px-4 py-2.5 text-muted-foreground">{d.region}</td>
                        <td className="px-4 py-2.5 font-medium text-foreground">{d.district}</td>
                        {hasFigures ? (
                          isPending ? (
                            <td colSpan={3} className="px-4 py-2.5 text-right">
                              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><CircleDashed className="h-3.5 w-3.5" />Awaiting figures</span>
                            </td>
                          ) : (
                            <>
                              <td className="px-4 py-2.5 text-right tabular-nums">{fmtInt(d.farms!)}</td>
                              <td className="px-4 py-2.5 text-right tabular-nums">{fmtInt(d.farmers!)}</td>
                              <td className="px-4 py-2.5 text-right tabular-nums">{fmtHa(d.hectares!)}</td>
                            </>
                          )
                        ) : (
                          <td className="px-4 py-2.5 text-right">
                            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><CircleDashed className="h-3.5 w-3.5" />Pipeline</span>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
                {hasFigures && (
                  <tfoot className="border-t-2 border-border bg-muted/40 font-semibold">
                    <tr>
                      <td className="px-4 py-3" colSpan={2}>Reported total</td>
                      <td className="px-4 py-3 text-right tabular-nums">{fmtInt(p.totals.farms!)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{fmtInt(p.totals.farmers!)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{fmtHa(p.totals.hectares!)}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
          <p className="mt-3 flex gap-2 text-xs text-muted-foreground leading-relaxed">
            <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />{p.pendingNote}
          </p>

          {p.priorities && (
            <div className="mt-8">
              <p className="text-sm font-semibold text-foreground mb-3">Current development priorities</p>
              <ol className="grid sm:grid-cols-2 gap-2">
                {p.priorities.map((x, i) => (
                  <li key={x} className="flex gap-3 rounded-xl border border-border bg-card p-3 text-sm text-foreground/80">
                    <span className="font-display font-bold tabular-nums" style={{ color }}>{i + 1}</span>{x}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
