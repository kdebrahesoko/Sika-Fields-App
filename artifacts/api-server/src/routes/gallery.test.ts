import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import { GALLERY_IMAGES } from "../data/gallery";
import galleryRouter from "./gallery";

const previousStorageMode = process.env.GALLERY_STORAGE_MODE;
const previousGalleryDir = process.env.GALLERY_LOCAL_DIR;
const tinyWebp = Buffer.from([
  0x52, 0x49, 0x46, 0x46, 0x04, 0x00, 0x00, 0x00,
  0x57, 0x45, 0x42, 0x50,
]);

let galleryDir: string;
const app = express().use(galleryRouter);

beforeEach(async () => {
  galleryDir = await mkdtemp(path.join(os.tmpdir(), "sikafields-gallery-"));
  process.env.GALLERY_STORAGE_MODE = "local";
  process.env.GALLERY_LOCAL_DIR = galleryDir;
});

afterEach(async () => {
  if (previousStorageMode === undefined) delete process.env.GALLERY_STORAGE_MODE;
  else process.env.GALLERY_STORAGE_MODE = previousStorageMode;
  if (previousGalleryDir === undefined) delete process.env.GALLERY_LOCAL_DIR;
  else process.env.GALLERY_LOCAL_DIR = previousGalleryDir;
  await rm(galleryDir, { recursive: true, force: true });
});

describe("local gallery storage", () => {
  it("lists the full gallery manifest", async () => {
    const response = await request(app).get("/gallery");
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(GALLERY_IMAGES.length);
  });

  it("streams an allowlisted local WebP variant", async () => {
    const photo = GALLERY_IMAGES[0];
    const filename = `${photo._id}-thumb.webp`;
    await writeFile(path.join(galleryDir, filename), tinyWebp);

    const response = await request(app).get(`/gallery-images/${photo._id}/thumb`);
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("image/webp");
    expect(response.headers["cache-control"]).toContain("immutable");
    expect(response.body).toEqual(tinyWebp);
  });

  it("returns a clear not-found response for a missing local variant", async () => {
    const photo = GALLERY_IMAGES[0];
    const response = await request(app).get(`/gallery-images/${photo._id}/full`);
    expect(response.status).toBe(404);
    expect(response.body.error).toContain("Local gallery photo not found");
  });

  it("does not accept unknown gallery IDs", async () => {
    const response = await request(app).get("/gallery-images/0000000000000000/thumb");
    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Gallery photo not found.");
  });
});
