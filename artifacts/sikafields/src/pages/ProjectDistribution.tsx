import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, CircleDashed, Menu, X, ShieldAlert } from "lucide-react";
import {
  AREA_LADDER, MRV_FRAMEWORK, PORTFOLIO, PROGRAMMES, REGION_SUMMARIES, STANDARD_COLORS, TECH_PLATFORM,
  fmtHa, fmtInt,
} from "@/data/projectDistribution";
import ProgrammeSection from "@/components/project-distribution/ProgrammeSection";
import FieldGallery, { FIELD_PHOTOS } from "@/components/project-distribution/FieldGallery";
import { usePageMeta } from "@/hooks/usePageMeta";
import { cn } from "@/lib/utils";

const base = import.meta.env.BASE_URL;
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const REGION_STATUS_TEXT = {
  complete: "Complete",
  partial: "Partial",
  awaiting: "Awaiting update",
  pipeline: "Pipeline pending",
} as const;

const REPORTED_IMPACT = [
  { value: "2.5M+", label: "Trees planted" },
  { value: "10,000+", label: "Farmers empowered" },
  { value: "500K+", label: "CO₂ removed (tons)" },
  { value: "200+", label: "Communities impacted" },
];

function Header() {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/", label: "Home" },
    { href: "/#how-it-works", label: "How it works overview" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className={cn("flex items-center gap-2 rounded-md", focusRing)} data-testid="link-logo">
          <img
            src={`${base}sikafields-logo-dark.png`}
            alt="SikaFields"
            width={2048}
            height={547}
            className="h-8 w-auto object-contain"
          />
        </Link>
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium" aria-label="Page">
          {links.map((l) =>
            l.href.includes("#") ? (
              <a key={l.href} href={`${base.replace(/\/$/, "")}${l.href}`} className={cn("rounded-full px-4 py-2 text-foreground/80 hover:bg-muted hover:text-primary transition-colors", focusRing)} data-testid="link-header-overview">{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} className={cn("rounded-full px-4 py-2 text-foreground/80 hover:bg-muted hover:text-primary transition-colors", focusRing, l.href === "/contact" && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground ml-2")} data-testid={`link-header-${l.label.toLowerCase()}`}>{l.label}</Link>
            ),
          )}
        </nav>
        <button type="button" className={cn("md:hidden rounded-lg p-2 hover:bg-muted", focusRing)} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Toggle menu" data-testid="button-mobile-menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="md:hidden border-t border-border bg-background px-4 py-3 flex flex-col" aria-label="Page mobile">
          {links.map((l) =>
            l.href.includes("#") ? (
              <a key={l.href} href={`${base.replace(/\/$/, "")}${l.href}`} className={cn("rounded-xl p-3 hover:bg-muted", focusRing)}>{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} className={cn("rounded-xl p-3 hover:bg-muted", focusRing)} onClick={() => setOpen(false)}>{l.label}</Link>
            ),
          )}
        </nav>
      )}
    </header>
  );
}

export default function ProjectDistributionPage() {
  const reduce = useReducedMotion();
  usePageMeta({
    title: "Distribution of SikaFields Carbon Projects | SikaFields",
    description:
      "Three carbon programmes, two standards, seven Ghanaian regions. District-level farm mapping for SAMS, GSRAM and MGSSAMS, with pending figures shown openly.",
    image: `${window.location.origin}${base}project-distribution/field-01.webp`,
  });

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) {
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  const fade = (delay = 0) => ({
    initial: { opacity: 0, y: reduce ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  const maxTarget = Math.max(...PROGRAMMES.map((p) => p.targetHa));

  return (
    <div className="min-h-[100dvh] bg-background">
      <Header />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-16 pb-14 grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 items-end">
            <div>
              <motion.div {...fade(0)}>
                <a href={`${base.replace(/\/$/, "")}/#how-it-works`} className={cn("inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary rounded-md transition-colors", focusRing)} data-testid="link-back-overview">
                  <ArrowLeft className="h-4 w-4" /> How SikaFields works
                </a>
              </motion.div>
              <motion.h1 {...fade(0.05)} className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.05]">
                Distribution of SikaFields Carbon Projects
              </motion.h1>
              <motion.p {...fade(0.12)} className="mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">
                Where each programme operates, which standard it follows, and exactly how much has been mapped on the ground so far. Where a district has not reported yet, we say so instead of filling the gap.
              </motion.p>
            </div>
            <motion.figure {...fade(0.18)} className="relative">
              <img src={FIELD_PHOTOS[0].src} alt={FIELD_PHOTOS[0].alt} className="w-full aspect-[4/3] object-cover rounded-[28px] shadow-xl shadow-primary/10" fetchPriority="high" />
              <figcaption className="mt-3 text-xs text-muted-foreground">{FIELD_PHOTOS[0].caption}</figcaption>
            </motion.figure>
          </div>

          {/* Portfolio ledger */}
          <div className="border-y border-border bg-card">
            <dl className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 divide-border">
              {[
                { v: `${fmtInt(PORTFOLIO.targetHa)}`, u: "ha", l: "Combined development target" },
                { v: fmtInt(PORTFOLIO.farms), l: "Farms mapped" },
                { v: fmtInt(PORTFOLIO.farmers), l: "Farmers registered" },
                { v: fmtHa(PORTFOLIO.mappedHa), u: "ha", l: "Combined mapped area" },
                { v: String(PORTFOLIO.programmes), l: "Programmes" },
                { v: String(PORTFOLIO.standards), l: "Carbon standards" },
                { v: String(PORTFOLIO.regions), l: "Distinct regions" },
                { v: String(PORTFOLIO.districtsInScope), l: "Districts in scope" },
              ].map((s, i) => (
                <div key={s.l} className={cn("min-w-0 py-6 px-3", i % 2 === 1 && "border-l", i >= 2 && "border-t md:border-t-0", i >= 4 && "md:border-t", i % 4 !== 0 && "md:border-l")} data-testid={`stat-portfolio-${i}`}>
                  <dd className="font-display text-2xl md:text-[1.7rem] font-bold tabular-nums text-foreground">
                    {s.v}{s.u && <span className="text-base font-semibold text-muted-foreground ml-1">{s.u}</span>}
                  </dd>
                  <dt className="text-xs text-muted-foreground mt-1">{s.l}</dt>
                </div>
              ))}
            </dl>
          </div>
          <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-xs text-muted-foreground">
            Combined mapping figures exclude GSRAM, whose farmer and land-mapping figures have not been provided yet. Bono hosts two programmes, so seven distinct regions are covered. Not all 31 districts have been mapped. These are portfolio development figures, not issued or verified carbon credits.
          </p>
        </section>

        {/* Company-reported impact, distinct from mapped project-level totals */}
        <section id="reported-impact" aria-labelledby="reported-impact-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <div className="rounded-[2rem] border border-primary/15 bg-primary/[0.035] p-6 sm:p-8 lg:p-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Reported cumulative impact</p>
              <h2 id="reported-impact-heading" className="mt-3 font-display text-2xl font-bold text-foreground sm:text-3xl">
                SikaFields impact across its work
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Company-reported achievements across the SikaFields portfolio, shown separately from the project mapping figures above.
              </p>
            </div>
            <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {REPORTED_IMPACT.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-border/80 bg-background/90 p-4 sm:p-5" data-testid={`stat-reported-impact-${stat.label.toLowerCase().replaceAll(" ", "-")}`}>
                  <dd className="font-display text-2xl font-bold tabular-nums tracking-tight text-primary sm:text-3xl">{stat.value}</dd>
                  <dt className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">{stat.label}</dt>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              These are reported cumulative impact figures, not district-level mapping totals. The carbon-removal figure is not a claim of independently verified removals or issued credits.
            </p>
          </div>
        </section>

        {/* Area ladder */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10">
            <div>
              <h2 className="font-display text-3xl font-bold text-foreground">Mapped is the first step, not the last</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                The reported mapping figures describe mapped area, while development targets describe planned coverage. Mapped land must pass further checks before it can contribute to issued carbon credits.
              </p>
            </div>
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {AREA_LADDER.map((a, i) => (
                <li key={a.term} className={cn("relative rounded-2xl border p-5", i === 0 ? "border-primary/40 bg-primary/[0.06]" : "border-dashed border-border bg-card")}>
                  <span className={cn("font-display text-sm font-bold tabular-nums", i === 0 ? "text-primary" : "text-muted-foreground")}>Stage {i + 1}</span>
                  <p className="mt-2 font-display font-semibold text-foreground">{a.term}</p>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{a.body}</p>
                  {i === 0 && <span className="mt-3 inline-block rounded-full bg-primary text-primary-foreground text-[11px] font-semibold px-2.5 py-0.5">Reported here</span>}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Structure */}
        <section className="bg-card border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <h2 className="font-display text-3xl font-bold text-foreground">Three programmes under two standards</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">Each programme has its own geography, methodology and carbon accounting. Jump to any one below.</p>
            <div className="mt-10 grid md:grid-cols-2 gap-6">
              {[
                { std: "Open Forest Protocol", items: PROGRAMMES.filter((p) => p.standard === "ofp") },
                { std: "Verra Verified Carbon Standard", items: PROGRAMMES.filter((p) => p.standard !== "ofp") },
              ].map((g) => (
                <div key={g.std} className="rounded-3xl border border-border bg-background p-6">
                  <p className="font-display text-lg font-bold text-foreground">{g.std}</p>
                  <div className="mt-4 space-y-3">
                    {g.items.map((p) => (
                      <a key={p.id} href={`#${p.id}`} className={cn("group flex items-center gap-4 rounded-2xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.03]", focusRing)} data-testid={`link-jump-${p.id}`}>
                        <span className="h-10 w-1.5 rounded-full" style={{ backgroundColor: STANDARD_COLORS[p.standard] }} />
                        <span className="flex-1">
                          <span className="block font-display font-bold text-foreground">{p.acronym} <span className="font-sans font-medium text-sm text-muted-foreground">{p.methodology}</span></span>
                          <span className="block text-sm text-muted-foreground">{p.intervention}</span>
                        </span>
                        <span className="hidden sm:block text-right text-xs text-muted-foreground">
                          <span className="block font-semibold text-foreground tabular-nums">{fmtInt(p.targetHa)} ha</span>target
                        </span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Programmes */}
        <section id="districts" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
          {PROGRAMMES.map((p, i) => <ProgrammeSection key={p.id} p={p} index={i} />)}
        </section>

        {/* Regional view */}
        <section id="regions" className="scroll-mt-20 bg-card border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold text-foreground">By region</h2>
              <p className="mt-3 text-muted-foreground">
                Sums of the reported district rows only. These are the same figures shown on the interactive map on the homepage.
              </p>
            </div>
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {REGION_SUMMARIES.map((r) => (
                <div key={r.region} className={cn("rounded-2xl border p-5 bg-background", r.farms === null ? "border-dashed border-border" : "border-border")} data-testid={`card-region-${r.region.toLowerCase().replace(/\s+/g, "-")}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-lg font-bold text-foreground">{r.region}</p>
                    <span className={cn("text-[11px] font-semibold rounded-full px-2 py-0.5 whitespace-nowrap", r.dataStatus === "complete" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                      {REGION_STATUS_TEXT[r.dataStatus]}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {r.programmes.map((id) => PROGRAMMES.find((p) => p.id === id)!.acronym).join(" and ")} &middot; {r.districtsReported} of {r.districtsInScope} districts reported
                  </p>
                  {r.farms !== null ? (
                    <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                      <div><dd className="font-semibold tabular-nums text-foreground text-sm">{fmtInt(r.farms)}</dd><dt className="text-muted-foreground">farms</dt></div>
                      <div><dd className="font-semibold tabular-nums text-foreground text-sm">{fmtInt(r.farmers!)}</dd><dt className="text-muted-foreground">farmers</dt></div>
                      <div><dd className="font-semibold tabular-nums text-foreground text-sm">{fmtHa(r.hectares!)}</dd><dt className="text-muted-foreground">ha mapped</dt></div>
                    </dl>
                  ) : (
                    <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground"><CircleDashed className="h-3.5 w-3.5" />{r.note}</p>
                  )}
                </div>
              ))}
              <div className="rounded-2xl bg-primary text-primary-foreground p-5">
                <p className="font-display text-lg font-bold">Portfolio total</p>
                <p className="text-xs opacity-80 mt-1">As supplied, matching the regional sums</p>
                <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div><dd className="font-semibold tabular-nums text-sm">{fmtInt(PORTFOLIO.farms)}</dd><dt className="opacity-80">farms</dt></div>
                  <div><dd className="font-semibold tabular-nums text-sm">{fmtInt(PORTFOLIO.farmers)}</dd><dt className="opacity-80">farmers</dt></div>
                  <div><dd className="font-semibold tabular-nums text-sm">{fmtHa(PORTFOLIO.mappedHa)}</dd><dt className="opacity-80">ha mapped</dt></div>
                </dl>
              </div>
            </div>
            <p className="mt-6 text-xs text-muted-foreground max-w-3xl">
              Other Ghanaian regions have no SikaFields programme in the current portfolio. No figures are reported for them.
            </p>
          </div>
        </section>

        {/* Consolidated comparison */}
        <section id="comparison" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-display text-3xl font-bold text-foreground">Side by side</h2>
          <p className="mt-3 text-muted-foreground max-w-2xl">The consolidated portfolio, as reported.</p>
          <div className="mt-8 rounded-2xl border border-border bg-card overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <caption className="sr-only">Consolidated SikaFields carbon project portfolio</caption>
              <thead>
                <tr className="bg-muted/50">
                  <th scope="col" className="text-left px-4 py-3 font-semibold text-muted-foreground">Indicator</th>
                  {PROGRAMMES.map((p) => (
                    <th key={p.id} scope="col" className="text-right px-4 py-3">
                      <span className="inline-flex items-center gap-2 font-display font-bold text-foreground">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STANDARD_COLORS[p.standard] }} />{p.acronym}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { l: "Carbon standard", f: (p: typeof PROGRAMMES[number]) => (p.standard === "ofp" ? "OFP" : "Verra VCS") },
                  { l: "Methodology", f: (p: typeof PROGRAMMES[number]) => p.methodology },
                  { l: "Regions", f: (p: typeof PROGRAMMES[number]) => String(p.regions.length) },
                  { l: "Districts", f: (p: typeof PROGRAMMES[number]) => String(p.districts.length) },
                  { l: "Target area (ha)", f: (p: typeof PROGRAMMES[number]) => fmtInt(p.targetHa) },
                  { l: "Farms mapped", f: (p: typeof PROGRAMMES[number]) => (p.totals.farms !== null ? fmtInt(p.totals.farms) : "Pipeline") },
                  { l: "Farmers registered", f: (p: typeof PROGRAMMES[number]) => (p.totals.farmers !== null ? fmtInt(p.totals.farmers) : "Pipeline") },
                  { l: "Area mapped (ha)", f: (p: typeof PROGRAMMES[number]) => (p.totals.hectares !== null ? fmtHa(p.totals.hectares) : "Pipeline") },
                  { l: "Development status", f: (p: typeof PROGRAMMES[number]) => p.status },
                ].map((row) => (
                  <tr key={row.l} className="border-t border-border/70 hover:bg-primary/[0.04] transition-colors">
                    <th scope="row" className="text-left px-4 py-3 font-medium text-foreground">{row.l}</th>
                    {PROGRAMMES.map((p) => {
                      const v = row.f(p);
                      return <td key={p.id} className={cn("text-right px-4 py-3 tabular-nums", v === "Pipeline" ? "text-muted-foreground italic" : "text-foreground/85")}>{v}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Target vs mapped */}
          <div className="mt-10">
            <p className="text-sm font-semibold text-foreground">Mapped area against development target</p>
            <div className="mt-4 space-y-4">
              {PROGRAMMES.map((p) => (
                <div key={p.id} className="grid grid-cols-[5.5rem_1fr] sm:grid-cols-[7rem_1fr_11rem] items-center gap-3 text-sm">
                  <span className="font-display font-bold text-foreground">{p.acronym}</span>
                  <div className="relative h-4 rounded-full bg-muted" style={{ width: `${(p.targetHa / maxTarget) * 100}%` }} aria-hidden>
                    {p.totals.hectares !== null && (
                      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(p.totals.hectares / p.targetHa) * 100}%`, backgroundColor: STANDARD_COLORS[p.standard] }} />
                    )}
                  </div>
                  <span className="col-span-2 sm:col-span-1 text-xs text-muted-foreground tabular-nums sm:text-right">
                    {p.totals.hectares !== null ? `${fmtHa(p.totals.hectares)} of ${fmtInt(p.targetHa)} ha` : `Pending of ${fmtInt(p.targetHa)} ha`}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Targets are development targets. None has been reached.</p>
          </div>
        </section>

        {/* Gallery */}
        <section id="fieldwork" className="scroll-mt-20 bg-card border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-bold text-foreground">Where the numbers come from</h2>
                <p className="mt-3 text-muted-foreground">Tags, tapes, phones, radio studios and community meetings. Select any photo to enlarge it.</p>
              </div>
            </div>
            <FieldGallery />
          </div>
        </section>

        {/* Implementation framework */}
        <section id="framework" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-14">
            <div>
              <h2 className="font-display text-3xl font-bold text-foreground">How the work is run</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                One shared technology foundation, with methodology-specific configuration kept separate for each programme.
              </p>
              <div className="mt-8 rounded-2xl border border-secondary/40 bg-secondary/10 p-5">
                <p className="flex items-center gap-2 font-semibold text-foreground"><ShieldAlert className="h-4 w-4 text-secondary" />Methodologies stay separate</p>
                <p className="mt-2 text-sm text-foreground/80 leading-relaxed">
                  VM0042 and VM0047 have different eligibility, quantification and monitoring requirements. A unified platform is appropriate, but carbon accounting and evidence remain methodology-specific. Carbon credits are only issued after project registration, monitoring, validation or verification, and issuance by the relevant standard.
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <caption className="sr-only">Strategic and operational focus areas</caption>
                <thead className="bg-muted/50 text-xs text-muted-foreground">
                  <tr><th scope="col" className="text-left px-4 py-3 font-semibold">Area</th><th scope="col" className="text-left px-4 py-3 font-semibold">Required focus</th></tr>
                </thead>
                <tbody>
                  {MRV_FRAMEWORK.map((m) => (
                    <tr key={m.area} className="border-t border-border/70 hover:bg-primary/[0.04] transition-colors align-top">
                      <th scope="row" className="text-left px-4 py-3 font-semibold text-foreground whitespace-nowrap">{m.area}</th>
                      <td className="px-4 py-3 text-foreground/80">{m.focus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <h3 className="mt-16 font-display text-2xl font-bold text-foreground">What the digital MRV platform supports</h3>
          <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
            {TECH_PLATFORM.map((t) => (
              <li key={t.title} className="border-t-2 border-primary/30 pt-4">
                <p className="font-display font-semibold text-foreground">{t.title}</p>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{t.body}</p>
              </li>
            ))}
          </ul>

          <div className="mt-16 rounded-3xl border border-border bg-card p-6 md:p-8">
            <h3 className="font-display text-xl font-bold text-foreground">What is still being confirmed</h3>
            <ul className="mt-4 grid md:grid-cols-2 gap-x-8 gap-y-3 text-sm text-foreground/80">
              <li>District-level targets for SAMS, beyond the indicative Bono and Oti allocations.</li>
              <li>Mapping figures for the six Oti districts under SAMS.</li>
              <li>Mapping figures for seven Ashanti districts under MGSSAMS.</li>
              <li>All GSRAM mapping figures, pending while the PDD is prepared.</li>
              <li>Standardised district names against current administrative boundaries.</li>
              <li>A formal milestone tracker for each programme, from field mapping through verification.</li>
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-primary text-primary-foreground">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl md:text-3xl font-bold">Farming in one of these districts, or want to partner?</h2>
              <p className="mt-2 opacity-85">Talk to the SikaFields team about joining a programme or reviewing the project data.</p>
            </div>
            <Link href="/contact" className={cn("inline-flex items-center gap-2 self-start rounded-full bg-background text-foreground px-6 py-3 font-semibold transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background focus-visible:ring-offset-2 focus-visible:ring-offset-primary")} data-testid="link-cta-contact">
              Contact SikaFields <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
