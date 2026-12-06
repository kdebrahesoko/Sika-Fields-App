import { Router } from "express";
import {
  GetGalleryImageParams,
  ListGalleryImagesQueryParams,
  ListGalleryImagesResponse,
} from "@workspace/api-zod";
import { GALLERY_IMAGES } from "../data/gallery";
import { GALLERY_BUCKET_ID, galleryStorage } from "../lib/galleryStorage";

const router = Router();
const byId = new Map(GALLERY_IMAGES.map((photo) => [photo._id, photo]));

// Only the explicitly selected collection is public; no bucket browsing API.
router.get("/gallery", (req, res) => {
  const query = ListGalleryImagesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Unknown gallery category." });
    return;
  }
  const photos = query.data.category
    ? GALLERY_IMAGES.filter((photo) => photo.category === query.data.category)
    : GALLERY_IMAGES;
  res.setHeader("Cache-Control", "public, max-age=300");
  res.json(ListGalleryImagesResponse.parse(photos));
});

router.get("/gallery-images/:id/:variant", async (req, res) => {
  const params = GetGalleryImageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid gallery image request." });
    return;
  }
  const photo = byId.get(params.data.id);
  if (!photo) {
    res.status(404).json({ error: "Gallery photo not found." });
    return;
  }
  const object = galleryStorage.bucket(GALLERY_BUCKET_ID)
    .file(`public/sikafields-gallery/${photo._id}-${params.data.variant}.webp`);
  try {
    const [metadata] = await object.getMetadata();
    res.setHeader("Content-Type", "image/webp");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (metadata.size) res.setHeader("Content-Length", String(metadata.size));
    object.createReadStream().on("error", () => {
      if (!res.headersSent) {
        res.removeHeader("Content-Length");
        res.removeHeader("Cache-Control");
        res.status(502).json({ error: "Photo temporarily unavailable. Please try again." });
      } else res.destroy();
    }).pipe(res);
  } catch {
    res.status(502).json({ error: "Photo temporarily unavailable. Please try again." });
  }
});

export default router;
