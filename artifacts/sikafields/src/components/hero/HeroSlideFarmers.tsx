import { ArrowRight, Globe, Leaf, Sprout, Users, Info } from "lucide-react";
import RotatingGlobe from "@/components/RotatingGlobe";

const STATS = [
  { icon: Leaf, label: "Credits minted", value: "+12.5k Tonnes", pos: "lg:absolute lg:left-[-6%] lg:top-[14%]" },
  { icon: Globe, label: "Active countries", value: "4 Countries", pos: "lg:absolute lg:right-[-4%] lg:top-[46%]" },
  { icon: Users, label: "Revenue to farmers", value: "60%", pos: "lg:absolute lg:bottom-[8%] lg:left-[2%]" },
];

export default function HeroSlideFarmers({ active, motionPaused }: { active: boolean; motionPaused: boolean }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] xl:gap-16">
      <div className="max-w-xl">
        {active ? (
          <h1 className="mb-6 font-display text-4xl font-black leading-[1.04] text-white sm:text-5xl xl:text-6xl">
            Transform Farming Into <span className="text-[hsl(24_94%_62%)]">Climate Action</span>
          </h1>
        ) : (
          <h2 className="mb-6 font-display text-4xl font-black leading-[1.04] text-white sm:text-5xl xl:text-6xl">
            Transform Farming Into <span className="text-[hsl(24_94%_62%)]">Climate Action</span>
          </h2>
        )}
        <p className="mb-9 text-base leading-relaxed text-white/80 sm:text-lg">
          Built on Esoko&apos;s 18-year field network and access to{" "}
          <strong className="font-semibold text-white">2M+ verified farmers</strong>, we turn the work smallholders already do into
          transparent carbon records, with <strong className="font-semibold text-white">60% of revenue</strong> returned to them.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href="#farmers"
            data-testid="link-hero-start-farming"
            className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-[hsl(24_94%_52%)] px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-[hsl(24_94%_40%/0.35)] transition hover:bg-[hsl(24_94%_47%)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <Sprout className="h-5 w-5" />
            Start farming carbon
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="#contact"
            aria-describedby="hero-qualify-note"
            data-testid="link-hero-check-farm"
            className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
          >
            Check if my farm qualifies
          </a>
        </div>
        <p id="hero-qualify-note" className="mt-4 flex max-w-md items-start gap-2 text-sm leading-snug text-white/65">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-white/50" />
          Send us your details and our field team will assess whether your farm is suitable. There is no instant online check.
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm lg:max-w-[30rem]">
        <div className="relative aspect-square overflow-hidden rounded-full border border-white/15 bg-black/30 shadow-2xl shadow-black/50 backdrop-blur-[2px]">
          <RotatingGlobe className="absolute inset-0" paused={motionPaused} />
        </div>
        <p className="mt-3 text-center text-[11px] uppercase tracking-[0.2em] text-white/50 lg:hidden">
          Focus: Africa and India
        </p>
        <ul className="mt-5 grid grid-cols-3 gap-2 lg:mt-0 lg:block">
          {STATS.map(({ icon: Icon, label, value, pos }) => (
            <li
              key={label}
              data-testid={`stat-hero-${label.toLowerCase().replace(/\s+/g, "-")}`}
              className={`flex flex-col gap-1.5 rounded-2xl border border-white/15 bg-[hsl(160_30%_8%/0.72)] p-3 backdrop-blur-md lg:min-w-[11rem] lg:flex-row lg:items-center lg:gap-3 lg:px-4 lg:py-3 ${pos}`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(24_94%_52%/0.18)] text-[hsl(24_94%_65%)] lg:h-10 lg:w-10">
                <Icon className="h-4 w-4 lg:h-5 lg:w-5" />
              </span>
              <span>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-white/55 lg:text-xs lg:normal-case lg:tracking-normal">{label}</span>
                <span className="block font-display text-sm font-bold text-white lg:text-base">{value}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
