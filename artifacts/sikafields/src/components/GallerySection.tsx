import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGalleryImages, GALLERY_CATEGORIES, type GalleryCategory } from "@/hooks/useGalleryImages";
import ImageCard, { CATEGORY_TONE } from "./ImageCard";
import GalleryViewer from "./GalleryViewer";

const FILTERS = ["All", ...GALLERY_CATEGORIES] as const;
type Filter = (typeof FILTERS)[number];
const PAGE_SIZE = 12;

export default function GallerySection() {
  const [filter, setFilter] = useState<Filter>("All");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const cardRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const returnId = useRef<string | null>(null);
  const firstNewRef = useRef<number | null>(null);

  const category = filter === "All" ? undefined : (filter as GalleryCategory);
  const { photos, counts, isLoading, isError, refetch, isFetching } = useGalleryImages(category);
  const shown = photos.slice(0, visible);
  const remaining = photos.length - shown.length;

  const changeFilter = (f: Filter) => { setFilter(f); setVisible(PAGE_SIZE); };

  const open = useCallback((i: number) => {
    returnId.current = photos[i]?._id ?? null;
    setViewerIndex(i);
  }, [photos]);

  const onIndexChange = (i: number) => {
    returnId.current = photos[i]?._id ?? null;
    if (i >= visible) setVisible(Math.ceil((i + 1) / PAGE_SIZE) * PAGE_SIZE);
    setViewerIndex(i);
  };

  const close = () => {
    setViewerIndex(null);
    const id = returnId.current;
    requestAnimationFrame(() => {
      const el = id ? cardRefs.current.get(id) : null;
      el?.focus({ preventScroll: false });
    });
  };

  const showMore = () => {
    firstNewRef.current = shown.length;
    setVisible((v) => v + PAGE_SIZE);
  };

  // move focus to the first newly revealed photo so keyboard users keep their place
  useEffect(() => {
    const idx = firstNewRef.current;
    if (idx === null) return;
    firstNewRef.current = null;
    const p = photos[idx];
    if (p) cardRefs.current.get(p._id)?.focus({ preventScroll: true });
  }, [visible, photos]);

  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="relative scroll-mt-28 overflow-hidden bg-[#f3ecdc] py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-[#1f4d3a]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <h2 id="gallery-heading" className="font-['Fraunces',serif] text-[2.6rem] font-medium leading-[1.02] tracking-[-0.02em] text-[#1d2b22] sm:text-6xl lg:text-7xl">
              From the field
            </h2>
            <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-[#4f4a39] sm:text-lg">
              Meet the people and places behind SikaFields, from farm visits and tree planting to community conversations.
            </p>
          </div>
          {!isLoading && !isError && counts.All > 0 && (
            <p className="text-sm text-[#6d6550] lg:text-right">
              <span className="font-['Fraunces',serif] text-5xl text-[#1f4d3a] tabular-nums" data-testid="text-gallery-total">{counts.All}</span>
              <span className="ml-2">photographs in the collection</span>
            </p>
          )}
        </header>

        <div role="group" aria-label="Filter photos by category" className="mt-12 flex gap-2 overflow-x-auto no-scrollbar border-b border-[#1d2b22]/15 pb-px">
          {FILTERS.map((f) => {
            const active = filter === f;
            const tone = f === "All" ? "#1f4d3a" : CATEGORY_TONE[f as GalleryCategory];
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => changeFilter(f)}
                data-testid={`button-filter-${f.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                className={cn(
                  "relative shrink-0 whitespace-nowrap px-4 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4d3a] rounded-t-[4px]",
                  active ? "text-[#1d2b22] font-semibold" : "text-[#6d6550] hover:text-[#1d2b22]",
                )}
              >
                {f}
                {!isLoading && !isError && <span className="ml-1.5 tabular-nums text-xs opacity-60">{counts[f] ?? 0}</span>}
                <span aria-hidden className={cn("absolute inset-x-3 -bottom-px h-[3px] rounded-full transition-transform duration-300 origin-left motion-reduce:transition-none", active ? "scale-x-100" : "scale-x-0")} style={{ background: tone }} />
              </button>
            );
          })}
        </div>

        <div className="mt-12" aria-live="polite" aria-busy={isLoading}>
          {isLoading ? (
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3" data-testid="status-gallery-loading">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="mb-8 break-inside-avoid">
                  <div className="animate-pulse rounded-[6px] bg-[#e6dcc4] motion-reduce:animate-none" style={{ aspectRatio: i % 3 === 0 ? "3 / 4" : i % 3 === 1 ? "4 / 3" : "1 / 1" }} />
                  <div className="mt-3 h-4 w-2/3 rounded bg-[#e6dcc4]" />
                  <div className="mt-2 h-3 w-1/3 rounded bg-[#ebe2cd]" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div role="alert" className="mx-auto max-w-lg rounded-[6px] border border-[#b5532a]/30 bg-[#faf4e6] p-8 text-center" data-testid="status-gallery-error">
              <AlertTriangle className="mx-auto h-6 w-6 text-[#b5532a]" aria-hidden />
              <p className="mt-3 font-['Fraunces',serif] text-xl text-[#1d2b22]">The photo collection could not be loaded.</p>
              <p className="mt-2 text-sm text-[#6d6550]">Check your connection and try again.</p>
              <button type="button" onClick={() => refetch()} disabled={isFetching} data-testid="button-gallery-retry"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1f4d3a] px-5 py-2.5 text-sm font-medium text-[#f3ecdc] transition-colors hover:bg-[#173b2c] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1f4d3a]">
                <RotateCw className={cn("h-4 w-4", isFetching && "animate-spin motion-reduce:animate-none")} aria-hidden />
                Try again
              </button>
            </div>
          ) : photos.length === 0 ? (
            <div className="mx-auto max-w-md py-16 text-center" data-testid="status-gallery-empty">
              <p className="font-['Fraunces',serif] text-2xl text-[#1d2b22]">No photos in {filter === "All" ? "the collection" : filter} yet.</p>
              {filter !== "All" && (
                <button type="button" onClick={() => changeFilter("All")} data-testid="button-gallery-show-all"
                  className="mt-4 text-sm font-medium text-[#1f4d3a] underline underline-offset-4 hover:text-[#173b2c]">
                  Browse all photos
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
                {shown.map((p, i) => (
                  <div key={p._id} className="mb-10 break-inside-avoid">
                    <ImageCard
                      ref={(el) => { if (el) cardRefs.current.set(p._id, el); else cardRefs.current.delete(p._id); }}
                      image={p}
                      eager={i < 3}
                      onClick={() => open(i)}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col items-center gap-4 border-t border-[#1d2b22]/15 pt-10">
                <p className="text-sm text-[#6d6550] tabular-nums" data-testid="text-gallery-progress">
                  Showing {shown.length} of {photos.length}
                </p>
                <div aria-hidden className="h-1 w-48 overflow-hidden rounded-full bg-[#e0d5bb]">
                  <div className="h-full origin-left rounded-full bg-[#1f4d3a] transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `scaleX(${shown.length / photos.length})` }} />
                </div>
                {remaining > 0 && (
                  <button type="button" onClick={showMore} data-testid="button-gallery-show-more"
                    className="mt-2 rounded-full border border-[#1f4d3a] px-6 py-3 text-sm font-medium text-[#1f4d3a] transition-colors hover:bg-[#1f4d3a] hover:text-[#f3ecdc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3ecdc] focus-visible:ring-[#1f4d3a]">
                    Show {Math.min(remaining, PAGE_SIZE)} more photos
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <GalleryViewer photos={photos} index={viewerIndex} onIndexChange={onIndexChange} onClose={close} />
    </section>
  );
}
