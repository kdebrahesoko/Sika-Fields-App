import { useMemo } from "react";
import {
  useListGalleryImages,
  type GalleryPhoto as GeneratedGalleryPhoto,
  type GalleryPhotoCategory,
} from "@workspace/api-client-react";

export type GalleryPhoto = GeneratedGalleryPhoto;
export type GalleryImage = GeneratedGalleryPhoto;
export type GalleryCategory = GalleryPhotoCategory;

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "Agroforestry",
  "Community Work",
  "Technology",
  "Team & Partnerships",
];

/**
 * Fetches the full collection once and filters client-side so every
 * category count stays accurate. No fallback imagery on failure.
 */
export function useGalleryImages(category?: GalleryCategory) {
  const query = useListGalleryImages(undefined, {
    query: {
      queryKey: ["/api/content/gallery"],
      staleTime: 1000 * 60 * 5,
    },
  });
  const all = query.data;
  const photos = useMemo(
    () => (all ? (category ? all.filter((p) => p.category === category) : all) : []),
    [all, category],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { All: all?.length ?? 0 };
    for (const cat of GALLERY_CATEGORIES) c[cat] = 0;
    all?.forEach((p) => { c[p.category] = (c[p.category] ?? 0) + 1; });
    return c;
  }, [all]);
  return { ...query, photos, all: all ?? [], counts };
}
