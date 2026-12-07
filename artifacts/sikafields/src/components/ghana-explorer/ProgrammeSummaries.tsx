import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { PROGRAMMES, PORTFOLIO, STANDARD_COLORS, fmtHa, fmtInt } from "@/data/projectDistribution";

export default function ProgrammeSummaries() {
  return (
    <div className="mb-14">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <h4 className="text-2xl md:text-3xl font-display font-bold text-foreground">Three programmes, two standards</h4>
          <p className="text-muted-foreground mt-2">
            {PORTFOLIO.programmes} programmes across {PORTFOLIO.regions} regions and {PORTFOLIO.districtsInScope} districts in scope.
            Not every district has been mapped yet, and the targets below are development targets, not achieved area.
          </p>
        </div>
        <Link
          href="/how-it-works/project-distribution"
          className="group inline-flex items-center gap-2 self-start md:self-auto rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          data-testid="link-full-distribution"
        >
          Full project distribution
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
        </Link>
      </div>

      <div className="grid md:grid-cols-[1.05fr_0.9fr_1.15fr] gap-4">
        {PROGRAMMES.map((p) => {
          const pct = p.totals.hectares !== null ? (p.totals.hectares / p.targetHa) * 100 : 0;
          return (
            <Link
              key={p.id}
              href={`/how-it-works/project-distribution#${p.id}`}
              className="group relative rounded-2xl border border-border bg-background p-5 transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              data-testid={`card-programme-${p.id}`}
            >
              <span className="absolute left-0 top-5 bottom-5 w-1 rounded-r" style={{ backgroundColor: STANDARD_COLORS[p.standard] }} aria-hidden />
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display text-xl font-bold text-foreground">{p.acronym}</p>
                <p className="text-xs font-semibold text-muted-foreground">{p.standardName} {p.methodology}</p>
              </div>
              <p className="text-sm text-foreground/80 mt-1 leading-snug">{p.name}</p>
              <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{p.summary}</p>

              <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                <div><dt className="text-muted-foreground">Farms</dt><dd className="font-semibold tabular-nums text-foreground">{p.totals.farms !== null ? fmtInt(p.totals.farms) : "Pending"}</dd></div>
                <div><dt className="text-muted-foreground">Farmers</dt><dd className="font-semibold tabular-nums text-foreground">{p.totals.farmers !== null ? fmtInt(p.totals.farmers) : "Pending"}</dd></div>
                <div><dt className="text-muted-foreground">Mapped ha</dt><dd className="font-semibold tabular-nums text-foreground">{p.totals.hectares !== null ? fmtHa(p.totals.hectares) : "Pending"}</dd></div>
              </dl>

              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                  <span>{p.status}</span>
                  <span className="tabular-nums">Target {fmtInt(p.targetHa)} ha</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden" aria-hidden>
                  <div className="h-full rounded-full" style={{ width: `${Math.max(pct, 0)}%`, backgroundColor: STANDARD_COLORS[p.standard] }} />
                </div>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">{p.regions.join(", ")} &middot; {p.districts.length} districts</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
