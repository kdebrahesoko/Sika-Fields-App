import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const source = process.argv[2];
if (!source) {
  console.error("Usage: node scripts/download-gallery.mjs <Replit-preview-origin>");
  process.exit(1);
}

let origin;
try {
  origin = new URL(source);
  if (!["http:", "https:"].includes(origin.protocol)) throw new Error("Use an http or https URL.");
} catch (error) {
  console.error(`Invalid preview origin: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

const outputDir = path.resolve(process.cwd(), "generated-artifacts/gallery-local");
const manifestUrl = new URL("/api/content/gallery", origin);
const manifestResponse = await fetch(manifestUrl);
if (!manifestResponse.ok) {
  console.error(`Could not load the public gallery manifest (${manifestResponse.status}) from ${manifestUrl.origin}.`);
  process.exit(1);
}

const photos = await manifestResponse.json();
if (!Array.isArray(photos) || photos.length === 0) {
  console.error("The gallery endpoint returned no photos.");
  process.exit(1);
}

const downloads = [];
for (const photo of photos) {
  if (!/^[a-f0-9]{16}$/.test(photo?._id ?? "")) {
    console.error("The gallery response included an invalid photo identifier.");
    process.exit(1);
  }
  for (const [variant, url] of [["thumb", photo.thumbnailUrl], ["full", photo.imageUrl]]) {
    if (typeof url !== "string") {
      console.error(`Photo ${photo._id} is missing its ${variant} URL.`);
      process.exit(1);
    }
    const imageUrl = new URL(url, origin);
    if (imageUrl.origin !== origin.origin) {
      console.error("The gallery returned an image URL on a different host; refusing to download it.");
      process.exit(1);
    }
    downloads.push({ id: photo._id, variant, url: imageUrl });
  }
}

await mkdir(outputDir, { recursive: true });
let completed = 0;
const failures = [];
let nextIndex = 0;

async function worker() {
  while (nextIndex < downloads.length) {
    const item = downloads[nextIndex++];
    try {
      const response = await fetch(item.url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 12 || bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") {
        throw new Error("response was not a WebP image");
      }
      await writeFile(path.join(outputDir, `${item.id}-${item.variant}.webp`), bytes);
      completed += 1;
      if (completed % 20 === 0 || completed === downloads.length) {
        console.log(`Downloaded ${completed}/${downloads.length} image variants.`);
      }
    } catch (error) {
      failures.push(`${item.id}-${item.variant}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(6, downloads.length) }, () => worker()));

if (failures.length > 0) {
  console.error(`${failures.length} gallery image variants failed:`);
  for (const failure of failures.slice(0, 20)) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`Saved ${completed} gallery image variants to ${outputDir}.`);
