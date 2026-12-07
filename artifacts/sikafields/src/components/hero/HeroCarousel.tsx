import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import HeroSlideFarmers from "./HeroSlideFarmers";
import HeroSlideSolution from "./HeroSlideSolution";

/** Autoplay interval per slide — change locally as needed. */
export const HERO_AUTOPLAY_MS = 7000;

const BASE = import.meta.env.BASE_URL;

const SLIDES = [
  {
    id: "farmers",
    tab: "For farmers",
    img: `${BASE}hero/slide-1.webp`,
    imgSm: `${BASE}hero/slide-1-sm.webp`,
    alt: "Hands pressing soil around a young seedling in a field plot",
    // keep the seedling and hands in view on narrow and wide screens
    position: "object-[58%_60%] lg:object-[62%_55%]",
  },
  {
    id: "solution",
    tab: "Our solution",
    img: `${BASE}hero/slide-2.webp`,
    imgSm: `${BASE}hero/slide-2-sm.webp`,
    alt: "SikaFields field team giving a thumbs up beside a fruiting tree on a farm",
    position: "object-[50%_30%] lg:object-[50%_35%]",
  },
] as const;

export default function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [primaryImageLoaded, setPrimaryImageLoaded] = useState(false);
  const [secondaryImageReady, setSecondaryImageReady] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [allowReducedAutoplay, setAllowReducedAutoplay] = useState(false);

  const progressRef = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Keep the motion preference separate from explicit permission to rotate.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      setAllowReducedAutoplay(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Let the primary hero image render first; fetch the next slide during idle time.
  useEffect(() => {
    if (!primaryImageLoaded || secondaryImageReady) return;

    const timer = window.setTimeout(() => {
      const image = new Image();
      image.fetchPriority = "low";
      image.decoding = "async";
      image.srcset = `${SLIDES[1].imgSm} 900w, ${SLIDES[1].img} 1920w`;
      image.sizes = "100vw";
      image.onload = () => setSecondaryImageReady(true);
      image.src = SLIDES[1].img;
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [primaryImageLoaded, secondaryImageReady]);

  const playbackPaused = userPaused || (reducedMotion && !allowReducedAutoplay);
  const suspended = playbackPaused || hovered || focused;

  const goTo = useCallback((i: number) => {
    const n = (i + SLIDES.length) % SLIDES.length;
    elapsedRef.current = 0;
    if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
    setActive(n);
  }, []);

  // progress + autoplay loop; elapsed time is kept across suspensions
  useEffect(() => {
    if (suspended) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsedRef.current += now - last;
      last = now;
      const p = Math.min(elapsedRef.current / HERO_AUTOPLAY_MS, 1);
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
      if (p >= 1) {
        goTo(active + 1);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [suspended, active, goTo]);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (active + 1) % SLIDES.length;
    else if (e.key === "ArrowLeft") next = (active - 1 + SLIDES.length) % SLIDES.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = SLIDES.length - 1;
    if (next === null) return;
    e.preventDefault();
    goTo(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="hero"
      aria-roledescription="carousel"
      aria-label="SikaFields introduction"
      className="relative isolate overflow-hidden bg-[hsl(160_30%_12%)] text-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      {/* Photo backgrounds */}
      {SLIDES.map((s, i) => (
        <div
          key={s.id}
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-10 transition-opacity ease-out",
            reducedMotion ? "duration-0" : "duration-[1100ms]",
            i === active ? "opacity-100" : "opacity-0",
          )}
        >
          <img
            src={i === 0 || i === active || secondaryImageReady ? s.img : undefined}
            srcSet={i === 0 || i === active || secondaryImageReady ? `${s.imgSm} 900w, ${s.img} 1920w` : undefined}
            sizes={i === 0 || i === active || secondaryImageReady ? "100vw" : undefined}
            alt=""
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "low"}
            decoding="async"
            onLoad={() => {
              if (i === 0) setPrimaryImageLoaded(true);
              if (i === 1) setSecondaryImageReady(true);
            }}
            className={cn(
              "h-full w-full object-cover brightness-[1.08]",
              s.position,
              !reducedMotion && "transition-transform duration-[8000ms] ease-out",
              !reducedMotion && (i === active ? "scale-[1.06]" : "scale-100"),
            )}
          />
          {/* legibility gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(160_35%_7%/0.48)] via-[hsl(160_35%_7%/0.22)] to-[hsl(160_35%_7%/0.06)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(160_35%_7%/0.32)] via-transparent to-[hsl(160_35%_7%/0.14)]" />
        </div>
      ))}

      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-7xl flex-col px-4 pb-7 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        {/* Slides stacked in one grid cell: tallest slide sets height, no jump */}
        <div className="grid flex-1 items-center">
          {SLIDES.map((s, i) => {
            const isActive = i === active;
            return (
              <div
                key={s.id}
                id={`hero-panel-${s.id}`}
                role="tabpanel"
                aria-labelledby={`hero-tab-${s.id}`}
                aria-roledescription="slide"
                aria-hidden={!isActive}
                inert={!isActive}
                className={cn(
                  "col-start-1 row-start-1 transition-[opacity,transform,visibility]",
                  reducedMotion ? "duration-0" : "duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isActive
                    ? "visible translate-y-0 opacity-100"
                    : "invisible translate-y-3 opacity-0",
                )}
              >
                {s.id === "farmers" ? (
                  <HeroSlideFarmers active={isActive} motionPaused={!isActive || reducedMotion || suspended} />
                ) : (
                  <HeroSlideSolution active={isActive} />
                )}
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-6 flex flex-col items-center justify-center gap-4 border-t border-white/15 pt-5">
          <div role="tablist" aria-label="Hero slides" className="flex justify-center gap-6 sm:gap-10">
            {SLIDES.map((s, i) => {
              const isActive = i === active;
              return (
                <button
                  key={s.id}
                  ref={(el) => { tabRefs.current[i] = el; }}
                  id={`hero-tab-${s.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`hero-panel-${s.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => goTo(i)}
                  onKeyDown={onTabKey}
                  data-testid={`tab-hero-${s.id}`}
                  className="group relative min-w-[7.5rem] pb-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-sm"
                >
                  <span className="mb-1 block font-mono text-[11px] tracking-[0.2em] text-white/45">
                    0{i + 1}
                  </span>
                  <span
                    className={cn(
                      "font-display text-sm font-semibold transition-colors sm:text-base",
                      isActive ? "text-white" : "text-white/55 group-hover:text-white/85",
                    )}
                  >
                    {s.tab}
                  </span>
                  <span className="absolute bottom-0 left-0 h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                    {isActive && (
                      <span
                        ref={progressRef}
                        className="block h-full w-full origin-left rounded-full bg-[hsl(24_94%_55%)]"
                        style={{ transform: `scaleX(${elapsedRef.current / HERO_AUTOPLAY_MS})` }}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-2">
            <span className="sr-only" aria-live={suspended ? "polite" : "off"} aria-atomic="true">
              Slide {active + 1} of {SLIDES.length}: {SLIDES[active].tab}
            </span>
            <ControlButton label="Previous slide" onClick={() => goTo(active - 1)} testId="button-hero-prev">
              <ChevronLeft className="h-4 w-4" />
            </ControlButton>
            <ControlButton
              label={playbackPaused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => {
                if (playbackPaused) {
                  setAllowReducedAutoplay(true);
                  setUserPaused(false);
                } else setUserPaused(true);
              }}
              testId="button-hero-playpause"
              pressed={playbackPaused}
            >
              {playbackPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </ControlButton>
            <ControlButton label="Next slide" onClick={() => goTo(active + 1)} testId="button-hero-next">
              <ChevronRight className="h-4 w-4" />
            </ControlButton>
          </div>
        </div>
      </div>
    </section>
  );
}

function ControlButton({
  label, onClick, children, testId, pressed,
}: { label: string; onClick: () => void; children: React.ReactNode; testId: string; pressed?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      data-testid={testId}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/85 backdrop-blur-md transition hover:border-white/40 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
    >
      {children}
    </button>
  );
}
