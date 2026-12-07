import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, MapPin, Loader2 } from "lucide-react";
import type { GalleryPhoto } from "@/hooks/useGalleryImages";
import { CATEGORY_TONE } from "./ImageCard";

interface Props {
  photos: GalleryPhoto[];
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

export default function GalleryViewer({ photos, index, onIndexChange, onClose }: Props) {
  const reduce = useReducedMotion();
  const open = index !== null && !!photos[index];
  const photo = open ? photos[index!] : null;
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [dir, setDir] = useState(1);

  const go = (d: number) => {
    if (index === null || photos.length < 2) return;
    setDir(d);
    onIndexChange((index + d + photos.length) % photos.length);
  };

  // preload neighbours' full images only around the open photo
  useEffect(() => {
    if (index === null || photos.length < 2) return;
    [1, -1].forEach((d) => {
      const p = photos[(index + d + photos.length) % photos.length];
      const img = new Image();
      img.src = p.imageUrl;
    });
  }, [index, photos]);

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[200] bg-[#0f1f18]/95 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content
          className="fixed inset-0 z-[201] flex flex-col outline-none lg:flex-row"
          onCloseAutoFocus={(event) => event.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
          }}
          aria-describedby={photo?.description ? "gallery-viewer-desc" : undefined}
          data-testid="dialog-gallery-viewer"
        >
          {photo && (
            <>
              <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-10">
                {loadedId !== photo._id && failedId !== photo._id && (
                  <Loader2 className="absolute h-6 w-6 animate-spin text-[#e8c76a] motion-reduce:animate-none" aria-label="Loading photo" />
                )}
                {failedId === photo._id && (
                  <div role="alert" className="relative z-10 text-center text-[#f3ecdc]">
                    <p>This photo could not be loaded.</p>
                    <button type="button" onClick={() => {
                      setFailedId(null);
                      setLoadedId(null);
                      setRetry((value) => value + 1);
                    }} className="mt-4 rounded-full border border-[#f3ecdc]/40 px-5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c76a]">
                      Try again
                    </button>
                  </div>
                )}
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.img
                    key={`${photo._id}-${retry}`}
                    src={photo.imageUrl}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    onLoad={() => setLoadedId(photo._id)}
                    onError={() => setFailedId(photo._id)}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 40 }}
                    animate={{ opacity: loadedId === photo._id ? 1 : 0, x: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -40 }}
                    transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className={`max-h-full max-w-full rounded-[4px] object-contain shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] ${failedId === photo._id ? "hidden" : ""}`}
                    data-testid="img-gallery-viewer"
                  />
                </AnimatePresence>

                {photos.length > 1 && (
                  <>
                    <button type="button" onClick={() => go(-1)} aria-label="Previous photo" data-testid="button-viewer-prev"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#f3ecdc]/10 p-3 text-[#f3ecdc] backdrop-blur transition-colors hover:bg-[#f3ecdc]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c76a]">
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button type="button" onClick={() => go(1)} aria-label="Next photo" data-testid="button-viewer-next"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#f3ecdc]/10 p-3 text-[#f3ecdc] backdrop-blur transition-colors hover:bg-[#f3ecdc]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c76a]">
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <aside className="relative shrink-0 border-t border-[#f3ecdc]/10 bg-[#13291f] px-6 py-5 text-[#f3ecdc] lg:w-[340px] lg:border-l lg:border-t-0 lg:px-8 lg:py-16">
                <Dialog.Close asChild>
                  <button type="button" aria-label="Close photo viewer" data-testid="button-viewer-close"
                    className="absolute right-4 top-4 rounded-full p-2 text-[#f3ecdc]/80 transition-colors hover:bg-[#f3ecdc]/10 hover:text-[#f3ecdc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c76a]">
                    <X className="h-5 w-5" />
                  </button>
                </Dialog.Close>
                <p className="text-sm tabular-nums text-[#e8c76a]" aria-live="polite" data-testid="text-viewer-position">
                  {index! + 1} of {photos.length}
                </p>
                <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#f3ecdc]/70">
                  <span className="h-2 w-2 rounded-full" style={{ background: CATEGORY_TONE[photo.category] }} />
                  {photo.category}
                </p>
                <Dialog.Title className="mt-2 pr-8 font-['Fraunces',serif] text-2xl leading-tight lg:text-3xl">
                  {photo.title}
                </Dialog.Title>
                {photo.description && (
                  <Dialog.Description id="gallery-viewer-desc" className="mt-3 max-w-prose text-sm leading-relaxed text-[#f3ecdc]/75">
                    {photo.description}
                  </Dialog.Description>
                )}
                {photo.location && (
                  <p className="mt-4 flex items-center gap-1.5 text-xs text-[#f3ecdc]/60">
                    <MapPin className="h-3.5 w-3.5" aria-hidden />
                    {photo.location}
                  </p>
                )}
                <p className="mt-6 hidden text-xs text-[#f3ecdc]/45 lg:block">Use the arrow keys to move between photos. Esc closes.</p>
              </aside>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
