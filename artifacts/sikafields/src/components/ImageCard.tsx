import { forwardRef, useState } from "react";
import { MapPin, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryPhoto, GalleryCategory } from "@/hooks/useGalleryImages";

export const CATEGORY_TONE: Record<GalleryCategory, string> = {
  "Agroforestry": "#3f7a4a",
  "Community Work": "#c2701f",
  "Technology": "#2f6f7e",
  "Team & Partnerships": "#8a4b6b",
};

interface ImageCardProps {
  image: GalleryPhoto;
  onClick: () => void;
  eager?: boolean;
}

const ImageCard = forwardRef<HTMLButtonElement, ImageCardProps>(function ImageCard(
  { image, onClick, eager },
  ref,
) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const tone = CATEGORY_TONE[image.category] ?? "#3f7a4a";
  const ratio = image.width && image.height ? `${image.width} / ${image.height}` : "4 / 3";

  return (
    <figure className="group m-0">
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        aria-label={`Open photo: ${image.title}`}
        data-testid={`card-gallery-${image._id}`}
        className="relative block w-full overflow-hidden rounded-[6px] bg-[#e6dcc4] text-left outline-none ring-offset-4 ring-offset-[#f3ecdc] focus-visible:ring-2 focus-visible:ring-[#1f4d3a]"
        style={{ aspectRatio: ratio }}
      >
        {!loaded && !failed && (
          <span aria-hidden className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#e9dfc7] to-[#ddcfae]" />
        )}
        {failed ? (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#6b5d40] text-xs">
            <ImageOff className="w-5 h-5" aria-hidden />
            Photo unavailable
          </span>
        ) : (
          <img
            src={image.thumbnailUrl}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none",
              loaded ? "opacity-100" : "opacity-0",
              "group-hover:scale-[1.035] group-focus-within:scale-[1.035] motion-reduce:group-hover:scale-100",
            )}
          />
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#132a20]/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-3 left-3 right-3 translate-y-2 opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:translate-y-0 text-[#fbf6ea] text-sm font-medium"
        >
          View photo
        </span>
      </button>
      <figcaption className="mt-3 flex items-start gap-2.5 px-0.5">
        <span aria-hidden className="mt-[7px] h-2 w-2 shrink-0 rounded-full" style={{ background: tone }} />
        <span className="min-w-0">
          <span className="block font-['Fraunces',serif] text-[1.02rem] leading-snug text-[#1d2b22]">{image.title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-[#6d6550]">
            <span>{image.category}</span>
            {image.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" aria-hidden />
                {image.location}
              </span>
            )}
          </span>
        </span>
      </figcaption>
    </figure>
  );
});

export default ImageCard;
