import { ArrowRight, Link2, ShieldCheck, TreePine } from "lucide-react";

const TAGS = ["Nature-based", "Transparent", "Scalable", "Traceable"];

// 6x4 mosaic plot: N = native tree, C = tree crop, . = open ground
const PLOT = ["NC.NCN", "C.NCN.", "NCN.CN", ".NCNC."];

export default function HeroSlideSolution({ active }: { active: boolean }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] xl:gap-16">
      <div className="max-w-xl">
        {active ? (
          <h1 className="mb-6 font-display text-4xl font-black leading-[1.04] text-white sm:text-5xl xl:text-6xl">
            Agroforestry, recorded <span className="text-[hsl(24_94%_62%)]">on-chain.</span>
          </h1>
        ) : (
          <h2 className="mb-6 font-display text-4xl font-black leading-[1.04] text-white sm:text-5xl xl:text-6xl">
            Agroforestry, recorded <span className="text-[hsl(24_94%_62%)]">on-chain.</span>
          </h2>
        )}
        <p className="mb-9 text-base leading-relaxed text-white/80 sm:text-lg">
          Our approach mixes native trees and tree crops on farmers&apos; land. We plan to measure and independently check each
          plot&apos;s carbon, then list resulting credits on a public web3 portal — an online record anyone can use to trace their origin.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href="#how-it-works"
            data-testid="link-hero-how-it-works"
            className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-[hsl(24_94%_52%)] px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-[hsl(24_94%_40%/0.35)] transition hover:bg-[hsl(24_94%_47%)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            See how it works
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="#contact"
            data-testid="link-hero-talk-to-us"
            className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
          >
            Talk to our team
          </a>
        </div>
        <ul className="mt-7 flex flex-wrap gap-2" aria-label="Approach">
          {TAGS.map((t) => (
            <li key={t} className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-white/80">
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* Three-step pathway illustration */}
      <figure className="rounded-3xl border border-white/60 bg-white/55 p-5 shadow-xl shadow-black/10 backdrop-blur-[2px] sm:p-6">
        <figcaption className="mb-5 flex items-center justify-between gap-3">
          <span className="font-display text-sm font-semibold text-[hsl(160_30%_16%)]">Proposed solution pathway</span>
          <span className="rounded-full border border-[hsl(24_80%_52%/0.35)] bg-[hsl(24_90%_96%)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[hsl(24_80%_38%)]">
            Pathway overview
          </span>
        </figcaption>
        <ol className="relative space-y-4 before:absolute before:bottom-6 before:left-[15px] before:top-6 before:w-px before:bg-[hsl(160_16%_78%)]">
          <Step n={1} icon={<TreePine className="h-4 w-4" />} title="Plant the mosaic">
            <div className="mt-3 flex flex-wrap items-end gap-4">
              <div className="grid grid-cols-6 gap-1 rounded-lg border border-[hsl(160_16%_84%)] bg-[hsl(145_24%_96%)] p-2" role="img" aria-label="Example plot mixing native trees and tree crops">
                {PLOT.join("").split("").map((c, i) => (
                  <span
                    key={i}
                    className={
                      c === "N"
                        ? "h-3.5 w-3.5 rounded-full bg-[hsl(145_50%_42%)]"
                        : c === "C"
                          ? "h-3.5 w-3.5 rounded-sm bg-[hsl(38_85%_55%)]"
                          : "h-3.5 w-3.5 rounded-full border border-dashed border-[hsl(160_12%_76%)]"
                    }
                  />
                ))}
              </div>
              <ul className="space-y-1 text-[11px] text-[hsl(160_12%_36%)]" aria-label="Plot key">
                <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[hsl(145_50%_42%)]" />Native tree</li>
                <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[hsl(38_85%_55%)]" />Tree crop</li>
              </ul>
            </div>
          </Step>
          <Step n={2} icon={<ShieldCheck className="h-4 w-4" />} title="Verify the carbon">
            <p className="mt-1 text-sm text-[hsl(160_12%_36%)]">Measured against Verra&apos;s Verified Carbon Standard (VCS) methodology.</p>
          </Step>
          <Step n={3} icon={<Link2 className="h-4 w-4" />} title="Host it on-chain">
            <p className="mt-1 text-sm text-[hsl(160_12%_36%)]">Records published through Open Forest Protocol for public traceability.</p>
          </Step>
        </ol>
        <p className="mt-5 border-t border-[hsl(160_16%_84%)] pt-4 text-[11px] leading-relaxed text-[hsl(160_10%_42%)]">
          This describes the pathway we are pursuing. It does not mean certification or registration has been granted.
        </p>
      </figure>
    </div>
  );
}

function Step({ n, icon, title, children }: { n: number; icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <li className="relative flex gap-4">
      <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[hsl(160_20%_82%)] bg-[hsl(145_24%_94%)] text-[hsl(24_82%_43%)]">
        {icon}
      </span>
      <div className="min-w-0 pt-1">
        <p className="font-display text-sm font-semibold text-[hsl(160_30%_16%)]">
          <span className="mr-2 font-mono text-[11px] text-[hsl(160_10%_50%)]">0{n}</span>
          {title}
        </p>
        {children}
      </div>
    </li>
  );
}
