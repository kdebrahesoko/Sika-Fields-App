import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const base = import.meta.env.BASE_URL;

export const FIELD_PHOTOS = [
  { alt: "A SikaFields field officer records a tree measurement on a mobile phone beside a young tree", caption: "Recording a tree measurement on a mobile phone during fieldwork." },
  { alt: "Field team members measuring the girth of a tree on a smallholder farm", caption: "The field team measures a tree on a participating farm." },
  { alt: "Close-up of a numbered tree tag reading S1 T7 attached to a tree trunk", caption: "Tag S1 T7. Each sampled tree is tagged so it can be found and re-measured." },
  { alt: "SikaFields team and farmers in discussion about agroforestry on a farm", caption: "Talking through agroforestry choices with farmers on their land." },
  { alt: "Group seated in a radio studio for a community outreach broadcast", caption: "Team members taking part in a radio studio discussion." },
  { alt: "Close view of presenters speaking into microphones during a radio discussion", caption: "A closer look at the team during the radio discussion." },
  { alt: "Team members collecting farm data on mobile devices in the field", caption: "Collecting and reviewing farm data on mobile devices." },
  { alt: "Field officers preparing tools before measuring a tree", caption: "Preparing to measure: tape, tags and the data collection app." },
  { alt: "Community meeting with farmers gathered to hear about SikaFields programmes", caption: "Meeting with community members as part of farmer engagement." },
].map((p, i) => ({ ...p, src: `${base}project-distribution/field-${String(i + 1).padStart(2, "0")}.webp` }));

const LAYOUT = [
  "md:col-span-2 md:row-span-2",
  "",
  "",
  "md:col-span-2",
  "",
  "",
  "md:col-span-2",
  "",
  "md:col-span-2",
];

export default function FieldGallery() {
  const [open, setOpen] = useState<number | null>(null);
  const photo = open !== null ? FIELD_PHOTOS[open] : null;
  const step = (d: number) => setOpen((o) => (o === null ? o : (o + d + FIELD_PHOTOS.length) % FIELD_PHOTOS.length));

  return (
    <>
      <ul className="grid grid-cols-2 md:grid-cols-4 auto-rows-[170px] md:auto-rows-[200px] gap-3">
        {FIELD_PHOTOS.map((p, i) => (
          <li key={p.src} className={cn("relative", LAYOUT[i])}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block h-full w-full overflow-hidden rounded-xl bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label={`Enlarge photo: ${p.caption}`}
              data-testid={`button-photo-${i + 1}`}
            >
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[hsl(160_30%_8%/0.85)] to-transparent p-3 pt-10 text-[12px] leading-snug text-white/95 opacity-100 md:opacity-0 md:translate-y-1 transition duration-300 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 motion-reduce:transition-none">
                {p.caption}
              </span>
              <span className="absolute right-2 top-2 rounded-full bg-background/85 p-1.5 text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>
                <Expand className="h-3.5 w-3.5" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent
          className="max-w-4xl p-0 overflow-hidden bg-card"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
        >
          {photo && (
            <figure>
              <img src={photo.src} alt={photo.alt} className="w-full max-h-[70vh] object-contain bg-[hsl(160_22%_10%)]" />
              <figcaption className="flex items-center justify-between gap-4 p-4">
                <div>
                  <DialogTitle className="text-base font-display">Field photo {open! + 1} of {FIELD_PHOTOS.length}</DialogTitle>
                  <DialogDescription className="mt-1">{photo.caption}</DialogDescription>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="rounded-full border border-border p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="button-photo-prev">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next photo" className="rounded-full border border-border p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="button-photo-next">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </figcaption>
            </figure>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
