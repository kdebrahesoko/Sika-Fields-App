import { Router } from "express";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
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

  if (process.env.GALLERY_STORAGE_MODE === "local") {
    const configuredDir = process.env.GALLERY_LOCAL_DIR;
    if (!configuredDir) {
      res.status(503).json({ error: "Local gallery directory is not configured." });
      return;
    }

    const galleryDir = path.resolve(configuredDir);
    const localImage = path.resolve(galleryDir, `${photo._id}-${params.data.variant}.webp`);
    if (!localImage.startsWith(`${galleryDir}${path.sep}`)) {
      res.status(400).json({ error: "Invalid local gallery path." });
      return;
    }

    try {
      const metadata = await stat(localImage);
      if (!metadata.isFile()) {
        res.status(404).json({ error: "Local gallery photo not found." });
        return;
      }
      res.setHeader("Content-Type", "image/webp");
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Content-Length", String(metadata.size));
      createReadStream(localImage)
        .on("error", () => {
          if (!res.headersSent) {
            res.removeHeader("Content-Length");
            res.removeHeader("Cache-Control");
            res.status(502).json({ error: "Local photo could not be read." });
          } else res.destroy();
        })
        .pipe(res);
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") {
        res.status(404).json({ error: "Local gallery photo not found. Run the local gallery download step." });
      } else {
        res.status(500).json({ error: "Local gallery photo could not be read." });
      }
    }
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
